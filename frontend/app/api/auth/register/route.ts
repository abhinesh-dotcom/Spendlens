import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { name, email, password } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: "All fields required" }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 });
    }

    const res = await fetch("http://localhost:8000/api/users/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    const data = await res.json();
    if (!res.ok) return NextResponse.json({ error: data.detail || "Registration failed" }, { status: 400 });

    const response = NextResponse.json({ success: true, user: data });
    response.cookies.set("user_id", String(data.id), { httpOnly: true, path: "/", maxAge: 60 * 60 * 24 * 7 });
    response.cookies.set("user_name", data.name, { path: "/", maxAge: 60 * 60 * 24 * 7 });
    response.cookies.set("user_email", data.email, { path: "/", maxAge: 60 * 60 * 24 * 7 });
    return response;
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}