import { useEffect, useRef, useState, type FormEvent } from "react";
import L from "leaflet";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import { OSM_ATTRIBUTION, OSM_TILE_URL } from "../MapView";
import { searchPlaces, type PlaceResult } from "../../lib/geocode";
import { MEMO_MAX } from "../../lib/validation";
import type { Draft } from "./draft";

const pickIcon = L.divIcon({
  className: "pick-pin",
  html: `<svg width="34" height="44" viewBox="0 0 34 44" aria-hidden="true"><path d="M17 43s14-14.6 14-26A14 14 0 0 0 3 17c0 11.4 14 26 14 26z" fill="#007AFF" stroke="#fff" stroke-width="2.5"/><circle cx="17" cy="17" r="5.5" fill="#fff"/></svg>`,
  iconSize: [34, 44],
  iconAnchor: [17, 43],
});

type Props = {
  draft: Draft;
  update: (patch: Partial<Draft>) => void;
  initialView: { center: [number, number]; zoom: number };
};

/** 座標は小数第6位（約10cm）で丸めて保存する */
const round6 = (n: number) => Math.round(n * 1e6) / 1e6;

function PickEvents({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({ click: (e) => onPick(e.latlng.lat, e.latlng.lng) });
  return null;
}

function Fly({ to }: { to: { lat: number; lng: number; key: number } | null }) {
  const map = useMap();
  useEffect(() => {
    if (to) map.flyTo([to.lat, to.lng], Math.max(map.getZoom(), 17), { duration: 0.6 });
  }, [map, to]);
  return null;
}

/** モーダル内で地図サイズが確定した後に再計算する */
function SizeFix() {
  const map = useMap();
  useEffect(() => {
    const t = window.setTimeout(() => map.invalidateSize(), 250);
    return () => window.clearTimeout(t);
  }, [map]);
  return null;
}

type GeoState = { status: "idle" | "loading" } | { status: "error"; message: string };

export function LocationStep({ draft, update, initialView }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PlaceResult[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [geo, setGeo] = useState<GeoState>({ status: "idle" });
  const [flyTo, setFlyTo] = useState<{ lat: number; lng: number; key: number } | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const hasPoint = draft.latitude !== null && draft.longitude !== null;
  const start: [number, number] = hasPoint
    ? [draft.latitude!, draft.longitude!]
    : initialView.center;
  const startZoom = hasPoint ? Math.max(initialView.zoom, 16) : initialView.zoom;

  const setPoint = (lat: number, lng: number, placeName: string | null, fly: boolean) => {
    update({ latitude: round6(lat), longitude: round6(lng), place_name: placeName });
    if (fly) setFlyTo({ lat, lng, key: Date.now() });
  };

  const onSearch = async (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setSearching(true);
    setSearchError(null);
    try {
      const r = await searchPlaces(q, ctrl.signal);
      setResults(r);
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setResults(null);
        setSearchError("検索できませんでした。地図をタップして選ぶこともできます。");
      }
    } finally {
      if (abortRef.current === ctrl) setSearching(false);
    }
  };

  const onLocate = () => {
    if (!("geolocation" in navigator)) {
      setGeo({ status: "error", message: "この端末では現在地を取得できません。" });
      return;
    }
    setGeo({ status: "loading" });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeo({ status: "idle" });
        setPoint(pos.coords.latitude, pos.coords.longitude, null, true);
      },
      (err) => {
        const message =
          err.code === err.PERMISSION_DENIED
            ? "位置情報の利用が許可されていません。地図から選んでください。"
            : "現在地を取得できませんでした。地図から選んでください。";
        setGeo({ status: "error", message });
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 },
    );
  };

  return (
    <div className="flex flex-col gap-3">
      <form onSubmit={onSearch} className="relative" role="search">
        <label htmlFor="place-search" className="sr-only">
          駅名・施設名で検索
        </label>
        <div className="flex gap-2">
          <input
            id="place-search"
            type="search"
            enterKeyHint="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="駅名・施設名で検索"
            className="h-11 min-w-0 flex-1 rounded-xl bg-ios-bg px-3.5 text-[16px] outline-none focus:ring-2 focus:ring-ios-blue/40"
          />
          <button
            type="submit"
            disabled={searching || !query.trim()}
            className="h-11 rounded-xl px-3.5 text-[15px] font-medium text-ios-blue disabled:text-neutral-300"
          >
            {searching ? "検索中…" : "検索"}
          </button>
        </div>
        {searchError && <p className="mt-1.5 text-[13px] text-red-500">{searchError}</p>}
        {results && (
          <div className="mt-2 overflow-hidden rounded-xl border border-ios-line bg-white">
            {results.length === 0 ? (
              <p className="px-3.5 py-3 text-[14px] text-ios-gray">
                見つかりませんでした。別の言葉で検索するか、地図をタップしてください。
              </p>
            ) : (
              <ul className="max-h-48 divide-y divide-[var(--color-ios-line)] overflow-y-auto">
                {results.map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      className="w-full px-3.5 py-2.5 text-left active:bg-ios-bg"
                      onClick={() => {
                        setPoint(p.latitude, p.longitude, p.name, true);
                        setResults(null);
                      }}
                    >
                      <span className="block text-[15px] font-medium">{p.name}</span>
                      <span className="block truncate text-[12px] text-ios-gray">
                        {p.address}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </form>

      <div className="relative h-[40vh] min-h-[240px] overflow-hidden rounded-2xl border border-ios-line">
        <MapContainer
          center={start}
          zoom={startZoom}
          maxZoom={19}
          className="h-full w-full"
          attributionControl
        >
          <TileLayer url={OSM_TILE_URL} attribution={OSM_ATTRIBUTION} maxZoom={19} />
          <PickEvents onPick={(lat, lng) => setPoint(lat, lng, null, false)} />
          <Fly to={flyTo} />
          <SizeFix />
          {hasPoint && (
            <Marker
              position={[draft.latitude!, draft.longitude!]}
              icon={pickIcon}
              draggable
              alt="選択した場所（ドラッグで微調整）"
              eventHandlers={{
                dragend: (e) => {
                  const ll = (e.target as L.Marker).getLatLng();
                  // ピンを動かしたら施設名との対応が崩れるので外す
                  setPoint(ll.lat, ll.lng, null, false);
                },
              }}
            />
          )}
        </MapContainer>
        {!hasPoint && (
          <div className="pointer-events-none absolute inset-x-0 top-3 z-[500] flex justify-center">
            <span className="rounded-full bg-white/95 px-3 py-1.5 text-[13px] shadow">
              地図をタップして場所を選択
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className="min-w-0 text-[13px] text-ios-gray">
          {hasPoint ? (
            <>
              {draft.place_name && (
                <span className="block truncate font-medium text-neutral-800">
                  {draft.place_name}
                </span>
              )}
              <span className="tabular-nums">
                {draft.latitude!.toFixed(6)}, {draft.longitude!.toFixed(6)}
              </span>
              <span className="block">ピンはドラッグで微調整できます</span>
            </>
          ) : (
            "まだ場所が選ばれていません"
          )}
        </p>
        <button
          type="button"
          onClick={onLocate}
          disabled={geo.status === "loading"}
          className="flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-ios-line px-3.5 text-[14px] font-medium text-ios-blue active:bg-ios-bg disabled:opacity-50"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <path d="M13 1 L1 6.2 L6.4 7.6 L7.8 13 Z" fill="currentColor" />
          </svg>
          {geo.status === "loading" ? "取得中…" : "現在地を使う"}
        </button>
      </div>
      {geo.status === "error" && <p className="text-[13px] text-red-500">{geo.message}</p>}

      <div>
        <label htmlFor="memo" className="mb-1.5 block text-[13px] font-medium text-ios-gray">
          補足メモ（任意）
        </label>
        <input
          id="memo"
          type="text"
          value={draft.memo}
          maxLength={MEMO_MAX}
          onChange={(e) => update({ memo: e.target.value })}
          placeholder="例：○○駅南側ホーム、○○ビル地下1階"
          className="h-11 w-full rounded-xl bg-ios-bg px-3.5 text-[16px] outline-none focus:ring-2 focus:ring-ios-blue/40"
        />
        <p className="mt-1 text-right text-[12px] text-ios-gray tabular-nums">
          {draft.memo.length}/{MEMO_MAX}
        </p>
      </div>
    </div>
  );
}
