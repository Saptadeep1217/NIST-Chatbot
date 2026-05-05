import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import Sidebar           from "./Sidebar";
import Attendance        from "./Attendance";
import Marks             from "./Marks";
import Notifications     from "./Notifications";
import Profile           from "./Profile";
import OperatorDashboard from "./OperatorDashboard";
import { ChatApp }       from "../App";
import "./Dashboard.css";

function Dashboard() {
  const { user, isOperator } = useAuth();
  const [activePanel, setActivePanel] = useState("chat");

  // Operator gets their own dashboard
  if (isOperator) return <OperatorDashboard />;

  const unreadCount = user.notifications
    ? user.notifications.filter(n => !n.read).length
    : 0;

  const renderPanel = () => {
    switch (activePanel) {
      case "chat":          return <ChatApp embeddedUser={user} />;
      case "attendance":    return <Attendance />;
      case "marks":         return <Marks />;
      case "notifications": return <Notifications />;
      case "profile":       return <Profile />;
      default:              return <ChatApp embeddedUser={user} />;
    }
  };

  return (
    <div className="dashboard">
      <Sidebar
        active={activePanel}
        onNav={setActivePanel}
        unreadCount={unreadCount}
      />
      <main className="dashboard-main">
        {renderPanel()}
      </main>
    </div>
  );
}

export default Dashboard;
