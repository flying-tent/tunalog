import type {
  CarrierType,
  Frequency,
  Genre,
  MvnoNetwork,
  NewReport,
  Usability,
} from "../../types/report";
import {
  MNO_OPTIONS,
  MVNO_OTHER,
  networksForProvider,
} from "../../constants/labels";
import { todayString, validateOccurredOn } from "../../lib/date";
import {
  CARRIER_NAME_MAX,
  isValidLatLng,
  MEMO_MAX,
  validateNewReport,
} from "../../lib/validation";

/** 投稿フロー入力中の状態。未選択は null */
export type Draft = {
  latitude: number | null;
  longitude: number | null;
  place_name: string | null;
  memo: string;
  occurred_on: string;
  carrier_type: CarrierType | null;
  mno: string | null;
  /** MVNO 事業者名、または MVNO_OTHER */
  mvno_provider: string | null;
  mvno_other_name: string;
  mvno_network: MvnoNetwork | null;
  genre: Genre | null;
  usability: Usability | null;
  frequency: Frequency | null;
};

export function emptyDraft(): Draft {
  return {
    latitude: null,
    longitude: null,
    place_name: null,
    memo: "",
    occurred_on: todayString(),
    carrier_type: null,
    mno: null,
    mvno_provider: null,
    mvno_other_name: "",
    mvno_network: null,
    genre: null,
    usability: null,
    frequency: null,
  };
}

export const STEPS = [
  { key: "location", title: "場所" },
  { key: "date", title: "日付" },
  { key: "carrier", title: "通信キャリア" },
  { key: "genre", title: "ジャンル" },
  { key: "usability", title: "利用状況" },
  { key: "frequency", title: "頻度" },
  { key: "confirm", title: "確認" },
] as const;

export type StepKey = (typeof STEPS)[number]["key"];

export function carrierName(d: Draft): string {
  if (d.carrier_type === "MNO") return d.mno ?? "";
  if (d.carrier_type === "MVNO") {
    return d.mvno_provider === MVNO_OTHER
      ? d.mvno_other_name.trim()
      : (d.mvno_provider ?? "");
  }
  return "";
}

/** そのステップで次へ進めない理由。進める場合は null */
export function stepError(step: StepKey, d: Draft): string | null {
  switch (step) {
    case "location":
      if (!isValidLatLng(d.latitude, d.longitude)) {
        return "地図をタップするか、検索して場所を選んでください";
      }
      if (d.memo.length > MEMO_MAX) return `補足メモは${MEMO_MAX}文字以内にしてください`;
      return null;
    case "date": {
      const v = validateOccurredOn(d.occurred_on);
      return v.ok ? null : v.message;
    }
    case "carrier":
      if (!d.carrier_type) return "MNO か MVNO を選んでください";
      if (d.carrier_type === "MNO") {
        return d.mno && (MNO_OPTIONS as readonly string[]).includes(d.mno)
          ? null
          : "キャリアを選んでください";
      }
      if (!d.mvno_provider) return "MVNO 事業者を選んでください";
      if (d.mvno_provider === MVNO_OTHER) {
        const name = d.mvno_other_name.trim();
        if (!name) return "事業者名を入力してください";
        if (name.length > CARRIER_NAME_MAX) {
          return `事業者名は${CARRIER_NAME_MAX}文字以内にしてください`;
        }
      }
      if (!d.mvno_network || !networksForProvider(d.mvno_provider).includes(d.mvno_network)) {
        return "利用回線を選んでください";
      }
      return null;
    case "genre":
      return d.genre ? null : "ジャンルを1つ選んでください";
    case "usability":
      return d.usability ? null : "利用状況を選んでください";
    case "frequency":
      return d.frequency ? null : "頻度を選んでください";
    case "confirm": {
      const r = toNewReport(d);
      if (!r) return "未入力の項目があります";
      return validateNewReport(r)[0] ?? null;
    }
  }
}

export function toNewReport(d: Draft): NewReport | null {
  if (
    d.latitude === null ||
    d.longitude === null ||
    !d.carrier_type ||
    !d.genre ||
    !d.usability ||
    !d.frequency
  ) {
    return null;
  }
  return {
    latitude: d.latitude,
    longitude: d.longitude,
    place_name: d.place_name,
    memo: d.memo.trim(),
    occurred_on: d.occurred_on,
    carrier_type: d.carrier_type,
    carrier_name: carrierName(d),
    mvno_network: d.carrier_type === "MVNO" ? d.mvno_network : null,
    genre: d.genre,
    usability: d.usability,
    frequency: d.frequency,
  };
}

export function isDirty(d: Draft): boolean {
  const e = emptyDraft();
  return (Object.keys(e) as (keyof Draft)[]).some((k) => d[k] !== e[k]);
}
