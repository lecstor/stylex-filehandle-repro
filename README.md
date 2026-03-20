# StyleX Unplugin FILEHANDLE Leak Reproduction

## Purpose

This is a **minimal standalone reproduction** of the `FILEHANDLE` leak that occurs when [`@stylexjs/unplugin`](https://github.com/nicknisi/stylex/tree/main/packages/unplugin) is used as a Vite plugin with [Vitest](https://vitest.dev/).

After all tests pass, the Vitest process hangs instead of exiting cleanly. With the `hanging-process` reporter enabled you will see open `FILEHANDLE` resources keeping the event loop alive.

## The Bug

There are two root causes:

### 1. Missing `configFile: false` in Babel transform calls

The unplugin invokes `transformAsync()` without passing `configFile: false`. Babel then searches the filesystem for `babel.config.*` / `.babelrc.*`, opening file handles that are never closed before the worker shuts down.

```diff
- const result = await transformAsync(code, { ... });
+ const result = await transformAsync(code, { configFile: false, ... });
```

### 2. Missing `.unref()` on the CSS-injection `setInterval`

The unplugin sets up a `setInterval` to poll for CSS changes. Because the timer is never `.unref()`'d, Node.js treats it as active work and will not exit the process until the interval fires or the `teardownTimeout` kills it.

```diff
- const interval = setInterval(() => { ... }, 120);
+ const interval = setInterval(() => { ... }, 120);
+ interval.unref();
```

## Setup

```bash
# Clone this repo, then:
yarn
```

## Reproducing the Bug

```bash
yarn test:leak
```

### What to observe

1. All tests will **pass**.
2. The process will then **hang** for approximately 10 seconds (the `teardownTimeout`).
3. The `hanging-process` reporter will print open `FILEHANDLE` resources to the console, showing the leaked handles.

You can also run `yarn test` (without the hanging-process reporter) and observe that the process takes unnaturally long to exit.

## The Fix

Apply both one-line diffs shown above in the `@stylexjs/unplugin` package source. Together they allow the Vitest process to exit immediately after tests complete.

## Workaround

If you cannot patch the unplugin, reduce `teardownTimeout` in your `vitest.config.ts` so Vitest force-kills the worker sooner:

```ts
// vitest.config.ts
export default defineConfig({
  test: {
    teardownTimeout: 1000, // Force exit after 1s instead of waiting 10s
  },
});
```

## Related

<!-- TODO: link to GitHub issue -->
<!-- TODO: link to PR -->
