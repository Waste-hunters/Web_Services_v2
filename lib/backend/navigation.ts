// Sidebar order, short labels and icons for every portal page.
// Pages listed in `features` but not here stay reachable by URL (for example from a
// dashboard banner) but are not shown in the sidebar.
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bell,
  Boxes,
  Building2,
  ClipboardCheck,
  Cpu,
  FileBarChart,
  Gauge,
  Inbox,
  LayoutDashboard,
  MapPin,
  MessageSquare,
  Package,
  PlusCircle,
  Route,
  ScrollText,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export const PORTAL_NAMES: Record<string, string> = {
  company: "Collector",
  organization: "Organization",
  district: "District",
  buyer: "Buyer",
  admin: "Platform admin",
  developer: "Developer",
};

export type NavEntry = { href: string; label: string; icon: LucideIcon };

export const NAVIGATION: Record<string, NavEntry[]> = {
  company: [
    { href: "/company", label: "Dashboard", icon: LayoutDashboard },
    { href: "/company/collections", label: "Collections", icon: Truck },
    { href: "/company/drivers", label: "Drivers", icon: Users },
    { href: "/company/routes", label: "Routes", icon: Route },
    { href: "/company/reports", label: "Reports", icon: FileBarChart },
    { href: "/company/settings", label: "Settings", icon: Settings },
  ],
  organization: [
    { href: "/organization", label: "Dashboard", icon: LayoutDashboard },
    { href: "/organization/locations", label: "Locations", icon: MapPin },
    { href: "/organization/bins", label: "Bins", icon: Trash2 },
    { href: "/organization/devices", label: "IoT devices", icon: Cpu },
    { href: "/organization/events", label: "Measurements", icon: Gauge },
    { href: "/organization/alerts", label: "Alerts", icon: AlertTriangle },
    { href: "/organization/analytics", label: "Analytics", icon: BarChart3 },
    { href: "/organization/sell", label: "Sell waste", icon: PlusCircle },
    { href: "/organization/listings", label: "Marketplace", icon: Package },
    { href: "/organization/compliance", label: "Compliance", icon: ShieldCheck },
    { href: "/organization/team", label: "Team", icon: Users },
    { href: "/organization/settings", label: "Settings", icon: Settings },
  ],
  district: [
    { href: "/district", label: "Dashboard", icon: LayoutDashboard },
    { href: "/district/regions", label: "Service areas", icon: MapPin },
    { href: "/district/companies", label: "Businesses", icon: Building2 },
    { href: "/district/collections", label: "Collections", icon: Truck },
    { href: "/district/payers", label: "Payers and fees", icon: Wallet },
    { href: "/district/smart-bins", label: "Smart bins", icon: Trash2 },
    { href: "/district/reports", label: "Reports", icon: FileBarChart },
    { href: "/district/notifications", label: "Notifications", icon: Bell },
    { href: "/district/settings", label: "Settings", icon: Settings },
  ],
  buyer: [
    { href: "/buyer", label: "Marketplace", icon: Store },
    { href: "/buyer/companies", label: "Sellers", icon: ShoppingBag },
    { href: "/buyer/inquiries", label: "Inquiries and orders", icon: MessageSquare },
    { href: "/buyer/analytics", label: "Analytics", icon: BarChart3 },
    { href: "/buyer/settings", label: "Settings", icon: Settings },
  ],
  admin: [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/companies", label: "Businesses", icon: Building2 },
    { href: "/admin/users", label: "Accounts", icon: Users },
    { href: "/admin/areas", label: "Districts and areas", icon: MapPin },
    { href: "/admin/bins", label: "Bins", icon: Boxes },
    { href: "/admin/alerts", label: "Alerts", icon: AlertTriangle },
    { href: "/admin/contacts", label: "Contact messages", icon: Inbox },
    { href: "/admin/audit", label: "Audit trail", icon: ClipboardCheck },
    { href: "/admin/settings", label: "Settings", icon: Settings },
  ],
  developer: [
    { href: "/developer", label: "Overview", icon: Activity },
    { href: "/developer/api", label: "API and integrations", icon: Cpu },
    { href: "/developer/logs", label: "Incidents and feedback", icon: ScrollText },
  ],
};

export function navEntryFor(pathname: string): NavEntry | undefined {
  const portal = pathname.split("/")[1];
  const entries = NAVIGATION[portal] || [];
  return (
    entries.find((entry) => entry.href === pathname) ||
    entries
      .filter((entry) => entry.href !== `/${portal}` && pathname.startsWith(`${entry.href}/`))
      .sort((a, b) => b.href.length - a.href.length)[0]
  );
}
