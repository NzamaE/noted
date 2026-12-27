import { NextRequest, NextResponse } from "next/server";

export function proxy(req: NextRequest) {
  const password = process.env.APP_PASSWORD;
  const header = req.headers.get("authorization") ?? "";

  if (password && header === `Basic ${btoa(`noted:${password}`)}`) {
    return NextResponse.next();
  }

  return new NextResponse("Login required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Noted"' },
  });
}