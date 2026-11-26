import express from "express";
import { getJobs, getJobById, getAIMatchScore, getSystemStats } from "../controllers/JobController.js";
import authUser from "../middleware/authMiddleware.js";

const jobRouter = express.Router();

// Route thống kê số liệu thật của hệ thống
jobRouter.get("/stats", getSystemStats);

// Route lấy tất cả danh sách công việc (hỗ trợ tìm kiếm & lọc)
jobRouter.get("/all", getJobs);

// Route AI so khớp hồ sơ (cần đăng nhập)
jobRouter.post("/ai-match", authUser, getAIMatchScore);

// Route lấy chi tiết 1 công việc theo ID (đặt sau /ai-match để tránh xung đột)
jobRouter.get("/:id", getJobById);

export default jobRouter;
