import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // The Prisma client is generated into the repo, and eslint-config-next does not know
    // to skip it. Linting it reported 2717 problems in machine-written code, which buried
    // every real finding in src/ and made `npm run lint` useless.
    "src/generated/**",
  ]),
]);

export default eslintConfig;
