import mongoose from "mongoose";

const wasteReportSchema = new mongoose.Schema({
  area: { type: String, required: true, trim: true },
  landmark: { type: String, required: true, trim: true },
  description: { type: String, required: true, minlength: 10, maxlength: 1000, trim: true },
  wasteType: { type: String, enum: ["Household", "Plastic", "Construction", "Other"], required: true },
  status: { type: String, enum: ["Reported", "In Progress", "Collected"], default: "Reported" },
  reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  date: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model("WasteReport", wasteReportSchema);
