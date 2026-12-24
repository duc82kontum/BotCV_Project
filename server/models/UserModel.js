import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    UserID: { type: String, default: "" },
    Email: { type: String, required: [true, "Vui lòng nhập email"], unique: true, lowercase: true },
    Name: { type: String, required: [true, "Vui lòng nhập tên"] },
    Password: {
      type: String,
      required: function () {
        return !this.googleId && !this.facebookId;
      },
    },
    role: { type: String, default: "user" },
    authProvider: {
      type: String,
      enum: ["local", "google", "facebook"],
      default: "local",
    },
    googleId: { type: String, default: null },
    facebookId: { type: String, default: null },
    image: { type: String, default: "" },
    resetOtp: { type: String, default: null },
    resetOtpExpire: { type: Date, default: null },
    searchHistory: [
      {
        keyword: { type: String, default: "" },
        province: { type: String, default: "" },
        searchedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

userSchema.pre("save", function () {
  if (!this.UserID && this._id) {
    this.UserID = this._id.toString();
  }
});

const User = mongoose.models.User || mongoose.model("User", userSchema, "NguoiTimViec");
export default User;
