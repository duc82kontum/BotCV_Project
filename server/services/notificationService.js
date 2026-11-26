import Notification from "../models/NotificationModel.js";

/**
 * Tạo thông báo mới trong CSDL và gửi realtime qua Socket.IO (nếu có socket kết nối)
 * @param {Object} options
 * @param {string} options.userId - ID người dùng nhận thông báo
 * @param {string} [options.type='system'] - 'apply' | 'status_update' | 'job_alert' | 'system'
 * @param {string} options.title - Tiêu đề thông báo
 * @param {string} options.message - Nội dung chi tiết
 * @param {string} [options.link='/applications'] - Đường dẫn khi click
 * @returns {Promise<Object>}
 */
export const createAndSendNotification = async ({
  userId,
  type = "system",
  title,
  message,
  link = "/applications"
}) => {
  try {
    const notification = new Notification({
      userId,
      type,
      title,
      message,
      link,
      isRead: false
    });

    const savedNotification = await notification.save();

    // Phát sự kiện realtime qua Socket.IO nếu có instance global.io
    if (global.io) {
      global.io.to(`user:${userId}`).emit("new_notification", savedNotification);
    }

    return savedNotification;
  } catch (error) {
    console.error("❌ Lỗi khi tạo/gửi thông báo:", error.message);
    return null;
  }
};
