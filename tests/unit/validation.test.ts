import { describe, expect, it } from "vitest";

import { isSafeHttpsUrl, isValidSlug, parsePage, parseQuery } from "@/shared/lib/validation";

describe("isValidSlug", () => {
  it.each(["zombie-sagashitemasu", "AAE8B-6-xhmyrq-597A6A58hf", "ranma-½-2024", "a"])("menerima %s", (s) => {
    expect(isValidSlug(s)).toBe(true);
  });

  it.each(["", "../etc", "a/b", "a\\b", "a b", "a?x", "a#x", "a\u0000", "x".repeat(201), 42, null])(
    "menolak %j",
    (s) => {
      expect(isValidSlug(s)).toBe(false);
    },
  );
});

describe("parsePage", () => {
  it("membaca angka valid", () => {
    expect(parsePage("3")).toBe(3);
    expect(parsePage(["7", "8"])).toBe(7);
  });

  it.each([undefined, "", "0", "-1", "abc", "1.5", "99999", "10001"])("jatuh ke 1 untuk %j", (v) => {
    expect(parsePage(v)).toBe(1);
  });
});

describe("parseQuery", () => {
  it("merapikan spasi", () => {
    expect(parseQuery("  one   piece ")).toBe("one piece");
  });

  it.each([undefined, "", "a", " ", "x".repeat(101)])("menolak %j", (v) => {
    expect(parseQuery(v)).toBeNull();
  });
});

describe("isSafeHttpsUrl", () => {
  it("hanya https", () => {
    expect(isSafeHttpsUrl("https://sametv.online/embed/abc")).toBe(true);
    expect(isSafeHttpsUrl("http://example.com")).toBe(false);
    expect(isSafeHttpsUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeHttpsUrl("//evil.com")).toBe(false);
    expect(isSafeHttpsUrl(undefined)).toBe(false);
  });
});
