import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    // Thông tin tài khoản cơ bản
    name: { type: String, required: [true, 'Vui lòng nhập tên'] },
    email: { type: String, required: [true, 'Vui lòng nhập email'], unique: true, lowercase: true },
    password: {
      type: String,
      required: function () {
        return !this.googleId && !this.facebookId;
      }
    },
    phone: { type: String, default: "" },
    savedJobs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Job' }],
    role: { type: String, default: "user" },

    // [MỚI THÊM] SOCIAL LOGIN (GOOGLE / FACEBOOK)
    authProvider: {
      type: String,
      enum: ["local", "google", "facebook"],
      default: "local"
    },
    googleId: { type: String, default: null },
    facebookId: { type: String, default: null },

    // --- CÁC TRƯỜNG DÀNH CHO HỒ SƠ CÁ NHÂN (PROFILE) ---
    degree: {
      type: String,
      enum: ["Trung học", "Phổ thông", "Cử nhân", "Kỹ sư", "Thạc sĩ", "Tiến sĩ"],
      default: null
    },
    field: { type: String, default: null },
    level: { type: String, default: null },
    cvUrl: { type: String, default: null },
    address: { type: String, default: null },

    // [MỚI THÊM] TRƯỜNG HÌNH ẢNH ĐẠI DIỆN
    image: { type: String, default: "" },

    // [MỚI THÊM] QUÊN MẬT KHẨU & OTP
    resetOtp: { type: String, default: null },
    resetOtpExpire: { type: Date, default: null },

    // [MỚI THÊM] LỊCH SỬ TÌM KIẾM
    searchHistory: [
      {
        keyword: { type: String, default: "" },
        province: { type: String, default: "" },
        searchedAt: { type: Date, default: Date.now }
      }
    ]
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
export default User;