/// <reference types="leaflet.markercluster" />
import { useEffect, useMemo, useRef, type RefObject } from "react";
import L from "leaflet";
import {
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import type { Report, Usability } from "../types/report";
import { GENRE_LABELS, USABILITY_LABELS, usabilityColor } from "../constants/labels";

export const JAPAN_CENTER: [number, number] = [36.2, 138.2];
export const JAPAN_ZOOM = 5;

export const OSM_TILE_URL = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
export const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

const iconCache = new Map<string, L.DivIcon>();

function pinIcon(usability: Usability, selected: boolean): L.DivIcon {
  const key = `${usability}-${selected}`;
  const cached = iconCache.get(key);
  if (cached) return cached;
  const icon = L.divIcon({
    className: `report-pin u-${usability}${selected ? " report-pin--selected" : ""}`,
    html: `<div class="report-pin__dot" style="background:${usabilityColor(usability)}"></div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  });
  iconCache.set(key, icon);
  return icon;
}

/** クラスタの枠の色は、含まれる投稿のうち最も使いづらかった評価に合わせる */
function clusterIcon(cluster: L.MarkerCluster): L.DivIcon {
  const markers = cluster.getAllChildMarkers();
  let worst: Usability = 1;
  for (const m of markers) {
    const cls = (m.options.icon?.options as L.DivIconOptions | undefined)?.className ?? "";
    const match = /u-(\d)/.exec(cls);
    const u = match ? (Number(match[1]) as Usability) : 1;
    if (u > worst) worst = u;
  }
  const count = cluster.getChildCount();
  const size = count < 10 ? 40 : count < 50 ? 48 : 56;
  return L.divIcon({
    className: "report-cluster",
    html: `<div class="report-cluster__body" style="--ring:${usabilityColor(worst)}" aria-label="${count}件の投稿">${count}</div>`,
    iconSize: [size, size],
  });
}

function MapEvents({ onMapClick }: { onMapClick: () => void }) {
  useMapEvents({ click: onMapClick });
  return null;
}

export type FocusTarget = { id: string; lat: number; lng: number; key: number } | null;

/** 投稿直後などに、その地点のピンがクラスタに埋もれず見えるところまで移動する */
function FocusController({
  target,
  clusterRef,
  markerRefs,
}: {
  target: FocusTarget;
  clusterRef: RefObject<L.MarkerClusterGroup | null>;
  markerRefs: RefObject<Map<string, L.Marker>>;
}) {
  const map = useMap();
  useEffect(() => {
    if (!target) return;
    // マーカーの追加を待ってから動かす
    const t = window.setTimeout(() => {
      const marker = markerRefs.current.get(target.id);
      const cluster = clusterRef.current;
      if (marker && cluster && cluster.hasLayer(marker)) {
        cluster.zoomToShowLayer(marker);
      } else {
        map.flyTo([target.lat, target.lng], Math.max(map.getZoom(), 16), { duration: 0.8 });
      }
    }, 50);
    return () => window.clearTimeout(t);
  }, [map, target, clusterRef, markerRefs]);
  return null;
}

function ViewReporter({
  onViewChange,
}: {
  onViewChange: (center: [number, number], zoom: number) => void;
}) {
  const map = useMapEvents({
    moveend: () => {
      const c = map.getCenter();
      onViewChange([c.lat, c.lng], map.getZoom());
    },
  });
  return null;
}

type Props = {
  reports: Report[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onMapClick: () => void;
  focus: FocusTarget;
  onViewChange: (center: [number, number], zoom: number) => void;
};

export function MapView({
  reports,
  selectedId,
  onSelect,
  onMapClick,
  focus,
  onViewChange,
}: Props) {
  const clusterRef = useRef<L.MarkerClusterGroup | null>(null);
  const markerRefs = useRef<Map<string, L.Marker>>(new Map());
  const markers = useMemo(
    () =>
      reports.map((r) => (
        <Marker
          key={r.id}
          ref={(m) => {
            if (m) markerRefs.current.set(r.id, m);
            else markerRefs.current.delete(r.id);
          }}
          position={[r.latitude, r.longitude]}
          icon={pinIcon(r.usability, r.id === selectedId)}
          alt={`${r.place_name ?? "投稿地点"}：${GENRE_LABELS[r.genre]}・${USABILITY_LABELS[r.usability]}`}
          zIndexOffset={r.id === selectedId ? 1000 : 0}
          eventHandlers={{ click: () => onSelect(r.id) }}
        />
      )),
    [reports, selectedId, onSelect],
  );

  return (
    <MapContainer
      center={JAPAN_CENTER}
      zoom={JAPAN_ZOOM}
      minZoom={4}
      maxZoom={19}
      zoomControl={false}
      className="h-full w-full"
      worldCopyJump
    >
      <TileLayer url={OSM_TILE_URL} attribution={OSM_ATTRIBUTION} maxZoom={19} />
      <MarkerClusterGroup
        chunkedLoading
        showCoverageOnHover={false}
        spiderfyOnMaxZoom
        maxClusterRadius={48}
        iconCreateFunction={clusterIcon}
        ref={clusterRef}
      >
        {markers}
      </MarkerClusterGroup>
      <MapEvents onMapClick={onMapClick} />
      <FocusController target={focus} clusterRef={clusterRef} markerRefs={markerRefs} />
      <ViewReporter onViewChange={onViewChange} />
    </MapContainer>
  );
}
