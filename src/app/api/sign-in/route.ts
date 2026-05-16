import { NextResponse } from "next/server";
import { createSession } from "@/lib/auth/session";
import { findUser } from "@/lib/auth/users";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const { email, password } = (await req.json().catch(() => ({}))) as {
    email?: string;
    password?: string;
  };
  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
  }
  const user = findUser(email, password);
  if (!user) {
    return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
  }
  await createSession({
    sub: user.email,
    name: user.name,
    role: user.role,
    unit: user.unit,
  });
  return NextResponse.json({ ok: true });
}
