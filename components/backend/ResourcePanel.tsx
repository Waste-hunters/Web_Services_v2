"use client";
import { useEffect, useState } from "react";
import { RefreshCw, Plus, Eye, MoreHorizontal, Search } from "lucide-react";
import { backend, downloadFile } from "@/lib/backend/client";
import { newRequestId } from "@/lib/backend/request-id";
import { useBackend } from "@/lib/backend/hooks";
import { operations, formSchemas } from "@/lib/backend/generated";
import type { Panel, Action } from "@/lib/backend/features";
import { SchemaForm, fieldLabel, type Choices } from "./SchemaForm";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Badge } from "@/components/ui/Badge";
import { DropdownMenu } from "@/components/ui/DropdownMenu";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { BADGE_COLUMNS, StatusBadge } from "./StatusBadge";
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
  const raw = String(value);
  if (labels.has(raw)) return labels.get(raw)!;
  if (/^-?\d+\.\d+$/.test(raw))
    return Number(raw).toLocaleString(undefined, { maximumFractionDigits: 2 });
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const [y, m, d] = raw.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(undefined, {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(raw) && !Number.isNaN(Date.parse(raw)))
    return new Date(raw).toLocaleString(undefined, {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  if (/^[a-z][a-z_]*$/.test(raw)) {
    const words = raw.replaceAll("_", " ");
    return words.charAt(0).toUpperCase() + words.slice(1);
  }
  return raw.replaceAll("_", " ");
}
/** Table headers name the thing, not its id: the cells show names from the catalog. */
function columnLabel(key: string) {
  return fieldLabel(key.endsWith("_id") ? key.slice(0, -3) : key);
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
    districts: ["district"],
    customers: ["customer_id"],
    collectors: ["collector_id"],
    locations: ["location_id"],
    bins: ["bin_id"],
    drivers: ["driver_id"],
    routes: ["route_id"],
    areas: ["area_id"],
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
  const actions = (panel.actions || []).filter((action) => allowed(action.roles));
  const canEdit = panel.edit && allowed(panel.createRoles);
  return (
    <section className="overflow-hidden rounded-xl border border-[#E6ECE9] bg-white shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6ECE9] px-5 py-4 dark:border-[#1E3A2F]">
        <div className="flex min-w-0 items-center gap-2.5">
          <h2 className="truncate text-[15px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
            {panel.title}
          </h2>
          {!panel.singleton && !result.loading && !result.error && (
            <Badge tone="neutral">
              {result.meta?.total != null ? String(result.meta.total) : rows.length}
            </Badge>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!panel.singleton && (
            <form
              className="relative"
              role="search"
              onSubmit={(event) => {
                event.preventDefault();
                setAppliedSearch(search.trim());
              }}
            >
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7D9188]"
                aria-hidden="true"
              />
              <input
                aria-label={`Search ${panel.title}`}
                placeholder="Filter this page…"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  if (!event.target.value) setAppliedSearch("");
                }}
                className="h-8 w-48 rounded-lg border border-[#E6ECE9] bg-[#F7F9F8] pl-8 pr-2 text-[12.5px] outline-none focus:border-[#01402E]/50 focus:bg-white dark:border-[#1E3A2F] dark:bg-[#0A1A14]"
              />
            </form>
          )}
          <Button
            size="sm"
            variant="ghost"
            onClick={result.reload}
            aria-label={`Refresh ${panel.title}`}
          >
            <RefreshCw size={15} />
          </Button>
          {panel.create && allowed(panel.createRoles) && (
            <Button
              size="sm"
              leftIcon={<Plus size={15} />}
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
      <div className={panel.singleton ? "p-5" : ""}>
        {result.loading ? (
          <div role="status" aria-label="Loading records" className="space-y-3 p-5">
            {[0, 1, 2].map((index) => (
              <Skeleton key={index} className="h-10 w-full" />
            ))}
          </div>
        ) : result.error ? (
          <div role="alert" className="m-5 space-y-3 rounded-xl border border-red-200 bg-red-50 p-4 text-[13px] text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
            <p>{result.error.message}</p>
            <Button size="sm" variant="outline" onClick={result.reload}>
              Try again
            </Button>
          </div>
        ) : panel.singleton ? (
          <RecordDetails data={result.data} labels={labels} />
        ) : rows.length === 0 ? (
          <div className="p-5">
            <EmptyState
              title={appliedSearch ? "No matches on this page" : "Nothing here yet"}
              description={
                appliedSearch
                  ? "Try a different word, or clear the filter."
                  : panel.create && allowed(panel.createRoles)
                    ? "Use Add new to create the first record."
                    : "Records appear here as soon as they are saved."
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead className="bg-[#01402E] text-white dark:bg-[#013325]">
                <tr>
                  {columns.map((key) => (
                    <th
                      key={key}
                      scope="col"
                      className="whitespace-nowrap px-4 py-3 text-[11.5px] font-semibold uppercase tracking-wide"
                    >
                      {columnLabel(key)}
                    </th>
                  ))}
                  <th scope="col" className="px-4 py-3 text-right text-[11.5px] font-semibold uppercase tracking-wide">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF3F1] dark:divide-[#152D24]">
                {rows.map((row, index) => {
                  return (
                    <tr
                      key={String(row.id || index)}
                      className="text-[13px] transition-colors hover:bg-[#F7FAF8] dark:hover:bg-[#122B22]"
                    >
                      {columns.map((key, columnIndex) => (
                        <td
                          key={key}
                          className={
                            "max-w-xs px-4 py-3 align-middle " +
                            (columnIndex === 0
                              ? "font-semibold text-[#102A22] dark:text-[#E8F1ED]"
                              : "text-[#3F524A] dark:text-[#C2D3CB]")
                          }
                        >
                          {BADGE_COLUMNS.has(key) ? (
                            <StatusBadge column={key} value={row[key]} />
                          ) : (
                            <span className="line-clamp-2 break-words">{text(row[key], labels)}</span>
                          )}
                        </td>
                      ))}
                      <td className="px-4 py-2 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            aria-label={`View record ${index + 1}`}
                            onClick={() => setDialog({ title: panel.title, view: row })}
                          >
                            <Eye size={15} />
                          </Button>
                          {canEdit && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() =>
                                launch(
                                  { label: "Edit record", path: `${panel.path}/{id}`, method: "PUT" },
                                  row,
                                )
                              }
                            >
                              Edit
                            </Button>
                          )}
                          {actions.length === 1 && (
                            <Button size="sm" variant="outline" onClick={() => launch(actions[0], row)}>
                              {actions[0].label}
                            </Button>
                          )}
                          {actions.length > 1 && (
                            <DropdownMenu
                              trigger={
                                <Button size="sm" variant="outline" aria-label={`More actions for record ${index + 1}`}>
                                  <MoreHorizontal size={15} />
                                </Button>
                              }
                              items={actions.map((action) => ({
                                id: action.label,
                                label: action.label,
                                onClick: () => launch(action, row),
                              }))}
                            />
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {!panel.singleton && !result.loading && !result.error && (rows.length > 0 || offset > 0) && (
          <div className="flex items-center justify-between border-t border-[#E6ECE9] px-5 py-3 text-[12.5px] text-[#5F6F68] dark:border-[#1E3A2F] dark:text-[#9CB2A8]">
            <span>
              {rows.length ? `Showing ${offset + 1}–${offset + loadedRows.length}` : "0 matches"}
              {result.meta?.total != null ? ` of ${result.meta.total}` : ""}
            </span>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={offset === 0 || result.loading}
                onClick={() => setOffset(Math.max(0, offset - 25))}
              >
                Previous
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={
                  (cursorMode ? !result.meta?.next_cursor : loadedRows.length < 25) || result.loading
                }
                onClick={() => {
                  if (cursorMode && result.meta?.next_cursor)
                    setCursors({ ...cursors, [offset + 25]: result.meta.next_cursor });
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
