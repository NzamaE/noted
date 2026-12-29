"use client";
import { useEffect, useState } from "react";
import Icon from "./Icon";
import Spinner from "./Spinner";

type Item = { id: string; title: string; minutes: number; reason: string };

export default function PlanDay() {
  const [hours, setHours] = useState(6);
  const [plan, setPlan] = useState<Item[]>([]);
  const [message, setMessage] = useState("");
  const loading = message === "Planning...";

  useEffect(() => {
    const today = new Date().toLocaleDateString("en-CA");
    fetch(`/api/plan?day=${today}`)
      .then((res) => res.json())
      .then(setPlan);
  }, []);


  async function makePlan() {
    setMessage("Planning...");
    setPlan([]);
    const today = new Date().toLocaleDateString("en-CA");
    const res = await fetch("/api/plan", { method: "POST", body: JSON.stringify({ today, hours }) });
    const data = await res.json();
    if (!res.ok) return setMessage(data.error);
    setPlan(data);
    setMessage(data.length ? "" : "Nothing fits. Add tasks or more hours.");
  }

  return (
    <section className="card">
      <div className="row between">
        <div>
          <h2>Plan my day</h2>
          <p className="muted">Suggested order based on priority, deadlines and your available time.</p>
        </div>
        <div className="row">
          <label className="muted" htmlFor="hours">Available hours</label>
          <input id="hours" className="hours" type="number" min={1} max={12} value={hours}
            onChange={(e) => setHours(Number(e.target.value))} />
          <button className="btn" onClick={makePlan} disabled={loading}>
            <Icon name="spark" />Plan{loading && <Spinner />}
          </button>
        </div>
      </div>
      {message && <p className="muted">{message}</p>}
      <ol className="plan">
        {plan.map((p) => (
          <li key={p.id}>
            <div>
              <b>{p.title}</b>
              <p className="muted">{p.reason}</p>
            </div>
            <span className="mins">{p.minutes}m</span>
          </li>
        ))}
      </ol>
    </section>
  );
}