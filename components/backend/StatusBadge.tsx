"use client";
import {
  Activity,
  AlertTriangle,
  Boxes,
  Building2,
  CheckCircle2,
  ClipboardList,
  Cpu,
  FileText,
  Gauge,
  MapPin,
  MessageSquare,
  Package,
  Route,
  ShoppingCart,
  Trash2,
  Truck,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { Badge, type BadgeTone } from "@/components/ui/Badge";

/** Columns whose values are shown as coloured badges instead of plain text. */
export const BADGE_COLUMNS = new Set([
  "status",
  "verification_status",
  "severity",
  "classification_status",
  "is_active",
  "is_simulated",
  "hold_active",
  "condition_active",
  "priority",
  "mode",
]);

const TONES: Record<string, BadgeTone> = {
  // finished / healthy
  completed: "green",
  verified: "green",
  active: "green",
  published: "green",
  accepted: "green",
  confirmed: "green",
  resolved: "green",
  available: "green",
  paid: "green",
  approved: "green",
  production: "green",
  succeeded: "green",
  // moving
  in_progress: "blue",
  on_route: "blue",
  scheduled: "blue",
  open: "blue",
  submitted: "blue",
  running: "blue",
  negotiating: "blue",
  countered: "blue",
  acknowledged: "teal",
  // waiting
  pending: "amber",
  pending_review: "amber",
  delayed: "amber",
  draft: "amber",
  paused: "amber",
  queued: "amber",
  warning: "amber",
  medium: "amber",
  invited: "amber",
  // bad
  cancelled: "red",
  rejected: "red",
  declined: "red",
  failed: "red",
  suspended: "red",
  critical: "red",
  high: "red",
  blocked: "red",
  revoked: "red",
  overdue: "red",
  // quiet
  closed: "neutral",
  archived: "neutral",
  withdrawn: "neutral",
  expired: "neutral",
  off_duty: "neutral",
  low: "neutral",
  info: "neutral",
  simulated: "purple",
};

const LABELS: Record<string, string> = {
  pending: "Pending",
  in_progress: "In progress",
  completed: "Completed",
  on_route: "On route",
  off_duty: "Off duty",
  pending_review: "Pending review",
};

export function statusTone(value: string): BadgeTone {
  return TONES[value.toLowerCase()] || "neutral";
}

function humanize(value: string) {
  const text = LABELS[value] || value.replaceAll("_", " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Badge for a status-like value. Booleans get wording that fits the column. */
export function StatusBadge({ column, value }: { column?: string; value: unknown }) {
  if (value == null || value === "") return <span className="text-[#7D9188]">—</span>;
  if (typeof value === "boolean") {
    if (column === "is_simulated")
      return value ? <Badge tone="purple">Simulated</Badge> : <Badge tone="neutral">Real</Badge>;
    if (column === "hold_active")
      return value ? <Badge tone="red">On hold</Badge> : <Badge tone="green">Clear</Badge>;
    if (column === "condition_active")
      return value ? <Badge tone="amber">Ongoing</Badge> : <Badge tone="neutral">Cleared</Badge>;
    return value ? <Badge tone="green">Active</Badge> : <Badge tone="neutral">Inactive</Badge>;
  }
  const text = String(value);
  return (
    <Badge tone={statusTone(text)}>
      {humanize(text)}
    </Badge>
  );
}

/** Icon for a dashboard metric, picked from words in its label. */
export function metricIcon(label: string): LucideIcon {
  const l = label.toLowerCase();
  const rules: Array<[string[], LucideIcon]> = [
    [["completed"], CheckCircle2],
    [["driver", "user", "member", "payer"], Users],
    [["route"], Route],
    [["collection"], Truck],
    [["payment", "rwf", "fee"], Wallet],
    [["service area", "district"], MapPin],
    [["business", "seller"], Building2],
    [["bin"], Trash2],
    [["deposit", "measurement", "measured"], Gauge],
    [["report"], FileText],
    [["inquir"], MessageSquare],
    [["order"], ShoppingCart],
    [["listing"], Package],
    [["incident", "blocked", "alert"], AlertTriangle],
    [["model"], Cpu],
    [["training", "request"], Activity],
    [["device"], Boxes],
  ];
  return rules.find(([words]) => words.some((word) => l.includes(word)))?.[1] || ClipboardList;
}
