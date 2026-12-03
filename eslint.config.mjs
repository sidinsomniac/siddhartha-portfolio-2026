import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // All copy lives in src/content: no literal text in components.
    files: ["src/app/**/*.tsx", "src/components/**/*.tsx"],
    rules: {
      "react/jsx-no-literals": ["error", { noStrings: true, ignoreProps: true }],
    },
  },
  globalIgnores([
    // Build and tool output
    ".next/**",
    "out/**",
    ".wrangler/**",
    "artifacts/**",
    "test-results/**",
    "playwright-report/**",
    // Generated
    "next-env.d.ts",
    "worker-configuration.d.ts",
    // Local-only handoff and tool files
    ".claude/**",
    "docs/**",
    "design/**",
  ]),
]);
