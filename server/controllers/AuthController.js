import User from "../models/UserModel.js";
import Resume from "../models/ResumeModel.js";
import jwt from "jsonwebtoken";
import passport from "passport";

// 1. KHỞI CHẠY GOOGLE OAUTH QUA PASSPORT
export const googleAuthInitiate = (req, res, next) => {
    const clientID = process.env.GOOGLE_CLIENT_ID;
    if (!clientID || clientID === "your_google_client_id_here") {
        return res.status(400).json({
            success: false,
            message: "Hệ thống chưa cấu hình GOOGLE_CLIENT_ID trong server/.env. Vui lòng sử dụng tính năng Đăng nhập Google một chạm trực tiếp trên giao diện hoặc bổ sung Client ID."
        });
    }

    passport.authenticate("google", {
        scope: ["profile", "email"],
        prompt: "select_account"
    })(req, res, next);
};

// 2. CALLBACK KHI GOOGLE XÁC THỰC THÀNH CÔNG
export const googleAuthCallback = (req, res, next) => {
    passport.authenticate("google", { session: false }, async (err, user) => {
        const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";

        if (err || !user) {
            console.error("Lỗi Google Auth Callback:", err);
            return res.redirect(`${clientUrl}?auth_error=google_failed`);
        }

        try {
            const token = jwt.sign(
                { id: String(user._id), role: user.role },
                process.env.JWT_SECRET,
                { expiresIn: "30d" }
            );

            return res.redirect(`${clientUrl}?token=${token}&role=${user.role}&auth=google_success`);
        } catch (error) {
            console.error("Lỗi tạo token:", error);
            return res.redirect(`${clientUrl}?auth_error=token_failed`);
        }
    })(req, res, next);
};

// 3. ĐĂNG NHẬP GOOGLE TRỰC TIẾP
export const googleDirectLogin = async (req, res) => {
    try {
        const { email, name, image, googleId } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng cung cấp email tài khoản Google!"
            });
        }

        const normalizedEmail = email.toLowerCase();
        let user = await User.findOne({ Email: normalizedEmail });

        if (user) {
            let updated = false;
            if (!user.googleId && googleId) {
                user.googleId = googleId;
                updated = true;
            }
            if (!user.image && image) {
                user.image = image;
                updated = true;
            }
            if (updated) await user.save();
        } else {
            user = new User({
                Name: name || "Google User",
                Email: normalizedEmail,
                image: image || "",
                googleId: googleId || `google_${Date.now()}`,
                authProvider: "google",
                role: "user"
            });
            await user.save();
            await Resume.create({
                ID: user._id.toString(),
                UserID: user._id.toString(),
                Name: user.Name,
            });
        }

        const token = jwt.sign(
            { id: String(user._id), role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "30d" }
        );

        res.json({
            success: true,
            message: "Đăng nhập bằng Google thành công!",
            token,
            role: user.role,
            user: {
                id: user._id,
                _id: user._id,
                name: user.Name,
                email: user.Email,
                image: user.image,
                role: user.role
            }
        });
    } catch (error) {
        console.error("Lỗi Google Direct Login:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// 4. ĐĂNG NHẬP FACEBOOK TRỰC TIẾP
export const facebookDirectLogin = async (req, res) => {
    try {
        const { email, name, image, facebookId } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng cung cấp email tài khoản Facebook!"
            });
        }

        const normalizedEmail = email.toLowerCase();
        let user = await User.findOne({ Email: normalizedEmail });

        if (user) {
            if (!user.facebookId && facebookId) {
                user.facebookId = facebookId;
                await user.save();
            }
        } else {
            user = new User({
                Name: name || "Facebook User",
                Email: normalizedEmail,
                image: image || "",
                facebookId: facebookId || `fb_${Date.now()}`,
                authProvider: "facebook",
                role: "user"
            });
            await user.save();
            await Resume.create({
                ID: user._id.toString(),
                UserID: user._id.toString(),
                Name: user.Name,
            });
        }

        const token = jwt.sign(
            { id: String(user._id), role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "30d" }
        );

        res.json({
            success: true,
            message: "Đăng nhập bằng Facebook thành công!",
            token,
            role: user.role,
            user: {
                id: user._id,
                _id: user._id,
                name: user.Name,
                email: user.Email,
                image: user.image,
                role: user.role
            }
        });
    } catch (error) {
        console.error("Lỗi Facebook Direct Login:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};
