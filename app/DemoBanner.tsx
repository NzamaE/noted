"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase-browser";

export default function DemoBanner() {
    const path = usePathname();
    const [minutes, setMinutes] = useState<number | null>(null);

    useEffect(() => {
        supabaseBrowser().auth.getUser().then(({ data: { user } }) => {
            if (!user?.is_anonymous) return setMinutes(null);
            const age = (Date.now() - Date.parse(user.created_at)) / 60000;
            setMinutes(Math.max(0, Math.round(60 - age)));
        });
    }, [path]);

    if (minutes === null || path === "/login" || path === "/welcome") return null;

    return (
        <div className="banner row between">
            <span>You’re in demo mode. This data is deleted in about {minutes} minutes.</span>
            <button className="btn" onClick={async () => {
                if (!confirm("Demo notes won’t carry over. Continue?")) return;
                await supabaseBrowser().auth.signOut();
                sessionStorage.clear();
                window.location.href = "/login";
            }}>Create account</button>
        </div>
    );
}