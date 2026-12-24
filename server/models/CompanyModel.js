import mongoose from "mongoose";

const companySchema = new mongoose.Schema(
  {
    CompanyID: { type: String, default: "" },
    Name: { type: String, required: true },
    Address: { type: String, default: "" },
    Email: { type: String, required: true },
    Phone: { type: String, default: "" },
    Descriptin: { type: String, default: "" },
    Image: { type: String, default: "" },
    Logo: { type: String, default: "" },
    Website: { type: String, default: "" },
    Employees: { type: String, default: "" },
    Followers: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "User",
      default: [],
    },
  },
  { timestamps: true }
);

companySchema.pre("save", function () {
  if (!this.CompanyID && this._id) {
    this.CompanyID = this._id.toString();
  }
});

const Company = mongoose.models.Company || mongoose.model("Company", companySchema, "CongTy");
export default Company;
