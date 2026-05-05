import React from "react";
import nistLogo from "../nist-logo.png";

// ── formatText lives HERE — not in App.js ──
// This breaks the circular import: App.js -> ChatMessage -> App.js
export function formatText(text) {
  if (!text) return "";
  return text
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g,     "<em>$1</em>")
    .replace(/^### (.*$)/gm,   "<h3>$1</h3>")
    .replace(/^## (.*$)/gm,    "<h3>$1</h3>")
    .replace(/^- (.*$)/gm,     "<li>$1</li>")
    .replace(/^\d+\. (.*$)/gm, "<li>$1</li>")
    .replace(/(<li>[\s\S]*?<\/li>)/g, m => `<ul>${m}</ul>`)
    .replace(/<\/ul>\s*<ul>/g, "")
    .split("\n\n")
    .map(p => {
      if (p.startsWith("<h3>") || p.startsWith("<ul>") || p.startsWith("<li>")) return p;
      const trimmed = p.replace(/\n/g, "<br/>");
      return trimmed ? `<p>${trimmed}</p>` : "";
    })
    .filter(Boolean)
    .join("");
}

function ChatMessage({ role, text, time, lang }) {
  return (
    <div className={`message ${role}`}>
      <div className="message-avatar">
        {role === "ai"
          ? <img src={nistLogo} alt="NIST" className="avatar-logo-img" />
          : "👤"}
      </div>
      <div className="message-content">
        <div
          className="message-bubble"
          {...(role === "ai"
            ? { dangerouslySetInnerHTML: { __html: formatText(text) } }
            : {}
          )}
        >
          {role === "user" ? text : undefined}
        </div>
        {time && (
          <p className="message-time">
            {time}
            {lang && lang !== "en" && (
              <span className="msg-lang-badge"> · 🌐</span>
            )}
          </p>
        )}
      </div>
    </div>
  );
}

export default ChatMessage;
