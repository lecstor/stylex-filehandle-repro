/**
 * ============================================================================
 * STYLEX UNPLUGIN FILEHANDLE LEAK REPRODUCTION
 * ============================================================================
 *
 * Run `yarn test:leak` to observe the FILEHANDLE leak.
 * After tests pass the process will hang for ~10s. This is the bug.
 *
 * Root causes:
 *   1. The unplugin spawns a Babel worker that opens a `configFile` search.
 *      Because `configFile: false` is not passed to Babel, it stats the
 *      filesystem looking for babel.config.*, which keeps handles alive.
 *   2. The CSS-watching `setInterval` inside the unplugin is never
 *      `.unref()`'d, so Node's event loop treats it as active work and
 *      refuses to exit until the timer fires or the timeout kills it.
 *
 * The `teardownTimeout` below is intentionally left at 10 000 ms so the
 * hang is clearly visible. A lower value (e.g. 1 000 ms) works around the
 * issue by forcing Vitest to kill the worker sooner.
 * ============================================================================
 */

import { defineConfig } from "vitest/config";
import stylexUnplugin from "@stylexjs/unplugin";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [
    react(),
    stylexUnplugin.vite({
      dev: true,
      useCSSLayers: true,
      unstable_moduleResolution: {
        type: "commonJS",
        rootDir: process.cwd(),
      },
    }),
  ],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/setup.ts"],
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
    teardownTimeout: 10000,
  },
});
