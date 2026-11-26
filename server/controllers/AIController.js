import { parseCVFileOrText } from "../services/cvParserService.js";
import path from "path";
import fs from "fs";

export const parseCVController = async (req, res) => {
    try {
        let parsedResult = null;

        // Trường hợp 1: File được upload trực tiếp qua multipart/form-data
        if (req.file) {
            const buffer = req.file.buffer || (req.file.path ? fs.readFileSync(req.file.path) : null);
            parsedResult = await parseCVFileOrText({
                buffer,
                filePath: req.file.path
            });
        }
        // Trường hợp 2: Truyền đường dẫn CV đã có sẵn trên server (vd: /uploads/cv/...)
        else if (req.body.cvUrl) {
            let relativePath = req.body.cvUrl;
            if (relativePath.startsWith('/')) relativePath = relativePath.slice(1);
            const absolutePath = path.resolve(relativePath);

            if (fs.existsSync(absolutePath)) {
                parsedResult = await parseCVFileOrText({ filePath: absolutePath });
            } else {
                return res.status(404).json({
                    success: false,
                    message: "Không tìm thấy file CV trên hệ thống máy chủ"
                });
            }
        }
        // Trường hợp 3: Truyền văn bản trực tiếp
        else if (req.body.text && req.body.text.trim()) {
            parsedResult = await parseCVFileOrText({ text: req.body.text });
        } else {
            return res.status(400).json({
                success: false,
                message: "Vui lòng cung cấp file CV, đường dẫn cvUrl hoặc văn bản cần bóc tách"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Bóc tách CV thành công bằng BotCV AI Engine",
            parsedData: parsedResult
        });
    } catch (error) {
        console.error("Lỗi parseCVController:", error);
        return res.status(500).json({
            success: false,
            message: error.message || "Lỗi trong quá trình bóc tách dữ liệu CV"
        });
    }
};
