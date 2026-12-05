import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    environment: "node",
    globals: true,
    include: ["packages/**/*.test.ts", "apps/**/*.test.ts", "src/**/*.test.ts"],
  },
});
