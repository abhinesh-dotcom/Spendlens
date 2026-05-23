import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET() {
  const cookieStore = await cookies();
  const userId = cookieStore.get("user_id")?.value;
  const userName = cookieStore.get("user_name")?.value;
  const userEmail = cookieStore.get("user_email")?.value;

  if (!userId) {
    return NextResponse.json({ user: null });
  }
  return NextResponse.json({
    user: { id: userId, name: userName, email: userEmail }
  });
}