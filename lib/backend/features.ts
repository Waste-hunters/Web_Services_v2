export type Action = {
  label: string;
  path: string;
  method?: "POST" | "PUT";
  roles?: string[];
  view?: boolean;
  download?: string;
};
export type Panel = {
  title: string;
  path: string;
  columns?: string[];
  create?: string;
  createRoles?: string[];
  edit?: boolean;
  actions?: Action[];
  singleton?: boolean;
};
export type Feature = {
  title: string;
  description: string;
  panels: Panel[];
  roles?: string[];
  dashboard?: boolean;
  settings?: boolean;
  onboarding?: boolean;
};
const generatorAdmins = ["company_admin", "org_admin"];
const assetAdmins = [...generatorAdmins, "branch_admin"];
const managers = [...assetAdmins, "org_manager"];
const collector = "/v1/collector/current";
const company = "/v1/companies/current";
const market = "/v1/marketplace/current";
const district = "/v1/district/current";
const revision = (
  base: string,
  label = "Change status",
  roles?: string[],
): Action => ({ label, path: `${base}/{id}/status-changes`, roles });
const collections = (path: string, writable = false): Panel => ({
  title: "Collections",
  path,
  columns: ["scheduled_date", "address", "status", "estimated_kg", "actual_kg"],
  ...(writable
    ? {
        create: path,
        edit: true,
        actions: [
          revision(path),
          { label: "Assign driver", path: `${path}/{id}/driver-assignments` },
        ],
      }
    : {}),
});
const reports: Panel = {
  title: "Saved operational reports",
  path: "/v1/reports/current",
  create: "/v1/reports/current",
  createRoles: [
    ...managers,
    "collector_admin",
    "buyer_admin",
    "district_admin",
    "platform_admin",
  ],
  columns: ["report_type", "start_date", "end_date", "status"],
  actions: [
    {
      label: "Download CSV",
      path: "/v1/reports/current/{id}/content?format=csv",
      download: "report.csv",
    },
    {
      label: "Download PDF",
      path: "/v1/reports/current/{id}/content?format=pdf",
      download: "report.pdf",
    },
    {
      label: "Record manual submission",
      path: "/v1/reports/current/{id}/manual-submissions",
      roles: [...generatorAdmins, "district_admin", "collector_admin", "buyer_admin"],
    },
  ],
};
const inquiries: Panel = {
  title: "Inquiries and negotiations",
  path: `${market}/inquiries`,
  columns: ["quantity_kg", "price_per_kg", "pickup_date", "status"],
  actions: [
    {
      label: "Messages",
      path: `${market}/inquiries/{id}/messages`,
      view: true,
    },
    {
      label: "Send message",
      path: `${market}/inquiries/{id}/messages`,
      roles: [...generatorAdmins, "buyer_admin"],
    },
    {
      label: "Counteroffer",
      path: `${market}/inquiries/{id}/counter-offers`,
      roles: [...generatorAdmins, "buyer_admin"],
    },
    revision(`${market}/inquiries`, "Accept, decline or withdraw", [
      ...generatorAdmins,
      "buyer_admin",
    ]),
  ],
};
const orders: Panel = {
  title: "Orders",
  path: `${market}/orders`,
  columns: [
    "quantity_kg",
    "total_amount",
    "currency",
    "pickup_date",
    "status",
    "is_simulated",
  ],
  actions: [
    {
      label: "Submit payment",
      path: `${market}/orders/{id}/payments`,
      roles: ["buyer_admin"],
    },
    {
      label: "Complete pickup",
      path: `${market}/orders/{id}/completion`,
      roles: generatorAdmins,
    },
    {
      label: "Rate completed order",
      path: `${market}/orders/{id}/ratings`,
      roles: ["buyer_admin"],
    },
  ],
};
const payments: Panel = {
  title: "Payment records",
  path: "/v1/billing/current/payments",
  columns: ["amount", "currency", "mode", "method", "status", "reference"],
  actions: [
    {
      label: "Verify manual payment",
      path: "/v1/billing/current/payments/{id}/verification-decisions",
      roles: [...generatorAdmins, "district_admin", "platform_admin"],
    },
  ],
};
const listings: Panel = {
  title: "Waste listings",
  path: `${market}/listings`,
  create: `${market}/listings`,
  createRoles: generatorAdmins,
  edit: true,
  columns: ["title", "waste_type", "available_kg", "price_per_kg", "status"],
  actions: [
    revision(`${market}/listings`, "Publish, pause or close", generatorAdmins),
  ],
};
const businesses: Panel = {
  title: "Businesses",
  path: "/v1/platform/businesses",
  columns: [
    "name",
    "kind",
    "business_type",
    "verification_status",
    "is_active",
  ],
  actions: [
    {
      label: "Set IoT sandbox mode",
      path: "/v1/platform/businesses/{id}/sandbox-decisions",
    },
    {
      label: "Review business verification",
      path: "/v1/platform/businesses/{id}/verification-decisions",
    },
    {
      label: "Change business access",
      path: "/v1/platform/businesses/{id}/availability-changes",
    },
  ],
};
const alerts = (base: string): Panel => ({
  title: "Operational alerts",
  path: `${base}/alerts`,
  columns: ["title", "severity", "status", "condition_active", "created_at"],
  actions: [
    revision(`${base}/alerts`, "Acknowledge or resolve", [
      ...managers,
      "platform_admin",
    ]),
  ],
});
const files: Panel = {
  title: "Private attachments",
  path: "/v1/files",
  columns: ["original_name", "content_type", "size_bytes", "created_at"],
  actions: [
    {
      label: "Download attachment",
      path: "/v1/files/{id}/content",
      download: "attachment",
    },
  ],
};
const settings: Feature = {
  title: "Settings",
  description:
    "Manage your business preferences, profile and account security.",
  panels: [files],
  settings: true,
};
const feature = (
  title: string,
  panels: Panel[],
  description = "Live records from your Wastrica account.",
): Feature => ({ title, description, panels });
export const features: Record<string, Feature> = {
  "/organization": {
    ...feature("Business overview", [
      collections(`${company}/collections`),
      alerts(company),
    ]),
    dashboard: true,
  },
  "/organization/onboarding": {
    ...feature("Business onboarding", []),
    onboarding: true,
  },
  "/organization/locations": feature("Branches and locations", [
    {
      title: "Locations",
      path: `${company}/locations`,
      create: `${company}/locations`,
      createRoles: generatorAdmins,
      columns: ["name", "district", "sector", "address", "contact_phone"],
    },
  ]),
  "/organization/bins": feature("Bins by location", [
    {
      title: "Bins",
      path: `${company}/bins`,
      columns: ["label", "location_id", "fill_level_pct", "last_reading_at"],
    },
  ]),
  "/organization/devices": feature("IoT devices", [
    {
      title: "Registered devices",
      path: `${company}/devices`,
      create: `${company}/devices`,
      createRoles: assetAdmins,
      columns: [
        "serial_number",
        "bin_id",
        "is_simulated",
        "is_active",
        "last_seen_at",
      ],
      actions: [
        {
          label: "Revoke device key",
          path: `${company}/devices/{id}/revocation`,
          roles: assetAdmins,
        },
      ],
    },
  ]),
  "/organization/events": feature("Waste measurements", [
    {
      title: "Device measurements",
      path: `${company}/waste-events`,
      columns: [
        "occurred_at",
        "weight_kg",
        "bin_id",
        "is_simulated",
        "waste_type",
        "classification_status",
      ],
      actions: [
        {
          label: "Review classification",
          path: `${company}/waste-events/{id}/classification-reviews`,
          roles: managers,
        },
      ],
    },
    {
      title: "Classification feedback",
      path: `${company}/feedback-cases`,
      create: `${company}/feedback-cases`,
      createRoles: managers,
    },
  ]),
  "/organization/alerts": feature("Alerts", [alerts(company)]),
  "/organization/analytics": feature("Waste analytics", [
    {
      title: "Measured waste summary",
      path: `${company}/analytics/waste-summary`,
      singleton: true,
    },
    reports,
  ]),
  "/organization/compliance": feature(
    "Compliance and reports",
    [
      {
        title: "Internal compliance requirements",
        path: `${company}/compliance-obligations`,
        create: `${company}/compliance-obligations`,
        createRoles: generatorAdmins,
        edit: true,
        columns: ["title", "due_date", "status", "evidence_reference"],
      },
      reports,
    ],
    "Track internal requirements and download operational reports. Record regulatory submissions only after completing them externally.",
  ),
  "/organization/listings": feature("Marketplace", [
    listings,
    inquiries,
    orders,
    payments,
  ]),
  "/organization/sell": feature(
    "Offer materials for sale",
    [files, listings],
    "Upload photos, create a listing, then publish after business verification. Material handling authorizations are reviewed separately.",
  ),
  "/organization/team": feature("Team and branch administrators", [
    {
      title: "Team members",
      path: `${company}/team-members`,
      columns: ["full_name", "email", "role", "is_active"],
      actions: [
        {
          label: "Change team member access",
          path: `${company}/team-members/{id}/availability-changes`,
          roles: generatorAdmins,
        },
      ],
    },
    {
      title: "Staff invitations",
      path: `${company}/staff-invitations`,
      create: `${company}/staff-invitations`,
      createRoles: generatorAdmins,
      actions: [
        {
          label: "Revoke invitation",
          path: `${company}/staff-invitations/{id}/revocation`,
          roles: generatorAdmins,
        },
      ],
    },
    {
      title: "Branch administrator invitations",
      path: `${company}/branch-admin-invitations`,
      columns: ["email", "location_id", "status", "expires_at"],
      actions: [
        {
          label: "Revoke invitation",
          path: `${company}/branch-admin-invitations/{id}/revocation`,
          roles: generatorAdmins,
        },
      ],
    },
  ]),
  "/organization/settings": settings,
  "/company": {
    ...feature("Collection overview", [
      collections(`${collector}/collections`, true),
    ]),
    dashboard: true,
  },
  "/company/collections": feature("Collection scheduling", [
    collections(`${collector}/collections`, true),
  ]),
  "/company/drivers": feature(
    "Drivers and vehicles",
    [
      {
        title: "Driver roster",
        path: `${collector}/drivers`,
        create: `${collector}/drivers`,
        edit: true,
        columns: [
          "full_name",
          "phone",
          "vehicle_type",
          "vehicle_registration",
          "status",
        ],
        actions: [
          {
            label: "Archive driver",
            path: `${collector}/drivers/{id}/archival`,
          },
        ],
      },
    ],
    "Manage roster records and shifts. Driver records do not create login accounts.",
  ),
  "/company/routes": feature("Collection routes", [
    {
      title: "Routes",
      path: `${collector}/routes`,
      create: `${collector}/routes`,
      edit: true,
      columns: ["name", "district_id", "sector", "driver_id"],
      actions: [
        {
          label: "Optimize stop order",
          path: `${collector}/routes/{id}/stop-optimizations`,
        },
        { label: "Archive route", path: `${collector}/routes/{id}/archival` },
      ],
    },
  ]),
  "/company/reports": feature("Collection reports", [reports]),
  "/company/settings": settings,
  "/district": {
    ...feature("District overview", [collections(`${district}/collections`)]),
    dashboard: true,
  },
  "/district/companies": feature("Businesses in this district", [
    { title: "Registered businesses", path: `${district}/businesses` },
  ]),
  "/district/regions": feature("Service areas", [
    {
      title: "District service areas",
      path: `${district}/service-areas`,
      create: `${district}/service-areas`,
      edit: true,
    },
  ]),
  "/district/assign-company": feature("Assign collection companies", [
    {
      title: "Collector assignments by service area",
      path: `${district}/service-areas`,
      create: `${district}/service-areas`,
      edit: true,
    },
  ]),
  "/district/collections": feature("District collections", [
    {
      ...collections(`${district}/collections`),
      actions: [
        {
          label: "Link district payer",
          path: `${district}/collections/{id}/payer-links`,
        },
      ],
    },
  ]),
  "/district/payers": feature("Payers and fees", [
    {
      title: "Registered payers",
      path: `${district}/payers`,
      create: `${district}/payers`,
      edit: true,
      columns: ["name", "payer_type", "sector", "monthly_fee", "hold_active"],
      actions: [
        { label: "Record payment", path: `${district}/payers/{id}/payments` },
        {
          label: "Set collection hold",
          path: `${district}/payers/{id}/hold-decisions`,
        },
      ],
    },
    {
      title: "Current month balances",
      path: `${district}/payer-balances`,
      columns: ["name", "period", "monthly_fee", "paid_amount", "balance"],
    },
    payments,
  ]),
  "/district/smart-bins": feature("District smart bins", [
    {
      title: "Bin readings by location",
      path: `${district}/bins`,
      columns: ["label", "location_id", "fill_level_pct", "last_reading_at"],
    },
  ]),
  "/district/reports": feature("District reports", [reports]),
  "/district/notifications": feature("Notifications", [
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
  ]),
  "/district/settings": settings,
  "/buyer": {
    ...feature("Material marketplace", [
      {
        title: "Available materials",
        path: `${market}/listings`,
        columns: [
          "title",
          "waste_type",
          "available_kg",
          "minimum_order_kg",
          "price_per_kg",
        ],
        actions: [{ label: "Send inquiry", path: `${market}/inquiries` }],
      },
    ]),
    dashboard: true,
  },
  "/buyer/companies": feature("Verified sellers", [
    {
      title: "Seller directory",
      path: "/v1/marketplace/sellers",
      actions: [
        { label: "Save seller", path: "/v1/buyer/current/saved-sellers" },
      ],
    },
    {
      title: "Saved sellers",
      path: "/v1/buyer/current/saved-sellers",
      actions: [
        {
          label: "Remove saved seller",
          path: "/v1/buyer/current/saved-sellers/{id}/archival",
        },
      ],
    },
  ]),
  "/buyer/inquiries": feature("Negotiations and orders", [
    inquiries,
    orders,
    payments,
  ]),
  "/buyer/analytics": {
    ...feature("Purchasing analytics", [orders, reports]),
    dashboard: true,
  },
  "/buyer/settings": settings,
  "/admin": { ...feature("Platform overview", [businesses]), dashboard: true },
  "/admin/companies": feature("Business administration", [businesses]),
  "/admin/users": feature("Accounts and invitations", [
    {
      title: "Platform accounts",
      path: "/v1/platform/users",
      columns: ["full_name", "email", "role", "is_active"],
      actions: [
        {
          label: "Change account access",
          path: "/v1/platform/users/{id}/availability-changes",
        },
      ],
    },
    {
      title: "District and developer invitations",
      path: "/v1/platform/account-invitations",
      create: "/v1/platform/account-invitations",
      actions: [
        {
          label: "Revoke invitation",
          path: "/v1/platform/account-invitations/{id}/revocation",
        },
      ],
    },
  ]),
  "/admin/areas": feature("Districts and service areas", [
    {
      title: "Districts",
      path: "/v1/platform/districts",
      create: "/v1/platform/districts",
      edit: true,
    },
    {
      title: "Service areas",
      path: "/v1/platform/service-areas",
      create: "/v1/platform/service-areas",
      edit: true,
    },
  ]),
  "/admin/bins": feature("Platform bins", [
    {
      title: "Bins across businesses",
      path: "/v1/platform/bins",
      columns: [
        "label",
        "organization_id",
        "location_id",
        "fill_level_pct",
        "last_reading_at",
      ],
    },
  ]),
  "/admin/alerts": feature("Platform alerts", [alerts("/v1/platform")]),
  "/admin/contacts": feature("Contact messages", [
    {
      title: "Submitted contact requests",
      path: "/v1/platform/contact-messages",
      columns: ["full_name", "email", "subject", "status", "created_at"],
      actions: [
        {
          label: "Acknowledge message",
          path: "/v1/platform/contact-messages/{id}/acknowledgements",
        },
      ],
    },
  ]),
  "/admin/audit": feature("Audit trail", [
    {
      title: "Audit records",
      path: "/v1/platform/audit-records",
      columns: ["action", "organization_id", "actor_id", "created_at"],
    },
  ]),
  "/admin/settings": settings,
  "/developer": {
    ...feature("Engineering overview", [
      {
        title: "Service health",
        path: "/v1/developer/service-status",
        singleton: true,
      },
      {
        title: "Model registry",
        path: "/v1/developer/model-versions",
        create: "/v1/developer/model-versions",
        actions: [
          {
            label: "Designate production registry version",
            path: "/v1/developer/model-versions/{id}/production-designations",
          },
        ],
      },
      {
        title: "Training requests",
        path: "/v1/developer/training-jobs",
        create: "/v1/developer/training-jobs",
      },
    ]),
    dashboard: true,
  },
  "/developer/api": feature("API and integrations", [
    {
      title: "API request metrics",
      path: "/v1/developer/request-metrics",
      singleton: true,
    },
    {
      title: "Integration connections",
      path: "/v1/developer/integrations",
      actions: [
        {
          label: "Change connection availability",
          path: "/v1/developer/integrations/{name}",
          method: "PUT",
        },
        {
          label: "Test connection",
          path: "/v1/developer/integrations/{name}/connection-tests",
        },
      ],
    },
  ]),
  "/developer/logs": feature("Incidents and classification feedback", [
    {
      title: "Service incidents",
      path: "/v1/developer/incidents",
      create: "/v1/developer/incidents",
      edit: true,
      actions: [revision("/v1/developer/incidents")],
    },
    {
      title: "Classification events",
      path: "/v1/developer/classification-events",
      actions: [
        {
          label: "Record human label",
          path: "/v1/developer/classification-events/{id}/human-labels",
        },
      ],
    },
    {
      title: "Feedback queue",
      path: "/v1/developer/feedback-cases",
      actions: [
        {
          label: "Resolve feedback",
          path: "/v1/developer/feedback-cases/{id}/resolution",
        },
      ],
    },
  ]),
};
for (const path of ["/organization/onboarding", "/organization/team"])
  features[path].roles = generatorAdmins;
for (const path of [
  "/organization/listings",
  "/organization/sell",
  "/organization/compliance",
])
  features[path].roles = [...generatorAdmins, "org_manager", "org_viewer"];
export function featureFor(path: string): Feature | undefined {
  return features[path] || features[path.replace(/\/[^/]+$/, "")];
}
