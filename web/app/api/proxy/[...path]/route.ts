import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4568/api";

async function handleProxy(req: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const token = req.cookies.get("session")?.value;
  if (!token) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const { path } = await context.params;
  const targetUrl = `${API_URL}/${path.join("/")}${req.nextUrl.search}`;

  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
  };

  const contentType = req.headers.get("content-type");
  if (contentType) {
    headers["Content-Type"] = contentType;
  }

  const init: RequestInit = {
    method: req.method,
    headers,
  };

  if (req.method !== "GET" && req.method !== "HEAD") {
    const bodyText = await req.text();
    if (bodyText) init.body = bodyText;
  }

  try {
    const apiRes = await fetch(targetUrl, init);
    const text = await apiRes.text();
    return new NextResponse(text, {
      status: apiRes.status,
      headers: { "Content-Type": apiRes.headers.get("content-type") || "application/json" },
    });
  } catch {
    return NextResponse.json({ error: "Falha ao comunicar com a API backend." }, { status: 502 });
  }
}

export const GET = handleProxy;
export const POST = handleProxy;
export const PUT = handleProxy;
export const PATCH = handleProxy;
export const DELETE = handleProxy;
