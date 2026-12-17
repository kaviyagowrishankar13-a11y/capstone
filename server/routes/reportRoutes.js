import { Router } from "express";
import mongoose from "mongoose";
import WasteReport from "../models/WasteReport.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();
router.use(protect);

router.post("/", async (req, res, next) => {
  try {
    const { area, landmark, description, wasteType } = req.body;
    if (!area?.trim() || !landmark?.trim() || !description?.trim() || !wasteType) {
      return res.status(400).json({ message: "All fields are required" });
    }
    if (description.trim().length < 10) return res.status(400).json({ message: "Description must contain at least 10 characters" });
    const report = await WasteReport.create({
      area: area.trim(), landmark: landmark.trim(), description: description.trim(),
      wasteType, reportedBy: req.user._id
    });
    res.status(201).json({ report });
  } catch (error) { next(error); }
});

router.get("/my", async (req, res, next) => {
  try {
    const reports = await WasteReport.find({ reportedBy: req.user._id }).sort({ date: -1 });
    res.json({ reports });
  } catch (error) { next(error); }
});

router.get("/stats", adminOnly, async (_req, res, next) => {
  try {
    const counts = await WasteReport.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ]);
    const stats = { Reported: 0, "In Progress": 0, Collected: 0 };
    counts.forEach(item => { stats[item._id] = item.count; });
    res.json({ stats, total: Object.values(stats).reduce((a, b) => a + b, 0) });
  } catch (error) { next(error); }
});

router.get("/", adminOnly, async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status && ["Reported", "In Progress", "Collected"].includes(req.query.status)) {
      filter.status = req.query.status;
    }
    const reports = await WasteReport.find(filter)
      .populate("reportedBy", "name email").sort({ date: -1 });
    res.json({ reports });
  } catch (error) { next(error); }
});

router.put("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid report ID" });
    const report = await WasteReport.findById(req.params.id);
    if (!report) return res.status(404).json({ message: "Report not found" });
    if (req.user.role !== "admin" && String(report.reportedBy) !== String(req.user._id)) {
      return res.status(403).json({ message: "You can edit only your own reports" });
    }
    if (req.user.role !== "admin" && report.status !== "Reported") {
      return res.status(400).json({ message: "Only Reported reports can be edited" });
    }
    const fields = ["area", "landmark", "description", "wasteType"];
    fields.forEach(field => { if (req.body[field] !== undefined) report[field] = req.body[field]; });
    await report.save();
    res.json({ report });
  } catch (error) { next(error); }
});

router.patch("/:id/status", adminOnly, async (req, res, next) => {
  try {
    const allowed = ["Reported", "In Progress", "Collected"];
    if (!allowed.includes(req.body.status)) return res.status(400).json({ message: "Invalid status" });
    const report = await WasteReport.findByIdAndUpdate(
      req.params.id, { status: req.body.status }, { new: true, runValidators: true }
    );
    if (!report) return res.status(404).json({ message: "Report not found" });
    res.json({ report });
  } catch (error) { next(error); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const report = await WasteReport.findById(req.params.id);
    if (!report) return res.status(404).json({ message: "Report not found" });
    const isOwner = String(report.reportedBy) === String(req.user._id);
    if (req.user.role !== "admin" && (!isOwner || report.status !== "Reported")) {
      return res.status(403).json({ message: "You may delete only your own Reported reports" });
    }
    await report.deleteOne();
    res.json({ message: "Report deleted" });
  } catch (error) { next(error); }
});

export default router;
