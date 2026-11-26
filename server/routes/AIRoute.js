import express from "express";
import { parseCVController } from "../controllers/AIController.js";
import upload from "../middleware/uploadMiddleware.js";

const aiRouter = express.Router();

// Route bóc tách CV (hỗ trợ cả upload file lẫn nhận text / cvUrl)
aiRouter.post("/parse-cv", upload.single("cvFile"), parseCVController);

export default aiRouter;
