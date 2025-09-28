import React, { useState, useEffect } from "react";
import Layout from "../components/Layout";
import "../index.css";

export default function CalendarPage() {
  const [selectedDate, setSelectedDate] = useState(new Date().toDateString());
  const [tasksByDate, setTasksByDate] = useState(() =>
    JSON.parse(localStorage.getItem("tasksByDate") || "{}")
  );
  const [newTask, setNewTask] = useState("");
  const [taskTime, setTaskTime] = useState("09:00"); // default time
  const [activeReminder, setActiveReminder] = useState(null); // current in-app reminder

  // Request Notification permission on mount
  useEffect(() => {
    if ("Notification" in window && Notification.permission !== "granted") {
      Notification.requestPermission();
    }
  }, []);

  // Save tasks to localStorage
  useEffect(() => {
    localStorage.setItem("tasksByDate", JSON.stringify(tasksByDate));
  }, [tasksByDate]);

  // Tasks for selected date
  const tasks = tasksByDate[selectedDate] || [];

  // Add task
  function addTask() {
    if (!newTask.trim()) return;
    const task = {
      id: Date.now(),
      text: newTask,
      completed: false,
      time: taskTime,
      notified: false, // track if reminder was shown
    };
    const updatedTasks = [...tasks, task];
    setTasksByDate({ ...tasksByDate, [selectedDate]: updatedTasks });
    setNewTask("");
    setTaskTime("09:00");
  }

  // Toggle task completion
  function toggleTask(id) {
    const updatedTasks = tasks.map((task) =>
      task.id === id ? { ...task, completed: !task.completed } : task
    );
    setTasksByDate({ ...tasksByDate, [selectedDate]: updatedTasks });
  }

  // Delete task
  function deleteTask(id) {
    const updatedTasks = tasks.filter((task) => task.id !== id);
    setTasksByDate({ ...tasksByDate, [selectedDate]: updatedTasks });
  }

  // Generate calendar grid
  function generateCalendar() {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    let days = [];
    for (let i = 0; i < firstDay; i++) days.push(null);
    for (let d = 1; d <= daysInMonth; d++) days.push(d);
    return days;
  }

  const days = generateCalendar();

  // Reminder check every second
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const nowHour = now.getHours();
      const nowMinute = now.getMinutes();

      const todaysTasks = tasksByDate[selectedDate] || [];
      todaysTasks.forEach((task) => {
        if (task.completed || task.notified) return;

        const [taskHour, taskMinute] = task.time.split(":").map(Number);

        if (taskHour === nowHour && taskMinute === nowMinute) {
          // Trigger in-app reminder
          setActiveReminder(task);

          // Trigger browser notification
          if (
            "Notification" in window &&
            Notification.permission === "granted"
          ) {
            new Notification("Reminder", {
              body: `Please note: ${task.text} at ${task.time}`,
              requireInteraction: true,
            });
          }

          // Mark task as notified to avoid repeating
          task.notified = true;
          setTasksByDate({ ...tasksByDate, [selectedDate]: todaysTasks });
        }
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [tasksByDate, selectedDate]);

  // Snooze reminder
  const snoozeReminder = () => {
    if (!activeReminder) return;
    const snoozeTime = new Date();
    const [hour, minute] = activeReminder.time.split(":").map(Number);
    snoozeTime.setHours(hour);
    snoozeTime.setMinutes(minute + 60); // +1 hour
    const newHour = snoozeTime.getHours().toString().padStart(2, "0");
    const newMinute = snoozeTime.getMinutes().toString().padStart(2, "0");

    // Update task time and reset notified
    const todaysTasks = tasksByDate[selectedDate] || [];
    const updatedTasks = todaysTasks.map((t) =>
      t.id === activeReminder.id
        ? { ...t, time: `${newHour}:${newMinute}`, notified: false }
        : t
    );
    setTasksByDate({ ...tasksByDate, [selectedDate]: updatedTasks });
    setActiveReminder(null);
  };

  // Stop reminder
  const stopReminder = () => {
    setActiveReminder(null);
  };

  return (
    <Layout>
      {/* Calendar */}

      <h1
        style={{
          textAlign: "center",
          marginBottom: "20px",
          fontFamily: "'Edwardian Script ITC', cursive",
          fontSize: "36px",
        }}
      >
        All your events in one place—never miss what matters📅
      </h1>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(7, 1fr)",
          gap: "5px",
          marginBottom: "20px",
        }}
      >
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div
            key={d}
            style={{ textAlign: "center", fontWeight: "bold", padding: "5px" }}
          >
            {d}
          </div>
        ))}
        {days.map((d, idx) => {
          if (d === null) return <div key={idx}></div>;

          const dateStr = new Date(
            new Date().getFullYear(),
            new Date().getMonth(),
            d
          ).toDateString();

          const isSelected = dateStr === selectedDate;
          const hasTasks = tasksByDate[dateStr]?.length > 0;

          return (
            <div
              key={d}
              onClick={() => setSelectedDate(dateStr)}
              style={{
                padding: "10px",
                textAlign: "center",
                borderRadius: "8px",
                cursor: "pointer",
                background: isSelected
                  ? "#4f46e5"
                  : hasTasks
                  ? "#e0f2fe"
                  : "#f3f4f6",
                color: isSelected ? "#fff" : "#000",
              }}
            >
              {d}
            </div>
          );
        })}
      </div>

      {/* Selected Date & Events */}
      <h2>Events to note on {selectedDate}</h2>

      {/* Add Event */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "15px" }}>
        <input
          type="text"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          placeholder="Enter an event..."
          style={{ flex: 1, padding: "10px" }}
        />
        <input
          type="time"
          value={taskTime}
          onChange={(e) => setTaskTime(e.target.value)}
          style={{ padding: "10px" }}
        />
        <button className="btn btn-green" onClick={addTask}>
          Add
        </button>
      </div>

      {/* Event List */}
      <ul className="task-list">
        {tasks.map((task) => (
          <li key={task.id} className={task.completed ? "completed" : ""}>
            <div
              className="task-text"
              style={{
                textDecoration: task.completed ? "line-through" : "none",
              }}
            >
              {task.text} <small>({task.time})</small>
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <button
                className="btn btn-indigo"
                onClick={() => toggleTask(task.id)}
              >
                {task.completed ? "Undo" : "Done"}
              </button>
              <button
                className="btn btn-red"
                onClick={() => deleteTask(task.id)}
              >
                ❌
              </button>
            </div>
          </li>
        ))}
      </ul>

      {/* In-app Reminder Modal */}
      {activeReminder && (
        <div
          style={{
            position: "fixed",
            top: "20%",
            left: "50%",
            transform: "translateX(-50%)",
            background: "#fff",
            padding: "20px",
            border: "2px solid #4f46e5",
            borderRadius: "10px",
            zIndex: 1000,
            width: "300px",
            textAlign: "center",
            boxShadow: "0 4px 8px rgba(0,0,0,0.2)",
          }}
        >
          <h3>Reminder!</h3>
          <p>{activeReminder.text}</p>
          <p>
            <strong>Time: {activeReminder.time}</strong>
          </p>
          <div
            style={{
              display: "flex",
              justifyContent: "space-around",
              marginTop: "15px",
            }}
          >
            <button className="btn btn-red" onClick={stopReminder}>
              Stop
            </button>
            <button className="btn btn-yellow" onClick={snoozeReminder}>
              Snooze 1h
            </button>
          </div>
        </div>
      )}
    </Layout>
  );
}