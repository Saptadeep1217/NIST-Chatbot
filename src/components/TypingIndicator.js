import React from "react";
import nistLogo from "../nist-logo.png";

function TypingIndicator() {
  return (
    <div className="typing-indicator">
      <div className="typing-avatar">
        <img src={nistLogo} alt="NIST" className="avatar-logo-img" />
      </div>
      <div className="typing-bubble">
        <span></span>
        <span></span>
        <span></span>
      </div>
    </div>
  );
}

export default TypingIndicator;
