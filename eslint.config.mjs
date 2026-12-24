import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  {
    rules: {
      "@typescript-eslint/no-unused-vars": "warn",
      "@typescript-eslint/no-explicit-any": "warn",
      // The React Compiler checks moved from eslint-plugin-react-compiler into
      // eslint-plugin-react-hooks and come with next/core-web-vitals. These two were
      // part of the old rule but are not in that preset.
      "react-hooks/hooks": "error",
      "react-hooks/syntax": "error",
      // New in the preset, not in the old rule. Existing localStorage effects trigger it.
      "react-hooks/set-state-in-effect": "warn",
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "coverage/**", "next-env.d.ts"]),
]);
