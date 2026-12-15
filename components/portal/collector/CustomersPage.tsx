"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Building2,
  Home,
  Mail,
  MoreHorizontal,
  PauseCircle,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Smartphone,
  Users,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { DropdownMenu } from "@/components/ui/DropdownMenu";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { KpiCard } from "@/components/ui/KpiCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { SchemaForm } from "@/components/backend/SchemaForm";
import { Section, Table } from "@/components/portal/Section";
import { backend } from "@/lib/backend/client";
import { useBackend } from "@/lib/backend/hooks";
import { formatMoney, type Customer } from "@/lib/billing";
import { RWANDA_DISTRICTS } from "@/lib/constants/rwanda";
import { useAuth } from "@/providers/AuthProvider";
import { useToast } from "@/providers/ToastProvider";

const BASE = "/v1/collector/current";

type DialogState =
  | { kind: "add" }
  | { kind: "edit"; customer: Customer }
  | { kind: "invite"; customer: Customer }
  | { kind: "hold"; customer: Customer }
  | { kind: "archive"; customer: Customer }
  | null;

type Catalog = { generators?: Array<{ id: string; name: string }> };

const districtChoices = RWANDA_DISTRICTS.map((name) => ({ value: name, label: name }));

/** Who the collector serves and bills every month: households and businesses. */
export function CustomersPage() {
  const { session } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const canManage = session?.backendRole === "collector_admin";
  const customers = useBackend<Customer[]>(`${BASE}/customers?limit=100`);
  const catalog = useBackend<Catalog>(canManage ? "/v1/portals/current/catalog" : null);
  const [dialog, setDialog] = useState<DialogState>(null);
  const [query, setQuery] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  const rows = useMemo(() => customers.data || [], [customers.data]);
  const shown = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return rows;
    return rows.filter((c) =>
      [c.name, c.phone, c.email, c.sector, c.district, c.address].some((v) => (v || "").toLowerCase().includes(needle)),
    );
  }, [rows, query]);
  const stats = useMemo(() => {
    const residents = rows.filter((c) => c.customer_type === "resident");
    return {
      total: rows.length,
      households: residents.length,
      businesses: rows.length - residents.length,
      monthly: rows.filter((c) => !c.hold_active).reduce((sum, c) => sum + Number(c.monthly_fee || 0), 0),
      connected: residents.filter((c) => c.user_id).length,
      onHold: rows.filter((c) => c.hold_active).length,
      currency: rows[0]?.currency || "RWF",
    };
  }, [rows]);

  const choices = useMemo(
    () => ({
      customer_type: [
        { value: "resident", label: "Household" },
        { value: "business", label: "Business" },
      ],
      district: districtChoices,
      business_id: (catalog.data?.generators || []).map((b) => ({ value: b.id, label: b.name })),
    }),
    [catalog.data],
  );

  function done(title: string, body?: string) {
    toast.success(title, body);
    setDialog(null);
    setReason("");
    customers.reload();
  }

  async function act(run: () => Promise<unknown>, title: string, body?: string, failure = "Could not save") {
    setBusy(true);
    try {
      await run();
      done(title, body);
    } catch (error) {
      toast.error(failure, error instanceof Error ? error.message : undefined);
    } finally {
      setBusy(false);
    }
  }

  const invite = (c: Customer) =>
    act(
      () =>
        backend(`${BASE}/customers/${c.id}/account-invitations`, {
          method: "POST",
          body: JSON.stringify({ expected_version: c.version }),
        }),
      "Invitation sent",
      `${c.name} gets an email with a sign-in code for the Wastrica app.`,
      "Could not send invitation",
    );

  const hold = (c: Customer) =>
    act(
      () =>
        backend(`${BASE}/customers/${c.id}/hold-decisions`, {
          method: "POST",
          body: JSON.stringify({ expected_version: c.version, hold_active: !c.hold_active, reason: reason.trim() }),
        }),
      c.hold_active ? "Hold released" : "Customer on hold",
      c.hold_active ? `${c.name} is billed again from next month.` : `${c.name} is not billed while on hold.`,
    );

  const archive = (c: Customer) =>
    act(
      () =>
        backend(`${BASE}/customers/${c.id}/archival`, {
          method: "POST",
          body: JSON.stringify({ expected_version: c.version }),
        }),
      "Customer archived",
      `${c.name} is no longer billed. Past bills stay in your records.`,
      "Could not archive customer",
    );

  function appAccess(c: Customer) {
    if (c.customer_type !== "resident")
      return c.business_id ? (
        <Badge tone="blue">
          <Building2 className="h-3 w-3" aria-hidden="true" /> Pays in the web portal
        </Badge>
      ) : (
        <Badge tone="neutral">Billed by you</Badge>
      );
    if (c.user_id)
      return (
        <Badge tone="green">
          <Smartphone className="h-3 w-3" aria-hidden="true" /> App access
        </Badge>
      );
    return <Badge tone="neutral">Not invited</Badge>;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers"
        subtitle="Households and businesses you collect from. Each is billed its monthly fee; invite households to the Wastrica app to see pickups and pay."
        breadcrumbs={[{ label: "Collector", href: "/company" }, { label: "Customers" }]}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={customers.reload} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>
              Refresh
            </Button>
            {canManage && (
              <Button size="sm" onClick={() => setDialog({ kind: "add" })} leftIcon={<Plus className="h-3.5 w-3.5" />}>
                Add customer
              </Button>
            )}
          </>
        }
      />

      <section aria-label="Customer figures" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {customers.loading ? (
          [0, 1, 2, 3].map((index) => <Skeleton key={index} className="h-[132px] w-full rounded-xl" />)
        ) : (
          <>
            <KpiCard
              label="Customers"
              value={stats.total}
              icon={Users}
              subtext={`${stats.households} households · ${stats.businesses} businesses`}
            />
            <KpiCard label="Billed each month" value={formatMoney(stats.monthly, stats.currency)} icon={Wallet} subtext="Customers not on hold" />
            <KpiCard
              label="Households in the app"
              value={`${stats.connected}/${stats.households}`}
              icon={Smartphone}
              subtext={stats.households - stats.connected > 0 ? `${stats.households - stats.connected} not invited yet` : "Everyone has access"}
            />
            <KpiCard
              label="On hold"
              value={stats.onHold}
              icon={PauseCircle}
              badgeTone="warning"
              badgeText={stats.onHold ? "Not billed" : undefined}
              subtext="Paused service, no new bills"
            />
          </>
        )}
      </section>

      <Section
        title="Customer list"
        subtitle="Bills are created on the 1st of each month from the monthly fee."
        flush
        actions={
          <div className="w-64">
            <Input
              aria-label="Search customers"
              placeholder="Search name, phone or area"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              leftIcon={<Search className="h-3.5 w-3.5" />}
            />
          </div>
        }
      >
        {customers.loading ? (
          <div className="space-y-3 p-5">
            {[0, 1, 2].map((index) => (
              <Skeleton key={index} className="h-10 w-full" />
            ))}
          </div>
        ) : customers.error ? (
          <p role="alert" className="m-5 rounded-xl bg-red-50 p-4 text-[13px] text-red-800">
            {customers.error.message}
          </p>
        ) : (
          <Table
            rows={shown}
            rowKey={(row) => row.id}
            empty={
              <EmptyState
                title={rows.length ? "No customers match your search" : "No customers yet"}
                description={rows.length ? "Try a different name, phone or area." : "Add the households and businesses you collect from."}
                actionLabel={canManage && !rows.length ? "Add customer" : undefined}
                onAction={canManage && !rows.length ? () => setDialog({ kind: "add" }) : undefined}
              />
            }
            columns={[
              {
                header: "Customer",
                render: (c) => (
                  <span className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#01402E]/8 text-[#01402E] dark:bg-[#10B981]/15 dark:text-[#6EE7B7]">
                      {c.customer_type === "resident" ? (
                        <Home className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </span>
                    <span>
                      <span className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">{c.name}</span>
                      <span className="block text-[12px] text-[#7D9188]">
                        {c.category} · {c.phone}
                      </span>
                      {c.email && <span className="block text-[12px] text-[#7D9188]">{c.email}</span>}
                    </span>
                  </span>
                ),
              },
              {
                header: "Address",
                render: (c) => (
                  <span>
                    {c.address}
                    <span className="block text-[12px] text-[#7D9188]">
                      {c.sector}, {c.district}
                    </span>
                  </span>
                ),
              },
              {
                header: "Monthly fee",
                align: "right",
                render: (c) => <span className="whitespace-nowrap font-medium">{formatMoney(c.monthly_fee, c.currency)}</span>,
              },
              { header: "App", render: appAccess },
              {
                header: "Status",
                render: (c) => (c.hold_active ? <Badge tone="red">On hold</Badge> : <Badge tone="green">Active</Badge>),
              },
              {
                header: "Actions",
                align: "right",
                render: (c) => {
                  const canInvite = canManage && c.customer_type === "resident" && !c.user_id;
                  return (
                    <div className="flex items-center justify-end gap-1.5">
                      {canInvite && (
                        <Button size="sm" onClick={() => setDialog({ kind: "invite", customer: c })} leftIcon={<Mail className="h-3.5 w-3.5" />}>
                          Invite to app
                        </Button>
                      )}
                      <DropdownMenu
                        trigger={
                          <Button size="sm" variant="ghost" aria-label={`More actions for ${c.name}`}>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        }
                        items={[
                          {
                            id: "bills",
                            label: "View bills",
                            icon: <Wallet className="h-3.5 w-3.5" />,
                            onClick: () => router.push(`/company/billing?customer=${c.id}`),
                          },
                          ...(canManage
                            ? [
                                { id: "edit", label: "Edit details", icon: <Pencil className="h-3.5 w-3.5" />, onClick: () => setDialog({ kind: "edit", customer: c }) },
                                {
                                  id: "hold",
                                  label: c.hold_active ? "Release hold" : "Put on hold",
                                  icon: <PauseCircle className="h-3.5 w-3.5" />,
                                  onClick: () => setDialog({ kind: "hold", customer: c }),
                                },
                                { id: "archive", label: "Archive customer", danger: true, separatorBefore: true, onClick: () => setDialog({ kind: "archive", customer: c }) },
                              ]
                            : []),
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

      {dialog?.kind === "add" && (
        <Dialog open onClose={() => setDialog(null)} title="Add customer" subtitle="A household or a business you collect from." maxWidth="max-w-2xl">
          <SchemaForm
            schema="CustomerInput"
            initial={{ customer_type: "resident", category: "Household", district: "Gasabo" }}
            choices={choices}
            submitLabel="Add customer"
            onSubmit={(body) => backend(`${BASE}/customers`, { method: "POST", body: JSON.stringify(body) })}
            onSuccess={() => done("Customer added", "Their first bill appears in Bills and payments. Invite households to the app.")}
          />
        </Dialog>
      )}

      {dialog?.kind === "edit" && (
        <Dialog open onClose={() => setDialog(null)} title={`Edit ${dialog.customer.name}`} maxWidth="max-w-2xl">
          <SchemaForm
            schema="CustomerInputUpdate"
            initial={{ ...dialog.customer, expected_version: dialog.customer.version }}
            hidden={["expected_version"]}
            choices={choices}
            submitLabel="Save customer"
            onSubmit={(body) =>
              backend(`${BASE}/customers/${dialog.customer.id}`, { method: "PUT", body: JSON.stringify(body) })
            }
            onSuccess={() => done("Customer saved", "A new monthly fee applies to bills not yet created.")}
          />
        </Dialog>
      )}

      {dialog?.kind === "invite" && (
        <Dialog open onClose={() => setDialog(null)} title={`Invite ${dialog.customer.name}`} subtitle="Give this household the Wastrica app for their pickups and bills.">
          {dialog.customer.email ? (
            <>
              <ol className="list-decimal space-y-1 pl-5 text-[12.5px] text-[#5F6F68] dark:text-[#9CB2A8]">
                <li>
                  We email <strong>{dialog.customer.email}</strong> a 6-digit sign-in code that works for 3 days.
                </li>
                <li>They open the Wastrica app, enter that email and paste the code. There is no password.</li>
                <li>They confirm their name and phone, then see their pickups and bills.</li>
              </ol>
              <div className="mt-5 flex justify-end gap-2">
                <Button variant="outline" onClick={() => setDialog(null)}>
                  Cancel
                </Button>
                <Button loading={busy} onClick={() => void invite(dialog.customer)} leftIcon={<Mail className="h-4 w-4" />}>
                  Send invitation
                </Button>
              </div>
            </>
          ) : (
            <>
              <p className="rounded-lg bg-amber-50 p-3 text-[12.5px] text-amber-900">
                Add this household&apos;s email address first. The invitation and sign-in code are sent there.
              </p>
              <div className="mt-5 flex justify-end gap-2">
                <Button variant="outline" onClick={() => setDialog(null)}>
                  Cancel
                </Button>
                <Button onClick={() => setDialog({ kind: "edit", customer: dialog.customer })} leftIcon={<Pencil className="h-4 w-4" />}>
                  Add email
                </Button>
              </div>
            </>
          )}
        </Dialog>
      )}

      {dialog?.kind === "hold" && (
        <Dialog
          open
          onClose={() => setDialog(null)}
          title={dialog.customer.hold_active ? `Release ${dialog.customer.name}?` : `Put ${dialog.customer.name} on hold?`}
          subtitle={
            dialog.customer.hold_active
              ? "They are billed again from the next month."
              : "No new monthly bills while on hold, for example when service is paused. Existing bills stay."
          }
        >
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              void hold(dialog.customer);
            }}
          >
            <Input
              label="Reason"
              required
              minLength={3}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder={dialog.customer.hold_active ? "e.g. Service resumed" : "e.g. Moved out for two months"}
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setDialog(null)}>
                Cancel
              </Button>
              <Button type="submit" loading={busy} disabled={reason.trim().length < 3}>
                {dialog.customer.hold_active ? "Release hold" : "Put on hold"}
              </Button>
            </div>
          </form>
        </Dialog>
      )}

      {dialog?.kind === "archive" && (
        <Dialog open onClose={() => setDialog(null)} title={`Archive ${dialog.customer.name}?`}>
          <p className="text-[13px] text-[#5F6F68] dark:text-[#9CB2A8]">
            They stop getting monthly bills and leave this list. Past bills and payments stay in your records.
          </p>
          <div className="mt-5 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDialog(null)}>
              Keep customer
            </Button>
            <Button variant="danger" loading={busy} onClick={() => void archive(dialog.customer)}>
              Archive customer
            </Button>
          </div>
        </Dialog>
      )}

      <p className="text-[12px] text-[#7D9188]">
        Track what each customer owes in{" "}
        <Link href="/company/billing" className="font-medium text-[#01402E] underline dark:text-[#6EE7B7]">
          Bills and payments
        </Link>
        .
      </p>
    </div>
  );
}
