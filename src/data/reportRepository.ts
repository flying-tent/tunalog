import type { NewReport, Report } from "../types/report";
import { isReport, validateNewReport } from "../lib/validation";
import { MOCK_REPORTS } from "./mockReports";

/**
 * 投稿データの読み書き窓口。UI はこのインターフェースだけに依存する。
 * Supabase に移す際は、同じインターフェースを満たす SupabaseReportRepository を作って差し替える。
 */
export interface ReportRepository {
  list(): Promise<ListResult>;
  create(input: NewReport): Promise<CreateResult>;
}

export type ListResult = {
  reports: Report[];
  /** 保存データの読み込みに失敗した場合など、ユーザーに伝えたい注意 */
  warning: string | null;
};

export type CreateResult = {
  report: Report;
  /** 端末への保存に失敗した場合 false（表示はされるが再読み込みで消える） */
  persisted: boolean;
};

export class ValidationError extends Error {
  readonly errors: string[];
  constructor(errors: string[]) {
    super(errors.join("\n"));
    this.name = "ValidationError";
    this.errors = errors;
  }
}

export const STORAGE_KEY = "tunalog:reports:v1";

function generateId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `r-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function getStorage(): Storage | null {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    // Safari のプライベートモードなどでアクセス自体が例外になることがある
    return null;
  }
}

export class LocalStorageReportRepository implements ReportRepository {
  private readonly key: string;
  private readonly includeSamples: boolean;
  /** 保存に失敗したときも、このセッション中は投稿を保持しておく */
  private memoryOnly: Report[] = [];

  constructor(options: { key?: string; includeSamples?: boolean } = {}) {
    this.key = options.key ?? STORAGE_KEY;
    this.includeSamples = options.includeSamples ?? true;
  }

  private readStored(): { reports: Report[]; warning: string | null } {
    const storage = getStorage();
    if (!storage) {
      return {
        reports: [],
        warning: "この端末では投稿を保存できません。投稿は再読み込みで消えます。",
      };
    }
    let raw: string | null;
    try {
      raw = storage.getItem(this.key);
    } catch {
      return { reports: [], warning: "保存した投稿を読み込めませんでした。" };
    }
    if (!raw) return { reports: [], warning: null };
    try {
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) throw new Error("not an array");
      const valid = parsed.filter(isReport);
      const warning =
        valid.length < parsed.length
          ? "一部の保存データが壊れていたため表示していません。"
          : null;
      return { reports: valid, warning };
    } catch {
      return {
        reports: [],
        warning: "保存データが壊れていたため読み込めませんでした。",
      };
    }
  }

  async list(): Promise<ListResult> {
    const { reports, warning } = this.readStored();
    const ids = new Set(reports.map((r) => r.id));
    const extra = this.memoryOnly.filter((r) => !ids.has(r.id));
    return {
      reports: [...(this.includeSamples ? MOCK_REPORTS : []), ...reports, ...extra],
      warning,
    };
  }

  async create(input: NewReport): Promise<CreateResult> {
    const normalized: NewReport = {
      ...input,
      memo: input.memo.trim(),
      carrier_name: input.carrier_name.trim(),
      place_name: input.place_name?.trim() || null,
    };
    const errors = validateNewReport(normalized);
    if (errors.length > 0) throw new ValidationError(errors);

    const report: Report = {
      ...normalized,
      id: generateId(),
      created_at: new Date().toISOString(),
    };

    const storage = getStorage();
    let persisted = false;
    if (storage) {
      try {
        const { reports } = this.readStored();
        storage.setItem(this.key, JSON.stringify([...reports, report]));
        persisted = true;
      } catch {
        persisted = false;
      }
    }
    if (!persisted) this.memoryOnly.push(report);
    return { report, persisted };
  }
}

export const reportRepository: ReportRepository =
  new LocalStorageReportRepository();
