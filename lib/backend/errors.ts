export type FieldIssue = {
  location: Array<string | number>;
  message: string;
  type: string;
};

export class ApiError extends Error {
  constructor(
    message: string,
    public status = 0,
    public details: FieldIssue[] = [],
    public retryAfter?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
  get fields(): Record<string, string> {
    return Object.fromEntries(
      this.details.map((issue) => [
        issue.location.filter((part) => part !== "body").join("."),
        issue.message,
      ]),
    );
  }
}

export async function requireSuccess(response: Response): Promise<Response> {
  if (response.ok) return response;
  const payload = await response.json().catch(() => null);
  const defaults: Record<number, string> = {
    401: "Your session has expired. Please sign in again.",
    403: "Your account does not have permission for this action.",
    404: "This record could not be found. Refresh and try again.",
    409: "This record already exists or has changed. Refresh and try again.",
    422: "Please correct the highlighted fields.",
    429: "Too many attempts. Please wait before trying again.",
    502: "The API server could not be reached. Please retry shortly.",
    503: "This service is temporarily unavailable. Please retry shortly.",
    504: "The API took too long to respond. Please retry shortly.",
  };
  const details: FieldIssue[] = Array.isArray(payload?.error?.details)
    ? payload.error.details
    : [];
  let message =
    typeof payload?.error?.message === "string"
      ? payload.error.message
      : (defaults[response.status] ?? "The request failed. Please try again.");
  if (response.status === 422 && details.length) {
    const global = details.find(
      (issue) => issue.location.filter((part) => part !== "body").length === 0,
    );
    message = global
      ? global.message.replace(/^Value error, /, "")
      : `${details[0].location.filter((part) => part !== "body").join(" ").replaceAll("_", " ")}: ${details[0].message.replace(/^Value error, /, "")}`;
  }
  const retryAfter = response.headers.get("retry-after") ?? undefined;
  if (response.status === 429 && retryAfter)
    message += ` Try again in ${retryAfter} seconds.`;
  throw new ApiError(message, response.status, details, retryAfter);
}
