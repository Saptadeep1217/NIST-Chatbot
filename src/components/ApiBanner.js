import React from "react";

function ApiBanner({ ollamaStatus, onRetry }) {

  if (ollamaStatus === "online") {
    return null;
  }

  if (ollamaStatus === "checking") {
    return null;
  }

  return (
    <div className="api-banner offline">
      <p className="banner-label">
        ⚠️ <strong>Ollama is not running!</strong> Follow these steps to start it:
      </p>
      <div className="banner-steps">
        <span>1️⃣ Make sure Ollama is installed from <strong>ollama.com</strong></span>
        <span>2️⃣ Open CMD and run: <code>ollama serve</code></span>
        <span>3️⃣ Click Retry once it starts</span>
      </div>
      <div className="banner-input-row" style={{ marginTop: "9px" }}>
        <button className="banner-activate-btn" onClick={onRetry}>
          🔄 Retry Connection
        </button>
      </div>
    </div>
  );
}

export default ApiBanner;