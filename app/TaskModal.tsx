"use client";
import { useEffect, useRef } from "react";
import Icon from "./Icon";

type Props = {
  task: { title: string; owner: string | null; due_date: string | null;
    priority: string; status: string; estimate_minutes: number | null };
  meeting?: { title: string; meeting_date: string; summary: string | null; notes: string };
  onClose: () => void;
  onToggle: () => void;
};

const long = (d: string) =>
  new Date(`${d}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export default function TaskModal({ task, meeting, onClose, onToggle }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);
  const close = () => ref.current?.close();
  const done = task.status === "done";

  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && close()}>
      <header className="m-head">
        <div className="row between">
          <div className="row">
            <span className="pill status">● {done ? "Done" : "Open"}</span>
            <span className={`pill ${task.priority}`}>{task.priority} priority</span>
          </div>
          <button className="link" aria-label="Close" onClick={close}><Icon name="close" /></button>
        </div>
        <h2>{task.title}</h2>
      </header>

      <div className="m-body">
        <div className="m-grid">
          <div className="tile">
            <span className="avatar">{(task.owner ?? "?").slice(0, 2).toUpperCase()}</span>
            <div><p className="muted">Owner</p>{task.owner ?? "Not given"}</div>
          </div>
          <div className="tile">
            <span className="box"><Icon name="today" /></span>
            <div><p className="muted">Due date</p>{task.due_date ? long(task.due_date) : "Not given"}</div>
          </div>
          <div className="tile">
            <span className="box"><Icon name="clock" /></span>
            <div><p className="muted">Estimate</p>{task.estimate_minutes ?? "?"} min</div>
          </div>
          <div className="tile">
            <span className="box"><Icon name="doc" /></span>
            <div><p className="muted">Source meeting</p>{meeting?.title ?? "Unknown"}</div>
          </div>
        </div>
        {meeting && (
          <div className="quote">
            <div className="row between muted">
              <span>From meeting notes</span><span>{long(meeting.meeting_date)}</span>
            </div>
            <p className="source">{meeting.notes}</p>
            {meeting.summary && <p className="muted">Summary: {meeting.summary}</p>}
          </div>
        )}
      </div>

      <footer className="m-foot">
        <button className="btn outline" onClick={close}>Close</button>
        <button className="btn" onClick={() => { onToggle(); close(); }}>
          <Icon name="check" />{done ? "Reopen task" : "Mark as done"}
        </button>
      </footer>
    </dialog>
  );
}