"use client";
import { useState } from "react";
import { usePathname, useParams } from "next/navigation";
import Link from "next/link";
import { featureFor, type Feature } from "@/lib/backend/features";
import { useBackend } from "@/lib/backend/hooks";
import { backend } from "@/lib/backend/client";
import { useAuth } from "@/providers/AuthProvider";
import { useToast } from "@/providers/ToastProvider";
import { SchemaForm } from "./SchemaForm";
import { ResourcePanel, useCatalog, type Row } from "./ResourcePanel";
import { Onboarding } from "./Onboarding";
import { metricIcon, StatusBadge } from "./StatusBadge";
import { PageHeader } from "@/components/layout/PageHeader";
import { KpiCard } from "@/components/ui/KpiCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { PORTAL_NAMES, navEntryFor } from "@/lib/backend/navigation";
import { Building2 } from "lucide-react";

function BusinessStatus({
  business,
  showOnboarding,
}: {
  business: Row;
  showOnboarding: boolean;
}) {
  return (
    <section className="flex flex-wrap items-center gap-4 rounded-xl border border-[#E6ECE9] bg-white p-4 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E6F0EC] text-[#01402E] dark:bg-[#10B981]/15 dark:text-[#6EE7B7]">
        <Building2 className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[14px] font-semibold">{String(business.name)}</p>
        <p className="text-[12px] text-[#5F6F68] dark:text-[#9CB2A8]">
          {business.verification_reason
            ? String(business.verification_reason)
            : "Business verification status"}
        </p>
      </div>
      <StatusBadge column="verification_status" value={business.verification_status} />
      {showOnboarding && !business.onboarding_completed_at && (
        <Link
          href="/organization/onboarding"
          className="inline-flex h-8 items-center rounded-lg bg-[#01402E] px-3 text-[12.5px] font-semibold text-white hover:bg-[#012F22]"
        >
          Complete business onboarding
        </Link>
      )}
    </section>
  );
}

const SELECT =
  "mt-1 block h-10 w-full rounded-lg border border-[#E6ECE9] bg-white px-3 text-[13px] outline-none focus:border-[#01402E]/50 dark:border-[#1E3A2F] dark:bg-[#0A1A14]";
function Preferences() {
  const settings = useBackend<Row>("/v1/settings/current");
  const profile = useBackend<Row>("/v1/auth/current-user");
  const { session, retrySession } = useAuth();
  const toast = useToast();
  const canEdit = [
    "company_admin",
    "org_admin",
    "collector_admin",
    "buyer_admin",
    "district_admin",
    "platform_admin",
    "developer_admin",
  ].includes(session?.backendRole || "");
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
        <h2 className="mb-4 text-[15px] font-semibold">Preferences</h2>
        {settings.loading ? (
          <p>Loading…</p>
        ) : settings.error ? (
          <p role="alert">{settings.error.message}</p>
        ) : (
          <SchemaForm
            schema="SettingsInput-Input"
            initial={settings.data}
            submitLabel="Save preferences"
            disabled={!canEdit}
            onSubmit={(body) =>
              backend("/v1/settings/current", {
                method: "PUT",
                body: JSON.stringify(body),
              })
            }
            onSuccess={() => toast.success("Preferences saved")}
          />
        )}
      </section>
      <section className="space-y-5 rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
        <h2 className="text-[15px] font-semibold">Your profile</h2>
        {profile.data && (
          <SchemaForm
            schema="PersonalProfileInput"
            initial={profile.data}
            submitLabel="Save profile"
            onSubmit={(body) =>
              backend("/v1/auth/current-user/profile", {
                method: "PUT",
                body: JSON.stringify(body),
              })
            }
            onSuccess={() => {
              toast.success("Profile saved");
              retrySession();
            }}
          />
        )}
        <Link
          href="/auth/change-password"
          className="inline-block text-sm font-semibold text-emerald-700 underline"
        >
          Change password
        </Link>
      </section>
    </div>
  );
}
function Uploads({ onSuccess }: { onSuccess: () => void }) {
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const { session } = useAuth();
  if (
    !session?.organizationId ||
    ![
      "company_admin",
      "branch_admin",
      "org_admin",
      "org_manager",
      "buyer_admin",
      "collector_admin",
      "district_admin",
    ].includes(session.backendRole || "")
  )
    return null;
  return (
    <section className="rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
      <h2 className="text-[15px] font-semibold">Upload an attachment</h2>
      <p className="my-2 text-sm text-[#5F6F68]">
        Private PNG, JPEG or PDF, up to 8 MB. Select uploaded images when
        editing a listing.
      </p>
      <input
        aria-label="Upload attachment"
        type="file"
        accept="image/png,image/jpeg,application/pdf"
        disabled={busy}
        onChange={async (event) => {
          const file = event.target.files?.[0];
          if (!file) return;
          if (file.size > 8 * 1024 * 1024) {
            toast.error(
              "File is too large",
              "Choose a file smaller than 8 MB.",
            );
            return;
          }
          setBusy(true);
          const data = new FormData();
          data.set("file", file);
          try {
            await backend("/v1/files", { method: "POST", body: data });
            toast.success("Attachment uploaded");
            onSuccess();
          } catch (error) {
            toast.error(
              "Upload failed",
              error instanceof Error ? error.message : "Please try again.",
            );
          } finally {
            setBusy(false);
            event.target.value = "";
          }
        }}
      />
      {busy && <p role="status">Uploading…</p>}
    </section>
  );
}
export function FeaturePage() {
  const pathname = usePathname();
  const params = useParams();
  const { session } = useAuth();
  const portal = pathname.split("/")[1];
  const nav = navEntryFor(pathname);
  const catalog = useCatalog();
  const [revision, setRevision] = useState(0);
  const feature: Feature = featureFor(pathname) || {
    title: "Notifications",
    description: "Notifications for your account.",
    panels: [
      {
        title: "Your notifications",
        path: "/v1/notifications/current",
        actions: [
          {
            label: "Mark read",
            path: "/v1/notifications/current/{id}/acknowledgements",
          },
        ],
      },
    ],
  };
  const context = useBackend<{
    business: Row | null;
    metrics: Record<string, unknown>;
    role: string;
  }>(feature.dashboard ? "/v1/portals/current" : null);
  const [location, setLocation] = useState("");
  const [includeSimulated, setIncludeSimulated] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const telemetryQuery = new URLSearchParams({
    include_simulated: String(includeSimulated),
    ...(startDate ? { start: startDate + "T00:00:00Z" } : {}),
    ...(endDate
      ? {
          end: new Date(
            Date.parse(endDate + "T00:00:00Z") + 86400000,
          ).toISOString(),
        }
      : {}),
  }).toString();
  const locationRows = (catalog.data?.locations || []).filter(
    (row) =>
      !session?.organizationId ||
      row.organization_id === session.organizationId,
  );
  const refresh = () => {
    setRevision((value) => value + 1);
    catalog.reload();
    context.reload();
  };
  if (feature.roles && !feature.roles.includes(session?.backendRole || ""))
    return (
      <p role="alert">
        Your account does not have access to this page. Choose an available page
        from the sidebar.
      </p>
    );
  return (
    <div className="space-y-6">
      <PageHeader
        title={feature.title}
        subtitle={feature.description}
        breadcrumbs={
          pathname === `/${portal}`
            ? undefined
            : [
                { label: PORTAL_NAMES[portal] || portal, href: `/${portal}` },
                ...(params.id && nav && nav.href !== pathname
                  ? [{ label: nav.label, href: nav.href }, { label: "Details" }]
                  : [{ label: nav?.label || feature.title }]),
              ]
        }
      />
      {feature.dashboard && (
        <>
          {context.data?.business && (
            <BusinessStatus
              business={context.data.business}
              showOnboarding={pathname === "/organization"}
            />
          )}
          {context.error ? (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-[13px] text-red-800">
              {context.error.message}
            </p>
          ) : context.loading ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[0, 1, 2, 3].map((index) => (
                <Skeleton key={index} className="h-[132px] w-full rounded-xl" />
              ))}
            </div>
          ) : (
            <section aria-label="Key figures" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Object.entries(context.data?.metrics || {}).map(([label, value]) => (
                <KpiCard
                  key={label}
                  label={label}
                  value={typeof value === "number" ? value.toLocaleString() : String(value)}
                  icon={metricIcon(label)}
                />
              ))}
            </section>
          )}
        </>
      )}
      {feature.onboarding && (
        <Onboarding choices={catalog.choices} onSuccess={refresh} />
      )}
      {feature.settings && <Preferences />}
      {(feature.settings || pathname === "/organization/sell") && (
        <Uploads onSuccess={refresh} />
      )}
      {pathname === "/organization/bins" && (
        <section className="space-y-4 rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
          <h2 className="text-[15px] font-semibold">Add a bin at a location</h2>
          <label className="block text-sm">
            Location
            <select
              aria-label="Location"
              className={SELECT}
              value={location}
              onChange={(event) => setLocation(event.target.value)}
            >
              <option value="">Choose a location…</option>
              {locationRows.map((row) => (
                <option key={row.id} value={row.id}>
                  {row.name}
                </option>
              ))}
            </select>
          </label>
          {location &&
            ["company_admin", "org_admin", "branch_admin"].includes(
              session?.backendRole || "",
            ) && (
              <SchemaForm
                key={location}
                schema="bin"
                submitLabel="Add bin to this location"
                onSubmit={(body) =>
                  backend(`/v1/companies/current/locations/${location}/bins`, {
                    method: "POST",
                    body: JSON.stringify(body),
                  })
                }
                onSuccess={refresh}
                resetAfterSuccess
              />
            )}
        </section>
      )}
      {pathname === "/organization/team" &&
        ["company_admin", "org_admin"].includes(session?.backendRole || "") && (
          <section className="space-y-4 rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
            <h2 className="text-[15px] font-semibold">Invite a branch administrator</h2>
            <select
              aria-label="Branch to administer"
              className={SELECT}
              value={location}
              onChange={(event) => setLocation(event.target.value)}
            >
              <option value="">Choose a branch…</option>
              {locationRows.map((row) => (
                <option key={row.id} value={row.id}>
                  {row.name}
                </option>
              ))}
            </select>
            {location && (
              <SchemaForm
                key={location}
                schema="invitation"
                submitLabel="Email branch invitation"
                onSubmit={(body) =>
                  backend(
                    `/v1/companies/current/locations/${location}/branch-admin-invitations`,
                    { method: "POST", body: JSON.stringify(body) },
                  )
                }
                onSuccess={refresh}
                resetAfterSuccess
              />
            )}
          </section>
        )}
      {(pathname === "/organization/events" ||
        pathname === "/organization/analytics") && (
        <section className="flex flex-wrap items-end gap-4 rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
          <label className="flex gap-2 text-sm">
            <input
              type="checkbox"
              checked={includeSimulated}
              onChange={(event) => setIncludeSimulated(event.target.checked)}
            />
            Include labelled simulator readings
          </label>
          {pathname.endsWith("/analytics") && (
            <>
              <label className="text-sm">
                Start date
                <input
                  type="date"
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                  className={SELECT}
                />
              </label>
              <label className="text-sm">
                End date (inclusive)
                <input
                  type="date"
                  value={endDate}
                  min={startDate}
                  onChange={(event) => setEndDate(event.target.value)}
                  className={SELECT}
                />
              </label>
            </>
          )}
        </section>
      )}
      {feature.panels.map((panel, index) => (
        <ResourcePanel
          key={
            panel.path +
            (panel.path.endsWith("/waste-events") ||
            panel.path.endsWith("/analytics/waste-summary")
              ? telemetryQuery
              : "")
          }
          query={
            panel.path.endsWith("/waste-events") ||
            panel.path.endsWith("/analytics/waste-summary")
              ? telemetryQuery
              : ""
          }
          panel={
            params.id && index === 0
              ? {
                  ...panel,
                  path:
                    panel.path + "/" + encodeURIComponent(String(params.id)),
                  create: undefined,
                  edit: false,
                }
              : panel
          }
          choices={catalog.choices}
          labels={catalog.labels}
          refresh={revision}
        />
      ))}
    </div>
  );
}
