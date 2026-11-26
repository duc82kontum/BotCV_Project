import Notification from "../models/NotificationModel.js";

// 1. LẤY DANH SÁCH THÔNG BÁO CỦA NGƯỜI DÙNG
export const getUserNotifications = async (req, res) => {
    try {
        const userId = req.user.id || req.user;
        const notifications = await Notification.find({ userId })
            .sort({ createdAt: -1 })
            .limit(30);

        const unreadCount = await Notification.countDocuments({ userId, isRead: false });

        res.json({
            success: true,
            notifications,
            unreadCount
        });
    } catch (error) {
        console.error("Lỗi lấy danh sách thông báo:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// 2. ĐÁNH DẤU 1 THÔNG BÁO LÀ ĐÃ ĐỌC
export const markNotificationAsRead = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id || req.user;

        const notification = await Notification.findOneAndUpdate(
            { _id: id, userId },
            { isRead: true },
            { new: true }
        );

        if (!notification) {
            return res.status(404).json({ success: false, message: "Không tìm thấy thông báo" });
        }

        const unreadCount = await Notification.countDocuments({ userId, isRead: false });

        res.json({
            success: true,
            notification,
            unreadCount
        });
    } catch (error) {
        console.error("Lỗi đánh dấu đã đọc:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// 3. ĐÁNH DẤU TẤT CẢ THÔNG BÁO LÀ ĐÃ ĐỌC
export const markAllNotificationsAsRead = async (req, res) => {
    try {
        const userId = req.user.id || req.user;

        await Notification.updateMany(
            { userId, isRead: false },
            { isRead: true }
        );

        res.json({
            success: true,
            message: "Đã đánh dấu tất cả thông báo là đã đọc",
            unreadCount: 0
        });
    } catch (error) {
        console.error("Lỗi đánh dấu tất cả:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// 4. XÓA 1 THÔNG BÁO
export const deleteNotification = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id || req.user;

        const deleted = await Notification.findOneAndDelete({ _id: id, userId });
        if (!deleted) {
            return res.status(404).json({ success: false, message: "Không tìm thấy thông báo để xóa" });
        }

        const unreadCount = await Notification.countDocuments({ userId, isRead: false });

        res.json({
            success: true,
            message: "Đã xóa thông báo",
            unreadCount
        });
    } catch (error) {
        console.error("Lỗi xóa thông báo:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};
