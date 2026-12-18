import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  LocalStorageReportRepository,
  ValidationError,
} from "./reportRepository";
import { MOCK_REPORTS, isSampleReport } from "./mockReports";
import { isReport } from "../lib/validation";
import { applyFilters, EMPTY_FILTERS } from "../lib/filters";
import { networksForProvider } from "../constants/labels";
import { todayString } from "../lib/date";
import type { NewReport } from "../types/report";

const KEY = "test:reports";

const valid: NewReport = {
  latitude: 35.681236,
  longitude: 139.767125,
  place_name: "東京駅",
  memo: " 丸の内北口 ",
  occurred_on: todayString(),
  carrier_type: "MVNO",
  carrier_name: "IIJmio",
  mvno_network: "docomo",
  genre: "video",
  usability: 3,
  frequency: "often",
};

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe("モックデータ", () => {
  it("すべて正しい形で、サンプルと判別できる", () => {
    expect(MOCK_REPORTS.length).toBeGreaterThan(10);
    for (const r of MOCK_REPORTS) {
      expect(isReport(r)).toBe(true);
      expect(isSampleReport(r)).toBe(true);
    }
    const types = new Set(MOCK_REPORTS.map((r) => r.carrier_type));
    expect(types).toEqual(new Set(["MNO", "MVNO"]));
  });
});

describe("LocalStorageReportRepository", () => {
  it("投稿を保存し、新しいインスタンスでも読み込める（再読み込み相当）", async () => {
    const repo = new LocalStorageReportRepository({ key: KEY, includeSamples: false });
    const { report, persisted } = await repo.create(valid);
    expect(persisted).toBe(true);
    expect(report.memo).toBe("丸の内北口");
    expect(report.latitude).toBe(35.681236);
    expect(Date.parse(report.created_at)).not.toBeNaN();

    const again = new LocalStorageReportRepository({ key: KEY, includeSamples: false });
    const { reports, warning } = await again.list();
    expect(warning).toBeNull();
    expect(reports).toEqual([report]);
    expect(isSampleReport(report)).toBe(false);
  });

  it("サンプルと保存済み投稿をまとめて返す", async () => {
    const repo = new LocalStorageReportRepository({ key: KEY });
    await repo.create(valid);
    const { reports } = await repo.list();
    expect(reports.length).toBe(MOCK_REPORTS.length + 1);
  });

  it("不正な投稿は保存しない", async () => {
    const repo = new LocalStorageReportRepository({ key: KEY });
    await expect(
      repo.create({ ...valid, mvno_network: null }),
    ).rejects.toBeInstanceOf(ValidationError);
    await expect(
      repo.create({ ...valid, occurred_on: "2999-01-01" }),
    ).rejects.toBeInstanceOf(ValidationError);
    await expect(
      repo.create({ ...valid, latitude: 120 }),
    ).rejects.toBeInstanceOf(ValidationError);
    await expect(
      repo.create({ ...valid, carrier_type: "MNO", carrier_name: "docomo" }),
    ).rejects.toBeInstanceOf(ValidationError);
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it("壊れた保存データがあっても落ちずに警告を返す", async () => {
    localStorage.setItem(KEY, "{not json");
    const repo = new LocalStorageReportRepository({ key: KEY, includeSamples: false });
    const { reports, warning } = await repo.list();
    expect(reports).toEqual([]);
    expect(warning).not.toBeNull();
  });

  it("壊れたレコードだけ除外する", async () => {
    const repo = new LocalStorageReportRepository({ key: KEY, includeSamples: false });
    const { report } = await repo.create(valid);
    const stored = JSON.parse(localStorage.getItem(KEY)!);
    localStorage.setItem(KEY, JSON.stringify([...stored, { id: "x", genre: "foo" }]));
    const { reports, warning } = await repo.list();
    expect(reports).toEqual([report]);
    expect(warning).not.toBeNull();
  });

  it("保存に失敗しても投稿は表示用に保持する", async () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceededError");
    });
    const repo = new LocalStorageReportRepository({ key: KEY, includeSamples: false });
    const { report, persisted } = await repo.create(valid);
    expect(persisted).toBe(false);
    const { reports } = await repo.list();
    expect(reports).toEqual([report]);
  });
});

describe("フィルター", () => {
  it("項目内は OR、項目間は AND", () => {
    const all = MOCK_REPORTS;
    expect(applyFilters(all, EMPTY_FILTERS)).toHaveLength(all.length);
    const r = applyFilters(all, {
      carriers: ["docomo", "au"],
      genres: [],
      usabilities: [4],
    });
    expect(r.length).toBeGreaterThan(0);
    for (const x of r) {
      expect(["docomo", "au"]).toContain(x.carrier_name);
      expect(x.usability).toBe(4);
    }
  });
});

describe("MVNO の回線", () => {
  it("事業者ごとに選べる回線を絞る", () => {
    expect(networksForProvider("日本通信SIM")).toEqual(["docomo"]);
    expect(networksForProvider("その他の会社")).toEqual(["docomo", "au", "softbank"]);
  });
});
