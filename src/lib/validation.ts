import {
  CARRIER_TYPES,
  FREQUENCIES,
  GENRES,
  MVNO_NETWORKS,
  USABILITIES,
  type NewReport,
  type Report,
} from "../types/report";
import { validateOccurredOn } from "./date";

export function isValidLatLng(lat: unknown, lng: unknown): boolean {
  return (
    typeof lat === "number" &&
    typeof lng === "number" &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

export const MEMO_MAX = 80;
export const CARRIER_NAME_MAX = 40;

/** 新規投稿の内容を検証し、問題があればメッセージの配列を返す */
export function validateNewReport(
  input: NewReport,
  today?: string,
): string[] {
  const errors: string[] = [];
  if (!isValidLatLng(input.latitude, input.longitude)) {
    errors.push("場所が正しく選択されていません");
  }
  if (input.memo.length > MEMO_MAX) {
    errors.push(`補足メモは${MEMO_MAX}文字以内で入力してください`);
  }
  const date = validateOccurredOn(input.occurred_on, today);
  if (!date.ok) errors.push(date.message);
  if (!CARRIER_TYPES.includes(input.carrier_type)) {
    errors.push("キャリアの種類が不正です");
  }
  const name = input.carrier_name.trim();
  if (!name) errors.push("通信キャリアを選択してください");
  if (name.length > CARRIER_NAME_MAX) {
    errors.push(`事業者名は${CARRIER_NAME_MAX}文字以内で入力してください`);
  }
  if (input.carrier_type === "MVNO") {
    if (!input.mvno_network || !MVNO_NETWORKS.includes(input.mvno_network)) {
      errors.push("利用回線を選択してください");
    }
  } else if (input.mvno_network !== null) {
    errors.push("MNO では利用回線は指定しません");
  }
  if (!GENRES.includes(input.genre)) errors.push("ジャンルを選択してください");
  if (!USABILITIES.includes(input.usability)) {
    errors.push("利用状況を選択してください");
  }
  if (!FREQUENCIES.includes(input.frequency)) {
    errors.push("頻度を選択してください");
  }
  return errors;
}

/** localStorage など外部から読んだ値が Report として正しいかを判定する */
export function isReport(value: unknown): value is Report {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  if (typeof v.id !== "string" || !v.id) return false;
  if (typeof v.created_at !== "string" || Number.isNaN(Date.parse(v.created_at))) {
    return false;
  }
  if (typeof v.memo !== "string" || typeof v.carrier_name !== "string") {
    return false;
  }
  if (v.place_name !== null && typeof v.place_name !== "string") return false;
  try {
    // 日付の「未来」判定は保存時の検証に任せ、読み込み時は形式だけ見る
    return (
      validateNewReport(v as unknown as NewReport, "9999-12-31").length === 0
    );
  } catch {
    return false;
  }
}
