import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    userId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User", 
      required: true,
      index: true 
    },
    type: { 
      type: String, 
      enum: ["apply", "status_update", "job_alert", "system"], 
      default: "system" 
    },
    title: { 
      type: String, 
      required: true 
    },
    message: { 
      type: String, 
      required: true 
    },
    link: { 
      type: String, 
      default: "/applications" 
    },
    isRead: { 
      type: Boolean, 
      default: false,
      index: true 
    }
  },
  { timestamps: true }
);

const Notification = mongoose.model("Notification", notificationSchema);
export default Notification;
