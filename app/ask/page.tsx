"use client";
import { useEffect, useState } from "react";
import Icon from "../Icon";
import Spinner from "../Spinner";

type Source = { id: string; title: string; meeting_date: string; notes: string };
type Chat = { question: string; answer?: string; sources?: Source[] };

const examples = ["What did I promise Sam?", "What is due this week?", "What did we say about the demo?"];

export default function Ask() {
  const [chats, setChats] = useState<Chat[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  // Load the saved chat when the page opens
useEffect(() => {
  const saved = sessionStorage.getItem("noted-chat");
  if (saved) setChats(JSON.parse(saved));
}, []);

// Save answered questions whenever the chat changes
useEffect(() => {
  const answered = chats.filter((c) => c.answer);
  if (answered.length) sessionStorage.setItem("noted-chat", JSON.stringify(answered));
}, [chats]);

  async function send(question: string) {
    if (!question.trim() || busy) return;
    setBusy(true);
    setInput("");
    setChats((all) => [...all, { question }]);
    const today = new Date().toLocaleDateString("en-CA");
    const res = await fetch("/api/ask", { method: "POST", body: JSON.stringify({ question, today }) });
    const data = await res.json();
    setChats((all) => [...all.slice(0, -1),
      { question, answer: data.answer ?? data.error, sources: data.sources }]);
    setBusy(false);
  }

  return (
    <main className="narrow">
      <div>
        <p className="eyebrow">Your notes, answered</p>
        <h1>Ask Noted</h1>
      </div>
{chats.length > 0 && (
  <button className="btn plain" style={{ alignSelf: "flex-end" }} disabled={busy}
    onClick={() => { sessionStorage.removeItem("noted-chat"); setChats([]); }}>
    Clear chat
  </button>
)}
      <section className="card">
        {chats.length === 0 && <p className="muted">Ask a question about anything you have saved.</p>}
        {chats.map((c, i) => (
          <div key={i} className="stack">
            <p className="question">{c.question}</p>
            <div className="answer">
              <Icon name="spark" />
              {c.answer ? <p>{c.answer}</p> : <p className="row muted"><Spinner />Searching your notes...</p>}
            </div>
            {c.sources?.map((s) => (
              <details key={s.id} className="chip">
                <summary>{s.title} · {s.meeting_date}</summary>
                <p>{s.notes}</p>
              </details>
            ))}
          </div>
        ))}

        <div className="row">
          {examples.map((q) => (
            <button key={q} className="btn plain" onClick={() => send(q)} disabled={busy}>{q}</button>
          ))}
        </div>
        <div className="row">
          <input style={{ flex: 1 }} aria-label="Question" placeholder="Ask about your notes..."
            value={input} onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send(input)} />
          <button className="btn" onClick={() => send(input)} disabled={busy || !input.trim()}>Send</button>
        </div>
      </section>
    </main>
  );
}