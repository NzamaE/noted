"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import PlanDay from "./PlanDay";

type Task = { id: string; title: string; owner: string | null;
  due_date: string | null; priority: string; status: string };
type Meeting = { id: string; title: string; meeting_date: string };

export default function Today() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [mine, setMine] = useState(false);
  const [message, setMessage] = useState("Loading...");

  useEffect(() => {
    fetch("/api/tasks").then(async (res) => {
      const data = await res.json();
      if (!res.ok) return setMessage(data.error);
      setTasks(data.tasks);
      setMeetings(data.meetings);
      setMessage("");
    });
  }, []);

  async function toggle(task: Task) {
    const status = task.status === "done" ? "open" : "done";
    const res = await fetch("/api/tasks", {
      method: "PATCH",
      body: JSON.stringify({ id: task.id, status }),
    });
    if (!res.ok) return setMessage("Could not update the task");
    setTasks((all) => all.map((t) => (t.id === task.id ? { ...t, status } : t)));
  }

  const today = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD
  const rank: Record<string, number> = { high: 0, medium: 1, low: 2 };
const shown = tasks
  .filter((t) => !mine || t.owner === "Me")
  .sort((a, b) =>
    rank[a.priority] - rank[b.priority] ||
    (a.due_date ?? "9999").localeCompare(b.due_date ?? "9999"));
  const groups = [
    { name: "Overdue", items: shown.filter((t) => t.status === "open" && t.due_date && t.due_date < today) },
    { name: "Today", items: shown.filter((t) => t.status === "open" && t.due_date === today) },
    { name: "Upcoming", items: shown.filter((t) => t.status === "open" && (!t.due_date || t.due_date > today)) },
    { name: "Done", items: shown.filter((t) => t.status === "done") },
  ];

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <h1 className="text-3xl font-bold">Today</h1>
      <Link href="/new">+ New notes</Link>
      <div className="flex gap-2">
        <button className="border px-3 py-1" onClick={() => setMine(!mine)}>
          Showing: {mine ? "Mine" : "All"}
        </button>
      </div>
      <p>{message}</p>
      <PlanDay />

      {groups.map((g) => (
        <section key={g.name}>
          <h2 className="font-bold">{g.name} ({g.items.length})</h2>
          {g.items.map((t) => (
            <label key={t.id} className="flex gap-2 border-b py-2">
              <input type="checkbox" checked={t.status === "done"} onChange={() => toggle(t)} />
              <span>{t.title}</span>
              <span>
                {t.owner ?? "⚠ No owner"} · {t.due_date ?? "⚠ No date"} ·{" "}
                <b className={t.priority === "high" ? "text-red-700" : ""}>{t.priority}</b>
              </span>
            </label>
          ))}
        </section>
      ))}

      <h2 className="font-bold">Recent meetings</h2>
      {meetings.map((m) => (
        <p key={m.id}>{m.title} · {m.meeting_date}</p>
      ))}
    </main>
  );
}