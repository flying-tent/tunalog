import type { Frequency, Genre, MvnoNetwork, Usability } from "../types/report";

export const MNO_OPTIONS = ["docomo", "au", "SoftBank", "楽天モバイル"] as const;

export const MVNO_NETWORK_LABELS: Record<MvnoNetwork, string> = {
  docomo: "docomo回線",
  au: "au回線",
  softbank: "SoftBank回線",
};

/** 「その他（自由入力）」を表す選択肢の値 */
export const MVNO_OTHER = "__other__";

/**
 * MVNO 事業者と利用できる回線（モック用）。
 * すべての事業者・回線の対応関係を網羅したものではない。本番化時は最新情報を確認すること。
 */
export const MVNO_PROVIDERS: { name: string; networks: MvnoNetwork[] }[] = [
  { name: "IIJmio", networks: ["docomo", "au"] },
  { name: "mineo", networks: ["docomo", "au", "softbank"] },
  { name: "NUROモバイル", networks: ["docomo", "au", "softbank"] },
  { name: "日本通信SIM", networks: ["docomo"] },
];

export function networksForProvider(providerKey: string): MvnoNetwork[] {
  const found = MVNO_PROVIDERS.find((p) => p.name === providerKey);
  return found ? found.networks : ["docomo", "au", "softbank"];
}

export const GENRE_OPTIONS: { value: Genre; label: string; icon: string }[] = [
  { value: "sns", label: "SNS", icon: "💬" },
  { value: "messaging", label: "メッセージ", icon: "✉️" },
  { value: "video", label: "動画・配信", icon: "▶️" },
  { value: "music", label: "音楽", icon: "🎵" },
  { value: "navigation", label: "地図・ナビ", icon: "🧭" },
  { value: "web", label: "Web・検索", icon: "🔍" },
  { value: "game", label: "ゲーム", icon: "🎮" },
  { value: "other", label: "その他", icon: "⋯" },
];

export const GENRE_LABELS = Object.fromEntries(
  GENRE_OPTIONS.map((g) => [g.value, g.label]),
) as Record<Genre, string>;

export const USABILITY_OPTIONS: {
  value: Usability;
  label: string;
  short: string;
  color: string;
}[] = [
  { value: 1, label: "快適に使えた", short: "快適", color: "#34C759" },
  { value: 2, label: "少し不便だが使えた", short: "少し不便", color: "#FFCC00" },
  { value: 3, label: "ほとんど使えなかった", short: "ほぼ不可", color: "#FF9500" },
  { value: 4, label: "全く使えなかった", short: "不可", color: "#FF3B30" },
];

export const USABILITY_LABELS = Object.fromEntries(
  USABILITY_OPTIONS.map((u) => [u.value, u.label]),
) as Record<Usability, string>;

export function usabilityColor(u: Usability): string {
  return USABILITY_OPTIONS.find((o) => o.value === u)?.color ?? "#8E8E93";
}

export const FREQUENCY_OPTIONS: {
  value: Frequency;
  label: string;
  hint: string;
}[] = [
  { value: "every_time", label: "毎回", hint: "来るたびに通信が悪くなる" },
  { value: "often", label: "よくある", hint: "半分以上の確率で悪くなる" },
  { value: "sometimes", label: "たまに", hint: "ときどき悪くなる" },
  { value: "only_this_time", label: "今回だけ", hint: "今回初めて悪くなった" },
  { value: "unknown", label: "わからない", hint: "初めて来た・判断できない" },
];

export const FREQUENCY_LABELS = Object.fromEntries(
  FREQUENCY_OPTIONS.map((f) => [f.value, f.label]),
) as Record<Frequency, string>;
