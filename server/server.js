import express from "express";
import http from "http";
import { Server } from "socket.io";
import "dotenv/config";
import cors from "cors";
import path from "path"; // Thêm để xử lý đường dẫn file
import passport from "passport";
import configurePassport from "./config/passport.js";
import connectDB from "./config/db.js";
import userRouter from "./routes/UserRoute.js";
import jobRouter from "./routes/JobRoute.js";
import recruiterRouter from './routes/RecruiterRoute.js';
import adminRouter from './routes/AdminRoute.js';
import companyRouter from './routes/companyRoutes.js';
import ApplyRoute from "./routes/ApplyRoute.js";
import aiRouter from "./routes/AIRoute.js";
import notificationRouter from "./routes/NotificationRoute.js";
import authRouter from "./routes/AuthRoute.js";

// Khởi tạo cấu hình Passport Google OAuth
configurePassport();

// 1. Khởi tạo App
const app = express();

// Khởi tạo Passport Middleware
app.use(passport.initialize());

// 2. Kết nối Database
connectDB().then(() => {
    console.log("✅ Database Connected");
}).catch(err => {
    console.error("❌ Database Connection Error:", err);
});

// 3. Middlewares
const allowedOrigins = [
    'http://localhost:5173', 
    'https://bot-cv-project.vercel.app' 
];

app.use(cors({
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.indexOf(origin) !== -1) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true
}));

app.use(express.json()); 

// CẤU HÌNH PHỤC VỤ FILE TĨNH (Để hiển thị Logo/Banner đã upload)
// Giúp truy cập ảnh qua: http://localhost:5000/uploads/...
app.use('/uploads', express.static('uploads')); 

// 4. Các Routes API
app.use("/api/user", userRouter);
app.use("/api/jobs", jobRouter);

// AUTH & PROFILE DOANH NGHIỆP
// Dùng cho Đăng ký/Đăng nhập (Auth) - Khớp với RecruiterLogin.jsx
app.use("/api/company", companyRouter); 

// Dùng cho các thao tác Profile (Logo, địa chỉ...), đăng tin của nhà tuyển dụng
app.use('/api/recruiter', recruiterRouter);

// QUẢN TRỊ HỆ THỐNG
app.use("/api/admin", adminRouter);

// apply job
app.use("/api/apply", ApplyRoute);

// AI MODULE (CV Parsing & Job Matching)
app.use("/api/ai", aiRouter);

// HỆ THỐNG THÔNG BÁO (NOTIFICATION SYSTEM)
app.use("/api/notifications", notificationRouter);

// SOCIAL AUTHENTICATION (GOOGLE & FACEBOOK OAUTH 2.0)
app.use("/api/auth", authRouter);

// Route kiểm tra mặc định
app.get("/", (req, res) => {
    res.send("🚀 Server BotCV đang hoạt động mượt mà trên localhost!");
});

// 5. Cấu hình Socket.IO & Lắng nghe cổng
const PORT = process.env.PORT || 5000;
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: function (origin, callback) {
            if (!origin || allowedOrigins.indexOf(origin) !== -1) {
                callback(null, true);
            } else {
                callback(new Error('Not allowed by CORS'));
            }
        },
        credentials: true
    }
});

// Gán instance Socket.IO vào biến global để toàn server có thể phát sự kiện
global.io = io;

io.on("connection", (socket) => {
    // Người dùng đăng nhập và tham gia kênh nhận thông báo riêng: user:{userId}
    socket.on("join", (userId) => {
        if (userId) {
            socket.join(`user:${userId}`);
        }
    });

    socket.on("disconnect", () => {
        // Socket disconnected
    });
});

server.listen(PORT, () => {
    console.log(`🚀 Server BotCV (HTTP + Socket.IO) đang chạy tại cổng: ${PORT}`);
});