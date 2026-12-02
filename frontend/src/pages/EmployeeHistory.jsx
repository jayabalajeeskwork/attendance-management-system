import { useEffect,useState } from "react";
import api from "../services/api";
import { AttendanceTable } from "./EmployeeDashboard";
export default function EmployeeHistory(){const [records,setRecords]=useState([]);useEffect(()=>{api.get("/attendance/my").then(r=>setRecords(r.data.records));},[]);return <><div className="page-heading"><div><h1>My attendance history</h1><p>Your attendance records. Only you and authorized admins can view these.</p></div></div><section className="panel"><AttendanceTable records={records}/></section></>}
