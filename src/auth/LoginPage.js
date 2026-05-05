import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { authenticateUser } from "../data/mockData";
import nistLogo from "../nist-logo.png";
import "./LoginPage.css";

function LoginPage() {
  const { login }               = useAuth();
  const [id, setId]             = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!id.trim())       { setError("Please enter your ID / Roll Number."); return; }
    if (!password.trim()) { setError("Please enter your Password.");         return; }

    setLoading(true);

    // Use setTimeout to allow React to render the spinner first
    setTimeout(() => {
      const result = authenticateUser(id, password);
      if (result) {
        login(result);
      } else {
        setError("Invalid ID or Password. Please try again.");
        setLoading(false);
      }
    }, 600);
  };

  const fillDemo = (uid, pass) => {
    setId(uid);
    setPassword(pass);
    setError("");
  };

  return (
    <div className="login-page">

      {/* Left Panel */}
      <div className="login-left">
        <div className="login-left-content">
          <img src={nistLogo} alt="NIST University" className="login-big-logo" />
          <h1>NIST University</h1>
          <p>National Institute of Science & Technology</p>
          <div className="login-divider"></div>
          <div className="login-features">
            <div className="login-feature"><span>🎓</span><p>Student Dashboard</p></div>
            <div className="login-feature"><span>📊</span><p>Attendance Tracker</p></div>
            <div className="login-feature"><span>📝</span><p>Marks & Results</p></div>
            <div className="login-feature"><span>🤖</span><p>AI University Assistant</p></div>
          </div>
          <p className="login-tagline">Pallur Hills, Berhampur, Odisha</p>
        </div>
      </div>

      {/* Right Panel */}
      <div className="login-right">
        <div className="login-box">
          <div className="login-box-header">
            <img src={nistLogo} alt="NIST" className="login-box-logo" />
            <h2>Portal Login</h2>
            <p>Student or Operator — sign in below</p>
          </div>

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            <div className="login-field">
              <label>Roll Number / Operator ID</label>
              <div className="login-input-wrap">
                <span className="login-input-icon">🎓</span>
                <input
                  type="text"
                  placeholder="e.g. 2101CS001 or ADMIN001"
                  value={id}
                  onChange={e => { setId(e.target.value); setError(""); }}
                  autoFocus
                />
              </div>
            </div>

            <div className="login-field">
              <label>Password</label>
              <div className="login-input-wrap">
                <span className="login-input-icon">🔒</span>
                <input
                  type={showPass ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={e => { setPassword(e.target.value); setError(""); }}
                />
                <button type="button" className="show-pass-btn"
                  onClick={() => setShowPass(p => !p)}>
                  {showPass ? "👁️" : "🙈"}
                </button>
              </div>
            </div>

            {error && <div className="login-error">⚠️ {error}</div>}

            <button className="login-btn" type="submit" disabled={loading}>
              {loading
                ? <span className="login-spinner"></span>
                : "Sign In →"
              }
            </button>
          </form>

          <div className="login-demo">
            <p>Quick Login:</p>
            <div className="demo-creds">
              <span onClick={() => fillDemo("2101CS001", "nist@2024")}>
                🎓 Student — 2101CS001 / nist@2024
              </span>
              <span onClick={() => fillDemo("2201EC042", "nist@2024")}>
                🎓 Student — 2201EC042 / nist@2024
              </span>
              <span onClick={() => fillDemo("ADMIN001", "nistadmin@2024")}
                style={{ borderColor:"#d4a017", color:"#b8860b" }}>
                ⚙️ Operator — ADMIN001 / nistadmin@2024
              </span>
            </div>
          </div>

          <p className="login-footer">
            © 2026 NIST University ·{" "}
            <a href="https://www.nist.edu" target="_blank" rel="noreferrer">
              www.nist.edu
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
