/** 端末のローカル日付を YYYY-MM-DD で返す */
export function todayString(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function shiftDays(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split("-").map(Number) as [number, number, number];
  return todayString(new Date(y, m - 1, d + days));
}

export type DateValidation =
  | { ok: true }
  | { ok: false; message: string };

/** YYYY-MM-DD 形式・実在する日付・未来でないことを検証する */
export function validateOccurredOn(
  value: string,
  today: string = todayString(),
): DateValidation {
  if (!value) return { ok: false, message: "日付を入力してください" };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return { ok: false, message: "「2026-12-19」の形式で入力してください" };
  }
  const [y, m, d] = value.split("-").map(Number) as [number, number, number];
  const date = new Date(y, m - 1, d);
  if (
    date.getFullYear() !== y ||
    date.getMonth() !== m - 1 ||
    date.getDate() !== d
  ) {
    return { ok: false, message: "存在しない日付です" };
  }
  if (y < 2000) return { ok: false, message: "2000年以降の日付を入力してください" };
  if (value > today) return { ok: false, message: "未来の日付は選べません" };
  return { ok: true };
}

/** 数字だけの入力（20261219 など）を YYYY-MM-DD に整える */
export function normalizeDateInput(raw: string): string {
  const cleaned = raw.replace(/[／/.年月]/g, "-").replace(/日/g, "");
  const digits = cleaned.replace(/\D/g, "");
  if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(cleaned)) {
    const [y, m, d] = cleaned.split("-");
    return `${y}-${m!.padStart(2, "0")}-${d!.padStart(2, "0")}`;
  }
  if (digits.length === 8 && digits === cleaned.replace(/-/g, "")) {
    return `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6, 8)}`;
  }
  return raw.trim();
}

export function formatJapaneseDate(value: string): string {
  const [y, m, d] = value.split("-").map(Number) as [number, number, number];
  if (!y || !m || !d) return value;
  const week = ["日", "月", "火", "水", "木", "金", "土"][
    new Date(y, m - 1, d).getDay()
  ];
  return `${y}年${m}月${d}日（${week}）`;
}
