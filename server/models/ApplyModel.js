import mongoose from "mongoose";

const ApplySchema = new mongoose.Schema(
  {
    UserId: { type: String, required: true },
    CompanyId: { type: String, required: true },
    JobId: { type: String, required: true },
    Status: { type: String, default: "Đang chờ duyệt" },
    Date: { type: Number, default: () => Date.now() },
    userName: { type: String, default: "" },
    userPhone: { type: String, default: "" },
    userAddress: { type: String, default: "" },
    userCV: { type: String, default: "" },
  },
  { timestamps: true }
);

const Apply = mongoose.models.Apply || mongoose.model("Apply", ApplySchema, "UngTuyen");
export default Apply;
