/**
 * 投稿データの型定義。
 * 保存用の値（英字のコード）と、UI に出す日本語ラベル（constants/labels.ts）は分離している。
 * 将来 Supabase + PostgreSQL（PostGIS）に移す場合も、このまま 1 レコード = 1 行に対応させる想定。
 */

export const CARRIER_TYPES = ["MNO", "MVNO"] as const;
export type CarrierType = (typeof CARRIER_TYPES)[number];

export const MVNO_NETWORKS = ["docomo", "au", "softbank"] as const;
export type MvnoNetwork = (typeof MVNO_NETWORKS)[number];

export const GENRES = [
  "sns",
  "messaging",
  "video",
  "music",
  "navigation",
  "web",
  "game",
  "other",
] as const;
export type Genre = (typeof GENRES)[number];

export const USABILITIES = [1, 2, 3, 4] as const;
/** 1: 快適に使えた 〜 4: 全く使えなかった */
export type Usability = (typeof USABILITIES)[number];

export const FREQUENCIES = [
  "every_time",
  "often",
  "sometimes",
  "only_this_time",
  "unknown",
] as const;
export type Frequency = (typeof FREQUENCIES)[number];

export type Report = {
  id: string;
  latitude: number;
  longitude: number;
  /** 検索で選んだ施設名・駅名など。地図タップで選んだ場合は null */
  place_name: string | null;
  /** 場所の補足メモ（例: ○○駅南側ホーム）。空文字可 */
  memo: string;
  /** 通信しづらかった日付（YYYY-MM-DD） */
  occurred_on: string;
  carrier_type: CarrierType;
  /** MNO 名、または MVNO 事業者名 */
  carrier_name: string;
  /** MVNO の利用回線。MNO の場合は null */
  mvno_network: MvnoNetwork | null;
  genre: Genre;
  usability: Usability;
  frequency: Frequency;
  /** 投稿作成日時（ISO 8601）。ユーザー入力とは別に自動記録 */
  created_at: string;
};

/** 新規投稿時の入力。id と created_at はデータ層で付与する */
export type NewReport = Omit<Report, "id" | "created_at">;
