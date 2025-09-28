import React from "react";
import Layout from "../components/Layout";
import "../index.css";

export default function WeeklyProgressArchive() {
  const weeklyArchive = JSON.parse(localStorage.getItem("weekArchive") || "[]");

  function getMotivation(score) {
    if (score >= 80) return "🔥 Excellent! You're unstoppable!";
    if (score >= 60) return "💪 Great consistency! Keep building momentum.";
    if (score >= 40) return "⚡ Good effort. Try pushing a little more.";
    return "🌱 Every step counts. Stay disciplined!";
  }

  return (
    <Layout>
      <h1 style={{ textAlign: "center", marginBottom: "16px" }}>
        Past Weekly Progress
      </h1>
      <ul style={{ maxWidth: 480, margin: "0 auto", padding: 0 }}>
        {weeklyArchive.length === 0 ? (
          <li>No past weeks recorded.</li>
        ) : (
          weeklyArchive.map((week, i) => (
            <li
              key={i}
              style={{
                marginBottom: 12,
                padding: 12,
                borderRadius: 8,
                background: "#f7fafc",
                border: "1px solid #e5e7eb",
              }}
            >
              <strong>
                {week.weekRange}-Score-{week.score}
              </strong>
              <br />
              <span style={{ color: "#4f46e5" }}>
                {getMotivation(week.score)}
              </span>
            </li>
          ))
        )}
      </ul>
    </Layout>
  );
}