import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";

const TYPE_CONFIG = {
  exam:   { icon:"📝", color:"#1d4ed8", bg:"#eff6ff", border:"#93c5fd", label:"Exam"         },
  fee:    { icon:"💳", color:"#b8860b", bg:"#fffbeb", border:"#fde68a", label:"Fee"           },
  notice: { icon:"📢", color:"#7e22ce", bg:"#fdf4ff", border:"#d8b4fe", label:"Notice"        },
  event:  { icon:"🎉", color:"#15803d", bg:"#f0fdf4", border:"#86efac", label:"Event"         },
};

function Notifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState(user.notifications);
  const [filter, setFilter] = useState("all");

  const markRead = (id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };
  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const unread   = notifications.filter(n => !n.read).length;
  const filtered = filter === "all"
    ? notifications
    : filter === "unread"
    ? notifications.filter(n => !n.read)
    : notifications.filter(n => n.type === filter);

  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">🔔 Notifications</h2>
          <p className="panel-sub">{unread} unread · {notifications.length} total</p>
        </div>
        {unread > 0 && (
          <button className="mark-all-btn" onClick={markAllRead}>Mark all read</button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="notif-filters">
        {["all","unread","exam","fee","notice","event"].map(f => (
          <button
            key={f}
            className={`notif-filter-btn ${filter === f ? "active" : ""}`}
            onClick={() => setFilter(f)}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
            {f === "unread" && unread > 0 && <span className="notif-count">{unread}</span>}
          </button>
        ))}
      </div>

      {/* Notification List */}
      <div className="notif-list">
        {filtered.length === 0
          ? <div className="notif-empty">🎉 No notifications here!</div>
          : filtered.map(n => {
              const cfg = TYPE_CONFIG[n.type] || TYPE_CONFIG.notice;
              return (
                <div
                  key={n.id}
                  className={`notif-card ${!n.read ? "unread" : ""}`}
                  style={{ borderLeftColor: cfg.color }}
                  onClick={() => markRead(n.id)}
                >
                  <div className="notif-icon" style={{ background: cfg.bg, color: cfg.color }}>
                    {cfg.icon}
                  </div>
                  <div className="notif-content">
                    <div className="notif-top">
                      <p className="notif-title">{n.title}</p>
                      <div className="notif-meta">
                        <span className="notif-type-badge" style={{ background: cfg.bg, color: cfg.color, borderColor: cfg.border }}>
                          {cfg.label}
                        </span>
                        {!n.read && <span className="notif-dot"></span>}
                      </div>
                    </div>
                    <p className="notif-msg">{n.msg}</p>
                    <p className="notif-time">{n.time}</p>
                  </div>
                </div>
              );
            })
        }
      </div>
    </div>
  );
}

export default Notifications;