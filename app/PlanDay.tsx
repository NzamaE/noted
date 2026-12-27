"use client";
import { useState } from "react";

type Item = { id: string; title: string; minutes: number; reason: string };

export default function PlanDay() {
  const [hours, setHours] = useState(6);
  const [plan, setPlan] = useState<Item[]>([]);
  const [message, setMessage] = useState("");

  async function makePlan() {
    setMessage("Planning...");
    setPlan([]);
    const today = new Date().toLocaleDateString("en-CA");
    const res = await fetch("/api/plan", {
      method: "POST",
      body: JSON.stringify({ today, hours }),
    });
    const data = await res.json();
    if (!res.ok) return setMessage(data.error);
    setPlan(data);
    setMessage(data.length ? "" : "Nothing fits. Add tasks or more hours.");
  }

  return (
    <section>
      <h2 className="font-bold">Plan my day</h2>
      <input type="number" min={1} max={12} value={hours}
        onChange={(e) => setHours(Number(e.target.value))} /> hours{" "}
      <button onClick={makePlan}>Plan</button>
      <p>{message}</p>
      <ol className="list-decimal pl-5">
        {plan.map((p) => (
          <li key={p.id}><b>{p.title}</b> ({p.minutes} min): {p.reason}</li>
        ))}
      </ol>
    </section>
  );
}