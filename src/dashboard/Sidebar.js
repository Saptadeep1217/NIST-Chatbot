import React from "react";
import { useAuth } from "../context/AuthContext";
import nistLogo from "../nist-logo.png";

const NAV_ITEMS = [
  { id: "chat",          icon: "🤖", label: "AI Assistant"   },
  { id: "attendance",    icon: "📊", label: "Attendance"      },
  { id: "marks",         icon: "📝", label: "Marks & Results" },
  { id: "notifications", icon: "🔔", label: "Notifications"   },
  { id: "profile",       icon: "👤", label: "My Profile"      },
];

function Sidebar({ active, onNav, unreadCount }) {
  const { user, logout } = useAuth();

  return (
    <aside className="sidebar">
      {/* Header */}
      <div className="sidebar-header">
        <img src={nistLogo} alt="NIST" className="sidebar-logo" />
        <div className="sidebar-brand">
          <span className="sidebar-brand-name">NIST University</span>
          <span className="sidebar-brand-sub">Student Portal</span>
        </div>
      </div>

      {/* Student Card */}
      <div className="sidebar-student-card">
        <div className="sidebar-avatar" style={{ background: user.color }}>
          {user.avatar}
        </div>
        <div className="sidebar-student-info">
          <p className="sidebar-student-name">{user.name}</p>
          <p className="sidebar-student-roll">{user.rollNo}</p>
          <p className="sidebar-student-branch">{user.branch.split(" ").slice(0,2).join(" ")}</p>
        </div>
      </div>

      {/* CGPA Badge */}
      <div className="sidebar-cgpa">
        <span className="cgpa-label">CGPA</span>
        <span className="cgpa-value">{user.cgpa}</span>
        <span className="cgpa-sem">{user.semester}</span>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {NAV_ITEMS.map(item => (
          <button
            key={item.id}
            className={`sidebar-nav-item ${active === item.id ? "active" : ""}`}
            onClick={() => onNav(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
            {item.id === "notifications" && unreadCount > 0 && (
              <span className="nav-badge">{unreadCount}</span>
            )}
          </button>
        ))}
      </nav>

      {/* Logout */}
      <button className="sidebar-logout" onClick={logout}>
        <span>🚪</span> Logout
      </button>
    </aside>
  );
}

export default Sidebar;