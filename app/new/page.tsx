"use client";
import { useState } from "react";

export default function NewNotes() {
  const [notes, setNotes] = useState("");
  const [date, setDate] = useState("2026-12-25");
  const [result, setResult] = useState("");

  async function extract() {
    setResult("Reading your notes...");
    const res = await fetch("/api/extract", {
      method: "POST",
      body: JSON.stringify({ notes, meetingDate: date }),
    });
    setResult(JSON.stringify(await res.json(), null, 2));
  }

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      <textarea className="h-48 w-full border p-3" value={notes}
        onChange={(e) => setNotes(e.target.value)} placeholder="Paste your notes" />
      <button className="rounded bg-indigo-600 px-4 py-2 text-white" onClick={extract}>
        Turn into action items
      </button>
      <pre className="whitespace-pre-wrap">{result}</pre>
    </main>
  );
}