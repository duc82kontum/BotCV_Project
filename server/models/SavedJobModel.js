import mongoose from "mongoose";

const savedJobSchema = new mongoose.Schema(
  {
    Id: { type: String, default: "" },
    JobId: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },
    UserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  },
  { timestamps: true }
);

savedJobSchema.pre("save", function () {
  if (!this.Id && this._id) {
    this.Id = this._id.toString();
  }
});

const SavedJob = mongoose.models.SavedJob || mongoose.model("SavedJob", savedJobSchema, "ViecLamDaLuu");
export default SavedJob;
