import bcrypt from "bcryptjs";
import Attendance from "../models/Attendance.js";
import AttendanceSettings from "../models/AttendanceSettings.js";
import AttendanceLog from "../models/AttendanceLog.js";
import { distanceInMeters, getClientIp, getDateKey } from "../utils/attendance.js";

async function getSettings() {
  let settings = await AttendanceSettings.findOne({ key: "default" });
  if (!settings) settings = await AttendanceSettings.create({ key: "default" });
  return settings;
}
async function verify(req, coordinates, password) {
  const settings = await getSettings();
  const ip = getClientIp(req);
  const ipAllowed = process.env.ALLOW_ANY_IP === "true" ||
    settings.allowedIPs.includes(ip) ||
    (ip === "::1" && settings.allowedIPs.includes("127.0.0.1"));
  if (!ipAllowed) throw new Error("Your network is not approved for attendance.");
  if (settings.attendancePasswordHash) {
    if (!password || !(await bcrypt.compare(password, settings.attendancePasswordHash))) {
      throw new Error("Incorrect attendance password.");
    }
  }
  if (process.env.REQUIRE_GPS !== "false") {
    const lat = Number(coordinates?.latitude), lon = Number(coordinates?.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) throw new Error("Location permission is required.");
    const distance = distanceInMeters(settings.officeLatitude, settings.officeLongitude, lat, lon);
    if (distance > settings.allowedRadiusMeters) throw new Error(`You are outside the office area (${Math.round(distance)} m away).`);
  }
  return { ip, settings };
}
export async function verification(req, res) {
  try {
    const settings = await getSettings();
    const ip = getClientIp(req);
    const ipAllowed = process.env.ALLOW_ANY_IP === "true" || settings.allowedIPs.includes(ip);
    res.json({ ipAllowed, gpsRequired: process.env.REQUIRE_GPS !== "false", passwordRequired: Boolean(settings.attendancePasswordHash) });
  } catch (e) { res.status(500).json({ message: e.message }); }
}
export async function checkIn(req, res) {
  const { coordinates, attendancePassword } = req.body;
  try {
    const { ip } = await verify(req, coordinates, attendancePassword);
    const dateKey = getDateKey(new Date(), process.env.TIMEZONE || "Asia/Kolkata");
    let record = await Attendance.findOne({ employee: req.user._id, dateKey });
    if (record?.checkIn?.time) return res.status(409).json({ message: "You have already checked in today." });
    if (!record) record = new Attendance({ employee: req.user._id, dateKey });
    record.checkIn = { time: new Date(), ipAddress: ip, latitude: coordinates?.latitude, longitude: coordinates?.longitude };
    record.status = "incomplete";
    await record.save();
    await AttendanceLog.create({ employee: req.user._id, action: "CHECK_IN", ipAddress: ip, message: "Check-in successful" });
    res.status(201).json({ message: "Check-in successful.", attendance: record });
  } catch (e) {
    await AttendanceLog.create({ employee: req.user._id, action: "CHECK_IN", success: false, message: e.message, ipAddress: getClientIp(req) });
    res.status(400).json({ message: e.message });
  }
}
export async function checkOut(req, res) {
  const { coordinates, attendancePassword } = req.body;
  try {
    const { ip } = await verify(req, coordinates, attendancePassword);
    const dateKey = getDateKey(new Date(), process.env.TIMEZONE || "Asia/Kolkata");
    const record = await Attendance.findOne({ employee: req.user._id, dateKey });
    if (!record?.checkIn?.time) return res.status(400).json({ message: "Check in before checking out." });
    if (record.checkOut?.time) return res.status(409).json({ message: "You have already checked out today." });
    const now = new Date();
    if (now < record.checkIn.time) return res.status(400).json({ message: "Invalid checkout time." });
    record.checkOut = { time: now, ipAddress: ip, latitude: coordinates?.latitude, longitude: coordinates?.longitude };
    record.totalWorkingMinutes = Math.max(0, Math.floor((now - record.checkIn.time) / 60000));
    record.status = "present";
    await record.save();
    await AttendanceLog.create({ employee: req.user._id, action: "CHECK_OUT", ipAddress: ip, message: "Check-out successful" });
    res.json({ message: "Check-out successful.", attendance: record });
  } catch (e) {
    await AttendanceLog.create({ employee: req.user._id, action: "CHECK_OUT", success: false, message: e.message, ipAddress: getClientIp(req) });
    res.status(400).json({ message: e.message });
  }
}
export async function today(req, res) {
  const dateKey = getDateKey(new Date(), process.env.TIMEZONE || "Asia/Kolkata");
  const attendance = await Attendance.findOne({ employee: req.user._id, dateKey });
  res.json({ attendance });
}
export async function myHistory(req, res) {
  const records = await Attendance.find({ employee: req.user._id }).sort({ dateKey: -1 }).limit(120);
  res.json({ records });
}
export async function adminAttendance(req, res) {
  const { from, to, employeeId } = req.query;
  const filter = {};
  if (from || to) filter.dateKey = { ...(from ? { $gte: from } : {}), ...(to ? { $lte: to } : {}) };
  if (employeeId) filter.employee = employeeId;
  const records = await Attendance.find(filter).populate("employee", "name email employeeId department").sort({ dateKey: -1 }).limit(1000);
  res.json({ records });
}
export async function adminDashboard(req, res) {
  const dateKey = getDateKey(new Date(), process.env.TIMEZONE || "Asia/Kolkata");
  const [employees, present, incomplete] = await Promise.all([
    (await import("../models/User.js")).default.countDocuments({ role: "employee", isActive: true }),
    Attendance.countDocuments({ dateKey, checkIn: { $exists: true }, status: "present" }),
    Attendance.countDocuments({ dateKey, checkIn: { $exists: true }, status: "incomplete" })
  ]);
  res.json({ employees, present, incomplete, absent: Math.max(0, employees - present - incomplete), dateKey });
}
export async function getAdminSettings(req, res) {
  const s = await getSettings();
  res.json({ settings: { allowedIPs: s.allowedIPs, officeLatitude: s.officeLatitude, officeLongitude: s.officeLongitude, allowedRadiusMeters: s.allowedRadiusMeters, hasAttendancePassword: Boolean(s.attendancePasswordHash), checkInStart: s.checkInStart, checkInEnd: s.checkInEnd, checkOutStart: s.checkOutStart, timezone: s.timezone } });
}
export async function updateAdminSettings(req, res) {
  const bcrypt = (await import("bcryptjs")).default;
  const s = await getSettings();
  const { allowedIPs, officeLatitude, officeLongitude, allowedRadiusMeters, attendancePassword, checkInStart, checkInEnd, checkOutStart } = req.body;
  if (Array.isArray(allowedIPs)) s.allowedIPs = allowedIPs.map(x => String(x).trim()).filter(Boolean);
  for (const key of ["officeLatitude", "officeLongitude", "allowedRadiusMeters", "checkInStart", "checkInEnd", "checkOutStart"]) {
    if (req.body[key] !== undefined) s[key] = req.body[key];
  }
  if (attendancePassword) s.attendancePasswordHash = await bcrypt.hash(attendancePassword, 12);
  await s.save();
  res.json({ message: "Settings updated." });
}
export async function correctAttendance(req, res) {
  const { checkIn, checkOut, note } = req.body;
  if (!note?.trim()) return res.status(400).json({ message: "Correction reason is required." });
  const record = await Attendance.findById(req.params.id);
  if (!record) return res.status(404).json({ message: "Attendance record not found." });
  if (checkIn !== undefined) record.checkIn.time = checkIn ? new Date(checkIn) : undefined;
  if (checkOut !== undefined) record.checkOut.time = checkOut ? new Date(checkOut) : undefined;
  if (record.checkIn?.time && record.checkOut?.time) {
    record.totalWorkingMinutes = Math.max(0, Math.floor((record.checkOut.time - record.checkIn.time) / 60000));
    record.status = "corrected";
  } else record.status = "incomplete";
  record.correctionNote = note.trim();
  await record.save();
  await AttendanceLog.create({ employee: record.employee, action: "ADMIN_CORRECTION", message: note.trim() });
  res.json({ message: "Attendance corrected.", attendance: record });
}
