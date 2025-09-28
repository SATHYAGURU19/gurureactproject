import React, { useState, useEffect } from "react";
import Layout from "../components/Layout";
import "../index.css";

export default function DailyTasksPage() {
  const [tasks, setTasks] = useState(() =>
    JSON.parse(localStorage.getItem("tasks") || "[]")
  );
  const [newTask, setNewTask] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [category, setCategory] = useState("General");
  const [reminder, setReminder] = useState("");
  const [frequency, setFrequency] = useState("Daily");
  const [streak, setStreak] = useState(
    parseInt(localStorage.getItem("streak") || "0", 10)
  );
  const [points, setPoints] = useState(
    parseInt(localStorage.getItem("points") || "0", 10)
  );
  const [weeklyScore, setWeeklyScore] = useState(
    parseInt(localStorage.getItem("weeklyScore") || "0", 10)
  );
  const [progress, setProgress] = useState(0);

  const categories = [
    "Habits",
    "Work",
    "Study",
    "Health",
    "Personal",
    "General",
  ];
  const frequencies = ["Daily", "Weekly", "Monthly", "Yearly"];

  // Save tasks to localStorage & update progress
  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
    calculateProgress();
  }, [tasks]);

  // Request notifications and check reminders every second
  useEffect(() => {
    if ("Notification" in window) Notification.requestPermission();

    const interval = setInterval(() => {
      const now = new Date();
      const currentTime = now.toTimeString().slice(0, 5); // "HH:MM"

      tasks.forEach((task) => {
        if (
          task.reminderTime === currentTime &&
          !task.completed &&
          !task.notified &&
          Notification.permission === "granted"
        ) {
          // Browser notification
          new Notification("⏰ Task Reminder", {
            body: `Don't forget: ${task.text}`,
            requireInteraction: true,
          });

          // Mark as notified so it doesn't repeat
          const updatedTasks = tasks.map((t) =>
            t.id === task.id ? { ...t, notified: true } : t
          );
          setTasks(updatedTasks);
        }
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [tasks]);

  function addTask() {
    if (!newTask.trim()) return;
    const task = {
      id: Date.now(),
      text: newTask,
      completed: false,
      priority,
      category,
      reminderTime: reminder || null,
      frequency,
      notified: false, // track if notification sent
    };
    setTasks([...tasks, task]);
    setNewTask("");
    setReminder("");
    setFrequency("Daily");
  }

  function toggleTask(id) {
    setTasks(
      tasks.map((t) => {
        if (t.id === id) {
          const updated = { ...t, completed: !t.completed };
          updateProgress(updated);
          return updated;
        }
        return t;
      })
    );
  }

  function deleteTask(id) {
    setTasks(tasks.filter((t) => t.id !== id));
  }

  function updateProgress(task) {
    let points = parseInt(localStorage.getItem("points") || "0", 10);
    let streak = parseInt(localStorage.getItem("streak") || "0", 10);
    let dailyTasksStatus = JSON.parse(
      localStorage.getItem("dailyTasksStatus") || "{}"
    );

    const today = new Date().toISOString().slice(0, 10);
    const weight =
      task.frequency === "Daily"
        ? 10
        : task.frequency === "Weekly"
        ? 20
        : task.frequency === "Monthly"
        ? 30
        : 50;

    if (task.completed) {
      points += weight;
      localStorage.setItem("points", points.toString());
      setPoints(points);

      if (task.frequency === "Daily") {
        const lastDay = localStorage.getItem("lastDay");
        if (lastDay !== today) {
          streak += 1;
          localStorage.setItem("lastDay", today);
          localStorage.setItem("streak", streak.toString());
          setStreak(streak);
        }
      }

      const prev = dailyTasksStatus[today] || 0;
      dailyTasksStatus[today] = Math.min(prev + weight, 100);
      localStorage.setItem(
        "dailyTasksStatus",
        JSON.stringify(dailyTasksStatus)
      );

      const total =
        Object.values(dailyTasksStatus).reduce((a, b) => a + b, 0) || 0;
      const avg = Math.round(total / 7);
      localStorage.setItem("weeklyScore", avg.toString());
      setWeeklyScore(avg);
    }
    calculateProgress();
  }

  function calculateProgress() {
    if (tasks.length === 0) {
      setProgress(0);
      return;
    }
    const completed = tasks.filter((t) => t.completed).length;
    const total = tasks.length;
    const percentage = Math.round((completed / total) * 100);
    setProgress(percentage);

    const today = new Date().toISOString().slice(0, 10);
    let dailyTasksStatus = JSON.parse(
      localStorage.getItem("dailyTasksStatus") || "{}"
    );
    dailyTasksStatus[today] = percentage;
    localStorage.setItem("dailyTasksStatus", JSON.stringify(dailyTasksStatus));
  }

  const tasksByCategory = {};
  categories.forEach((cat) => {
    const catTasks = tasks.filter((t) => t.category === cat);
    if (catTasks.length > 0) tasksByCategory[cat] = catTasks;
  });

  return (
    <Layout>
      <h1
        style={{
          textAlign: "center",
          marginBottom: "20px",
          fontFamily: "'Edwardian Script ITC', cursive",
          fontSize: "36px",
        }}
      >
        Turn today’s plans into progress—stay consistent, stay ahead📝
      </h1>

      <div style={{ margin: "20px 0" }}>
        <h3>Today's Progress: {progress}%</h3>
        <div
          style={{
            background: "#e5e7eb",
            borderRadius: "10px",
            overflow: "hidden",
            height: "20px",
          }}
        >
          <div
            style={{
              width: `${progress}%`,
              background:
                progress < 40
                  ? "#ef4444"
                  : progress < 70
                  ? "#f59e0b"
                  : "#22c55e",
              height: "100%",
              transition: "width 0.3s ease",
            }}
          />
        </div>
      </div>
      <div className="task-input-container">
        <input
          type="text"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          placeholder="Enter a task..."
        />

        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select
          value={frequency}
          onChange={(e) => setFrequency(e.target.value)}
        >
          {frequencies.map((f) => (
            <option key={f}>{f}</option>
          ))}
        </select>
        <input
          type="time"
          value={reminder}
          onChange={(e) => setReminder(e.target.value)}
        />
        <button className="btn btn-green" onClick={addTask}>
          Add
        </button>
      </div>
      <div className="categories-container">
        {Object.keys(tasksByCategory).map((cat) => (
          <div key={cat} className="category-box">
            <h3>{cat}</h3>
            <ul className="task-list">
              {tasksByCategory[cat].map((task) => (
                <li key={task.id} className={task.completed ? "completed" : ""}>
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTask(task.id)}
                  />
                  <span
                    style={{
                      fontWeight: task.priority === "High" ? "bold" : "normal",
                      color:
                        task.priority === "High"
                          ? "#ef4444"
                          : task.priority === "Medium"
                          ? "#f97316"
                          : "#22c55e",
                      textDecoration: task.completed ? "line-through" : "none",
                    }}
                  >
                    {task.text} ({task.frequency}){" "}
                    {task.reminderTime && <small>⏰ {task.reminderTime}</small>}
                  </span>
                  <button
                    className="btn btn-red btn-small"
                    onClick={() => deleteTask(task.id)}
                  >
                    ❌
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Layout>
  );
}