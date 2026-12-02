import mongoose from "mongoose";
const schema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  action: { type: String, required: true },
  success: { type: Boolean, default: true },
  message: String,
  ipAddress: String,
  createdAt: { type: Date, default: Date.now }
});
export default mongoose.model("AttendanceLog", schema);
