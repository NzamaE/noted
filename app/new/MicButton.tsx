"use client";
import { useEffect, useRef, useState } from "react";
import Spinner from "../Spinner";

export default function MicButton({ onText }: { onText: (text: string) => void }) {
  const [state, setState] = useState<"idle" | "recording" | "transcribing">("idle");
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const ref = useRef<any>(null);

  useEffect(() => () => ref.current?.abort(), []); // stop if you leave the page
  useEffect(() => {
    if (state !== "recording") return;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [state]);

  function start() {
    const w = window as any;
    const Recognition = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Recognition) return setError("Voice isn't supported in this browser. Try Chrome.");

    const r = new Recognition();
    r.lang = "en-ZA";
    r.continuous = true;
    r.onresult = (e: any) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) onText(e.results[i][0].transcript.trim());
      }
    };
    r.onerror = (e: any) => setError(`Voice stopped: ${e.error}`);
    r.onend = () => setState("idle");

    ref.current = r;
    setError("");
    setSeconds(0);
    r.start();
    setState("recording");
  }

  function stop() {
    setState("transcribing");
    ref.current?.stop();
  }

  const time = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <div className="row">
      {state === "idle" && (
        <button type="button" className="mic" onClick={start}>
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3" />
          </svg>
          Record
        </button>
      )}
      {state === "recording" && (
        <div className="mic live">
          ● {time}
          <span className="bars" aria-hidden="true"><i /><i /><i /></span>
          <button type="button" className="stop" onClick={stop}>■ Stop</button>
        </div>
      )}
      {state === "transcribing" && <span className="mic busy"><Spinner />Transcribing...</span>}
      {error && <span className="muted">{error}</span>}
    </div>
  );
}