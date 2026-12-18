import type { Genre, Report, Usability } from "../types/report";
import { MNO_OPTIONS, MVNO_PROVIDERS } from "../constants/labels";

/** 同じ項目内は OR、項目どうしは AND で絞り込む。空配列はその項目を絞り込まない */
export type ReportFilters = {
  carriers: string[];
  genres: Genre[];
  usabilities: Usability[];
};

export const EMPTY_FILTERS: ReportFilters = {
  carriers: [],
  genres: [],
  usabilities: [],
};

export function countActiveFilters(f: ReportFilters): number {
  return f.carriers.length + f.genres.length + f.usabilities.length;
}

export function applyFilters(reports: Report[], f: ReportFilters): Report[] {
  return reports.filter(
    (r) =>
      (f.carriers.length === 0 || f.carriers.includes(r.carrier_name)) &&
      (f.genres.length === 0 || f.genres.includes(r.genre)) &&
      (f.usabilities.length === 0 || f.usabilities.includes(r.usability)),
  );
}

/** フィルターに出すキャリア名。既定の選択肢＋投稿にある「その他」の事業者名 */
export function carrierFilterOptions(reports: Report[]): {
  mno: string[];
  mvno: string[];
} {
  const mno: string[] = [...MNO_OPTIONS];
  const mvno = MVNO_PROVIDERS.map((p) => p.name);
  for (const r of reports) {
    const list = r.carrier_type === "MNO" ? mno : mvno;
    if (!list.includes(r.carrier_name)) list.push(r.carrier_name);
  }
  return { mno, mvno };
}

export function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}
