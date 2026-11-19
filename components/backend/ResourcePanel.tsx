"use client";
import { useEffect, useState } from "react";
import { RefreshCw, Plus, Eye } from "lucide-react";
import { backend, downloadFile } from "@/lib/backend/client";
import { newRequestId } from "@/lib/backend/request-id";
import { useBackend } from "@/lib/backend/hooks";
import { operations, formSchemas } from "@/lib/backend/generated";
import type { Panel, Action } from "@/lib/backend/features";
import { SchemaForm, fieldLabel, type Choices } from "./SchemaForm";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/providers/AuthProvider";
import { useToast } from "@/providers/ToastProvider";

export type Row = Record<string, unknown>;
function routePattern(path: string) {
  return path.split("?")[0].replace(/\{[^}]+\}/g, "{}");
}
export function operationFor(path: string, method: string) {
  return operations.find(
    (op) =>
      op.method === method &&
      (routePattern(op.path) === routePattern(path) ||
        new RegExp(
          "^" +
            op.path.replace(/[.]/g, "\\.").replace(/\{[^}]+\}/g, "[^/]+") +
            "$",
        ).test(path.split("?")[0])),
  );
}
function route(path: string, row: Row): string {
  return path.replace(/\{([^}]+)\}/g, (_, key: string) =>
    encodeURIComponent(String(row[key] ?? row.id ?? "")),
  );
}
function text(value: unknown, labels: Map<string, string>): string {
  if (value == null || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "object")
    return Array.isArray(value)
      ? value.map((item) => text(item, labels)).join(", ")
      : Object.entries(value as Row)
          .map(([key, item]) => `${fieldLabel(key)}: ${text(item, labels)}`)
          .join(" · ");
  return labels.get(String(value)) || String(value).replaceAll("_", " ");
}
export function RecordDetails({
  data,
  labels = new Map(),
}: {
  data: unknown;
  labels?: Map<string, string>;
}) {
  if (Array.isArray(data))
    return (
      <div className="space-y-4">
        {data.length ? (
          data.map((row, index) => (
            <div
              key={index}
              className="rounded-xl border border-[#E6ECE9] p-4 dark:border-[#1E3A2F]"
            >
              <RecordDetails data={row} labels={labels} />
            </div>
          ))
        ) : (
          <p className="text-sm text-[#5F6F68]">No records yet.</p>
        )}
      </div>
    );
  if (data && typeof data === "object")
    return (
      <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
        {Object.entries(data as Row)
          .filter(
            ([key]) =>
              ![
                "password_hash",
                "token_hash",
                "request_fingerprint",
                "storage_name",
              ].includes(key),
          )
          .map(([key, value]) => (
            <div
              key={key}
              className={
                value && typeof value === "object" ? "sm:col-span-2" : ""
              }
            >
              <dt className="text-xs font-semibold uppercase tracking-wide text-[#5F6F68] dark:text-[#9CB2A8]">
                {fieldLabel(key)}
              </dt>
              <dd className="mt-1 break-words text-sm">
                {value && typeof value === "object" ? (
                  <RecordDetails data={value} labels={labels} />
                ) : (
                  text(value, labels)
                )}
              </dd>
            </div>
          ))}
      </dl>
    );
  return <p className="break-words text-sm">{text(data, labels)}</p>;
}
export function useCatalog() {
  const result = useBackend<
    Record<
      string,
      Array<{
        id: string;
        name: string;
        organization_id?: string;
        location_id?: string;
      }>
    >
  >("/v1/portals/current/catalog");
  const choices: Choices = {};
  const labels = new Map<string, string>();
  const aliases: Record<string, string[]> = {
    businesses: ["organization_id", "source_id", "seller_id", "buyer_id"],
    districts: ["district_id"],
    collectors: ["collector_id"],
    locations: ["location_id"],
    bins: ["bin_id"],
    drivers: ["driver_id"],
    routes: ["route_id"],
    areas: ["area_id"],
    payers: ["payer_id"],
    files: ["evidence_asset_id", "media_asset_ids"],
    models: ["model_id"],
    events: ["event_id"],
  };
  for (const [key, rows] of Object.entries(result.data || {})) {
    if (!Array.isArray(rows)) continue;
    const options = rows.map((row) => {
      labels.set(row.id, row.name);
      return { value: row.id, label: row.name };
    });
    for (const name of aliases[key] || []) choices[name] = options;
  }
  return { ...result, choices, labels };
}
function RemoteDetails({
  path,
  labels,
}: {
  path: string;
  labels: Map<string, string>;
}) {
  const result = useBackend<unknown>(path);
  return result.loading ? (
    <p>Loading…</p>
  ) : result.error ? (
    <p role="alert">{result.error.message}</p>
  ) : (
    <RecordDetails data={result.data} labels={labels} />
  );
}
export function ResourcePanel({
  panel,
  choices = {},
  labels = new Map(),
  query = "",
  refresh = 0,
}: {
  panel: Panel;
  choices?: Choices;
  labels?: Map<string, string>;
  query?: string;
  refresh?: number;
}) {
  const [offset, setOffset] = useState(0);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [cursors, setCursors] = useState<Record<number, string>>({});
  const cursorMode = panel.path.endsWith("/waste-events");
  const result = useBackend<unknown>(
    panel.path +
      (panel.path.includes("?") ? "&" : "?") +
      new URLSearchParams({
        limit: "25",
        ...(cursorMode
          ? cursors[offset]
            ? { cursor: cursors[offset] }
            : {}
          : { offset: String(offset) }),
        ...(query ? Object.fromEntries(new URLSearchParams(query)) : {}),
      }).toString(),
  );
  const { session } = useAuth();
  const role = session?.backendRole || "";
  const toast = useToast();
  const [dialog, setDialog] = useState<{
    title: string;
    path?: string;
    method?: string;
    schema?: string;
    row?: Row;
    view?: unknown;
    remote?: string;
    initial?: Row;
  } | null>(null);
  useEffect(() => {
    if (refresh) result.reload();
  }, [refresh, result.reload]);
  const allowed = (roles?: string[]) => !roles || roles.includes(role);
  const loadedRows = Array.isArray(result.data)
    ? (result.data as Row[])
    : result.data && typeof result.data === "object"
      ? [result.data as Row]
      : [];
  const rows = appliedSearch
    ? loadedRows.filter((row) =>
        Object.values(row).some((value) =>
          text(value, labels)
            .toLowerCase()
            .includes(appliedSearch.toLowerCase()),
        ),
      )
    : loadedRows;
  const columns =
    panel.columns ||
    [...new Set(rows.flatMap((row) => Object.keys(row)))]
      .filter(
        (key) =>
          ![
            "id",
            "organization_id",
            "version",
            "is_archived",
            "updated_at",
          ].includes(key),
      )
      .slice(0, 5);
  function launch(action: Action, row: Row = {}) {
    const path = route(action.path, row);
    if (action.download) {
      downloadFile(
        path,
        action.download === "attachment"
          ? String(row.original_name || "attachment")
          : action.download,
      ).catch((error) => toast.error("Download failed", error.message));
      return;
    }
    if (action.view) {
      setDialog({ title: action.label, remote: path });
      return;
    }
    const op = operationFor(path, action.method || "POST");
    if (!op) {
      toast.error(
        "Action unavailable",
        "This operation is missing from the checked API contract.",
      );
      return;
    }
    const initial: Row = {
      ...row,
      expected_version: row.version,
      request_id: newRequestId(),
      listing_id: row.id,
      seller_id: row.id,
    };
    if (path.endsWith("/payments")) {
      initial.amount = row.total_amount ?? row.monthly_fee;
      initial.currency = "RWF";
      initial.mode = "simulated";
    }
    setDialog({
      title: action.label,
      path,
      method: op.method,
      schema: op.schema,
      row,
      initial,
    });
  }
  async function save(body: Row) {
    if (!dialog?.path) return;
    const response = await backend<unknown>(dialog.path, {
      method: dialog.method,
      body: JSON.stringify(body),
    });
    window.dispatchEvent(new Event("wastrica:data-changed"));
    toast.success(
      "Saved",
      response.meta?.notice
        ? String(response.meta.notice)
        : "Your changes have been saved to Wastrica.",
    );
    const sensitive = response.data as Row | null;
    if (
      sensitive &&
      ("provisioning_key" in sensitive ||
        "device_key" in sensitive ||
        "notice" in sensitive ||
        "message" in sensitive)
    )
      setDialog({ title: "Operation result", view: response.data });
    else setDialog(null);
    return response;
  }
  return (
    <section className="rounded-2xl border border-[#E6ECE9] bg-white shadow-sm dark:border-[#1E3A2F] dark:bg-[#0D211A]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6ECE9] p-5 dark:border-[#1E3A2F]">
        <h2 className="text-lg font-semibold">{panel.title}</h2>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            onClick={result.reload}
            aria-label={`Refresh ${panel.title}`}
          >
            <RefreshCw size={16} />
          </Button>
          {panel.create && allowed(panel.createRoles) && (
            <Button
              leftIcon={<Plus size={16} />}
              onClick={() =>
                launch({
                  label: `Add ${panel.title.toLowerCase()}`,
                  path: panel.create!,
                })
              }
            >
              Add new
            </Button>
          )}
        </div>
      </div>
      {!panel.singleton && (
        <form
          className="flex gap-2 px-5 pt-4"
          onSubmit={(event) => {
            event.preventDefault();
            setAppliedSearch(search.trim());
          }}
        >
          <div className="max-w-sm flex-1">
            <Input
              aria-label={`Search ${panel.title}`}
              placeholder="Filter records on this page…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <Button type="submit" variant="outline">
            Filter page
          </Button>
        </form>
      )}
      <div className="p-5">
        {result.loading ? (
          <p role="status" className="py-10 text-center text-[#5F6F68]">
            Loading live records…
          </p>
        ) : result.error ? (
          <div
            role="alert"
            className="space-y-3 rounded-xl bg-red-50 p-4 text-red-800"
          >
            <p>{result.error.message}</p>
            <Button variant="outline" onClick={result.reload}>
              Try again
            </Button>
          </div>
        ) : panel.singleton ? (
          <RecordDetails data={result.data} labels={labels} />
        ) : rows.length === 0 ? (
          <div className="py-12 text-center">
            <p className="font-semibold">No records found</p>
            <p className="mt-1 text-sm text-[#5F6F68]">
              New records will appear here after they are saved.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase text-[#5F6F68]">
                <tr>
                  {columns.map((key) => (
                    <th key={key} className="px-3 py-3 font-semibold">
                      {fieldLabel(key)}
                    </th>
                  ))}
                  <th className="px-3 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr
                    key={String(row.id || index)}
                    className="border-t border-[#E6ECE9] hover:bg-[#F7F9F8] dark:border-[#1E3A2F] dark:hover:bg-[#122B22]"
                  >
                    {columns.map((key) => (
                      <td key={key} className="max-w-xs px-3 py-4">
                        <span
                          className={
                            key === "status" || key === "verification_status"
                              ? "rounded-full bg-[#E6F0EC] px-2 py-1 text-xs text-[#01402E]"
                              : ""
                          }
                        >
                          {text(row[key], labels)}
                        </span>
                      </td>
                    ))}
                    <td className="px-3 py-3">
                      <div className="flex min-w-32 flex-wrap gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          aria-label={`View record ${index + 1}`}
                          onClick={() =>
                            setDialog({ title: panel.title, view: row })
                          }
                        >
                          <Eye size={15} />
                        </Button>
                        {panel.edit && allowed(panel.createRoles) && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                              launch(
                                {
                                  label: "Edit record",
                                  path: `${panel.path}/{id}`,
                                  method: "PUT",
                                },
                                row,
                              )
                            }
                          >
                            Edit
                          </Button>
                        )}
                        {panel.actions
                          ?.filter((action) => allowed(action.roles))
                          .map((action) => (
                            <Button
                              key={action.label}
                              size="sm"
                              variant="outline"
                              onClick={() => launch(action, row)}
                            >
                              {action.label}
                            </Button>
                          ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!panel.singleton && (
          <div className="mt-5 flex items-center justify-between text-sm">
            <span>
              {rows.length
                ? `${offset + 1}–${offset + loadedRows.length}`
                : "0 matches"}
              {result.meta?.total != null ? ` of ${result.meta.total}` : ""}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                disabled={offset === 0 || result.loading}
                onClick={() => setOffset(Math.max(0, offset - 25))}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                disabled={
                  (cursorMode
                    ? !result.meta?.next_cursor
                    : loadedRows.length < 25) || result.loading
                }
                onClick={() => {
                  if (cursorMode && result.meta?.next_cursor)
                    setCursors({
                      ...cursors,
                      [offset + 25]: result.meta.next_cursor,
                    });
                  setOffset(offset + 25);
                }}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>
      {dialog && (
        <Dialog
          open
          onClose={() => setDialog(null)}
          title={dialog.title}
          maxWidth="max-w-3xl"
        >
          {dialog.path ? (
            <>
              <p className="mb-4 text-sm text-[#5F6F68]">
                {dialog.path.endsWith("/payments")
                  ? "Simulated payments move no money and are excluded from real balances. Manual records require an actual payment reference. Provider payments are unavailable until a provider is configured."
                  : "Changes are checked and saved by the Wastrica server."}
              </p>
              {dialog.schema && dialog.schema in formSchemas ? (
                <SchemaForm
                  key={dialog.path}
                  schema={dialog.schema as keyof typeof formSchemas}
                  initial={dialog.initial}
                  hidden={[
                    "expected_version",
                    "request_id",
                    ...(dialog.row?.id && dialog.path.endsWith("/inquiries")
                      ? ["listing_id"]
                      : []),
                    ...(dialog.row?.id && dialog.path.endsWith("/saved-sellers")
                      ? ["seller_id"]
                      : []),
                  ]}
                  choices={choices}
                  submitLabel={dialog.title}
                  onSubmit={save}
                />
              ) : (
                <Button
                  onClick={() =>
                    save({}).catch((error) =>
                      toast.error("Action failed", error.message),
                    )
                  }
                >
                  Confirm {dialog.title.toLowerCase()}
                </Button>
              )}
            </>
          ) : dialog.remote ? (
            <RemoteDetails path={dialog.remote} labels={labels} />
          ) : (
            <RecordDetails data={dialog.view} labels={labels} />
          )}
        </Dialog>
      )}
    </section>
  );
}
