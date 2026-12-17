import { NextResponse } from "next/server";
import {
  createSessionToken,
  isAdminAuthConfigured,
  isHttpsRequest,
  SESSION_COOKIE_NAME,
  verifyAdminPassword,
} from "@/lib/server/auth";

export async function POST(request: Request) {
  const headers = {
    "Cache-Control": "no-store, no-cache, must-revalidate",
    "X-Robots-Tag": "noindex, nofollow, noarchive",
  };

  if (!isAdminAuthConfigured()) {
    return NextResponse.json(
      {
        error:
          "Server authentication is not configured. Set ADMIN_PASSWORD in environment variables.",
      },
      { status: 503, headers },
    );
  }

  let password = "";
  try {
    const body = (await request.json()) as { password?: unknown };
    if (typeof body?.password === "string") {
      password = body.password;
    }
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400, headers },
    );
  }

  const valid = await verifyAdminPassword(password);
  if (!valid) {
    await new Promise((resolve) => setTimeout(resolve, 350));
    return NextResponse.json(
      { error: "Invalid password." },
      { status: 401, headers },
    );
  }

  const token = await createSessionToken();
  if (!token) {
    return NextResponse.json(
      { error: "Unable to create session token." },
      { status: 500, headers },
    );
  }

  const response = NextResponse.json({ authenticated: true }, { headers });
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttpsRequest(request),
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });

  return response;
}
