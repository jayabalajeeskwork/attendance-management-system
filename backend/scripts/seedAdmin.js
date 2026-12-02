import "dotenv/config";
import { connectDB } from "../config/db.js";
import User from "../models/User.js";

await connectDB();
const email = process.env.ADMIN_EMAIL;
if (!email || !process.env.ADMIN_PASSWORD) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env");
let admin = await User.findOne({ email: email.toLowerCase() });
if (admin) {
  console.log("Admin already exists:", email);
} else {
  admin = await User.create({ name: process.env.ADMIN_NAME || "System Admin", email, password: process.env.ADMIN_PASSWORD, role: "admin" });
  console.log("Admin created:", email);
}
process.exit(0);
