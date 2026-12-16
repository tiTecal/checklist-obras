import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4568/api";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const apiRes = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...body, origem: "web" }),
    });

    const data = await apiRes.json();
    if (!apiRes.ok) {
      return NextResponse.json({ error: data.error || "Credenciais inválidas." }, { status: apiRes.status });
    }

    const res = NextResponse.json({ user: data.user });
    res.cookies.set("session", data.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60, // 1h
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Falha ao comunicar com a API." }, { status: 502 });
  }
}
