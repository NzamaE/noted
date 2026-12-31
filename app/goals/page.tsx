"use client";
import { useEffect, useState } from "react";
import Icon from "../Icon";
import Spinner from "../Spinner";

type Goal = { id: string; title: string; period: string };
type Task = { id: string; title: string; priority: string; status: string; owner: string | null;
  due_date: string | null; goal_id: string | null; goal_reason: string | null; completed_at: string | null };

export default function Goals() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [drafts, setDrafts] = useState<{ title: string }[]>([]);
  const [text, setText] = useState("");
  const [period, setPeriod] = useState("month");
  const [panel, setPanel] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const res = await fetch("/api/goals");
    const data = await res.json();
    if (!res.ok) return setMessage(data.error);
    setGoals(data.goals);
    setTasks(data.tasks);
  }
  useEffect(() => { load(); }, []);

  async function call(method: string, body: object, url = "/api/goals") {
    setBusy(true);
    setMessage("");
    const res = await fetch(url, { method, body: JSON.stringify(body) });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) { setMessage(data.error); return null; }
    return data;
  }

  async function find() {
    const found = await call("POST", { action: "find", text });
    if (found) setDrafts(found);
  }
  async function save() {
    if (!await call("POST", { action: "save", goals: drafts.map((d) => ({ ...d, period })) })) return;
    setDrafts([]); setText(""); setPanel("");
    load();
  }
  async function match() {
    if (await call("POST", { action: "match" })) load();
  }
  async function edit(goal: Goal) {
    const title = prompt("Edit goal", goal.title)?.trim();
    if (title && await call("PATCH", { ...goal, title })) load();
  }
  async function remove(goal: Goal) {
    if (confirm(`Delete "${goal.title}"?`) && await call("DELETE", { id: goal.id })) load();
  }
  async function toggle(t: Task) {
    const status = t.status === "done" ? "open" : "done";
    if (await call("PATCH", { id: t.id, status }, "/api/tasks")) load();
  }

  const row = (t: Task) => (
    <label key={t.id} className={`goal-task ${t.status === "done" ? "done" : ""}`}>
      <input type="checkbox" checked={t.status === "done"} onChange={() => toggle(t)} />
      <span className="title">{t.title}
        {t.goal_reason && t.goal_id && <span className="muted reason">{t.goal_reason}</span>}
      </span>
      {t.status === "open" && (!t.owner || !t.due_date)
        ? <span className="pill warn">⚠ Check this</span>
        : <span className={`pill ${t.priority}`}>{t.priority}</span>}
    </label>
  );

  const weekAgo = Date.now() - 7 * 86400000;
  const recent = (t: Task) => !!t.completed_at && Date.parse(t.completed_at) > weekAgo;
  const unlinked = tasks.filter((t) => !t.goal_id);
  const report = [
    ["Moved forward", tasks.filter((t) => t.goal_id && recent(t)).map((t) => t.title)],
    ["Stalled", goals.filter((g) => !tasks.some((t) => t.goal_id === g.id && recent(t))).map((g) => g.title)],
    ["Not linked", unlinked.filter((t) => t.status === "open").map((t) => t.title)],
  ] as const;

  return (
    <main className="narrow">
      <header className="head goals-head">
        <div>
          <p className="eyebrow">Track what matters</p>
          <h1>Goals</h1>
        </div>
        <div className="row">
          <button className="btn" onClick={() => setPanel(panel === "add" ? "" : "add")}>
            <Icon name="plus" />Add goals
          </button>
          <button className="btn outline" onClick={match} disabled={busy || !goals.length}>
            <Icon name="spark" />Match tasks{busy && <Spinner />}
          </button>
          <button className="btn outline" onClick={() => setPanel(panel === "report" ? "" : "report")}>
            <Icon name="doc" />Weekly report
          </button>
        </div>
      </header>
      {message && <p className="error" role="alert">{message}</p>}

      {panel === "add" && (
        <section className="card">
          <textarea placeholder="Paste your goals document" value={text} onChange={(e) => setText(e.target.value)} />
          <div className="row">
            <select aria-label="Period" value={period} onChange={(e) => setPeriod(e.target.value)}>
              <option value="week">Week</option>
              <option value="month">Month</option>
              <option value="quarter">Quarter</option>
            </select>
            <button className="btn" onClick={find} disabled={busy || !text.trim()}>Find my goals</button>
          </div>
          {drafts.map((d, i) => (
            <div key={i} className="row">
              <input style={{ flex: 1 }} aria-label="Goal" value={d.title}
                onChange={(e) => setDrafts(drafts.map((x, n) => (n === i ? { title: e.target.value } : x)))} />
              <button className="btn plain" onClick={() => setDrafts(drafts.filter((_, n) => n !== i))}>Remove</button>
            </div>
          ))}
          {drafts.length > 0 && <button className="btn" onClick={save} disabled={busy}>Save goals</button>}
        </section>
      )}

      {panel === "report" && (
        <section className="card">
          <h2>Last 7 days</h2>
          {report.map(([name, items]) => (
            <div key={name}>
              <h3>{name}</h3>
              <p className="muted">{items.join(", ") || "Nothing here."}</p>
            </div>
          ))}
        </section>
      )}

      {goals.length === 0 && <p className="muted">Add your first goal to see which tasks move it forward.</p>}
      {goals.map((g) => {
        const linked = tasks.filter((t) => t.goal_id === g.id);
        return (
          <section key={g.id} className="card">
            <div className="row between">
              <div>
                <div className="row"><h2>{g.title}</h2><span className="pill period">{g.period}</span></div>
                <p className="muted">{linked.filter((t) => t.status === "done").length} of {linked.length} tasks done</p>
              </div>
              <div className="row">
                <button className="icon-btn" aria-label="Edit goal" onClick={() => edit(g)}><Icon name="pencil" /></button>
                <button className="icon-btn" aria-label="Delete goal" onClick={() => remove(g)}><Icon name="trash" /></button>
              </div>
            </div>
            {linked.map(row)}
          </section>
        );
      })}

      {unlinked.length > 0 && (
        <section className="card">
          <div className="row between">
            <div>
              <h2>Not linked to any goal</h2>
              <p className="muted">Remaining tasks from your notes</p>
            </div>
            <span className="pill">{unlinked.length}</span>
          </div>
          {unlinked.map(row)}
        </section>
      )}
    </main>
  );
}