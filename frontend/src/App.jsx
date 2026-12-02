import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Protected from "./components/Protected";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import AdminEmployees from "./pages/AdminEmployees";
import AdminAttendance from "./pages/AdminAttendance";
import AdminSettings from "./pages/AdminSettings";
import EmployeeDashboard from "./pages/EmployeeDashboard";
import EmployeeHistory from "./pages/EmployeeHistory";
export default function App(){const {user,loading}=useAuth();if(loading)return <div className="center">Loading application...</div>;return <Routes><Route path="/login" element={user?<Navigate to={user.role==="admin"?"/admin":"/employee"}/>:<Login/>}/><Route element={<Protected/>}><Route element={<Layout/>}><Route path="/admin" element={<Protected role="admin"/>}><Route index element={<AdminDashboard/>}/><Route path="attendance" element={<AdminAttendance/>}/><Route path="employees" element={<AdminEmployees/>}/><Route path="settings" element={<AdminSettings/>}/></Route><Route path="/employee" element={<Protected role="employee"/>}><Route index element={<EmployeeDashboard/>}/><Route path="history" element={<EmployeeHistory/>}/></Route></Route></Route><Route path="*" element={<Navigate to={user?(user.role==="admin"?"/admin":"/employee"):"/login"} replace/>}/></Routes>}
