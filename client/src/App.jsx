import { useState, useEffect } from "react";
import { Link, NavLink, Route, Routes, Navigate, useNavigate } from "react-router-dom";
import { api } from "./api";
import { useAuth } from "./context/AuthContext";

function Protected({ children, admin = false }) {
  const { user, loading } = useAuth();
  if (loading) return <main className="container"><p>Loading...</p></main>;
  if (!user) return <Navigate to="/login" replace />;
  if (admin && user.role !== "admin") return <Navigate to="/my-reports" replace />;
  return children;
}

function Header() {
  const { user, logout } = useAuth();
  return <header className="topbar"><Link className="brand" to="/">♻ SmartWaste</Link>
    <nav>
      <NavLink to="/">Home</NavLink>
      {user && <NavLink to="/report">Report Waste</NavLink>}
      {user && <NavLink to="/my-reports">My Reports</NavLink>}
      {user?.role === "admin" && <NavLink to="/admin">Admin</NavLink>}
      {!user ? <><NavLink to="/login">Login</NavLink><Link className="nav-button" to="/register">Register</Link></>
        : <button className="link-button" onClick={logout}>Logout</button>}
    </nav>
  </header>;
}

function Home() {
  const { user } = useAuth();
  return <><section className="hero"><div className="hero-inner">
    <span className="eyebrow">CLEANER COMMUNITIES START HERE</span>
    <h1>Smart Waste Management<br /><em>for a greener tomorrow.</em></h1>
    <p>Report garbage in your area, follow collection progress and help keep your neighbourhood clean.</p>
    <div className="actions"><Link className="button" to={user ? "/report" : "/register"}>Report Waste</Link><a className="button secondary" href="#how">How it works</a></div>
  </div></section>
  <section className="container intro" id="how"><p className="eyebrow">SIMPLE. RESPONSIBLE. SMART.</p><h2>Make waste collection easier</h2>
    <div className="feature-grid"><article className="feature"><b>01</b><h3>Report an issue</h3><p>Share the area, landmark and details of the waste.</p></article>
      <article className="feature"><b>02</b><h3>Track progress</h3><p>Check your report status from your personal dashboard.</p></article>
      <article className="feature"><b>03</b><h3>Cleaner streets</h3><p>Collection teams can update reports as work progresses.</p></article></div>
  </section></>;
}

function AuthPage({ register = false }) {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();
  async function submit(e) {
    e.preventDefault(); setError("");
    try {
      const data = await api(`/auth/${register ? "register" : "login"}`, {
        method: "POST", body: JSON.stringify(form)
      });
      login(data); navigate(data.user.role === "admin" ? "/admin" : "/my-reports");
    } catch (err) { setError(err.message); }
  }
  return <main className="container narrow"><div className="panel"><p className="eyebrow">{register ? "JOIN THE COMMUNITY" : "WELCOME BACK"}</p>
    <h2>{register ? "Create your account" : "Login to your account"}</h2>
    <form onSubmit={submit}>
      {register && <label>Full name<input required minLength="2" value={form.name} onChange={e => setForm({...form, name:e.target.value})} /></label>}
      <label>Email<input type="email" required value={form.email} onChange={e => setForm({...form, email:e.target.value})} /></label>
      <label>Password<input type="password" required minLength="6" value={form.password} onChange={e => setForm({...form, password:e.target.value})} /></label>
      {error && <p className="error">{error}</p>}
      <button className="button full">{register ? "Create Account" : "Login"}</button>
    </form>
    <p className="muted">{register ? "Already registered? " : "New here? "}<Link to={register ? "/login" : "/register"}>{register ? "Login" : "Create an account"}</Link></p>
  </div></main>;
}

function ReportForm() {
  const [form, setForm] = useState({ area:"", landmark:"", description:"", wasteType:"Household" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  async function submit(e) {
    e.preventDefault(); setError(""); setMessage("");
    try {
      await api("/reports", { method:"POST", body:JSON.stringify(form) });
      setMessage("Your waste report was submitted.");
      setForm({ area:"", landmark:"", description:"", wasteType:"Household" });
      setTimeout(() => navigate("/my-reports"), 900);
    } catch (err) { setError(err.message); }
  }
  return <main className="container narrow"><div className="panel"><p className="eyebrow">HELP YOUR NEIGHBOURHOOD</p><h2>Report garbage</h2>
    <form onSubmit={submit}>
      <label>Area<input required value={form.area} onChange={e=>setForm({...form,area:e.target.value})} placeholder="e.g. Anna Nagar" /></label>
      <label>Landmark<input required value={form.landmark} onChange={e=>setForm({...form,landmark:e.target.value})} placeholder="Nearby landmark" /></label>
      <label>Waste type<select value={form.wasteType} onChange={e=>setForm({...form,wasteType:e.target.value})}><option>Household</option><option>Plastic</option><option>Construction</option><option>Other</option></select></label>
      <label>Description<textarea required minLength="10" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Describe the waste (minimum 10 characters)" /></label>
      {error && <p className="error">{error}</p>}{message && <p className="success">{message}</p>}
      <button className="button full">Submit Report</button>
    </form></div></main>;
}

function ReportsTable({ reports, admin = false, onRefresh }) {
  const [busy, setBusy] = useState("");
  async function updateStatus(id, status) {
    setBusy(id);
    try { await api(`/reports/${id}/status`, { method:"PATCH", body:JSON.stringify({status}) }); onRefresh(); }
    catch (e) { alert(e.message); } finally { setBusy(""); }
  }
  async function remove(id) {
    if (!confirm("Delete this report?")) return;
    try { await api(`/reports/${id}`, { method:"DELETE" }); onRefresh(); }
    catch (e) { alert(e.message); }
  }
  if (!reports.length) return <div className="empty">No reports found.</div>;
  return <div className="table-wrap"><table><thead><tr><th>Area / Landmark</th><th>Waste</th><th>Description</th><th>Status</th>{admin && <th>Reported by</th>}<th>Action</th></tr></thead>
    <tbody>{reports.map(r=><tr key={r._id}><td><b>{r.area}</b><small>{r.landmark}</small></td><td>{r.wasteType}</td><td>{r.description}</td><td><span className={`pill ${r.status.replace(" ","-").toLowerCase()}`}>{r.status}</span></td>
      {admin && <td>{r.reportedBy?.name || "User"}</td>}
      <td>{admin ? <><select disabled={busy===r._id} value={r.status} onChange={e=>updateStatus(r._id,e.target.value)}><option>Reported</option><option>In Progress</option><option>Collected</option></select><button className="text-danger" onClick={()=>remove(r._id)}>Delete</button></>
      : r.status==="Reported" ? <button className="text-danger" onClick={()=>remove(r._id)}>Delete</button> : "—"}</td></tr>)}</tbody></table></div>;
}

function MyReports() {
  const [reports,setReports]=useState([]); const [error,setError]=useState("");
  async function load(){try{const d=await api("/reports/my");setReports(d.reports);}catch(e){setError(e.message);}}
  useEffect(()=>{load();},[]);
  return <main className="container page"><div className="page-heading"><div><p className="eyebrow">YOUR ACTIVITY</p><h2>My waste reports</h2></div><Link className="button" to="/report">+ New report</Link></div>
    {error&&<p className="error">{error}</p>}<ReportsTable reports={reports} onRefresh={load}/></main>;
}

function Admin() {
  const [reports,setReports]=useState([]); const [stats,setStats]=useState({Reported:0,"In Progress":0,Collected:0});
  const [status,setStatus]=useState("All"); const [error,setError]=useState("");
  async function load(){
    try {
      const query=status==="All"?"":`?status=${encodeURIComponent(status)}`;
      const [r,s]=await Promise.all([api(`/reports${query}`),api("/reports/stats")]);
      setReports(r.reports);setStats(s.stats);
    } catch(e){setError(e.message);}
  }
  useEffect(()=>{load();},[status]);
  return <main className="container page"><p className="eyebrow">MANAGEMENT OVERVIEW</p><h2>Admin dashboard</h2>
    <div className="stats">{Object.entries(stats).map(([k,v])=><div className="stat" key={k}><span>{k}</span><strong>{v}</strong></div>)}</div>
    <div className="page-heading"><h3>All waste reports</h3><select value={status} onChange={e=>setStatus(e.target.value)}><option>All</option><option>Reported</option><option>In Progress</option><option>Collected</option></select></div>
    {error&&<p className="error">{error}</p>}<ReportsTable reports={reports} admin onRefresh={load}/></main>;
}

export default function App() {
  return <><Header/><Routes>
    <Route path="/" element={<Home/>}/>
    <Route path="/login" element={<AuthPage/>}/>
    <Route path="/register" element={<AuthPage register/>}/>
    <Route path="/report" element={<Protected><ReportForm/></Protected>}/>
    <Route path="/my-reports" element={<Protected><MyReports/></Protected>}/>
    <Route path="/admin" element={<Protected admin><Admin/></Protected>}/>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes><footer><b>♻ SmartWaste</b><span>Small actions. Cleaner communities.</span></footer></>;
}
