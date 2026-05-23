import { NextResponse } from "next/server";

export async function POST() {
  const response = NextResponse.json({ success: true });
  response.cookies.delete("user_id");
  response.cookies.delete("user_name");
  response.cookies.delete("user_email");
  return response;
}