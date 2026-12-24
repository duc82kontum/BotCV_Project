import mongoose from "mongoose";

const recruiterSchema = new mongoose.Schema(
  {
    RecuiterId: { type: String, default: "" },
    FullName: { type: String, required: true },
    Email: { type: String, required: true, unique: true, lowercase: true },
    Password: { type: String, required: true },
    Provine: { type: String, default: "" },
    Districts: { type: String, default: "" },
    CompanyID: { type: String, default: "" },
    Role: { type: String, default: "recruiter" },
    Verified: { type: Boolean, default: false },
    ResetOtp: { type: String, default: null },
    ResetOtpExpire: { type: Date, default: null },
  },
  { timestamps: true }
);

recruiterSchema.pre("save", function () {
  if (!this.RecuiterId && this._id) {
    this.RecuiterId = this._id.toString();
  }
});

const Recruiter = mongoose.models.Recruiter || mongoose.model("Recruiter", recruiterSchema, "NhaTuyenDung");
export default Recruiter;
