import { FlatCompat } from "@eslint/eslintrc";
import { fileURLToPath } from "node:url";
import path from "node:path";
const compatibility = new FlatCompat({
  baseDirectory: path.dirname(fileURLToPath(import.meta.url)),
});
const config = [
  {
    ignores: [
      ".next/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
      "test-results/**",
      "playwright-report/**",
      "lib/backend/generated.ts",
    ],
  },
  ...compatibility.extends("next/core-web-vitals", "next/typescript"),
];

export default config;
