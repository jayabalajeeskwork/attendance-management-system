import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  dateKey: { type: String, required: true },
  checkIn: {
    time: Date, ipAddress: String, latitude: Number, longitude: Number
  },
  checkOut: {
    time: Date, ipAddress: String, latitude: Number, longitude: Number
  },
  totalWorkingMinutes: { type: Number, default: 0 },
  status: { type: String, enum: ["present", "incomplete", "corrected"], default: "incomplete" },
  correctionNote: { type: String, default: "" }
}, { timestamps: true });

attendanceSchema.index({ employee: 1, dateKey: 1 }, { unique: true });
export default mongoose.model("Attendance", attendanceSchema);
