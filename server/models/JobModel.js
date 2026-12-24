import mongoose from "mongoose";

const JobSchema = new mongoose.Schema({
  JobID: { type: String, default: "" },
  Title: { type: String, required: true },
  Description: { type: String, required: true },
  Salary: { type: Number, default: 0 },
  SalaryMin: { type: Number, default: 0 },
  SalaryMax: { type: Number, default: 0 },
  SalaryNegotiable: { type: Boolean, default: false },
  Category: { type: String, required: true },
  Level: {
    type: String,
    enum: ["Thực tập", "Nhân viên", "Trưởng phòng", "Quản lý", "Phó giám đốc", "Giám đốc"],
    default: "Thực tập",
  },
  Type: {
    type: String,
    enum: ["On-site", "Remote", "Hybrid"],
    default: "On-site",
  },
  Experiences: { type: String, required: true },
  Time: {
    type: String,
    enum: ["Toàn thời gian", "Bán thời gian", "Thực tập", "Freelance", "Khác"],
    default: "Toàn thời gian",
  },
  Provine: { type: String, required: true },
  District: { type: String, required: true },
  Slot: { type: Number, required: true },
  CreateAt: { type: Date, default: Date.now },
  CompanyID: { type: String, default: "" },
  Deadline: { type: Date, required: false, default: null },
  Degree: {
    type: String,
    enum: ["Không yêu cầu", "Trung học", "Phổ thông", "Đại học", "Thạc sĩ", "Tiến sĩ"],
    default: "Không yêu cầu",
  },
  Visible: { type: Boolean, default: true },
  RecruiterAccountID: { type: String, default: "" },
});

JobSchema.pre("save", function () {
  if (!this.JobID && this._id) {
    this.JobID = this._id.toString();
  }
});

const Job = mongoose.models.Job || mongoose.model("Job", JobSchema, "TinTuyenDung");
export default Job;
