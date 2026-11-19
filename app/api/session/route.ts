import { NextRequest, NextResponse } from "next/server";
import {
  failure,
  readBody,
  SESSION_COOKIE,
  upstream,
  validOrigin,
} from "@/lib/backend/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export async function GET(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return failure(401, "Please sign in to continue.");
  try {
    const response = await upstream("/v1/auth/current-user", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const result = NextResponse.json(await response.json(), {
      status: response.status,
      headers: { "Cache-Control": "no-store" },
    });
    if (response.status === 401) result.cookies.delete(SESSION_COOKIE);
    return result;
  } catch {
    return failure(502, "Unable to verify your session. Please retry shortly.");
  }
}

export async function POST(request: NextRequest) {
  if (!validOrigin(request))
    return failure(403, "Request origin could not be verified.");
  const body = await readBody(request);
  if (body === null)
    return failure(400, "Enter a valid email address and password.");
  const input = JSON.parse(body);
  if (
    !input ||
    typeof input.email !== "string" ||
    typeof input.password !== "string"
  )
    return failure(422, "Enter your email address and password.");
  try {
    const response = await upstream("/v1/auth/access-tokens", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: input.email.trim().toLowerCase(),
        password: input.password,
      }),
    });
    const payload = await response.json();
    if (!response.ok)
      return NextResponse.json(payload, {
        status: response.status,
        headers: { "Cache-Control": "no-store" },
      });
    if (
      typeof payload.access_token !== "string" ||
      !Number.isFinite(payload.expires_in)
    )
      return failure(502, "The API returned an invalid sign-in response.");
    const user = await upstream("/v1/auth/current-user", {
      headers: { Authorization: `Bearer ${payload.access_token}` },
    });
    const identity = await user.json();
    if (!user.ok) return NextResponse.json(identity, { status: user.status });
    const result = NextResponse.json(identity, {
      headers: { "Cache-Control": "no-store" },
    });
    result.cookies.set(SESSION_COOKIE, payload.access_token, {
      httpOnly: true,
      secure:
        new URL(process.env.APP_ORIGIN || request.nextUrl.origin).protocol ===
        "https:",
      sameSite: "lax",
      path: "/",
      ...(input.rememberMe === true ? { maxAge: payload.expires_in } : {}),
    });
    return result;
  } catch {
    return failure(
      502,
      "Sign-in could not reach the API server. Please retry shortly.",
    );
  }
}

export async function DELETE(request: NextRequest) {
  if (!validOrigin(request))
    return failure(403, "Request origin could not be verified.");
  const response = NextResponse.json(
    { data: { signed_out: true } },
    { headers: { "Cache-Control": "no-store" } },
  );
  response.cookies.delete(SESSION_COOKIE);
  return response;
}
