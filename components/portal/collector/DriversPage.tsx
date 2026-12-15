"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Mail,
  MoreHorizontal,
  Pencil,
  Plus,
  RefreshCw,
  Smartphone,
  Truck,
  UserCheck,
  Users,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { KpiCard } from "@/components/ui/KpiCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { DropdownMenu } from "@/components/ui/DropdownMenu";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { SchemaForm } from "@/components/backend/SchemaForm";
import { StatusBadge } from "@/components/backend/StatusBadge";
import { Section, Table } from "@/components/portal/Section";
import { backend } from "@/lib/backend/client";
import { useBackend } from "@/lib/backend/hooks";
import { useAuth } from "@/providers/AuthProvider";
import { useToast } from "@/providers/ToastProvider";

const BASE = "/v1/collector/current";

export type Driver = {
  id: string;
  full_name: string;
  phone: string;
  email?: string | null;
  vehicle_type: string;
  vehicle_registration?: string | null;
  status: string;
  user_id?: string | null;
  version: number;
};

export type DriverInvitation = {
  id: string;
  email: string;
  driver_id?: string | null;
  expires_at: string;
  accepted_at?: string | null;
  revoked_at?: string | null;
};

export function pendingInvitation(invitations: DriverInvitation[], driverId: string, now = Date.now()) {
  return invitations
    .filter(
      (invite) =>
        invite.driver_id === driverId &&
        !invite.accepted_at &&
        !invite.revoked_at &&
        Date.parse(invite.expires_at) > now,
    )
    .sort((a, b) => Date.parse(b.expires_at) - Date.parse(a.expires_at))[0];
}

const shortDate = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

type DialogState =
  | { kind: "add" }
  | { kind: "edit"; driver: Driver }
  | { kind: "invite"; driver: Driver }
  | { kind: "archive"; driver: Driver }
  | null;

export function DriversPage() {
  const { session } = useAuth();
  const toast = useToast();
  const canManage = session?.backendRole === "collector_admin";
  const drivers = useBackend<Driver[]>(`${BASE}/drivers?limit=100`);
  const invitations = useBackend<DriverInvitation[]>(canManage ? `${BASE}/driver-invitations?limit=100` : null);
  const [dialog, setDialog] = useState<DialogState>(null);
  const [inviteEmail, setInviteEmail] = useState("");
  const [busy, setBusy] = useState(false);

  const rows = useMemo(() => drivers.data || [], [drivers.data]);
  const invites = useMemo(() => invitations.data || [], [invitations.data]);
  const stats = useMemo(
    () => ({
      total: rows.length,
      available: rows.filter((d) => d.status === "available").length,
      onRoute: rows.filter((d) => d.status === "on_route").length,
      connected: rows.filter((d) => d.user_id).length,
      invited: rows.filter((d) => !d.user_id && pendingInvitation(invites, d.id)).length,
    }),
    [rows, invites],
  );

  function reloadAll() {
    drivers.reload();
    invitations.reload();
  }

  function openInvite(driver: Driver) {
    setInviteEmail(driver.email || "");
    setDialog({ kind: "invite", driver });
  }

  async function sendInvite(driver: Driver) {
    setBusy(true);
    try {
      await backend(`${BASE}/drivers/${driver.id}/account-invitations`, {
        method: "POST",
        body: JSON.stringify({ email: inviteEmail.trim() || null }),
      });
      toast.success("Invitation sent", `${driver.full_name} gets an email with a sign-in code for the Wastrica app.`);
      setDialog(null);
      reloadAll();
    } catch (error) {
      toast.error("Could not send invitation", error instanceof Error ? error.message : undefined);
    } finally {
      setBusy(false);
    }
  }

  async function revoke(invite: DriverInvitation) {
    try {
      await backend(`${BASE}/driver-invitations/${invite.id}/revocation`, { method: "POST" });
      toast.success("Invitation cancelled", "The emailed link no longer works.");
      invitations.reload();
    } catch (error) {
      toast.error("Could not cancel invitation", error instanceof Error ? error.message : undefined);
    }
  }

  async function archive(driver: Driver) {
    setBusy(true);
    try {
      await backend(`${BASE}/drivers/${driver.id}/archival`, {
        method: "POST",
        body: JSON.stringify({ expected_version: driver.version }),
      });
      toast.success("Driver archived", `${driver.full_name} is no longer on the roster.`);
      setDialog(null);
      reloadAll();
    } catch (error) {
      toast.error("Could not archive driver", error instanceof Error ? error.message : undefined);
    } finally {
      setBusy(false);
    }
  }

  function access(driver: Driver) {
    if (driver.user_id)
      return (
        <Badge tone="green">
          <Smartphone className="h-3 w-3" aria-hidden="true" /> App connected
        </Badge>
      );
    const invite = pendingInvitation(invites, driver.id);
    if (invite)
      return (
        <div className="space-y-0.5">
          <Badge tone="amber">
            <Mail className="h-3 w-3" aria-hidden="true" /> Invited
          </Badge>
          <p className="text-[11.5px] text-[#7D9188]">
            {invite.email} · until {shortDate(invite.expires_at)}
          </p>
        </div>
      );
    return <Badge tone="neutral">No app access</Badge>;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Drivers"
        subtitle="Your drivers and their vehicles. Invite a driver to give them the Wastrica Field app for their pickups."
        breadcrumbs={[{ label: "Collector", href: "/company" }, { label: "Drivers" }]}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={reloadAll} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>
              Refresh
            </Button>
            {canManage && (
              <Button size="sm" onClick={() => setDialog({ kind: "add" })} leftIcon={<Plus className="h-3.5 w-3.5" />}>
                Add driver
              </Button>
            )}
          </>
        }
      />

      <section aria-label="Driver figures" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {drivers.loading ? (
          [0, 1, 2, 3].map((index) => <Skeleton key={index} className="h-[132px] w-full rounded-xl" />)
        ) : (
          <>
            <KpiCard label="Drivers on roster" value={stats.total} icon={Users} />
            <KpiCard label="Available now" value={stats.available} icon={UserCheck} subtext="Ready for a pickup" />
            <KpiCard label="On route" value={stats.onRoute} icon={Truck} subtext="Doing a pickup now" />
            <KpiCard
              label="Using the app"
              value={`${stats.connected}/${stats.total}`}
              icon={Smartphone}
              badgeText={stats.invited ? `${stats.invited} invited` : undefined}
              badgeTone="warning"
              subtext={stats.total - stats.connected - stats.invited > 0 ? `${stats.total - stats.connected - stats.invited} not invited yet` : "Everyone has access"}
            />
          </>
        )}
      </section>

      <Section title="Driver roster" subtitle="Status changes automatically when a driver starts or finishes a pickup in the app." flush>
        {drivers.loading ? (
          <div className="space-y-3 p-5">
            {[0, 1, 2].map((index) => (
              <Skeleton key={index} className="h-10 w-full" />
            ))}
          </div>
        ) : drivers.error ? (
          <p role="alert" className="m-5 rounded-xl bg-red-50 p-4 text-[13px] text-red-800">
            {drivers.error.message}
          </p>
        ) : (
          <Table
            rows={rows}
            rowKey={(row) => row.id}
            empty={
              <EmptyState
                title="No drivers yet"
                description="Add your first driver, then invite them to the app."
                actionLabel={canManage ? "Add driver" : undefined}
                onAction={canManage ? () => setDialog({ kind: "add" }) : undefined}
              />
            }
            columns={[
              {
                header: "Driver",
                render: (d) => (
                  <Link href={`/company/drivers/${d.id}`} className="group block">
                    <span className="font-semibold text-[#102A22] group-hover:underline dark:text-[#E8F1ED]">{d.full_name}</span>
                    <span className="block text-[12px] text-[#7D9188]">{d.phone}</span>
                  </Link>
                ),
              },
              {
                header: "Vehicle",
                render: (d) => (
                  <span className="capitalize">
                    {d.vehicle_type}
                    {d.vehicle_registration ? <span className="block text-[12px] text-[#7D9188]">{d.vehicle_registration}</span> : null}
                  </span>
                ),
              },
              { header: "Status", render: (d) => <StatusBadge column="status" value={d.status} /> },
              { header: "Driver app", render: access },
              {
                header: "Actions",
                align: "right",
                render: (d) => {
                  if (!canManage) return null;
                  const invite = pendingInvitation(invites, d.id);
                  return (
                    <div className="flex items-center justify-end gap-1.5">
                      {!d.user_id && (
                        <Button size="sm" variant={invite ? "outline" : "primary"} onClick={() => openInvite(d)} leftIcon={<Mail className="h-3.5 w-3.5" />}>
                          {invite ? "Resend" : "Invite to app"}
                        </Button>
                      )}
                      <DropdownMenu
                        trigger={
                          <Button size="sm" variant="ghost" aria-label={`More actions for ${d.full_name}`}>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        }
                        items={[
                          { id: "edit", label: "Edit details", icon: <Pencil className="h-3.5 w-3.5" />, onClick: () => setDialog({ kind: "edit", driver: d }) },
                          ...(invite ? [{ id: "revoke", label: "Cancel invitation", onClick: () => void revoke(invite) }] : []),
                          { id: "archive", label: "Archive driver", danger: true, separatorBefore: true, onClick: () => setDialog({ kind: "archive", driver: d }) },
                        ]}
                      />
                    </div>
                  );
                },
              },
            ]}
          />
        )}
      </Section>

      {dialog?.kind === "invite" && (
        <Dialog open onClose={() => setDialog(null)} title={`Invite ${dialog.driver.full_name}`} subtitle="Give this driver their own sign-in for the Wastrica Field app.">
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              void sendInvite(dialog.driver);
            }}
          >
            <Input
              label="Driver's email"
              type="email"
              required
              value={inviteEmail}
              onChange={(event) => setInviteEmail(event.target.value)}
              placeholder="driver@example.com"
            />
            <ol className="list-decimal space-y-1 pl-5 text-[12.5px] text-[#5F6F68] dark:text-[#9CB2A8]">
              <li>We create the driver&apos;s app account and email a 6-digit sign-in code that works for 3 days.</li>
              <li>They open the Wastrica app, enter this email and paste the code. There is no password.</li>
              <li>They confirm their name and phone, then see the pickups you assign them.</li>
            </ol>
            {pendingInvitation(invites, dialog.driver.id) && (
              <p className="rounded-lg bg-amber-50 p-3 text-[12.5px] text-amber-900">
                Sending again replaces the earlier code.
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setDialog(null)}>
                Cancel
              </Button>
              <Button type="submit" loading={busy} leftIcon={<Mail className="h-4 w-4" />}>
                Send invitation
              </Button>
            </div>
          </form>
        </Dialog>
      )}

      {dialog?.kind === "add" && (
        <Dialog open onClose={() => setDialog(null)} title="Add driver" maxWidth="max-w-2xl">
          <SchemaForm
            schema="DriverInput"
            submitLabel="Add driver"
            onSubmit={(body) => backend(`${BASE}/drivers`, { method: "POST", body: JSON.stringify(body) })}
            onSuccess={() => {
              toast.success("Driver added", "Use Invite to app to give them a sign-in.");
              setDialog(null);
              reloadAll();
            }}
          />
        </Dialog>
      )}

      {dialog?.kind === "edit" && (
        <Dialog open onClose={() => setDialog(null)} title={`Edit ${dialog.driver.full_name}`} maxWidth="max-w-2xl">
          <SchemaForm
            schema="DriverInputUpdate"
            initial={{ ...dialog.driver, expected_version: dialog.driver.version }}
            hidden={["expected_version"]}
            submitLabel="Save driver"
            onSubmit={(body) =>
              backend(`${BASE}/drivers/${dialog.driver.id}`, { method: "PUT", body: JSON.stringify(body) })
            }
            onSuccess={() => {
              toast.success("Driver saved");
              setDialog(null);
              reloadAll();
            }}
          />
        </Dialog>
      )}

      {dialog?.kind === "archive" && (
        <Dialog open onClose={() => setDialog(null)} title={`Archive ${dialog.driver.full_name}?`}>
          <p className="text-[13px] text-[#5F6F68] dark:text-[#9CB2A8]">
            The driver leaves the roster and can no longer be assigned pickups. Their past pickups stay in your records.
          </p>
          <div className="mt-5 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDialog(null)}>
              Keep driver
            </Button>
            <Button variant="danger" loading={busy} onClick={() => void archive(dialog.driver)}>
              Archive driver
            </Button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
