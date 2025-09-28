import React, { useState, useEffect } from "react";
import Layout from "../components/Layout";
import "../index.css";

export default function NotesPage() {
  const [notes, setNotes] = useState(() =>
    JSON.parse(localStorage.getItem("notes") || "[]")
  );
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [file, setFile] = useState(null);
  const [search, setSearch] = useState("");
  const [selectedNote, setSelectedNote] = useState(null);

  const [streak, setStreak] = useState(() =>
    parseInt(localStorage.getItem("streak") || "0", 10)
  );
  const [points, setPoints] = useState(() =>
    parseInt(localStorage.getItem("points") || "0", 10)
  );
  const [weeklyScore, setWeeklyScore] = useState(() =>
    parseInt(localStorage.getItem("weeklyScore") || "0", 10)
  );

  useEffect(() => {
    localStorage.setItem("notes", JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    const today = new Date();
    const weekDays = [0, 1, 2, 3, 4, 5, 6];
    const dailyTasksStatus = JSON.parse(
      localStorage.getItem("dailyTasksStatus") || "{}"
    );

    const monday = new Date(today);
    const day = monday.getDay() || 7;
    if (day !== 1) monday.setDate(monday.getDate() - (day - 1));

    let weekPercentages = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      const dateStr = date.toISOString().slice(0, 10);
      weekPercentages.push(dailyTasksStatus[dateStr] || 0);
    }

    const score = Math.round(weekPercentages.reduce((a, b) => a + b, 0) / 7);
    setWeeklyScore(score);
  }, []);

  function addNote(e) {
    e.preventDefault();
    if (!title.trim() && !content.trim() && !file) return;

    let fileData = null;
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        fileData = { name: file.name, type: file.type, data: reader.result };
        const newNote = { id: Date.now(), title, content, file: fileData };
        setNotes([newNote, ...notes]);
        setTitle("");
        setContent("");
        setFile(null);
      };
      reader.readAsDataURL(file);
    } else {
      const newNote = { id: Date.now(), title, content, file: null };
      setNotes([newNote, ...notes]);
      setTitle("");
      setContent("");
    }
  }

  function deleteNote(id) {
    if (window.confirm("Are you sure you want to delete this note?")) {
      setNotes(notes.filter((note) => note.id !== id));
      if (selectedNote?.id === id) setSelectedNote(null);
    }
  }

  const filteredNotes = notes.filter((n) =>
    n.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout streak={streak} points={points} weeklyScore={weeklyScore}>
      {/* Cursive tagline */}
      <h2
        style={{
          textAlign: "center",
          fontFamily: "'Edwardian Script ITC', cursive",
          fontSize: "36px",
          marginBottom: "20px",
        }}
      >
        Capture Your Thoughts ✨
      </h2>

      <div className="notes-page-container">
        {/* Left: Add / View Note */}
        <div className="notes-left box-border">
          <form onSubmit={addNote} className="note-form">
            <input
              type="text"
              placeholder="Note Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="note-input"
            />
            <textarea
              placeholder="Write your note here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={8}
              className="note-textarea"
            />
            <input
              type="file"
              onChange={(e) => setFile(e.target.files[0])}
              className="note-file"
            />
            <button type="submit" className="btn btn-green">
              Add Note
            </button>
          </form>

          {selectedNote && (
            <div className="note-display box-border">
              <h2>{selectedNote.title}</h2>
              <p>{selectedNote.content}</p>
              {selectedNote.file && (
                <a
                  href={selectedNote.file.data}
                  download={selectedNote.file.name}
                  className="note-file-link"
                >
                  📎 {selectedNote.file.name}
                </a>
              )}
            </div>
          )}
        </div>

        {/* Right: Notes List + Search */}
        <div className="notes-right box-border">
          <h3 style={{ marginBottom: "8px" }}>My Notes</h3>
          <input
            type="text"
            placeholder="Search notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="note-search"
          />

          <ul className="notes-list">
            {filteredNotes.length === 0 && <li>No notes found.</li>}
            {filteredNotes.map((note) => (
              <li
                key={note.id}
                className={`note-item ${
                  selectedNote?.id === note.id ? "selected" : ""
                }`}
              >
                <span onClick={() => setSelectedNote(note)}>{note.title}</span>
                <button
                  onClick={() => deleteNote(note.id)}
                  className="btn btn-red btn-small"
                >
                  ❌
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Layout>
  );
}