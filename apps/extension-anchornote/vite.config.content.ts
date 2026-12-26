import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import { resolve } from "path";

const pkg = JSON.parse(
  readFileSync(resolve(import.meta.dirname, "package.json"), "utf-8"),
) as { version: string };

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  publicDir: false,
  build: {
    target: "es2022",
    outDir: "dist",
    emptyOutDir: false,
    rollupOptions: {
      input: resolve(import.meta.dirname, "src/content.ts"),
      output: {
        format: "iife",
        name: "AnchorNoteContent",
        inlineDynamicImports: true,
        entryFileNames: "content.js",
      },
    },
  },
});
