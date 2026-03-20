// This file does not import StyleX, but the leak still occurs because
// the Vite module graph is shared. The unplugin's interval and Babel
// config-file handles are process-wide, so even pure-utility tests
// will cause the process to hang after completion.

import { describe, it, expect } from "vitest";
import { add, capitalize } from "./utils";

describe("add", () => {
  it("adds two positive numbers", () => {
    expect(add(1, 2)).toBe(3);
  });

  it("handles negative numbers", () => {
    expect(add(-1, 5)).toBe(4);
  });

  it("returns zero when both inputs are zero", () => {
    expect(add(0, 0)).toBe(0);
  });
});

describe("capitalize", () => {
  it("capitalizes the first letter of a lowercase string", () => {
    expect(capitalize("hello")).toBe("Hello");
  });

  it("leaves an already-capitalized string unchanged", () => {
    expect(capitalize("World")).toBe("World");
  });

  it("returns an empty string unchanged", () => {
    expect(capitalize("")).toBe("");
  });
});
