"use client";
import { useState } from "react";
import Icon from "../Icon";
import Spinner from "../Spinner";
import MicButton from "./MicButton";

type Task = {
  title: string; owner: string | null; due_date: string | null;
  priority: string; estimate_minutes: number
};

export default function NewNotes() {
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [date, setDate] = useState(new Date().toLocaleDateString("en-CA"));
  const [tasks, setTasks] = useState<Task[]>([]);
  const [summary, setSummary] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [project, setProject] = useState("");

  async function send(url: string, body: object) {
    setBusy(true);
    const res = await fetch(url, { method: "POST", body: JSON.stringify(body) });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) setMessage(data.error);
    return res.ok ? data : null;
  }

  async function extract() {
    setMessage("Reading your notes...");
    const data = await send("/api/extract", { notes, meetingDate: date });
    if (!data) return;
    setTasks(data.tasks);
    setSummary(data.summary);
    setTitle((current) => current || data.meeting_title);
    setProject(data.project ?? "");
    setMessage("Check the tasks, then save.");
  }

  async function save() {
    setMessage("Saving...");
    const data = await send("/api/save",
      { title: title || "Untitled meeting", meetingDate: date, notes, summary, project: project || null, tasks });
    if (!data) return;
    setTasks([]); setNotes(""); setTitle(""); setSummary(""); setProject("");
    setMessage("Saved!");
  }

  function update(i: number, changes: Partial<Task>) {
    setTasks(tasks.map((t, n) => (n === i ? { ...t, ...changes } : t)));
  }

  return (
    <main className="narrow">
      <div>
        <p className="eyebrow">Capture &amp; extract</p>
        <h1>New notes</h1>
      </div>

      <section className="card">
        <div className="fields two">
          <label className="field">Title
            <input placeholder="Name your meeting" value={title} onChange={(e) => setTitle(e.target.value)} />
          </label>
          <label className="field">Date
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
          <label className="field">Project
            <input placeholder="Filled in by AI" value={project} onChange={(e) => setProject(e.target.value)} />
          </label>
        </div>
        <label className="field">Notes
          <textarea placeholder="Paste meeting notes or a voice-note transcript"
            value={notes} onChange={(e) => setNotes(e.target.value)} />
        </label>
     
        <div className="row between">
          <div className="row">
            <MicButton onText={(text) => setNotes((n) => (n ? `${n} ${text}` : text))} />
            <p className="muted" role="status">{message}</p>
          </div>
          <button className="btn" onClick={extract} disabled={busy || !notes.trim()}>
            <Icon name="spark" />Turn into action items{busy && <Spinner />}
          </button>
        </div>
      </section>

      {summary && (
        <section className="card">
          <h3 className="with-icon"><Icon name="doc" />Summary</h3>
          <p className="muted">{summary}</p>
        </section>
      )}

      {tasks.length > 0 && (
        <div className="row between">
          <div className="row">
            <h2>Extracted action items</h2>
            <span className="pill">{tasks.length}</span>
          </div>
          <button className="btn" onClick={save} disabled={busy}>
            <Icon name="check" />Save all
          </button>
        </div>
      )}

      {tasks.map((t, i) => (
        <article key={i} className="card">
          <div className="row">
            <input aria-label="Task title" style={{ flex: 1 }} value={t.title}
              onChange={(e) => update(i, { title: e.target.value })} />
            {(!t.owner || !t.due_date) && <span className="pill warn">⚠ Check this</span>}
            <button className="btn plain" aria-label="Delete task"
              onClick={() => setTasks(tasks.filter((_, n) => n !== i))}>
              <Icon name="trash" />
            </button>
          </div>
          <div className="fields">
            <label className={`field ${t.owner ? "" : "alert"}`}>Owner{!t.owner && " (missing)"}
              <input className={t.owner ? "" : "missing"} placeholder="Assign owner" value={t.owner ?? ""}
                onChange={(e) => update(i, { owner: e.target.value || null })} />
            </label>
            <label className={`field ${t.due_date ? "" : "alert"}`}>Due date{!t.due_date && " (missing)"}
              <input className={t.due_date ? "" : "missing"} type="date" value={t.due_date ?? ""}
                onChange={(e) => update(i, { due_date: e.target.value || null })} />
            </label>
            <label className="field">Priority
              <select value={t.priority} onChange={(e) => update(i, { priority: e.target.value })}>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </label>
            <label className="field">Minutes
              <input type="number" value={t.estimate_minutes}
                onChange={(e) => update(i, { estimate_minutes: Number(e.target.value) })} />
            </label>
          </div>
        </article>
      ))}
    </main>
  );
}