import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { getAllStudents, createStudent, deleteStudent } from "../data/mockData";
import nistLogo from "../nist-logo.png";
import "./OperatorDashboard.css";

const BRANCHES = [
  "Computer Science & Engineering",
  "Electronics & Communication Engineering",
  "Electrical & Electronics Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Information Technology",
];
const YEARS     = ["1st Year","2nd Year","3rd Year","4th Year"];
const SEMESTERS = ["1st Semester","2nd Semester","3rd Semester","4th Semester","5th Semester","6th Semester","7th Semester","8th Semester"];

const EMPTY_FORM = {
  rollNo:"", name:"", email:"", password:"", branch:BRANCHES[0],
  year:YEARS[0], semester:SEMESTERS[0], section:"A",
  phone:"", dob:"", address:"", bloodGroup:"", fatherName:"", motherName:"", cgpa:"",
};

function OperatorDashboard() {
  const { logout }        = useAuth();
  const [view, setView]   = useState("students");  // "students" | "create"
  const [students, setStudents] = useState([]);
  const [form, setForm]   = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState("");
  const [search, setSearch]   = useState("");
  const [delConfirm, setDelConfirm] = useState(null);

  useEffect(() => { setStudents(getAllStudents()); }, [view]);

  // ── Validation ──
  const validate = () => {
    const e = {};
    if (!form.rollNo.trim())   e.rollNo   = "Roll number is required";
    if (!form.name.trim())     e.name     = "Name is required";
    if (!form.email.trim())    e.email    = "Email is required";
    if (!form.password.trim()) e.password = "Password is required";
    if (form.password.length < 6) e.password = "Password must be at least 6 characters";
    if (!form.email.includes("@")) e.email = "Enter a valid email";
    return e;
  };

  // ── Create Student ──
  const handleCreate = (e) => {
    e.preventDefault();
    setSuccess("");
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});
    const result = createStudent(form);
    if (result.success) {
      setSuccess(`✅ Account created successfully for ${form.name} (${form.rollNo.toUpperCase()})`);
      setForm(EMPTY_FORM);
      setStudents(getAllStudents());
    } else {
      setErrors({ rollNo: result.error });
    }
  };

  // ── Delete Student ──
  const handleDelete = (rollNo) => {
    deleteStudent(rollNo);
    setStudents(getAllStudents());
    setDelConfirm(null);
  };

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.rollNo.toLowerCase().includes(search.toLowerCase()) ||
    s.branch.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="op-layout">

      {/* Sidebar */}
      <aside className="op-sidebar">
        <div className="op-sidebar-header">
          <img src={nistLogo} alt="NIST" className="op-logo" />
          <div>
            <p className="op-brand">NIST University</p>
            <p className="op-brand-sub">Operator Panel</p>
          </div>
        </div>

        <div className="op-admin-card">
          <div className="op-admin-avatar">⚙️</div>
          <div>
            <p className="op-admin-name">NIST Operator</p>
            <p className="op-admin-id">ID: ADMIN001</p>
            <span className="op-admin-badge">Administrator</span>
          </div>
        </div>

        <nav className="op-nav">
          <button
            className={`op-nav-btn ${view === "students" ? "active" : ""}`}
            onClick={() => { setView("students"); setSuccess(""); }}>
            <span>👥</span> All Students
            <span className="op-nav-count">{students.length}</span>
          </button>
          <button
            className={`op-nav-btn ${view === "create" ? "active" : ""}`}
            onClick={() => { setView("create"); setSuccess(""); setErrors({}); setForm(EMPTY_FORM); }}>
            <span>➕</span> Create Account
          </button>
        </nav>

        <button className="op-logout" onClick={logout}>
          🚪 Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="op-main">

        {/* ── ALL STUDENTS VIEW ── */}
        {view === "students" && (
          <div className="op-panel">
            <div className="op-panel-header">
              <div>
                <h2>👥 All Student Accounts</h2>
                <p>{students.length} registered students</p>
              </div>
              <button className="op-create-btn"
                onClick={() => { setView("create"); setSuccess(""); setErrors({}); setForm(EMPTY_FORM); }}>
                ➕ Create New Account
              </button>
            </div>

            {/* Search */}
            <div className="op-search-wrap">
              <span>🔍</span>
              <input
                type="text"
                placeholder="Search by name, roll number or branch..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="op-search"
              />
              {search && <button className="op-clear-search" onClick={() => setSearch("")}>✕</button>}
            </div>

            {/* Student Table */}
            <div className="op-table-wrap">
              <table className="op-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Roll No.</th>
                    <th>Branch</th>
                    <th>Year / Sem</th>
                    <th>Email</th>
                    <th>CGPA</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={7} className="op-empty">No students found</td></tr>
                  ) : filtered.map(s => (
                    <tr key={s.rollNo}>
                      <td>
                        <div className="op-student-cell">
                          <div className="op-student-av" style={{ background: s.color }}>{s.avatar}</div>
                          <span>{s.name}</span>
                        </div>
                      </td>
                      <td><code className="op-roll">{s.rollNo}</code></td>
                      <td><span className="op-branch">{s.branch.split(" ").slice(0,3).join(" ")}</span></td>
                      <td>{s.year}<br/><span style={{fontSize:11,color:"#8a9bc8"}}>{s.semester}</span></td>
                      <td style={{fontSize:12}}>{s.email}</td>
                      <td>
                        <span className="op-cgpa">{s.cgpa || "—"}</span>
                      </td>
                      <td>
                        {delConfirm === s.rollNo ? (
                          <div className="op-del-confirm">
                            <span>Sure?</span>
                            <button className="op-del-yes" onClick={() => handleDelete(s.rollNo)}>Yes</button>
                            <button className="op-del-no"  onClick={() => setDelConfirm(null)}>No</button>
                          </div>
                        ) : (
                          <button className="op-del-btn" onClick={() => setDelConfirm(s.rollNo)}>
                            🗑 Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── CREATE ACCOUNT VIEW ── */}
        {view === "create" && (
          <div className="op-panel">
            <div className="op-panel-header">
              <div>
                <h2>➕ Create New Student Account</h2>
                <p>Fill in the details to register a new student</p>
              </div>
            </div>

            {success && (
              <div className="op-success">{success}</div>
            )}

            <form className="op-form" onSubmit={handleCreate} noValidate>

              <div className="op-form-section">
                <h3>📋 Basic Information</h3>
                <div className="op-form-grid">
                  <div className="op-field">
                    <label>Full Name *</label>
                    <input type="text" placeholder="e.g. Amit Kumar Sahoo"
                      value={form.name} onChange={e => setForm({...form, name:e.target.value})} />
                    {errors.name && <span className="op-err">{errors.name}</span>}
                  </div>
                  <div className="op-field">
                    <label>Roll Number *</label>
                    <input type="text" placeholder="e.g. 2301CS025"
                      value={form.rollNo} onChange={e => setForm({...form, rollNo:e.target.value})} />
                    {errors.rollNo && <span className="op-err">{errors.rollNo}</span>}
                  </div>
                  <div className="op-field">
                    <label>Email Address *</label>
                    <input type="email" placeholder="e.g. amit.sahoo@nist.edu"
                      value={form.email} onChange={e => setForm({...form, email:e.target.value})} />
                    {errors.email && <span className="op-err">{errors.email}</span>}
                  </div>
                  <div className="op-field">
                    <label>Password *</label>
                    <input type="text" placeholder="Set login password (min 6 chars)"
                      value={form.password} onChange={e => setForm({...form, password:e.target.value})} />
                    {errors.password && <span className="op-err">{errors.password}</span>}
                  </div>
                </div>
              </div>

              <div className="op-form-section">
                <h3>🎓 Academic Details</h3>
                <div className="op-form-grid">
                  <div className="op-field">
                    <label>Branch *</label>
                    <select value={form.branch} onChange={e => setForm({...form, branch:e.target.value})}>
                      {BRANCHES.map(b => <option key={b}>{b}</option>)}
                    </select>
                  </div>
                  <div className="op-field">
                    <label>Year *</label>
                    <select value={form.year} onChange={e => setForm({...form, year:e.target.value})}>
                      {YEARS.map(y => <option key={y}>{y}</option>)}
                    </select>
                  </div>
                  <div className="op-field">
                    <label>Semester *</label>
                    <select value={form.semester} onChange={e => setForm({...form, semester:e.target.value})}>
                      {SEMESTERS.map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="op-field">
                    <label>Section</label>
                    <input type="text" placeholder="A / B / C"
                      value={form.section} onChange={e => setForm({...form, section:e.target.value})} />
                  </div>
                  <div className="op-field">
                    <label>CGPA</label>
                    <input type="number" placeholder="e.g. 8.50" min="0" max="10" step="0.01"
                      value={form.cgpa} onChange={e => setForm({...form, cgpa:e.target.value})} />
                  </div>
                </div>
              </div>

              <div className="op-form-section">
                <h3>👤 Personal Details (Optional)</h3>
                <div className="op-form-grid">
                  <div className="op-field">
                    <label>Phone Number</label>
                    <input type="text" placeholder="10-digit mobile number"
                      value={form.phone} onChange={e => setForm({...form, phone:e.target.value})} />
                  </div>
                  <div className="op-field">
                    <label>Date of Birth</label>
                    <input type="text" placeholder="DD/MM/YYYY"
                      value={form.dob} onChange={e => setForm({...form, dob:e.target.value})} />
                  </div>
                  <div className="op-field">
                    <label>Blood Group</label>
                    <input type="text" placeholder="e.g. O+"
                      value={form.bloodGroup} onChange={e => setForm({...form, bloodGroup:e.target.value})} />
                  </div>
                  <div className="op-field">
                    <label>Address</label>
                    <input type="text" placeholder="City, State"
                      value={form.address} onChange={e => setForm({...form, address:e.target.value})} />
                  </div>
                  <div className="op-field">
                    <label>Father's Name</label>
                    <input type="text" placeholder="Father's full name"
                      value={form.fatherName} onChange={e => setForm({...form, fatherName:e.target.value})} />
                  </div>
                  <div className="op-field">
                    <label>Mother's Name</label>
                    <input type="text" placeholder="Mother's full name"
                      value={form.motherName} onChange={e => setForm({...form, motherName:e.target.value})} />
                  </div>
                </div>
              </div>

              <div className="op-form-actions">
                <button type="submit" className="op-submit-btn">
                  ✅ Create Student Account
                </button>
                <button type="button" className="op-reset-btn"
                  onClick={() => { setForm(EMPTY_FORM); setErrors({}); setSuccess(""); }}>
                  🔄 Reset Form
                </button>
              </div>

            </form>
          </div>
        )}

      </main>
    </div>
  );
}

export default OperatorDashboard;
