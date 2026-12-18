import { describe, expect, it } from "vitest";
import { normalizeDateInput, shiftDays, validateOccurredOn } from "./date";

const TODAY = "2026-12-19";

describe("validateOccurredOn", () => {
  it("今日と過去の日付は有効", () => {
    expect(validateOccurredOn("2026-12-19", TODAY).ok).toBe(true);
    expect(validateOccurredOn("2025-01-01", TODAY).ok).toBe(true);
  });
  it("未来の日付は無効", () => {
    expect(validateOccurredOn("2026-12-20", TODAY).ok).toBe(false);
  });
  it("形式違い・存在しない日付は無効", () => {
    expect(validateOccurredOn("2026/12/01", TODAY).ok).toBe(false);
    expect(validateOccurredOn("2026-02-30", TODAY).ok).toBe(false);
    expect(validateOccurredOn("2026-13-01", TODAY).ok).toBe(false);
    expect(validateOccurredOn("", TODAY).ok).toBe(false);
  });
});

describe("normalizeDateInput", () => {
  it("いろいろな書き方を YYYY-MM-DD に整える", () => {
    expect(normalizeDateInput("20261205")).toBe("2026-12-05");
    expect(normalizeDateInput("2026/12/5")).toBe("2026-12-05");
    expect(normalizeDateInput("2026年12月5日")).toBe("2026-12-05");
    expect(normalizeDateInput("2026-12-05")).toBe("2026-12-05");
  });
});

describe("shiftDays", () => {
  it("月をまたいで日付をずらせる", () => {
    expect(shiftDays("2026-12-01", -1)).toBe("2026-11-30");
  });
});
