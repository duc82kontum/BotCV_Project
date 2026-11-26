import express from "express";
import {
    getUserNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification
} from "../controllers/NotificationController.js";
import authUser from "../middleware/authMiddleware.js";

const notificationRouter = express.Router();

notificationRouter.get("/", authUser, getUserNotifications);
notificationRouter.put("/read/:id", authUser, markNotificationAsRead);
notificationRouter.put("/read-all", authUser, markAllNotificationsAsRead);
notificationRouter.delete("/:id", authUser, deleteNotification);

export default notificationRouter;
