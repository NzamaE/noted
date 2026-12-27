type Task = { id: string; title: string; owner: string | null; due_date: string | null };

const compact = (d: Date) => d.toISOString().slice(0, 10).replaceAll("-", "");
const escape = (s: string) => s.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");

export function downloadCalendar(tasks: Task[]) {
  const stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, "");

  const events = tasks.flatMap((t) => {
    if (!t.due_date) return [];
    const start = new Date(`${t.due_date}T00:00:00Z`);
    const end = new Date(start);
    end.setUTCDate(end.getUTCDate() + 1); // all-day events end the next day

    return [
      "BEGIN:VEVENT",
      `UID:${t.id}@noted`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${compact(start)}`,
      `DTEND;VALUE=DATE:${compact(end)}`,
      `SUMMARY:${escape(t.title)}`,
      `DESCRIPTION:${escape(`Owner: ${t.owner ?? "Not given"}`)}`,
      "END:VEVENT",
    ];
  });

  const file = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Noted//EN", ...events, "END:VCALENDAR"]
    .join("\r\n");

  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([file], { type: "text/calendar" }));
  link.download = "noted-tasks.ics";
  link.click();
  URL.revokeObjectURL(link.href);
}