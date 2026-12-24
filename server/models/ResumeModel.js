import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema(
  {
    ID: { type: String, default: "" },
    UserID: { type: String, required: true, index: true },
    Phone: { type: String, default: "" },
    Name: { type: String, default: "" },
    Address: { type: String, default: "" },
    CV: { type: String, default: "" },
    Degree: {
      type: String,
      enum: ["Trung học", "Phổ thông", "Cử nhân", "Kỹ sư", "Thạc sĩ", "Tiến sĩ", null],
      default: null,
    },
    field: { type: String, default: null },
    level: { type: String, default: null },
  },
  { timestamps: true }
);

resumeSchema.pre("save", function () {
  if (!this.ID && this.UserID) {
    this.ID = this.UserID;
  }
});

const Resume = mongoose.models.Resume || mongoose.model("Resume", resumeSchema, "HoSoXinViec");
export default Resume;
