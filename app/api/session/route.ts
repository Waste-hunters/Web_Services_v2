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

/** Set when "Remember me" was ticked: the session then outlives the browser window. */
const REMEMBER_COOKIE = "wastenet_remember";
/** Sign-ins last 30 days; renewing one that is older than this keeps active people signed in. */
const RENEW_AFTER_SECONDS = 12 * 60 * 60;

function issuedAt(token: string): number | null {
  try {
    const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const claims = JSON.parse(Buffer.from(part, "base64").toString("utf8"));
    return Number.isFinite(claims.iat) ? claims.iat : null;
  } catch {
    return null;
  }
}

function keepSession(
  result: NextResponse,
  request: NextRequest,
  token: string,
  expiresIn: number,
  remember: boolean,
) {
  const options = {
    httpOnly: true,
    secure:
      new URL(process.env.APP_ORIGIN || request.nextUrl.origin).protocol ===
      "https:",
    sameSite: "lax" as const,
    path: "/",
    ...(remember ? { maxAge: expiresIn } : {}),
  };
  result.cookies.set(SESSION_COOKIE, token, options);
  if (remember) result.cookies.set(REMEMBER_COOKIE, "1", options);
  else result.cookies.delete(REMEMBER_COOKIE);
}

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
    if (response.status === 401) {
      result.cookies.delete(SESSION_COOKIE);
      result.cookies.delete(REMEMBER_COOKIE);
      return result;
    }
    const issued = issuedAt(token);
    if (
      response.ok &&
      (issued === null || Date.now() / 1000 - issued > RENEW_AFTER_SECONDS)
    ) {
      // A failed renewal keeps the current, still valid sign-in; the next visit retries.
      const renewal = await upstream(
        "/v1/auth/current-user/access-token-renewals",
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        },
      ).catch(() => null);
      const fresh = renewal?.ok ? await renewal.json().catch(() => null) : null;
      if (
        typeof fresh?.access_token === "string" &&
        Number.isFinite(fresh.expires_in)
      )
        keepSession(
          result,
          request,
          fresh.access_token,
          fresh.expires_in,
          request.cookies.get(REMEMBER_COOKIE)?.value === "1",
        );
    }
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
    keepSession(
      result,
      request,
      payload.access_token,
      payload.expires_in,
      input.rememberMe === true,
    );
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
  response.cookies.delete(REMEMBER_COOKIE);
  return response;
}
