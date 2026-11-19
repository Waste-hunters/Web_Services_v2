"""Generate TypeScript models and form metadata from the checked-in live API contract."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
doc = json.loads((ROOT / "docs/backend-openapi.json").read_text(encoding="utf-8"))
schemas = doc["components"]["schemas"]


def ts(schema):
    if "$ref" in schema:
        return "ApiSchemas[" + json.dumps(schema["$ref"].split("/")[-1]) + "]"
    if "const" in schema:
        return json.dumps(schema["const"])
    if "enum" in schema:
        return " | ".join(json.dumps(v) for v in schema["enum"])
    for key in ("anyOf", "oneOf"):
        if key in schema:
            return "(" + " | ".join(ts(value) for value in schema[key]) + ")"
    kind = schema.get("type")
    if kind == "object":
        if "properties" not in schema:
            return "Record<string, " + (ts(schema["additionalProperties"]) if isinstance(schema.get("additionalProperties"), dict) else "unknown") + ">"
        required = schema.get("required", [])
        return "{ " + "; ".join(json.dumps(k) + ("" if k in required else "?") + ": " + ts(v) for k, v in schema["properties"].items()) + " }"
    if kind == "array":
        return "Array<" + ts(schema.get("items", {})) + ">"
    return {"string": "string", "integer": "number", "number": "number", "boolean": "boolean", "null": "null"}.get(kind, "unknown")


output = "// Generated from docs/backend-openapi.json. Run python scripts/generate_contract.py.\n"
output += "export type ApiSchemas = {\n" + "\n".join("  " + json.dumps(name) + ": " + ts(schema) + ";" for name, schema in sorted(schemas.items())) + "\n};\n"
names = {"registration": "CompanyRegistration", "profile": "CompanyProfile", "location": "wastrica__modules__identity__signup_schemas__LocationInput", "otp": "OtpVerification", "acceptance": "InvitationAcceptance", "bin": "LocationBinInput", "device": "DeviceInput", "review": "ReviewInput", "invitation": "InvitationInput"}
names.update({name: name for name in schemas if schemas[name].get("additionalProperties") is False and "properties" in schemas[name]})
output += "export const formSchemas = " + json.dumps(schemas, indent=2) + " as const;\n"
output += "export const formNames = " + json.dumps(names, indent=2) + " as const;\n"
operations = []
for path, item in doc["paths"].items():
    for method, operation in item.items():
        if method not in {"get", "post", "put"} or operation.get("deprecated") or path.startswith(("/v1/iot/", "/v1/device/")) or path in {"/v1/auth/access-tokens", "/v1/auth/device-access-tokens"}:
            continue
        content = operation.get("requestBody", {}).get("content", {})
        body = content.get("application/json", {}).get("schema", {})
        public = path.startswith("/health/") or path in {"/v1/auth/company-registrations", "/v1/auth/branch-admin-invitation-acceptances", "/v1/auth/account-invitation-acceptances", "/v1/auth/password-recovery-requests", "/v1/auth/password-recovery-verifications", "/v1/public/contact-messages", "/v1/reference/districts"} or "/email-otp/" in path
        operations.append({"path": path, "method": method.upper(), "schema": body.get("$ref", "").split("/")[-1], "summary": operation.get("summary", ""), "authenticated": not public, "multipart": "multipart/form-data" in content})
output += "export const operations = " + json.dumps(operations, indent=2) + " as const;\n"
(ROOT / "lib/backend").mkdir(parents=True, exist_ok=True)
(ROOT / "lib/backend/generated.ts").write_text(output, encoding="utf-8", newline="\n")
