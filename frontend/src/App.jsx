import { useEffect, useState } from "react";
import { Link, NavLink, Route, Routes, useNavigate, useParams } from "react-router-dom";
import { api, getToken } from "./api";

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getToken()));
  const navigate = useNavigate();
  useEffect(() => {
    if (!getToken()) return;
    api("/auth/me").then(d => setUser(d.user)).catch(() => localStorage.removeItem("edu_token")).finally(() => setLoading(false));
  }, []);
  function logout() { localStorage.removeItem("edu_token"); setUser(null); navigate("/"); }
  if (loading) return <div className="center">Loading EduConnect…</div>;
  return <>
    <header className="nav"><Link className="brand" to="/">Edu<span>Connect</span></Link>
      <nav><NavLink to="/">Explore</NavLink>{user && <NavLink to="/dashboard">Dashboard</NavLink>}
      {user?.role === "teacher" || user?.role === "admin" ? <NavLink to="/create">Create course</NavLink> : null}</nav>
      <div className="navActions">{user ? <><span className="hello">Hi, {user.name}</span><button className="outline small" onClick={logout}>Logout</button></> : <><Link to="/login">Login</Link><Link className="btn small" to="/register">Get started</Link></>}</div>
    </header>
    <main><Routes>
      <Route path="/" element={<Home user={user}/>} />
      <Route path="/login" element={<Auth mode="login" onAuth={setUser}/>} />
      <Route path="/register" element={<Auth mode="register" onAuth={setUser}/>} />
      <Route path="/dashboard" element={<Dashboard user={user}/>} />
      <Route path="/create" element={<Create user={user}/>} />
      <Route path="/course/:id" element={<CourseDetail user={user}/>} />
      <Route path="*" element={<div className="center">Page not found. <Link to="/">Go home</Link></div>} />
    </Routes></main>
    <footer>© 2027 EduConnect · Learn, grow and connect.</footer>
  </>;
}

function Home({ user }) {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  useEffect(() => { api("/courses").then(setCourses).catch(e => setError(e.message)); }, []);
  const filtered = courses.filter(c => `${c.title} ${c.category} ${c.description}`.toLowerCase().includes(search.toLowerCase()));
  return <><section className="hero"><div><div className="eyebrow">YOUR LEARNING JOURNEY STARTS HERE</div><h1>Learn new skills.<br/><span>Build your future.</span></h1><p>Discover practical courses, learn from educators and track your progress in one place.</p><div className="heroBtns"><a className="btn" href="#courses">Explore courses</a>{!user && <Link className="outline" to="/register">Join EduConnect</Link>}</div></div><div className="heroArt"><div className="artCircle">✦</div><div className="artCard"><span>✎</span><b>Keep learning</b><small>One lesson at a time</small></div><div className="floating">🎓</div></div></section>
    <section id="courses" className="section"><div className="sectionHead"><div><div className="eyebrow">KNOWLEDGE FOR EVERYONE</div><h2>Explore courses</h2></div><input className="search" placeholder="Search courses…" value={search} onChange={e=>setSearch(e.target.value)}/></div>
    {error && <p className="error">{error}. Make sure the backend and MongoDB are running.</p>}
    <div className="grid">{filtered.map(c=><CourseCard key={c._id} course={c}/>)}{!filtered.length && !error && <p>No courses yet. A teacher can add the first course.</p>}</div></section>
  </>;
}
function CourseCard({ course }) {
  return <article className="courseCard"><div className="thumb">{course.thumbnail ? <img src={course.thumbnail} alt=""/> : <span>📚</span>}<label>{course.level}</label></div><div className="courseBody"><small>{course.category || "General"}</small><h3>{course.title}</h3><p>{course.description}</p><div className="cardFoot"><span>By {course.teacher?.name || "EduConnect teacher"}</span><Link to={`/course/${course._id}`}>View course →</Link></div></div></article>;
}
function Auth({ mode, onAuth }) {
  const [form,setForm]=useState({name:"",email:"",password:""}); const [error,setError]=useState(""); const [busy,setBusy]=useState(false); const nav=useNavigate();
  async function submit(e){e.preventDefault();setError("");setBusy(true);try{const data=await api(`/auth/${mode}`,{method:"POST",body:JSON.stringify(form)});localStorage.setItem("edu_token",data.token);onAuth(data.user);nav("/dashboard");}catch(err){setError(err.message);}finally{setBusy(false);}}
  return <div className="authWrap"><form className="authBox" onSubmit={submit}><div className="eyebrow">{mode==="login"?"WELCOME BACK":"START LEARNING TODAY"}</div><h2>{mode==="login"?"Sign in":"Create your account"}</h2><p className="muted">{mode==="login"?"Continue your learning journey.":"Join a community of curious learners."}</p>
    {mode==="register"&&<input required placeholder="Full name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>}
    <input required type="email" placeholder="Email address" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
    <input required minLength="6" type="password" placeholder="Password (min. 6 characters)" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/>
    {error&&<p className="error">{error}</p>}<button className="btn full" disabled={busy}>{busy?"Please wait…":mode==="login"?"Login":"Create account"}</button>
    <p className="muted centerText">{mode==="login"?"New to EduConnect?":"Already have an account?"} <Link to={mode==="login"?"/register":"/login"}>{mode==="login"?"Register":"Login"}</Link></p>
  </form></div>;
}
function Dashboard({user}) {
  const [courses,setCourses]=useState([]); const [error,setError]=useState("");
  useEffect(()=>{if(user)api("/courses/mine").then(setCourses).catch(e=>setError(e.message));},[user]);
  if(!user)return <div className="center">Please <Link to="/login">login</Link> to view your dashboard.</div>;
  return <section className="section"><div className="eyebrow">YOUR SPACE</div><h2>{user.role==="teacher"?"Teacher dashboard":"My learning dashboard"}</h2><p className="muted">Welcome, {user.name}. Your role: {user.role}.</p>
    <div className="stats"><div><b>{courses.length}</b><span>{user.role==="teacher"?"Courses created":"Enrolled courses"}</span></div><div><b>{user.role==="teacher"?"Teach":"Learn"}</b><span>Your EduConnect journey</span></div></div>
    <h3>{user.role==="teacher"?"Your courses":"Continue learning"}</h3>{error&&<p className="error">{error}</p>}<div className="grid">{courses.map(c=><CourseCard key={c._id} course={c}/>)}</div>{!courses.length&&<p className="muted">Nothing here yet. {user.role==="teacher"?"Create your first course.":"Explore courses and enroll to get started."}</p>}
  </section>;
}
function Create({user}) {
  const [form,setForm]=useState({title:"",description:"",category:"Technology",level:"Beginner",thumbnail:""});const [msg,setMsg]=useState("");const nav=useNavigate();
  if(!user||!["teacher","admin"].includes(user.role))return <div className="center">Teacher access required. <Link to="/login">Login</Link></div>;
  async function submit(e){e.preventDefault();try{await api("/courses",{method:"POST",body:JSON.stringify(form)});nav("/dashboard");}catch(err){setMsg(err.message);}}
  return <div className="authWrap"><form className="authBox wide" onSubmit={submit}><div className="eyebrow">SHARE YOUR KNOWLEDGE</div><h2>Create a course</h2>
    <input required placeholder="Course title" value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/>
    <textarea required placeholder="What will students learn?" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/>
    <input placeholder="Category" value={form.category} onChange={e=>setForm({...form,category:e.target.value})}/>
    <select value={form.level} onChange={e=>setForm({...form,level:e.target.value})}><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select>
    <input placeholder="Thumbnail image URL (optional)" value={form.thumbnail} onChange={e=>setForm({...form,thumbnail:e.target.value})}/>
    {msg&&<p className="error">{msg}</p>}<button className="btn full">Publish course</button>
  </form></div>;
}
function CourseDetail({user}) {
  const {id}=useParams();const [course,setCourse]=useState(null);const [msg,setMsg]=useState("");
  useEffect(()=>{api(`/courses/${id}`).then(setCourse).catch(e=>setMsg(e.message));},[id]);
  async function enroll(){try{const d=await api(`/courses/${id}/enroll`,{method:"POST"});setMsg(d.message);}catch(e){setMsg(e.message);}}
  if(!course)return <div className="center">{msg||"Loading course…"}</div>;
  return <section className="detail"><div className="detailVisual">{course.thumbnail?<img src={course.thumbnail} alt=""/>:"📘"}</div><div><div className="eyebrow">{course.category} · {course.level}</div><h1>{course.title}</h1><p>{course.description}</p><p className="muted">Instructor: {course.teacher?.name||"EduConnect teacher"}</p>
    {user?.role==="student"?<button className="btn" onClick={enroll}>Enroll in course</button>:!user?<Link className="btn" to="/login">Login to enroll</Link>:null}{msg&&<p className="notice">{msg}</p>}
    <div className="lessonPanel"><h3>Course content</h3><p className="muted">Lessons and learning materials can be added in the next project version.</p></div>
  </div></section>;
}
export default App;
