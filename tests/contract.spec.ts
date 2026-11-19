import { test, expect } from "@playwright/test";
import { features } from "../lib/backend/features";
import { operations, formSchemas } from "../lib/backend/generated";
import apiContract from "../docs/backend-openapi.json";
import { newRequestId } from "../lib/backend/request-id";
const normalize = (path: string) =>
  path.split("?")[0].replace(/\{[^}]+\}/g, "{}");

test("Payment request identifiers are UUID v4 values with no randomUUID dependency", () => {
  const ids = Array.from({ length: 100 }, newRequestId);
  expect(new Set(ids).size).toBe(100);
  for (const id of ids) expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
});
test("Every portal resource and workflow exists in the backend contract", () => {
  const missing: string[] = [];
  function check(path: string, method: string) {
    if (
      !operations.some(
        (op) => op.method === method && normalize(op.path) === normalize(path),
      )
    )
      missing.push(`${method} ${path}`);
  }
  for (const feature of Object.values(features))
    for (const panel of feature.panels) {
      check(panel.path, "GET");
      if (panel.create) check(panel.create, "POST");
      if (panel.edit) check(`${panel.path}/{id}`, "PUT");
      for (const action of panel.actions || [])
        check(
          action.path,
          action.view || action.download ? "GET" : action.method || "POST",
        );
    }
  expect(missing).toEqual([]);
});
test("Generated proxy excludes token issuance and IoT authentication", () => {
  expect(
    operations.some((op) =>
      /device-access-tokens|\/iot\/|\/device\//.test(op.path),
    ),
  ).toBe(false);
  expect(
    operations.some((op) => String(op.path) === "/v1/auth/access-tokens"),
  ).toBe(false);
  const publicPaths = operations
    .filter((op) => !op.authenticated)
    .map((op) => op.path);
  expect(publicPaths).toContain("/v1/auth/account-invitation-acceptances");
  expect(publicPaths).toContain("/v1/public/contact-messages");
  expect(publicPaths).not.toContain("/v1/platform/users");
});
test("Every request form schema resolves to the checked API definitions", () => {
  expect(
    operations.filter((op) => op.schema && !(op.schema in formSchemas)),
  ).toEqual([]);
  expect(formSchemas.CompanyRegistration.properties).toHaveProperty(
    "account_type",
  );
  expect(formSchemas.PaymentInput.properties).toHaveProperty("request_id");
});
test("Table columns match declared API response models", () => {
  type Schema = {
    $ref?: string;
    properties?: Record<string, Schema>;
    items?: Schema;
  };
  const schemas = apiContract.components.schemas as unknown as Record<
    string,
    Schema
  >;
  const resolve = (schema?: Schema): Schema =>
    schema?.$ref ? schemas[schema.$ref.split("/").at(-1)!] : schema || {};
  const paths = apiContract.paths as unknown as Record<
    string,
    {
      get?: {
        responses?: Record<
          string,
          { content?: Record<string, { schema?: Schema }> }
        >;
      };
    }
  >;
  const errors: string[] = [];
  for (const feature of Object.values(features))
    for (const panel of feature.panels) {
      const response = resolve(
        paths[panel.path]?.get?.responses?.["200"]?.content?.[
          "application/json"
        ]?.schema,
      );
      const fields = resolve(
        resolve(response.properties?.data).items,
      ).properties;
      if (fields)
        for (const column of panel.columns || [])
          if (!(column in fields)) errors.push(`${panel.path}: ${column}`);
    }
  expect(errors).toEqual([]);
});
