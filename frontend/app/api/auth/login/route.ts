import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password required" }, { status: 400 });
    }

    const res = await fetch("http://localhost:8000/api/users/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    if (!res.ok) return NextResponse.json({ error: data.detail || "Login failed" }, { status: 401 });

    const response = NextResponse.json({ success: true, user: data });
    response.cookies.set("user_id", String(data.id), { httpOnly: true, path: "/", maxAge: 60 * 60 * 24 * 7 });
    response.cookies.set("user_name", data.name, { path: "/", maxAge: 60 * 60 * 24 * 7 });
    response.cookies.set("user_email", data.email, { path: "/", maxAge: 60 * 60 * 24 * 7 });
    return response;
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}