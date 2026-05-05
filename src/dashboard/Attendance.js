import React from "react";
import { useAuth } from "../context/AuthContext";

function getColor(pct) {
  if (pct >= 85) return { bar: "#22c55e", text: "#16a34a", bg: "#f0fdf4", border: "#86efac" };
  if (pct >= 75) return { bar: "#f0c040", text: "#b8860b", bg: "#fffbeb", border: "#fde68a" };
  return           { bar: "#ef4444", text: "#dc2626", bg: "#fff5f5", border: "#fca5a5" };
}

function Attendance() {
  const { user } = useAuth();

  const totalAttended = user.attendance.reduce((s, a) => s + a.attended, 0);
  const totalClasses  = user.attendance.reduce((s, a) => s + a.total,    0);
  const overallPct    = Math.round((totalAttended / totalClasses) * 100);
  const overallColor  = getColor(overallPct);

  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">📊 Attendance Tracker</h2>
          <p className="panel-sub">{user.semester} · {user.branch}</p>
        </div>
        <div className="panel-overall" style={{ background: overallColor.bg, borderColor: overallColor.border }}>
          <span style={{ color: overallColor.text, fontSize: 22, fontWeight: 700 }}>{overallPct}%</span>
          <span style={{ color: overallColor.text, fontSize: 11 }}>Overall</span>
        </div>
      </div>

      {/* Summary cards */}
      <div className="att-summary">
        <div className="att-sum-card blue">
          <span>{totalClasses}</span><p>Total Classes</p>
        </div>
        <div className="att-sum-card green">
          <span>{totalAttended}</span><p>Attended</p>
        </div>
        <div className="att-sum-card red">
          <span>{totalClasses - totalAttended}</span><p>Missed</p>
        </div>
      </div>

      {/* Subject wise */}
      <div className="subject-list">
        {user.attendance.map((sub, i) => {
          const pct   = Math.round((sub.attended / sub.total) * 100);
          const color = getColor(pct);
          const need  = pct < 75
            ? Math.ceil((0.75 * sub.total - sub.attended) / 0.25)
            : null;
          return (
            <div key={i} className="subject-card" style={{ borderLeftColor: color.bar }}>
              <div className="subject-top">
                <div>
                  <p className="subject-name">{sub.subject}</p>
                  <p className="subject-code">{sub.code}</p>
                </div>
                <div className="subject-pct" style={{ color: color.text, background: color.bg }}>
                  {pct}%
                </div>
              </div>
              <div className="progress-wrap">
                <div className="progress-bar-bg">
                  <div className="progress-bar-fill" style={{ width: `${pct}%`, background: color.bar }}></div>
                </div>
                <span className="progress-label">{sub.attended}/{sub.total} classes</span>
              </div>
              {need && (
                <p className="att-warn">⚠️ Need {need} more classes to reach 75%</p>
              )}
              {pct >= 75 && (
                <p className="att-ok">✅ Attendance is satisfactory</p>
              )}
            </div>
          );
        })}
      </div>
      <p className="panel-note">* Minimum 75% attendance required to appear in end-semester exams.</p>
    </div>
  );
}

export default Attendance;