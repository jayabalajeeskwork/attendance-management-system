import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ClipboardCheck } from "lucide-react";
export default function Login() {
  const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
  const {login}=useAuth(); const navigate=useNavigate();
  async function submit(e){e.preventDefault();setError("");setBusy(true);try{const u=await login(email,password);navigate(u.role==="admin"?"/admin":"/employee");}catch(err){setError(err.response?.data?.message||"Unable to log in.");}finally{setBusy(false);}}
  return <div className="login-page"><form className="login-card" onSubmit={submit}><div className="login-logo"><ClipboardCheck size={30}/></div><h1>Office Attendance</h1><p>Sign in to manage or view attendance.</p>{error&&<div className="alert error">{error}</div>}<label>Email address<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@company.com"/></label><label>Password<input type="password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter password"/></label><button className="primary full" disabled={busy}>{busy?"Signing in...":"Sign in"}</button></form></div>;
}
