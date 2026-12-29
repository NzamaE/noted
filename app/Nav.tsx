"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase-browser";
import Icon from "./Icon";

export default function Nav() {
  const path = usePathname();
  if (path === "/login" || path === "/welcome") return null;
  return (
    <aside className="side">
      <div className="brand"><span className="mark"><Icon name="logo" /></span>Noted</div>
      <nav>
        <Link href="/" aria-current={path === "/" ? "page" : undefined}><Icon name="today" />Today</Link>
        <Link href="/new" aria-current={path === "/new" ? "page" : undefined}><Icon name="notes" />New notes</Link>
        <Link href="/ask" aria-current={path === "/ask" ? "page" : undefined}><Icon name="spark" />Ask</Link>
      </nav>
      <button className="btn plain" onClick={async () => {
        await supabaseBrowser().auth.signOut();
        sessionStorage.clear();
        window.location.href = "/login";
      }}>Sign out</button>
      <div className="profile">
        <span className="avatar">EN</span>
        <div><b>Ernest Nzama</b><p className="muted">Developer</p></div>
      </div>
    </aside>
  );
}