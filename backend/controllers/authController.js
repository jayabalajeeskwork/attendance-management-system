import jwt from "jsonwebtoken";
import User from "../models/User.js";

function tokenFor(user) {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "1d" });
}
export async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: "Email and password are required." });
  const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select("+password");
  if (!user || !user.isActive || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: "Invalid email or password." });
  }
  res.json({ token: tokenFor(user), user: publicUser(user) });
}
export function publicUser(user) {
  return { id: user._id, name: user.name, email: user.email, role: user.role, employeeId: user.employeeId, department: user.department };
}
export async function me(req, res) {
  res.json({ user: publicUser(req.user) });
}
