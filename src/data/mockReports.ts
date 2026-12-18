import type { Report } from "../types/report";

/** サンプル投稿の id はこの接頭辞で始まる。UI では「サンプル」と明示する */
export const SAMPLE_ID_PREFIX = "sample-";

export function isSampleReport(report: Pick<Report, "id">): boolean {
  return report.id.startsWith(SAMPLE_ID_PREFIX);
}

type Seed = Omit<Report, "id" | "created_at"> & { created_at?: string };

const seeds: Seed[] = [
  // 東京・新宿駅周辺（クラスタ確認用に近接させている）
  {
    latitude: 35.68963, longitude: 139.70048, place_name: "新宿駅",
    memo: "南口改札前", occurred_on: "2026-12-12",
    carrier_type: "MNO", carrier_name: "docomo", mvno_network: null,
    genre: "video", usability: 3, frequency: "often",
  },
  {
    latitude: 35.69031, longitude: 139.70012, place_name: "新宿駅",
    memo: "山手線ホーム 夕方", occurred_on: "2026-12-05",
    carrier_type: "MVNO", carrier_name: "IIJmio", mvno_network: "docomo",
    genre: "sns", usability: 2, frequency: "every_time",
  },
  {
    latitude: 35.68912, longitude: 139.70105, place_name: "新宿駅",
    memo: "地下通路", occurred_on: "2026-11-28",
    carrier_type: "MNO", carrier_name: "楽天モバイル", mvno_network: null,
    genre: "navigation", usability: 4, frequency: "often",
  },
  // 東京・渋谷
  {
    latitude: 35.65858, longitude: 139.70159, place_name: "渋谷スクランブル交差点",
    memo: "イベントの日", occurred_on: "2026-10-31",
    carrier_type: "MNO", carrier_name: "au", mvno_network: null,
    genre: "messaging", usability: 4, frequency: "only_this_time",
  },
  {
    latitude: 35.65802, longitude: 139.70224, place_name: "渋谷駅",
    memo: "", occurred_on: "2026-12-14",
    carrier_type: "MVNO", carrier_name: "mineo", mvno_network: "softbank",
    genre: "music", usability: 2, frequency: "sometimes",
  },
  // 東京駅
  {
    latitude: 35.68124, longitude: 139.76712, place_name: "東京駅",
    memo: "八重洲地下街", occurred_on: "2026-12-10",
    carrier_type: "MNO", carrier_name: "SoftBank", mvno_network: null,
    genre: "web", usability: 3, frequency: "every_time",
  },
  // 大阪・梅田
  {
    latitude: 34.70248, longitude: 135.49595, place_name: "大阪駅",
    memo: "中央改札付近", occurred_on: "2026-12-01",
    carrier_type: "MNO", carrier_name: "docomo", mvno_network: null,
    genre: "game", usability: 2, frequency: "sometimes",
  },
  {
    latitude: 34.70312, longitude: 135.49830, place_name: "梅田駅",
    memo: "ホワイティうめだ 地下", occurred_on: "2026-12-08",
    carrier_type: "MVNO", carrier_name: "NUROモバイル", mvno_network: "au",
    genre: "video", usability: 4, frequency: "every_time",
  },
  {
    latitude: 34.70185, longitude: 135.49702, place_name: "大阪駅",
    memo: "", occurred_on: "2026-11-20",
    carrier_type: "MNO", carrier_name: "楽天モバイル", mvno_network: null,
    genre: "sns", usability: 3, frequency: "often",
  },
  // 大阪・なんば
  {
    latitude: 34.66665, longitude: 135.50047, place_name: "なんば駅",
    memo: "御堂筋線ホーム", occurred_on: "2026-12-15",
    carrier_type: "MNO", carrier_name: "au", mvno_network: null,
    genre: "messaging", usability: 1, frequency: "unknown",
  },
  // 札幌
  {
    latitude: 43.06866, longitude: 141.35076, place_name: "札幌駅",
    memo: "地下歩行空間", occurred_on: "2026-12-03",
    carrier_type: "MNO", carrier_name: "SoftBank", mvno_network: null,
    genre: "navigation", usability: 2, frequency: "sometimes",
  },
  {
    latitude: 43.06801, longitude: 141.35140, place_name: "札幌駅",
    memo: "", occurred_on: "2026-11-15",
    carrier_type: "MVNO", carrier_name: "日本通信SIM", mvno_network: "docomo",
    genre: "web", usability: 3, frequency: "often",
  },
  {
    latitude: 43.05556, longitude: 141.35302, place_name: "すすきの駅",
    memo: "交差点付近 夜", occurred_on: "2026-12-13",
    carrier_type: "MNO", carrier_name: "楽天モバイル", mvno_network: null,
    genre: "video", usability: 4, frequency: "every_time",
  },
  // 名古屋・福岡・仙台・山間部
  {
    latitude: 35.17088, longitude: 136.88159, place_name: "名古屋駅",
    memo: "地下鉄東山線への乗換通路", occurred_on: "2026-12-09",
    carrier_type: "MVNO", carrier_name: "IIJmio", mvno_network: "au",
    genre: "music", usability: 3, frequency: "sometimes",
  },
  {
    latitude: 33.58979, longitude: 130.42069, place_name: "博多駅",
    memo: "", occurred_on: "2026-12-11",
    carrier_type: "MNO", carrier_name: "docomo", mvno_network: null,
    genre: "game", usability: 1, frequency: "unknown",
  },
  {
    latitude: 38.26012, longitude: 140.88239, place_name: "仙台駅",
    memo: "東口 バスプール", occurred_on: "2026-11-30",
    carrier_type: "MNO", carrier_name: "au", mvno_network: null,
    genre: "other", usability: 2, frequency: "only_this_time",
  },
  {
    latitude: 35.23277, longitude: 139.02686, place_name: "箱根湯本駅",
    memo: "登山電車の車内", occurred_on: "2026-11-23",
    carrier_type: "MVNO", carrier_name: "mineo", mvno_network: "docomo",
    genre: "navigation", usability: 4, frequency: "often",
  },
];

export const MOCK_REPORTS: Report[] = seeds.map((s, i) => ({
  ...s,
  id: `${SAMPLE_ID_PREFIX}${String(i + 1).padStart(3, "0")}`,
  created_at: s.created_at ?? `${s.occurred_on}T12:00:00.000Z`,
}));
