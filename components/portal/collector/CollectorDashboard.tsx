"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, CalendarClock, CheckCircle2, Plus, Truck, UserPlus } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { KpiCard } from "@/components/ui/KpiCard";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { DonutChart } from "@/components/charts/DonutChart";
import { BarChart } from "@/components/charts/BarChart";
import { SchemaForm } from "@/components/backend/SchemaForm";
import { StatusBadge } from "@/components/backend/StatusBadge";
import { useCatalog } from "@/components/backend/ResourcePanel";
import { Section, Table } from "@/components/portal/Section";
import { backend } from "@/lib/backend/client";
import { useBackend } from "@/lib/backend/hooks";
import { useAuth } from "@/providers/AuthProvider";
import { useToast } from "@/providers/ToastProvider";
import type { Driver } from "./DriversPage";

const BASE = "/v1/collector/current";

export type Collection = {
  id: string;
  scheduled_date: string;
  window_start: string;
  window_end: string;
  address: string;
  sector: string;
  status: string;
  priority: string;
  estimated_kg: string;
  actual_kg?: string | null;
  driver_id?: string | null;
  version: number;
};

const pad = (n: number) => String(n).padStart(2, "0");
export const localIso = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const isOpen = (c: Collection) => c.status === "pending" || c.status === "delayed";
const kg = (value: unknown) => (Number.isFinite(Number(value)) ? Number(value) : 0);
const time = (value: string) => value.slice(0, 5);

/** Figures for the collector dashboard, all derived from the company's own collections. */
export function collectorSummary(collections: Collection[], today = new Date()) {
  const todayIso = localIso(today);
  const todays = collections.filter((c) => c.scheduled_date === todayIso && c.status !== "cancelled");
  const doneToday = todays.filter((c) => c.status === "completed");
  const days = Array.from({ length: 7 }, (_, index) => {
    const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() + index);
    const iso = localIso(day);
    return {
      label: index === 0 ? "Today" : day.toLocaleDateString(undefined, { weekday: "short" }),
      value: collections.filter((c) => c.scheduled_date === iso && c.status !== "cancelled").length,
    };
  });
  return {
    todayTotal: todays.length,
    todayDone: doneToday.length,
    kgToday: doneToday.reduce((sum, c) => sum + kg(c.actual_kg), 0),
    inProgress: collections.filter((c) => c.status === "in_progress").length,
    delayed: collections.filter((c) => c.status === "delayed").length,
    overdue: collections.filter((c) => isOpen(c) && c.scheduled_date < todayIso).length,
    unassigned: collections
      .filter((c) => isOpen(c) && !c.driver_id && c.scheduled_date >= todayIso)
      .sort((a, b) => a.scheduled_date.localeCompare(b.scheduled_date) || a.window_start.localeCompare(b.window_start)),
    queue: todays.sort((a, b) => a.window_start.localeCompare(b.window_start)),
    byStatus: {
      pending: collections.filter((c) => c.status === "pending").length,
      in_progress: collections.filter((c) => c.status === "in_progress").length,
      delayed: collections.filter((c) => c.status === "delayed").length,
      completed: collections.filter((c) => c.status === "completed").length,
    },
    week: days,
  };
}

function AssignDriver({ collection, drivers, onDone }: { collection: Collection; drivers: Driver[]; onDone: () => void }) {
  const toast = useToast();
  const [driverId, setDriverId] = useState("");
  const [busy, setBusy] = useState(false);
  async function assign() {
    if (!driverId) return;
    setBusy(true);
    try {
      await backend(`${BASE}/collections/${collection.id}/driver-assignments`, {
        method: "POST",
        body: JSON.stringify({ driver_id: driverId, expected_version: collection.version }),
      });
      const name = drivers.find((d) => d.id === driverId)?.full_name || "Driver";
      toast.success("Driver assigned", `${name} will see this pickup in the app.`);
      onDone();
    } catch (error) {
      toast.error("Could not assign driver", error instanceof Error ? error.message : undefined);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="flex items-center justify-end gap-2">
      <select
        aria-label={`Driver for ${collection.address}`}
        value={driverId}
        onChange={(event) => setDriverId(event.target.value)}
        className="h-8 max-w-44 rounded-lg border border-[#E6ECE9] bg-white px-2 text-[12.5px] dark:border-[#1E3A2F] dark:bg-[#0A1A14]"
      >
        <option value="">Choose driver…</option>
        {drivers.map((d) => (
          <option key={d.id} value={d.id}>
            {d.full_name} · {d.status.replace("_", " ")}
          </option>
        ))}
      </select>
      <Button size="sm" disabled={!driverId} loading={busy} onClick={() => void assign()}>
        Assign
      </Button>
    </div>
  );
}

export function CollectorDashboard() {
  const router = useRouter();
  const toast = useToast();
  const { session } = useAuth();
  const canManage = session?.backendRole === "collector_admin";
  const collections = useBackend<Collection[]>(`${BASE}/collections?limit=100`);
  const drivers = useBackend<Driver[]>(`${BASE}/drivers?limit=100`);
  const portal = useBackend<{ business: Record<string, unknown> | null }>("/v1/portals/current");
  const catalog = useCatalog();
  const [scheduling, setScheduling] = useState(false);

  const rows = useMemo(() => collections.data || [], [collections.data]);
  const team = useMemo(() => (drivers.data || []).filter((d) => d.status !== "off_duty"), [drivers.data]);
  const driverName = useMemo(() => new Map((drivers.data || []).map((d) => [d.id, d.full_name])), [drivers.data]);
  const summary = useMemo(() => collectorSummary(rows), [rows]);
  const loading = collections.loading || drivers.loading;
  const available = (drivers.data || []).filter((d) => d.status === "available").length;
  const appUsers = (drivers.data || []).filter((d) => d.user_id).length;

  const reload = () => {
    collections.reload();
    drivers.reload();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Collection overview"
        subtitle={
          portal.data?.business
            ? `Operating as ${String(portal.data.business.name)} · live from your Wastrica account`
            : "Live from your Wastrica account"
        }
        actions={
          canManage ? (
            <>
              <Link
                href="/company/drivers"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E6ECE9] bg-white px-3 text-[12.5px] font-medium hover:bg-[#F7F9F8] dark:border-[#1E3A2F] dark:bg-[#0D211A]"
              >
                <UserPlus className="h-3.5 w-3.5" aria-hidden="true" /> Invite a driver
              </Link>
              <Button size="sm" leftIcon={<Plus className="h-3.5 w-3.5" />} onClick={() => setScheduling(true)}>
                Schedule collection
              </Button>
            </>
          ) : undefined
        }
      />

      <section aria-label="Key figures" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading ? (
          [0, 1, 2, 3].map((index) => <Skeleton key={index} className="h-[132px] w-full rounded-xl" />)
        ) : (
          <>
            <KpiCard
              label="Pickups today"
              value={`${summary.todayDone}/${summary.todayTotal}`}
              icon={CalendarClock}
              badgeText={summary.todayTotal ? `${Math.round((summary.todayDone / summary.todayTotal) * 100)}% done` : undefined}
              subtext={`${summary.todayTotal - summary.todayDone} still to collect`}
              onClick={() => router.push("/company/collections")}
            />
            <KpiCard
              label="In progress"
              value={summary.inProgress}
              icon={Truck}
              badgeText={summary.delayed ? `${summary.delayed} delayed` : undefined}
              badgeTone="warning"
              subtext={`${available} driver${available === 1 ? "" : "s"} available`}
            />
            <KpiCard
              label="Collected today"
              value={`${summary.kgToday.toLocaleString(undefined, { maximumFractionDigits: 1 })} kg`}
              icon={CheckCircle2}
              subtext="Weights reported by drivers"
            />
            <KpiCard
              label="Needs a driver"
              value={summary.unassigned.length}
              icon={AlertTriangle}
              critical={summary.unassigned.length > 0 || summary.overdue > 0}
              badgeText={summary.overdue ? `${summary.overdue} overdue` : undefined}
              badgeTone="danger"
              subtext="Open pickups with no driver"
            />
          </>
        )}
      </section>

      <div className="grid gap-5 lg:grid-cols-12">
        <Section title="Next 7 days" subtitle="Pickups scheduled per day" className="lg:col-span-8">
          {loading ? <Skeleton className="h-[230px] w-full" /> : <BarChart data={summary.week} height={230} ariaLabel="Pickups scheduled per day for the next 7 days" unit=" pickups" />}
        </Section>
        <Section title="Collection status" subtitle={`All ${rows.length} pickups in your schedule`} className="lg:col-span-4">
          {loading ? (
            <Skeleton className="mx-auto h-[200px] w-[200px] rounded-full" />
          ) : rows.length ? (
            <div className="space-y-4">
              <div className="flex justify-center">
                <DonutChart
                  ariaLabel="Collections by status"
                  totalLabel="pickups"
                  segments={[
                    { id: "completed", label: "Collected", value: summary.byStatus.completed, color: "#01402E" },
                    { id: "in_progress", label: "In progress", value: summary.byStatus.in_progress, color: "#2F855A" },
                    { id: "delayed", label: "Delayed", value: summary.byStatus.delayed, color: "#D97706" },
                    { id: "pending", label: "To do", value: summary.byStatus.pending, color: "#CBD5E1" },
                  ]}
                />
              </div>
              <ul className="grid grid-cols-2 gap-2 text-[12.5px]">
                {[
                  ["Collected", summary.byStatus.completed, "#01402E"],
                  ["In progress", summary.byStatus.in_progress, "#2F855A"],
                  ["Delayed", summary.byStatus.delayed, "#D97706"],
                  ["To do", summary.byStatus.pending, "#CBD5E1"],
                ].map(([label, value, color]) => (
                  <li key={String(label)} className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: String(color) }} aria-hidden="true" />
                    <span className="text-[#5F6F68] dark:text-[#9CB2A8]">{label}</span>
                    <span className="ml-auto font-semibold">{value}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <EmptyState title="No collections yet" description="Schedule a collection to see it here." />
          )}
        </Section>
      </div>

      <Section
        title="Needs a driver"
        subtitle="Open pickups from today onwards with nobody assigned"
        flush
        actions={<Link href="/company/collections" className="text-[12.5px] font-semibold text-[#01402E] hover:underline dark:text-[#6EE7B7]">All collections</Link>}
      >
        <Table
          rows={summary.unassigned.slice(0, 8)}
          rowKey={(c) => c.id}
          empty={<EmptyState title="Every open pickup has a driver" description="New collections without a driver show up here." />}
          columns={[
            { header: "When", render: (c) => <span className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">{c.scheduled_date} · {time(c.window_start)}</span> },
            { header: "Address", render: (c) => <span>{c.address}<span className="block text-[12px] text-[#7D9188]">{c.sector}</span></span> },
            { header: "Priority", render: (c) => <StatusBadge column="priority" value={c.priority === "high" ? "high" : "normal"} /> },
            { header: "Estimated", render: (c) => `${kg(c.estimated_kg).toLocaleString()} kg` },
            {
              header: "Assign",
              align: "right",
              render: (c) => (canManage ? <AssignDriver collection={c} drivers={team} onDone={reload} /> : null),
            },
          ]}
        />
      </Section>

      <div className="grid gap-5 lg:grid-cols-12">
        <Section title="Today's queue" subtitle="In time order" className="lg:col-span-8" flush>
          <Table
            rows={summary.queue}
            rowKey={(c) => c.id}
            empty={<EmptyState title="Nothing scheduled today" />}
            columns={[
              { header: "Window", render: (c) => <span className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">{time(c.window_start)}–{time(c.window_end)}</span> },
              { header: "Address", render: (c) => c.address },
              { header: "Driver", render: (c) => (c.driver_id ? driverName.get(c.driver_id) || "Assigned" : <span className="text-[#B45309]">Not assigned</span>) },
              { header: "Status", render: (c) => <StatusBadge column="status" value={c.status} /> },
              { header: "Weight", align: "right", render: (c) => (c.status === "completed" ? `${kg(c.actual_kg).toLocaleString()} kg` : `~${kg(c.estimated_kg).toLocaleString()} kg`) },
            ]}
          />
        </Section>
        <Section
          title="Drivers"
          subtitle={`${appUsers} of ${(drivers.data || []).length} use the driver app`}
          className="lg:col-span-4"
          flush
          actions={<Link href="/company/drivers" className="text-[12.5px] font-semibold text-[#01402E] hover:underline dark:text-[#6EE7B7]">Manage</Link>}
        >
          {(drivers.data || []).length ? (
            <ul className="divide-y divide-[#EFF3F1] dark:divide-[#152D24]">
              {(drivers.data || []).slice(0, 8).map((d) => (
                <li key={d.id} className="flex items-center gap-3 px-5 py-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E6F0EC] text-[12px] font-bold text-[#01402E] dark:bg-[#10B981]/15 dark:text-[#6EE7B7]">
                    {d.full_name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold">{d.full_name}</p>
                    <p className="truncate text-[11.5px] capitalize text-[#7D9188]">
                      {d.vehicle_type}
                      {d.vehicle_registration ? ` · ${d.vehicle_registration}` : ""}
                      {d.user_id ? "" : " · no app access"}
                    </p>
                  </div>
                  <StatusBadge column="status" value={d.status} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-5">
              <EmptyState title="No drivers yet" actionLabel={canManage ? "Add a driver" : undefined} onAction={() => router.push("/company/drivers")} />
            </div>
          )}
        </Section>
      </div>

      {scheduling && (
        <Dialog open onClose={() => setScheduling(false)} title="Schedule collection" maxWidth="max-w-3xl">
          <SchemaForm
            schema="CollectionInput"
            choices={catalog.choices}
            submitLabel="Schedule collection"
            onSubmit={(body) => backend(`${BASE}/collections`, { method: "POST", body: JSON.stringify(body) })}
            onSuccess={() => {
              toast.success("Collection scheduled", "Assign a driver so it appears in their app.");
              setScheduling(false);
              reload();
            }}
          />
        </Dialog>
      )}
    </div>
  );
}
