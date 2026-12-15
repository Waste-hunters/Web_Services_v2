"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, LogOut, Shield, Bell } from "lucide-react";
import { PortalSidebar } from "@/components/layout/PortalSidebar";
import { PortalTopbar } from "@/components/layout/PortalTopbar";
import { PageTransition } from "@/components/layout/PageTransition";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/providers/AuthProvider";
import { useToast } from "@/providers/ToastProvider";
import { features } from "@/lib/backend/features";
import { NAVIGATION, PORTAL_NAMES, navEntryFor } from "@/lib/backend/navigation";
import { useBackend } from "@/lib/backend/hooks";
import { backend } from "@/lib/backend/client";
type Notification = {
  id: string;
  title: string;
  body: string;
  created_at: string;
  read_at: string | null;
  href: string;
};
export function PortalShell({
  portal,
  children,
}: {
  portal: string;
  children: React.ReactNode;
}) {
  const { session, ready, authError, logout, retrySession } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [connected, setConnected] = useState(false);
  useEffect(() => {
    setConnected(ready && !!session && session.role === portal);
  }, [ready, session, portal]);
  const notifications = useBackend<Notification[]>(
    connected ? "/v1/notifications/current" : null,
  );
  useEffect(() => {
    if (ready && !authError && (!session || session.role !== portal))
      router.replace(
        session
          ? `/${session.role === "driver" ? "company" : session.role}`
          : `/login?next=${encodeURIComponent(pathname)}`,
      );
  }, [ready, session, authError, router, pathname, portal]);
  if (authError)
    return (
      <div className="m-auto max-w-lg space-y-4 p-10">
        <h1 className="text-xl font-semibold">Unable to verify your session</h1>
        <p>{authError.message}</p>
        <Button onClick={retrySession}>Try again</Button>
      </div>
    );
  if (!connected || !session)
    return (
      <p role="status" className="p-10 text-center">
        Checking your account…
      </p>
    );
  const links = (NAVIGATION[portal] || [])
    .filter((entry) => {
      const feature = features[entry.href];
      return (
        feature &&
        (!feature.roles || feature.roles.includes(session.backendRole || ""))
      );
    })
    .map((entry) => ({ ...entry, exact: entry.href === `/${portal}` }));
  const current = navEntryFor(pathname);
  const menu = [
    {
      id: "security",
      label: "Account security",
      icon: <Shield size={16} />,
      onClick: () => router.push("/auth/change-password"),
    },
    {
      id: "logout",
      label: "Sign out",
      icon: <LogOut size={16} />,
      onClick: () => {
        logout()
          .then(() => router.push("/login"))
          .catch((error) => toast.error("Sign-out failed", error.message));
      },
    },
  ];
  const visibleNotifications = (notifications.data || []).map((row) => ({
    id: row.id,
    title: row.title,
    subtitle: row.body,
    createdAt: row.created_at,
    unread: !row.read_at,
    href: row.href?.startsWith(`/${portal}`)
      ? row.href
      : `/${portal}/notifications`,
  }));
  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#F7F9F8] text-[#102A22] dark:bg-[#081510] dark:text-[#E8F1ED]">
      <PortalSidebar
        homeHref={`/${portal}`}
        rolePill={PORTAL_NAMES[portal] || portal}
        navItems={[
          ...links,
          ...(!links.some((link) => link.href === `/${portal}/notifications`)
            ? [
                {
                  label: "Notifications",
                  href: `/${portal}/notifications`,
                  icon: Bell,
                },
              ]
            : []),
        ]}
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        userName={session.name}
        userSubtitle={session.email}
        userMenuItems={menu}
      />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <PortalTopbar
          pageTitle={
            pathname.endsWith("/notifications")
              ? "Notifications"
              : current?.label || "Workspace"
          }
          portalCaption={`Wastenet · ${PORTAL_NAMES[portal] || portal}`}
          searchPlaceholder="Find a workspace page…"
          onOpenMobileMenu={() => setMobileOpen(true)}
          sidebarCollapsed={collapsed}
          onToggleSidebar={() => setCollapsed(!collapsed)}
          runSearch={(query) => [
            {
              key: "navigation",
              label: "Workspace pages",
              icon: LayoutDashboard,
              items: links
                .filter((link) =>
                  link.label.toLowerCase().includes(query.toLowerCase()),
                )
                .map((link) => ({
                  id: link.href,
                  title: link.label,
                  subtitle: "Open workspace",
                  href: link.href,
                })),
            },
          ]}
          notifications={visibleNotifications}
          unreadCount={visibleNotifications.filter((row) => row.unread).length}
          onMarkAllRead={() => {
            backend("/v1/notifications/current/acknowledgements", {
              method: "POST",
            })
              .then(() => notifications.reload())
              .catch((error) =>
                toast.error("Could not mark notifications read", error.message),
              );
          }}
          notificationsFooterHref={`/${portal}/notifications`}
          userName={session.name}
          userMenuItems={menu}
        />
        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
          <PageTransition className="mx-auto w-full max-w-[1440px]">
            {children}
          </PageTransition>
        </main>
      </div>
    </div>
  );
}
