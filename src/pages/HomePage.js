import React, { useState, useEffect } from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  PointElement,
  LineElement,
  CategoryScale,
  LinearScale,
  Filler, // ✅ Needed for fill
} from "chart.js";
import Layout from "../components/Layout";
import "../index.css";

// Register Chart.js modules
ChartJS.register(
  Title,
  Tooltip,
  Legend,
  PointElement,
  LineElement,
  CategoryScale,
  LinearScale,
  Filler
);

// 🔹 Utility: Get ISO week number
function getWeekNumber(d = new Date()) {
  d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
}

// 🔹 Utility: Get date range of the current week
function getWeekRange(date = new Date()) {
  const curr = new Date(date);
  const first = curr.getDate() - curr.getDay() + 1; // Monday
  const last = first + 6; // Sunday
  const firstDay = new Date(curr.setDate(first));
  const lastDay = new Date(curr.setDate(last));
  const options = { month: "short", day: "numeric" };
  return `${firstDay.toLocaleDateString("en-US", options)} Mon - ${lastDay.toLocaleDateString("en-US", options)} Sun`;
}

const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function HomePage() {
  // 🔹 State
  const [streak, setStreak] = useState(() =>
    parseInt(localStorage.getItem("streak") || "0", 10)
  );
  const [points, setPoints] = useState(() =>
    parseInt(localStorage.getItem("points") || "0", 10)
  );
  const [time, setTime] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState("work");
  const [sessions, setSessions] = useState(() =>
    JSON.parse(localStorage.getItem("sessions") || "[]")
  );
  const [mood, setMood] = useState(localStorage.getItem("mood") || "🙂");
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");
  const [suggestion, setSuggestion] = useState("");
  const [weeklyScore, setWeeklyScore] = useState(() =>
    parseInt(localStorage.getItem("weeklyScore") || "0", 10)
  );
  const [currentWeek, setCurrentWeek] = useState(getWeekNumber());

  // 🔹 Toggle theme
  useEffect(() => {
    document.body.classList.toggle("dark-theme", theme === "dark");
    localStorage.setItem("theme", theme);
  }, [theme]);

  function toggleTheme() {
    setTheme(theme === "light" ? "dark" : "light");
  }

  // 🔹 Update streak + points
  function updateStreakAndPoints(pointsToAdd = 2) {
    let newStreak = parseInt(localStorage.getItem("streak") || "0", 10);
    let newPoints = parseInt(localStorage.getItem("points") || "0", 10);
    const today = new Date().toDateString();
    const lastDay = localStorage.getItem("lastDay");

    if (lastDay !== today) {
      newStreak += 1;
      localStorage.setItem("lastDay", today);
      localStorage.setItem("streak", newStreak.toString());
    }

    newPoints += pointsToAdd;
    localStorage.setItem("points", newPoints.toString());

    setStreak(newStreak);
    setPoints(newPoints);
  }

  // 🔹 Update daily % completion
  function updateDailyTaskCompletion(percentage) {
    const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
    let dailyTasksStatus = JSON.parse(localStorage.getItem("dailyTasksStatus") || "{}");
    dailyTasksStatus[today] = percentage;
    localStorage.setItem("dailyTasksStatus", JSON.stringify(dailyTasksStatus));
  }

  // 🔹 Timer
  useEffect(() => {
    let timer;
    if (isRunning) {
      timer = setInterval(() => {
        setTime((t) => {
          if (t <= 1) {
            const newSessions = [
              ...sessions,
              { mode, timestamp: Date.now(), duration: mode === "work" ? 25 : 5 },
            ];
            setSessions(newSessions);
            localStorage.setItem("sessions", JSON.stringify(newSessions));

            if (mode === "work") {
              updateStreakAndPoints(5);
              const today = new Date().toISOString().slice(0, 10);
              let dailyTasksStatus = JSON.parse(localStorage.getItem("dailyTasksStatus") || "{}");
              const prev = dailyTasksStatus[today] || 0;
              const newCompletion = Math.min(prev + 20, 100);
              updateDailyTaskCompletion(newCompletion);
            }

            return mode === "work" ? (setMode("break"), 5 * 60) : (setMode("work"), 25 * 60);
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isRunning, mode, sessions]);

  // 🔹 Suggestion logic
  useEffect(() => {
    if (sessions.length === 0) {
      setSuggestion("Start your first session today! 💪");
    } else {
      const lastSession = sessions[sessions.length - 1];
      if (lastSession.mode === "work" && time < 300) {
        setSuggestion("⚡ Great job! Take a 5-min break to recharge.");
      } else if (lastSession.mode === "break" && time < 60) {
        setSuggestion("🚀 Break ending soon. Get ready to focus again!");
      } else {
        setSuggestion("Stay consistent! 💪");
      }
    }
  }, [time, sessions]);

  // 🔹 Weekly stats
  const today = new Date();
  const thisWeekNum = getWeekNumber(today);

  useEffect(() => {
    if (thisWeekNum !== currentWeek) {
      const archive = JSON.parse(localStorage.getItem("weekArchive") || "[]");
      archive.push({ weekRange: getWeekRange(today), score: weeklyScore });
      localStorage.setItem("weekArchive", JSON.stringify(archive));
      setCurrentWeek(thisWeekNum);
      setWeeklyScore(0);
      localStorage.setItem("weeklyScore", "0");
    }
  }, [thisWeekNum]);

  let dailyTasksStatus = JSON.parse(localStorage.getItem("dailyTasksStatus") || "{}");
  const tasksCompletedArr = weekDays.map((_, i) => {
    const monday = new Date(today);
    monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
    const dayDate = new Date(monday);
    dayDate.setDate(monday.getDate() + i);
    const dayStr = dayDate.toISOString().slice(0, 10);
    return dailyTasksStatus[dayStr] || 0;
  });

  const weekScore = Math.round(tasksCompletedArr.reduce((a, b) => a + b, 0) / 7);

  useEffect(() => {
    setWeeklyScore(weekScore);
    localStorage.setItem("weeklyScore", weekScore.toString());
  }, [weekScore]);

  // 🔹 Line Chart config
  const lineData = {
    labels: weekDays,
    datasets: [
      {
        label: "Daily Task Completion (%)",
        data: tasksCompletedArr,
        borderColor: "#4f46e5",
        pointBackgroundColor: "#22c55e",
        borderWidth: 3,
        pointRadius: 5,
        tension: 0.3,
        fill: true,
        backgroundColor: "rgba(79,70,229,0.1)",
      },
    ],
  };

  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: "bottom" } },
    layout: { padding: { right: 20, left: 20 } },
    scales: { y: { beginAtZero: true, max: 100 }, x: { ticks: { autoSkip: false } } },
  };

  // 🔹 Format time (mm:ss)
  function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = String(seconds % 60).padStart(2, "0");
    return `${m}:${s}`;
  }

  return (
    <Layout streak={streak} points={points} theme={theme} toggleTheme={toggleTheme} weeklyScore={weeklyScore}>
      <h1 style={{ textAlign: "center", marginBottom: "20px", fontFamily: "'Edwardian Script ITC', cursive", fontSize: "36px" }}>
        Your focus, Your progress, Your day ⭐
      </h1>

      <div className="homepage-grid">
        {/* Left Panel */}
        <div className="homepage-left">
          <h2 style={{ marginBottom: "14px", textAlign: "center" }}>
            {mode === "work" ? "Work Session" : "Break Time"}
          </h2>
          <div className="timer-display-custom">{formatTime(time)}</div>

          <div style={{ display: "flex", justifyContent: "center", gap: "10px", marginBottom: "10px" }}>
            <button className="btn btn-green" onClick={() => setIsRunning(true)}>Start</button>
            <button className="btn btn-red" onClick={() => setIsRunning(false)}>Stop</button>
            <button
              className="btn btn-indigo"
              onClick={() => {
                setIsRunning(false);
                setMode("work");
                setTime(25 * 60);
              }}
            >
              Reset
            </button>
          </div>

          {/* Mood */}
          <div style={{ textAlign: "center", marginBottom: "14px" }}>
            <h3>Mood Today: {mood}</h3>
            {["😃", "🙂", "😐", "😞", "😡"].map((m) => (
              <button
                key={m}
                style={{ fontSize: "1.5rem", margin: "0 5px" }}
                onClick={() => {
                  setMood(m);
                  localStorage.setItem("mood", m);
                }}
              >
                {m}
              </button>
            ))}
          </div>

          <div className="suggestion-box" style={{ textAlign: "center", marginTop: "12px" }}>
            <strong>💡 Suggestion:</strong> {suggestion}
          </div>
        </div>

        {/* Right Panel */}
        <div className="homepage-right">
          <h3 style={{ textAlign: "center", marginBottom: "16px" }}>Weekly Progress</h3>
          <div className="chart-wrapper" style={{ width: "100%", height: "350px" }}>
            <Line data={lineData} options={lineOptions} />
          </div>
        </div>
      </div>
    </Layout>
  );
}
