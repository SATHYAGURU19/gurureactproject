import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import "../index.css";

export default function Layout({ children, theme, toggleTheme }) {
  const location = useLocation();

  const [streak, setStreak] = useState(0);
  const [points, setPoints] = useState(0);
  const [weeklyScore, setWeeklyScore] = useState(0);

  // 🔹 Sync streak, points, weeklyScore from localStorage
  useEffect(() => {
    function syncData() {
      setStreak(parseInt(localStorage.getItem("streak") || "0", 10));
      setPoints(parseInt(localStorage.getItem("points") || "0", 10));
      setWeeklyScore(parseInt(localStorage.getItem("weeklyScore") || "0", 10));
    }

    syncData(); // initial load
    const interval = setInterval(syncData, 1000); // update every 1s

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="app-container">
      {/* Sidebar */}
      <nav className="sidebar">
        <h2>Productivity</h2>
        <Link className={location.pathname === "/" ? "active" : ""} to="/">
          Home
        </Link>
        <Link
          className={location.pathname === "/tasks" ? "active" : ""}
          to="/tasks"
        >
          Daily Tasks
        </Link>
        <Link
          className={location.pathname === "/calendar" ? "active" : ""}
          to="/calendar"
        >
          Calendar
        </Link>
        <Link
          className={location.pathname === "/notes" ? "active" : ""}
          to="/notes"
        >
          Notes
        </Link>
      </nav>

      {/* 🔹 Top Navigation */}
      <header className="topnav">
        <button className="btn" onClick={toggleTheme}>
          Toggle {theme === "light" ? "Dark" : "Light"} Mode
        </button>
        <div style={{ flex: 1 }} />
        <div>🔥 Streak: {streak}</div>
        <div>⭐ Points: {points}</div>
        <div>✅ Weekly Progress: {weeklyScore}/100</div>
      </header>

      {/* Page Content */}
      <main className="main-content">{children}</main>
    </div>
  );
}