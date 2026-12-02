import User from "../models/User.js";
import { publicUser } from "./authController.js";

export async function listEmployees(req, res) {
  const employees = await User.find({ role: "employee" }).sort({ name: 1 });
  res.json({ employees: employees.map(publicUser) });
}
export async function createEmployee(req, res) {
  const { name, email, password, employeeId, department } = req.body;
  if (!name || !email || !password || !employeeId) return res.status(400).json({ message: "Name, email, password and employee ID are required." });
  if (password.length < 8) return res.status(400).json({ message: "Password must contain at least 8 characters." });
  const employee = await User.create({ name, email, password, employeeId, department, role: "employee" });
  res.status(201).json({ employee: publicUser(employee) });
}
export async function updateEmployee(req, res) {
  const employee = await User.findOne({ _id: req.params.id, role: "employee" });
  if (!employee) return res.status(404).json({ message: "Employee not found." });
  const { name, department, isActive, password } = req.body;
  if (name !== undefined) employee.name = name;
  if (department !== undefined) employee.department = department;
  if (isActive !== undefined) employee.isActive = isActive;
  if (password) {
    if (password.length < 8) return res.status(400).json({ message: "Password must contain at least 8 characters." });
    employee.password = password;
  }
  await employee.save();
  res.json({ employee: publicUser(employee) });
}
