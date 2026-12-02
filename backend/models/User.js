import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 8, select: false },
  employeeId: { type: String, unique: true, sparse: true, trim: true },
  role: { type: String, enum: ["admin", "employee"], default: "employee" },
  department: { type: String, default: "" },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

userSchema.pre("save", async function(next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});
userSchema.methods.comparePassword = function(value) {
  return bcrypt.compare(value, this.password);
};
export default mongoose.model("User", userSchema);
