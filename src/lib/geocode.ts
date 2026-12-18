/**
 * 駅名・施設名による場所検索。
 * OpenStreetMap の Nominatim（APIキー不要・無料）を使う。
 * 利用規約上、大量アクセスは禁止（目安 1 秒 1 リクエスト）なので、入力ごとではなく検索ボタン押下時のみ呼ぶ。
 * 本番で利用者が増える場合は、自前ホストや有償の検索サービスへの切り替えを検討する。
 */
export type PlaceResult = {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
};

type NominatimItem = {
  place_id: number;
  lat: string;
  lon: string;
  name?: string;
  display_name: string;
};

const ENDPOINT = "https://nominatim.openstreetmap.org/search";

export async function searchPlaces(
  query: string,
  signal?: AbortSignal,
): Promise<PlaceResult[]> {
  const q = query.trim();
  if (!q) return [];
  const params = new URLSearchParams({
    q,
    format: "jsonv2",
    limit: "6",
    countrycodes: "jp",
    "accept-language": "ja",
  });
  const res = await fetch(`${ENDPOINT}?${params.toString()}`, {
    signal,
    headers: { Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`search failed: ${res.status}`);
  const data = (await res.json()) as NominatimItem[];
  return data
    .map((item) => {
      const latitude = Number(item.lat);
      const longitude = Number(item.lon);
      const name = item.name?.trim() || item.display_name.split(",")[0]!.trim();
      return {
        id: String(item.place_id),
        name,
        address: item.display_name,
        latitude,
        longitude,
      };
    })
    .filter((p) => Number.isFinite(p.latitude) && Number.isFinite(p.longitude));
}
