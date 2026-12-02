import { useEffect,useState } from "react";
import { Users, UserCheck, Clock, UserX } from "lucide-react";
import api from "../services/api";
import { AttendanceTable } from "./EmployeeDashboard";
export default function AdminDashboard(){const [data,setData]=useState(null),[records,setRecords]=useState([]),[error,setError]=useState("");
useEffect(()=>{Promise.all([api.get("/admin/dashboard"),api.get("/admin/attendance")]).then(([a,b])=>{setData(a.data);setRecords(b.data.records.filter(r=>r.dateKey===a.data.dateKey));}).catch(e=>setError(e.response?.data?.message||"Unable to load dashboard."));},[]);
const stats=data?[[Users,"Employees",data.employees],[UserCheck,"Present",data.present],[Clock,"Awaiting checkout",data.incomplete],[UserX,"No attendance",data.absent]]:[];
return <><div className="page-heading"><div><h1>Admin dashboard</h1><p>Today's office attendance overview.</p></div><span className="date-chip">{data?.dateKey||"Loading..."}</span></div>{error&&<div className="alert error">{error}</div>}<div className="stats-grid">{stats.map(([Icon,label,value])=><div className="stat-card" key={label}><div className="stat-icon"><Icon size={19}/></div><span>{label}</span><strong>{value}</strong></div>)}</div><section className="panel"><div className="panel-title"><div><h2>Today's employee attendance</h2><p>Live records for the current office date.</p></div></div><AttendanceTable records={records} admin/></section></>}
