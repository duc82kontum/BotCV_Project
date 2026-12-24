import mongoose from "mongoose";

const industrySchema = new mongoose.Schema(
  {
    IndustryID: { type: String, default: "" },
    Name: { type: String, required: true, unique: true },
    description: { type: String, default: "" },
  },
  { timestamps: true }
);

industrySchema.pre("save", function () {
  if (!this.IndustryID && this._id) {
    this.IndustryID = this._id.toString();
  }
});

const Industry = mongoose.models.Industry || mongoose.model("Industry", industrySchema, "NganhNghe");
export default Industry;
