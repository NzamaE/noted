import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = { title: "Noted" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav>
          <strong>noted</strong>
          <Link href="/">Today</Link>
          <Link href="/new">New notes</Link>
        </nav>
        <div className="content">{children}</div>
      </body>
    </html>
  );
}