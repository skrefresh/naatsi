import { describe, expect, test } from "bun:test";
import { resolveTheme } from "../src/lib/theme";

describe("theme preference", () => {
  test("uses a saved choice before the system preference", () => {
    expect(resolveTheme("dark", false)).toBe("dark");
    expect(resolveTheme("light", true)).toBe("light");
  });

  test("follows the system when nothing is saved", () => {
    expect(resolveTheme(null, true)).toBe("dark");
    expect(resolveTheme(null, false)).toBe("light");
    expect(resolveTheme("system", true)).toBe("dark");
  });
});
