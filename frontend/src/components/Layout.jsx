import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LayoutDashboard, CalendarDays, Users, Settings, LogOut, ClipboardCheck } from "lucide-react";
export default function Layout() {
  const { user, logout } = useAuth(); const navigate = useNavigate();
  const admin = user.role === "admin";
  const links = admin ? [
    ["/admin","Dashboard",LayoutDashboard],["/admin/attendance","Attendance",CalendarDays],["/admin/employees","Employees",Users],["/admin/settings","Settings",Settings]
  ] : [
    ["/employee","My Dashboard",LayoutDashboard],["/employee/history","My Attendance",CalendarDays]
  ];
  return <div className="app-shell"><aside className="sidebar"><div className="brand"><ClipboardCheck/> Office Attendance</div><div className="profile"><div className="avatar">{user.name?.[0]?.toUpperCase()}</div><div><b>{user.name}</b><small>{admin ? "Administrator" : user.employeeId || "Employee"}</small></div></div><nav>{links.map(([to,label,Icon])=><NavLink key={to} to={to} end={to==="/admin"||to==="/employee"}><Icon size={18}/>{label}</NavLink>)}</nav><button className="logout" onClick={()=>{logout();navigate("/login");}}><LogOut size={18}/> Sign out</button></aside><main className="main"><header className="topbar"><span>{admin?"Admin workspace":"Employee workspace"}</span><span>{user.email}</span></header><div className="content"><Outlet/></div></main></div>;
}
