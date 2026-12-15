"use client";
import { useRef, useState } from "react";
import { formNames, formSchemas } from "@/lib/backend/generated";
import { ApiError } from "@/lib/backend/errors";
import { useToast } from "@/providers/ToastProvider";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export type Schema = {
  type?: string;
  decimal?: boolean;
  title?: string;
  description?: string;
  format?: string;
  pattern?: string;
  minLength?: number;
  maxLength?: number;
  minimum?: number;
  maximum?: number;
  exclusiveMinimum?: number;
  minItems?: number;
  maxItems?: number;
  enum?: readonly (string | number)[];
  const?: unknown;
  default?: unknown;
  required?: readonly string[];
  properties?: Record<string, Schema>;
  items?: Schema;
  $ref?: string;
  anyOf?: Schema[];
  oneOf?: Schema[];
};
export type Choices = Record<string, Array<{ value: string; label: string }>>;
const definitions = formSchemas as unknown as Record<string, Schema>;
export function resolveSchema(input: Schema): Schema {
  const schema = input.$ref
    ? {
        ...definitions[input.$ref.split("/").at(-1)!],
        ...input,
        $ref: undefined,
      }
    : input;
  const variants = schema.anyOf || schema.oneOf;
  if (variants) {
    const choices = variants.filter((item) => item.type !== "null");
    const numeric = choices.find(
      (item) => item.type === "number" || item.type === "integer",
    );
    return {
      ...schema,
      ...resolveSchema(numeric || choices[0] || {}),
      decimal: !!numeric && choices.some((item) => item.type === "string"),
      anyOf: undefined,
      oneOf: undefined,
    };
  }
  return schema;
}
const labels: Record<string, string> = {
  terms_accepted: "I accept the terms of service and privacy policy",
  bin_id: "Bin",
  serial_number: "Device serial number",
  is_simulated: "Simulated device (sandbox accounts only)",
  otp: "Six-digit verification code",
  registration_number: "Registration number / TIN",
  business_id: "Wastenet business account (optional)",
  monthly_fee: "Monthly fee (RWF)",
  billing_start: "First billed month",
  fill_level_pct: "Fill level (%)",
  temperature_c: "Temperature (°C)",
};
export function fieldLabel(path: string): string {
  const key = path.split(".").at(-1) || path;
  if (/^\d+$/.test(key))
    return (
      fieldLabel(path.split(".").slice(0, -1).join(".")) +
      " " +
      (Number(key) + 1)
    );
  return (
    labels[key] ||
    key.replaceAll("_", " ").replace(/^./, (value) => value.toUpperCase())
  );
}
function initialValue(input: Schema, provided?: unknown): unknown {
  const schema = resolveSchema(input);
  if (schema.type === "object")
    return Object.fromEntries(
      Object.entries(schema.properties || {}).map(([name, child]) => [
        name,
        initialValue(
          child,
          (provided as Record<string, unknown> | undefined)?.[name],
        ),
      ]),
    );
  if (provided !== undefined && provided !== null) return provided;
  if (schema.default !== undefined && schema.default !== null)
    return schema.default;
  return schema.type === "array" ? [] : schema.type === "boolean" ? false : "";
}
function clean(
  input: Schema,
  value: unknown,
  path: string,
  required: boolean,
  errors: Record<string, string>,
): unknown {
  const schema = resolveSchema(input);
  if (schema.type === "object")
    return Object.fromEntries(
      Object.entries(schema.properties || {})
        .map(([name, child]) => [
          name,
          clean(
            child,
            (value as Record<string, unknown>)?.[name],
            path ? `${path}.${name}` : name,
            schema.required?.includes(name) || false,
            errors,
          ),
        ])
        .filter(([, item]) => item !== undefined),
    );
  if (schema.type === "array") {
    const rows = (Array.isArray(value) ? value : []).map((item, i) =>
      clean(schema.items || {}, item, `${path}.${i}`, true, errors),
    );
    if (rows.length < (schema.minItems || 0))
      errors[path] = `Add at least ${schema.minItems} item(s).`;
    return rows;
  }
  let result =
    typeof value === "string" && schema.format !== "password"
      ? value.trim()
      : value;
  if (result === "" || result === undefined || result === null) {
    if (required) errors[path] = `${fieldLabel(path)} is required.`;
    return undefined;
  }
  if (schema.const !== undefined && result !== schema.const)
    errors[path] = "Please accept this requirement to continue.";
  if (schema.type === "integer" || schema.type === "number") {
    const number = Number(result);
    if (
      !Number.isFinite(number) ||
      (schema.type === "integer" && !Number.isInteger(number))
    )
      errors[path] = "Enter a valid number.";
    if (
      (schema.minimum !== undefined && number < schema.minimum) ||
      (schema.maximum !== undefined && number > schema.maximum) ||
      (schema.exclusiveMinimum !== undefined &&
        number <= schema.exclusiveMinimum)
    )
      errors[path] = "Enter a number within the allowed range.";
    result = schema.decimal ? String(result) : number;
  }
  if (typeof result === "string") {
    let string = result;
    if (path.endsWith("country_code") || path.endsWith("registration_number"))
      string = string.toUpperCase();
    if (schema.format === "email") string = string.toLowerCase();
    if (schema.format === "date-time" && !Number.isNaN(Date.parse(string)))
      string = new Date(string).toISOString();
    if (schema.minLength && [...string].length < schema.minLength)
      errors[path] = `Use at least ${schema.minLength} characters.`;
    if (schema.maxLength && [...string].length > schema.maxLength)
      errors[path] = `Use no more than ${schema.maxLength} characters.`;
    if (schema.pattern && !new RegExp(schema.pattern).test(string))
      errors[path] = path.includes("phone")
        ? "Use an international number, e.g. +250788123456."
        : "Enter a valid value.";
    if (schema.format === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(string))
      errors[path] = "Enter a valid email address.";
    if (
      schema.format === "uuid" &&
      !/^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i.test(string)
    )
      errors[path] = "Select a valid record.";
    if (
      (path === "password" || path === "new_password") &&
      (new TextEncoder().encode(string).length < 12 ||
        new TextEncoder().encode(string).length > 72)
    )
      errors[path] = "Use a password containing 12–72 UTF-8 bytes.";
    result = string;
  }
  if (schema.enum && !schema.enum.includes(result as string))
    errors[path] = "Choose one of the available options.";
  return result;
}
const selectClass =
  "h-10 w-full rounded-lg border border-[#DCE5DF] bg-white px-3 text-[#102A22] dark:border-[#1E3A2F] dark:bg-[#0D211A] dark:text-white";
function Field({
  input,
  value,
  path,
  required,
  onChange,
  choices,
  errors,
  hidden,
}: {
  input: Schema;
  value: unknown;
  path: string;
  required: boolean;
  onChange: (value: unknown) => void;
  choices: Choices;
  errors: Record<string, string>;
  hidden: string[];
}) {
  const schema = resolveSchema(input);
  if (hidden.includes(path)) return null;
  if (schema.type === "object")
    return (
      <fieldset className="space-y-4 sm:col-span-2 rounded-xl border border-[#E6ECE9] p-4 dark:border-[#1E3A2F]">
        <legend className="px-2 font-semibold">
          {path ? fieldLabel(path) : "Details"}
        </legend>
        <div className="grid gap-4 sm:grid-cols-2">
          {Object.entries(schema.properties || {}).map(([key, child]) => (
            <Field
              key={key}
              input={child}
              value={(value as Record<string, unknown>)?.[key]}
              path={path ? `${path}.${key}` : key}
              required={schema.required?.includes(key) || false}
              onChange={(next) =>
                onChange({ ...(value as object), [key]: next })
              }
              choices={choices}
              errors={errors}
              hidden={hidden}
            />
          ))}
        </div>
      </fieldset>
    );
  const options =
    choices[path] ||
    choices[path.split(".").at(-1)!] ||
    schema.enum?.map((value) => ({
      value: String(value),
      label: String(value)
        .replaceAll("_", " ")
        .replace(/^./, (first) => first.toUpperCase()),
    }));
  if (schema.type === "array") {
    const items = Array.isArray(value) ? value : [];
    return (
      <fieldset className="space-y-3 sm:col-span-2">
        <legend className="mb-2 text-sm font-medium">
          {fieldLabel(path)}
          {required && " *"}
        </legend>
        {items.map((item, i) => (
          <div key={i} className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <Field
                input={schema.items || {}}
                value={item}
                path={`${path}.${i}`}
                required
                onChange={(next) =>
                  onChange(
                    items.map((row, index) => (index === i ? next : row)),
                  )
                }
                choices={{
                  ...choices,
                  [`${path}.${i}`]: options || choices[path],
                }}
                errors={errors}
                hidden={hidden}
              />
            </div>
            <Button
              variant="ghost"
              onClick={() => onChange(items.filter((_, index) => index !== i))}
              aria-label={`Remove ${fieldLabel(path)} ${i + 1}`}
            >
              Remove
            </Button>
          </div>
        ))}
        <Button
          variant="outline"
          disabled={items.length >= (schema.maxItems || 100)}
          onClick={() => onChange([...items, initialValue(schema.items || {})])}
        >
          Add {fieldLabel(path).toLowerCase()}
        </Button>
        {errors[path] && <p className="text-xs text-red-600">{errors[path]}</p>}
      </fieldset>
    );
  }
  const label =
    fieldLabel(path) + (required && schema.type !== "boolean" ? " *" : "");
  return (
    <div
      className={
        path.endsWith("description") ||
        path.endsWith("message") ||
        schema.type === "boolean"
          ? "sm:col-span-2"
          : ""
      }
    >
      {schema.type === "boolean" ? (
        <label className="flex gap-3 text-sm">
          <input
            type="checkbox"
            name={path}
            checked={!!value}
            onChange={(event) => onChange(event.target.checked)}
            className="accent-[#01402E]"
          />
          {label}
        </label>
      ) : options ? (
        <label className="block space-y-1 text-sm">
          {label}
          <select
            name={path}
            value={String(value ?? "")}
            onChange={(event) => onChange(event.target.value)}
            className={selectClass}
            aria-invalid={!!errors[path]}
          >
            <option value="">Choose…</option>
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      ) : schema.type === "string" &&
        !schema.format &&
        (schema.maxLength || 0) >= 500 ? (
        <label className="block space-y-1 text-sm">
          {label}
          <textarea
            name={path}
            rows={3}
            value={String(value ?? "")}
            maxLength={schema.maxLength}
            onChange={(event) => onChange(event.target.value)}
            className="w-full rounded-lg border border-[#DCE5DF] bg-white p-3 dark:border-[#1E3A2F] dark:bg-[#0D211A]"
            aria-invalid={!!errors[path]}
          />
        </label>
      ) : (
        <Input
          name={path}
          label={label}
          type={
            schema.format === "password"
              ? "password"
              : schema.format === "email"
                ? "email"
                : path === "period"
                  ? "month"
                  : path === "window_start" || path === "window_end"
                    ? "time"
                    : schema.format === "date"
                      ? "date"
                      : schema.format === "date-time"
                        ? "datetime-local"
                        : schema.type === "number" || schema.type === "integer"
                          ? "number"
                          : "text"
          }
          step={schema.type === "integer" ? "1" : "any"}
          autoComplete={
            schema.format === "password"
              ? path === "current_password"
                ? "current-password"
                : "new-password"
              : path === "otp"
                ? "one-time-code"
                : undefined
          }
          minLength={schema.minLength}
          maxLength={schema.maxLength}
          min={schema.minimum}
          max={schema.maximum}
          value={String(value ?? "")}
          onChange={(event) => onChange(event.target.value)}
          hint={schema.description}
        />
      )}
      {errors[path] && (
        <p className="mt-1 text-xs text-red-600" role="alert">
          {errors[path]}
        </p>
      )}
    </div>
  );
}
export function SchemaForm({
  schema,
  initial = {},
  submitLabel,
  onSubmit,
  onSuccess,
  choices = {},
  hidden = [],
  disabled = false,
  confirmPassword = false,
  resetAfterSuccess = false,
}: {
  schema: keyof typeof formNames | keyof typeof formSchemas;
  initial?: Record<string, unknown>;
  submitLabel: string;
  onSubmit: (body: Record<string, unknown>) => Promise<unknown>;
  onSuccess?: (result: unknown) => void;
  choices?: Choices;
  hidden?: string[];
  disabled?: boolean;
  confirmPassword?: boolean;
  resetAfterSuccess?: boolean;
}) {
  const definition =
    definitions[(formNames as Record<string, string>)[schema] || schema];
  const makeValues = () => {
    const result = initialValue(definition, initial) as Record<string, unknown>;
    for (const [path, value] of Object.entries(initial)) {
      const parts = path.split(".");
      let current = result;
      for (const part of parts.slice(0, -1))
        current = current[part] as Record<string, unknown>;
      current[parts.at(-1)!] = value;
    }
    return result;
  };
  const [values, setValues] = useState(makeValues);
  const [confirmation, setConfirmation] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const toast = useToast();
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (lock.current || disabled) return;
    const nextErrors: Record<string, string> = {};
    const body = clean(definition, values, "", true, nextErrors) as Record<
      string,
      unknown
    >;
    if (
      confirmPassword &&
      (values.new_password ?? values.password) !== confirmation
    )
      nextErrors.confirmation = "Passwords do not match.";
    setErrors(nextErrors);
    setMessage("");
    if (Object.keys(nextErrors).length) {
      toast.error(
        "Check your details",
        "Correct the highlighted fields and try again.",
      );
      return;
    }
    lock.current = true;
    setBusy(true);
    try {
      const result = await onSubmit(body);
      onSuccess?.(result);
      if (resetAfterSuccess) {
        setValues(makeValues());
        setConfirmation("");
      }
    } catch (error) {
      const text =
        error instanceof Error
          ? error.message
          : "The request failed. Please try again.";
      setMessage(text);
      if (error instanceof ApiError) setErrors(error.fields);
      toast.error("Could not save your details", text);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {message && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          {message}
        </p>
      )}
      <fieldset
        disabled={busy || disabled}
        className="space-y-4 disabled:opacity-60"
      >
        <Field
          input={definition}
          value={values}
          path=""
          required
          onChange={(next) => setValues(next as Record<string, unknown>)}
          choices={choices}
          errors={errors}
          hidden={hidden}
        />
        {confirmPassword && (
          <Input
            label="Confirm password"
            name="confirmation"
            type="password"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            error={errors.confirmation}
            required
          />
        )}
      </fieldset>
      <Button type="submit" loading={busy} disabled={disabled}>
        {submitLabel}
      </Button>
    </form>
  );
}
