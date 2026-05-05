import React from "react";
import { useAuth } from "../context/AuthContext";

const GRADE_COLOR = {
  "O":  { bg:"#f0fdf4", text:"#15803d", border:"#86efac" },
  "A+": { bg:"#eff6ff", text:"#1d4ed8", border:"#93c5fd" },
  "A":  { bg:"#fefce8", text:"#a16207", border:"#fde047" },
  "B+": { bg:"#fff7ed", text:"#c2410c", border:"#fdba74" },
  "B":  { bg:"#fdf4ff", text:"#7e22ce", border:"#d8b4fe" },
};

function Marks() {
  const { user } = useAuth();

  const totalObtained = user.marks.reduce((s, m) => s + m.total, 0);
  const totalMax      = user.marks.reduce((s, m) => s + m.max,   0);
  const percentage    = Math.round((totalObtained / totalMax) * 100);

  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">📝 Marks & Results</h2>
          <p className="panel-sub">{user.semester} · {user.branch}</p>
        </div>
        <div className="panel-overall" style={{ background: "#eff6ff", borderColor: "#93c5fd" }}>
          <span style={{ color: "#1d4ed8", fontSize: 22, fontWeight: 700 }}>CGPA {user.cgpa}</span>
          <span style={{ color: "#1d4ed8", fontSize: 11 }}>{percentage}% overall</span>
        </div>
      </div>

      {/* Summary */}
      <div className="att-summary">
        <div className="att-sum-card blue">
          <span>{totalObtained}</span><p>Total Marks</p>
        </div>
        <div className="att-sum-card green">
          <span>{totalMax}</span><p>Maximum</p>
        </div>
        <div className="att-sum-card gold">
          <span>{user.cgpa}</span><p>CGPA</p>
        </div>
      </div>

      {/* Subject marks table */}
      <div className="marks-table-wrap">
        <table className="marks-table">
          <thead>
            <tr>
              <th>Subject</th>
              <th>Mid (30)</th>
              <th>End (80)</th>
              <th>Total (110)</th>
              <th>Grade</th>
            </tr>
          </thead>
          <tbody>
            {user.marks.map((m, i) => {
              const gc = GRADE_COLOR[m.grade] || GRADE_COLOR["B+"];
              const pct = Math.round((m.total / m.max) * 100);
              return (
                <tr key={i}>
                  <td className="marks-subject">{m.subject}</td>
                  <td className="marks-score">{m.mid}</td>
                  <td className="marks-score">{m.end}</td>
                  <td>
                    <div className="marks-total-cell">
                      <span className="marks-total">{m.total}</span>
                      <div className="marks-mini-bar">
                        <div style={{ width: `${pct}%`, background: "#1a3fc4", height:"100%", borderRadius:3 }}></div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="grade-badge" style={{ background: gc.bg, color: gc.text, borderColor: gc.border }}>
                      {m.grade}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Grade Legend */}
      <div className="grade-legend">
        <p>Grade Scale:</p>
        {Object.entries(GRADE_COLOR).map(([g, c]) => (
          <span key={g} style={{ background: c.bg, color: c.text, borderColor: c.border }}>{g}</span>
        ))}
      </div>
      <p className="panel-note">* O = Outstanding (≥90%) · A+ = Excellent (≥80%) · A = Very Good (≥70%)</p>
    </div>
  );
}

export default Marks;