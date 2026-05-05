import React from "react";
import nistLogo from "../nist-logo.png";

function WelcomeScreen({ cards, onCardClick, user }) {
  return (
    <div className="welcome">
      <div className="welcome-logo-wrap">
        <div className="welcome-logo">
          <img src={nistLogo} alt="NIST University" className="welcome-logo-img" />
        </div>
        <div className="welcome-logo-ring"></div>
      </div>

      <p className="welcome-university-name">NIST University · Berhampur</p>

      <h2>
        {user
          ? <>Welcome back, <span>{user.name.split(" ")[0]}</span>!</>
          : <>Welcome to the <span>University</span> Assistant</>
        }
      </h2>

      <div className="welcome-divider"></div>

      {user ? (
        <p>
          You're in <strong>{user.branch}</strong> · {user.semester} · CGPA <strong>{user.cgpa}</strong>.
          Ask me anything about NIST University or your academics!
        </p>
      ) : (
        <p>
          Your guide for everything about NIST University —
          admissions, faculty, fees, placements, hostel, exams and more.
          Ask me anything!
        </p>
      )}

      <div className="welcome-cards">
        {cards.map(card => (
          <button
            key={card.text}
            className="welcome-card"
            onClick={() => onCardClick(card.query)}
          >
            <span className="card-icon">{card.icon}</span>
            {card.text}
          </button>
        ))}

        {user && (
          <>
            <button className="welcome-card welcome-card-personal"
              onClick={() => onCardClick("What is my current attendance percentage in all subjects?")}>
              <span className="card-icon">📊</span>
              My Attendance Status
            </button>
            <button className="welcome-card welcome-card-personal"
              onClick={() => onCardClick("Show me my marks and grade summary this semester")}>
              <span className="card-icon">📝</span>
              My Marks Summary
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default WelcomeScreen;