"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase-browser";
import Icon from "./Icon";

export default function Nav() {
  const path = usePathname();
  const [user, setUser] = useState({ name: "", type: "" });

  useEffect(() => {
    supabaseBrowser().auth.getUser().then(({ data }) => {
      const u = data.user;
      if (!u) return setUser({ name: "", type: "" });
      setUser(u.is_anonymous
        ? { name: "Demo user", type: "Temporary" }
        : { name: u.email!.split("@")[0], type: u.email! });
    });
  }, [path]);

  if (path === "/login" || path === "/welcome") return null;

  const link = (href: string) => ({ href, "aria-current": path === href ? ("page" as const) : undefined });

  return (
    <aside className="side">
      <Link href="/welcome" className="brand"><span className="mark"><Icon name="logo" /></span>Noted</Link>
      <nav>
        <Link {...link("/")}><Icon name="today" />Today</Link>
        <Link {...link("/new")}><Icon name="notes" />New notes</Link>
        <Link {...link("/ask")}><Icon name="spark" />Ask</Link>
        <Link {...link("/goals")}><Icon name="today" />Goals</Link>
      </nav>
      <button className="btn plain" onClick={async () => {
        await supabaseBrowser().auth.signOut();
        sessionStorage.clear();
        window.location.href = "/login";
      }}>Sign out</button>
      {user.name && (
        <div className="profile">
          <span className="avatar">{user.name.slice(0, 2).toUpperCase()}</span>
          <div className="who"><b>{user.name}</b><p className="muted">{user.type}</p></div>
        </div>
      )}
    </aside>
  );
}