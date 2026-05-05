import React from "react";
import { useAuth } from "../context/AuthContext";
import nistLogo from "../nist-logo.png";

function InfoRow({ label, value }) {
  return (
    <div className="profile-info-row">
      <span className="profile-info-label">{label}</span>
      <span className="profile-info-value">{value}</span>
    </div>
  );
}

function Profile() {
  const { user, logout } = useAuth();

  const attPct = Math.round(
    user.attendance.reduce((s,a) => s + a.attended, 0) /
    user.attendance.reduce((s,a) => s + a.total, 0) * 100
  );

  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">👤 My Profile</h2>
          <p className="panel-sub">Student Information · {user.year}</p>
        </div>
      </div>

      {/* Profile Hero */}
      <div className="profile-hero">
        <div className="profile-avatar-large" style={{ background: user.color }}>
          {user.avatar}
        </div>
        <div className="profile-hero-info">
          <h3>{user.name}</h3>
          <p>{user.rollNo}</p>
          <p>{user.branch}</p>
          <p>{user.year} · {user.semester} · Section {user.section}</p>
        </div>
        <div className="profile-stats">
          <div className="profile-stat">
            <span>{user.cgpa}</span><p>CGPA</p>
          </div>
          <div className="profile-stat">
            <span>{attPct}%</span><p>Attendance</p>
          </div>
          <div className="profile-stat">
            <span>{user.marks.length}</span><p>Subjects</p>
          </div>
        </div>
      </div>

      {/* Info Sections */}
      <div className="profile-sections">
        <div className="profile-section">
          <h4 className="profile-section-title">📋 Personal Information</h4>
          <InfoRow label="Full Name"     value={user.name}       />
          <InfoRow label="Date of Birth" value={user.dob}        />
          <InfoRow label="Blood Group"   value={user.bloodGroup} />
          <InfoRow label="Address"       value={user.address}    />
        </div>

        <div className="profile-section">
          <h4 className="profile-section-title">🎓 Academic Information</h4>
          <InfoRow label="Roll Number" value={user.rollNo}   />
          <InfoRow label="Branch"      value={user.branch}   />
          <InfoRow label="Year"        value={user.year}     />
          <InfoRow label="Semester"    value={user.semester} />
          <InfoRow label="Section"     value={user.section}  />
          <InfoRow label="CGPA"        value={user.cgpa}     />
        </div>

        <div className="profile-section">
          <h4 className="profile-section-title">📞 Contact Information</h4>
          <InfoRow label="Email"   value={user.email} />
          <InfoRow label="Phone"   value={user.phone} />
        </div>

        <div className="profile-section">
          <h4 className="profile-section-title">👨‍👩‍👦 Parent Information</h4>
          <InfoRow label="Father's Name" value={user.fatherName} />
          <InfoRow label="Mother's Name" value={user.motherName} />
        </div>
      </div>

      {/* University Info */}
      <div className="profile-university">
        <img src={nistLogo} alt="NIST" />
        <div>
          <p><strong>NIST University</strong></p>
          <p>Institute Park, Pallur Hills, Berhampur, Odisha - 761008</p>
          <p>📞 0680-3925403 · ✉️ hello@nist.edu · 🌐 www.nist.edu</p>
        </div>
      </div>

      <button className="profile-logout-btn" onClick={logout}>
        🚪 Logout from Portal
      </button>
    </div>
  );
}

export default Profile;