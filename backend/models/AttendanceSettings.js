import mongoose from "mongoose";

const schema = new mongoose.Schema({
  key: { type: String, unique: true, default: "default" },
  allowedIPs: { type: [String], default: [] },
  officeLatitude: { type: Number, default: 12.9249 },
  officeLongitude: { type: Number, default: 80.1000 },
  allowedRadiusMeters: { type: Number, default: 150 },
  attendancePasswordHash: { type: String, default: "" },
  checkInStart: { type: String, default: "08:00" },
  checkInEnd: { type: String, default: "11:00" },
  checkOutStart: { type: String, default: "16:00" },
  timezone: { type: String, default: "Asia/Kolkata" }
}, { timestamps: true });
export default mongoose.model("AttendanceSettings", schema);
