"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import PlanDay from "./PlanDay";
import Spinner from "./Spinner";
import TaskModal from "./TaskModal";
import { downloadCalendar } from "./calendar";

type Task = {
  id: string; title: string; owner: string | null; meeting_id: string;
  due_date: string | null; priority: string; status: string; estimate_minutes: number | null
};
type Meeting = {
  id: string; title: string; meeting_date: string;
  summary: string | null; notes: string; project: string | null
};

const rank: Record<string, number> = { high: 0, medium: 1, low: 2 };
const short = (d: string) =>
  new Date(`${d}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export default function Today() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [mine, setMine] = useState(false);
  const [message, setMessage] = useState("Loading...");
  const [selected, setSelected] = useState<Task | null>(null);
  const [byProject, setByProject] = useState(false);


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
    const res = await fetch("/api/tasks", { method: "PATCH", body: JSON.stringify({ id: task.id, status }) });
    if (!res.ok) return setMessage("Could not update the task");
    setTasks((all) => all.map((t) => (t.id === task.id ? { ...t, status } : t)));
  }

  const today = new Date().toLocaleDateString("en-CA");
  const shown = tasks
    .filter((t) => !mine || t.owner === "Me")
    .sort((a, b) => rank[a.priority] - rank[b.priority] ||
      (a.due_date ?? "9999").localeCompare(b.due_date ?? "9999"));
  const open = shown.filter((t) => t.status === "open");
  const done = { name: "Done", items: shown.filter((t) => t.status === "done") };

  const dueGroups = [
    { name: "Overdue", items: open.filter((t) => t.due_date && t.due_date < today) },
    { name: "Today", items: open.filter((t) => t.due_date === today) },
    { name: "Upcoming", items: open.filter((t) => !t.due_date || t.due_date > today) },
    done,
  ];

  const projectOf = (t: Task) =>
    meetings.find((m) => m.id === t.meeting_id)?.project || "No project";
  const projectGroups = [...new Set(open.map(projectOf))]
    .sort()
    .map((name) => ({ name, items: open.filter((t) => projectOf(t) === name) }))
    .concat(done);

  const groups = byProject ? projectGroups : dueGroups;

  return (
    <main>
      <header className="head">
        <div>
          <p className="eyebrow">
            {new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short" })}
          </p>
          <h1>Today</h1>
        </div>
        <Link className="btn" href="/new">+ New notes</Link>
      </header>
      {message && <p className="muted row">{message === "Loading..." && <Spinner />}{message}</p>}
      <PlanDay />
      <div className="cols">
        <div className="stack">
          <div className="row between">
            <h2>Action items</h2>
            <div className="row">
              <button className="btn plain" onClick={() => downloadCalendar(open)}
                disabled={!open.some((t) => t.due_date)}>
                Export to calendar
              </button>
              <button className="btn plain" onClick={() => setByProject(!byProject)}>
                Group by: {byProject ? "Project" : "Due date"}
              </button>
              <div className="seg">
                <button aria-pressed={mine} onClick={() => setMine(true)}>Mine</button>
                <button aria-pressed={!mine} onClick={() => setMine(false)}>All</button>
              </div>
            </div>
          </div>
          {groups.map((g) => (
            <section key={g.name} className="card">
              <div className="row">
                <h3 className={g.name === "Overdue" ? "late" : ""}>{g.name}</h3>
                <span className="pill">{g.items.length}</span>
              </div>
              <div>
                {g.items.length === 0 && <p className="muted">Nothing here.</p>}
                {g.items.map((t) => (
                  <div key={t.id} className={`task ${t.status === "done" ? "done" : ""}`}>
                    <input type="checkbox" aria-label={t.title} checked={t.status === "done"}
                      onChange={() => toggle(t)} />
                    <span className="title">
                      <button className="link" onClick={() => setSelected(t)}>{t.title}</button>
                    </span>
                    <span className={t.owner ? "muted" : "pill warn"}>{t.owner ?? "No owner"}</span>
                    <span className={t.due_date ? "muted" : "pill warn"}>
                      {t.due_date ? short(t.due_date) : "No date"}
                    </span>
                    <span className={`pill ${t.priority}`}>{t.priority}</span>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
        <div className="stack">
          <h2>Recent meetings</h2>
          {meetings.slice(0, 5).map((m) => {
            const items = tasks.filter((t) => t.meeting_id === m.id);
            const people = [...new Set(items.flatMap((t) => t.owner ?? []))];
            return (
              <div key={m.id} className="card meeting">
                <div className="row">
                  <h3>{m.title}</h3>
                  <span className="muted">{short(m.meeting_date)}</span>
                </div>
                <p className="muted">
                  {items.length} action {items.length === 1 ? "item" : "items"}
                  {people.length > 0 && ` · ${people.join(", ")}`}
                </p>
              </div>
            );
          })}
        </div>
      </div>
      {selected && (
        <TaskModal task={selected} onToggle={() => toggle(selected)} onClose={() => setSelected(null)}
          meeting={meetings.find((m) => m.id === selected.meeting_id)} />
      )}
    </main>
  );
}