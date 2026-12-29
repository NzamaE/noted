import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";

export async function proxy(req: NextRequest) {
  let res = NextResponse.next({ request: req });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll: (list) => {
          list.forEach(({ name, value }) => req.cookies.set(name, value));
          res = NextResponse.next({ request: req });
          list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
        },
      }
    });

  const { data: { user } } = await supabase.auth.getUser();
  const path = req.nextUrl.pathname;
  if (user && path === "/login") return NextResponse.redirect(new URL("/", req.url));
  if (user || path === "/login" || path === "/welcome") return res;
  if (path.startsWith("/api")) {
    return NextResponse.json({ error: "Please sign in" }, { status: 401 });
  }
  return NextResponse.redirect(new URL("/welcome", req.url));
}

export const config = { matcher: ["/((?!_next|favicon.ico|icon.png|login-bg.jpg).*)"] };