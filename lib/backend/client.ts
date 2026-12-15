import { ApiError, requireSuccess } from "./errors";

export type Envelope<T> = {
  data: T;
  meta?: {
    next_cursor?: string | null;
    limit?: number;
    [key: string]: unknown;
  } | null;
};

export async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      ...options,
      credentials: "same-origin",
      cache: "no-store",
      headers: {
        ...(options.body && !(options.body instanceof FormData)
          ? { "Content-Type": "application/json" }
          : {}),
        ...options.headers,
      },
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError")
      throw error;
    throw new ApiError(
      "Unable to connect. Check your internet connection and try again.",
    );
  }
  if (response.status === 401 && path.startsWith("/api/backend/v1/"))
    window.dispatchEvent(new Event("wastenet:unauthorized"));
  await requireSuccess(response);
  return response.json() as Promise<T>;
}

export function backend<T>(
  path: string,
  options: RequestInit = {},
): Promise<Envelope<T>> {
  return request<Envelope<T>>("/api/backend" + path, options);
}

export async function downloadReport(query: string): Promise<void> {
  return downloadFile(
    "/v1/companies/current/reports/waste-summary.csv" + query,
    "wastenet-waste-summary.csv",
  );
}

export async function downloadFile(
  path: string,
  filename: string,
): Promise<void> {
  let response: Response;
  try {
    response = await fetch("/api/backend" + path, { cache: "no-store" });
  } catch {
    throw new ApiError(
      "The report could not be downloaded. Check your connection.",
    );
  }
  if (response.status === 401)
    window.dispatchEvent(new Event("wastenet:unauthorized"));
  await requireSuccess(response);
  const url = URL.createObjectURL(await response.blob());
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
