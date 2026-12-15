import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { operations } from "./generated";

export const SESSION_COOKIE = "wastenet_access";
const rules = operations.map((operation) => ({
  ...operation,
  regex: new RegExp(
    "^" +
      operation.path
        .split("/")
        .map((segment) =>
          segment.startsWith("{")
            ? "[a-zA-Z0-9_-]{1,80}"
            : segment.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        )
        .join("/") +
      "$",
  ),
}));

export function failure(status: number, message: string) {
  return NextResponse.json(
    { error: { message } },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

export function validOrigin(request: NextRequest): boolean {
  if (request.method === "GET" || request.method === "HEAD") return true;
  const expected = new URL(process.env.APP_ORIGIN || request.nextUrl.origin)
    .origin;
  return (
    request.headers.get("origin") === expected &&
    request.headers.get("sec-fetch-site") !== "cross-site"
  );
}

export async function readBody(request: NextRequest): Promise<string | null> {
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return null;
  const reader = request.body?.getReader();
  if (!reader) return null;
  let total = 0;
  const decoder = new TextDecoder();
  let text = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    total += value.length;
    if (total > 65536) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
  text += decoder.decode();
  try {
    JSON.parse(text);
    return text;
  } catch {
    return null;
  }
}

export async function upstream(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const base = new URL(
    process.env.WASTENET_API_URL ||
      // Name used before the product was renamed from Wastrica; still honoured.
      process.env.WASTRICA_API_URL ||
      "http://5.252.53.111:8010",
  );
  if (
    !["http:", "https:"].includes(base.protocol) ||
    base.username ||
    base.password ||
    base.pathname !== "/"
  )
    throw new Error("Invalid WASTENET_API_URL configuration");
  return fetch(new URL(path, base), {
    ...init,
    cache: "no-store",
    redirect: "manual",
    signal: AbortSignal.timeout(20000),
  });
}

export async function proxy(
  request: NextRequest,
  segments: string[],
): Promise<Response> {
  if (!validOrigin(request))
    return failure(
      403,
      "Request origin could not be verified. Refresh this page and try again.",
    );
  const path = "/" + segments.join("/");
  if (
    segments.some(
      (segment) =>
        segment === "." ||
        segment === ".." ||
        segment.includes("/") ||
        segment.includes("\\"),
    )
  )
    return failure(404, "API route not found.");
  const rule = rules.find(
    (rule) => rule.method === request.method && rule.regex.test(path),
  );
  if (!rule)
    return failure(404, "This feature is not available in the connected API.");
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (rule.authenticated && !token)
    return failure(401, "Please sign in to continue.");
  const headers: Record<string, string> = {
    Accept: path.endsWith(".csv") ? "text/csv" : "application/json",
  };
  if (token && rule.authenticated) headers.Authorization = `Bearer ${token}`;
  let body: BodyInit | undefined;
  if (request.method !== "GET" && request.headers.has("content-type")) {
    if (rule.multipart) {
      const reader = request.body?.getReader();
      if (!reader) return failure(400, "Choose a file to upload.");
      const chunks: Uint8Array[] = [];
      let size = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > 8 * 1024 * 1024 + 65536) {
          await reader.cancel();
          return failure(413, "Files must be smaller than 8 MB.");
        }
        chunks.push(value);
      }
      body = new Blob(chunks as BlobPart[]);
      headers["Content-Type"] = request.headers.get("content-type")!;
    } else {
      const parsed = await readBody(request);
      if (parsed === null)
        return failure(400, "Send a valid JSON request smaller than 64 KB.");
      headers["Content-Type"] = "application/json";
      body = parsed;
    }
  }
  try {
    const response = await upstream(path + request.nextUrl.search, {
      method: request.method,
      headers,
      body,
    });
    const type = response.headers.get("content-type") || "";
    if (
      ![
        "application/json",
        "text/csv",
        "application/pdf",
        "image/png",
        "image/jpeg",
      ].some((allowed) => type.startsWith(allowed))
    )
      return failure(
        502,
        "The API returned an unexpected response. Please retry shortly.",
      );
    const outgoing = new NextResponse(await response.arrayBuffer(), {
      status: response.status,
      headers: {
        "Content-Type": type,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
    for (const name of ["retry-after", "content-disposition"]) {
      const value = response.headers.get(name);
      if (value) outgoing.headers.set(name, value);
    }
    if (response.status === 401 && rule.authenticated)
      outgoing.cookies.delete(SESSION_COOKIE);
    return outgoing;
  } catch (error) {
    return failure(
      error instanceof Error && error.name === "TimeoutError" ? 504 : 502,
      "The API server could not be reached. Please retry shortly.",
    );
  }
}
