"use client";
import { useState } from "react";

type Task = {
  title: string;
  owner: string | null;
  due_date: string | null;
  priority: string;
  estimate_minutes: number;
};

export default function NewNotes() {
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [date, setDate] = useState(new Date().toLocaleDateString("en-CA"));
  const [tasks, setTasks] = useState<Task[]>([]);
  const [message, setMessage] = useState("");
  const [summary, setSummary] = useState("");

  async function extract() {
    setMessage("Reading your notes...");
    const res = await fetch("/api/extract", {
      method: "POST",
      body: JSON.stringify({ notes, meetingDate: date }),
    });
    const data = await res.json();
    if (!res.ok) return setMessage(data.error);
    setTasks(data.tasks);
    setSummary(data.summary);
    setMessage("Check the tasks, then save.");
  }

  function update(i: number, changes: Partial<Task>) {
    setTasks(tasks.map((t, n) => (n === i ? { ...t, ...changes } : t)));
  }

  async function save() {
    setMessage("Saving...");
    const res = await fetch("/api/save", {
      method: "POST",
      body: JSON.stringify({ title: title || "Untitled meeting", meetingDate: date, notes, summary, tasks }),
    });
    const data = await res.json();
    if (!res.ok) return setMessage(data.error);
    setTasks([]);
    setNotes("");
    setTitle("");
    setSummary("");
    setMessage("Saved!");
  }

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <input className="w-full border p-2" placeholder="Meeting title"
        value={title} onChange={(e) => setTitle(e.target.value)} />
      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      <textarea className="h-48 w-full border p-3" placeholder="Paste your notes"
        value={notes} onChange={(e) => setNotes(e.target.value)} />
      <button className="border px-4 py-2" onClick={extract}>Turn into action items</button>
      <p>{message}</p>
      {summary && <p><strong>Summary:</strong> {summary}</p>}

      {tasks.map((t, i) => (
        <div key={i} className="flex flex-wrap gap-2 border p-3">
          {(!t.owner || !t.due_date) && (
            <span className="w-full text-sm text-amber-700">
              ⚠ Check this: {!t.owner && "no owner "}{!t.due_date && "no date"}
            </span>
          )}
          <input className="w-full border p-1" value={t.title}
            onChange={(e) => update(i, { title: e.target.value })} />
          <input className="border p-1" placeholder="Owner" value={t.owner ?? ""}
            onChange={(e) => update(i, { owner: e.target.value || null })} />
          <input type="date" value={t.due_date ?? ""}
            onChange={(e) => update(i, { due_date: e.target.value || null })} />
          <select value={t.priority} onChange={(e) => update(i, { priority: e.target.value })}>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <input type="number" className="w-20 border p-1" value={t.estimate_minutes}
            onChange={(e) => update(i, { estimate_minutes: Number(e.target.value) })} />
          <span>min</span>
          <button onClick={() => setTasks(tasks.filter((_, n) => n !== i))}>Delete</button>
        </div>
      ))}

      {tasks.length > 0 && (
        <button className="border px-4 py-2" onClick={save}>Save all</button>
      )}
    </main>
  );
}