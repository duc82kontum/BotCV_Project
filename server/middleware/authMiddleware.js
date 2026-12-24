import jwt from "jsonwebtoken";
import Recruiter from "../models/RecruiterModel.js";

// 1. Middleware dành cho Ứng viên (User)
const authUser = async (req, res, next) => {
    try {
        const token = req.headers.token || req.headers.authorization?.split(" ")[1];

        if (!token) {
            return res.json({ success: false, message: "Không tìm thấy mã xác thực, vui lòng đăng nhập lại!" });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = { id: decoded.id };
        next();
    } catch (error) {
        res.status(401).json({ success: false, message: "Mã xác thực không hợp lệ!" });
    }
};

// 2. Middleware dành cho Nhà tuyển dụng (NhaTuyenDung)
export const protectCompany = async (req, res, next) => {
    try {
        const token = req.headers.token || req.headers.authorization?.split(" ")[1];

        if (!token) {
            return res.json({ success: false, message: "Không có quyền truy cập, vui lòng đăng nhập lại!" });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Tìm tài khoản nhà tuyển dụng trong NhaTuyenDung dựa trên ID trong token
        const recruiterAccount = await Recruiter.findById(decoded.id).select("-Password");

        if (!recruiterAccount) {
            return res.json({ success: false, message: "Tài khoản doanh nghiệp không tồn tại!" });
        }

        req.company = recruiterAccount;
        next();
    } catch (error) {
        res.json({ success: false, message: "Phiên đăng nhập hết hạn!" });
    }
};

export default authUser;
