import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MapView, JAPAN_CENTER, JAPAN_ZOOM, type FocusTarget } from "./components/MapView";
import { ReportDetailCard } from "./components/ReportDetailCard";
import { FilterSheet } from "./components/FilterSheet";
import { PostFlow } from "./components/post/PostFlow";
import { useReports } from "./hooks/useReports";
import {
  applyFilters,
  carrierFilterOptions,
  countActiveFilters,
  EMPTY_FILTERS,
  type ReportFilters,
} from "./lib/filters";
import type { Report } from "./types/report";
import { CloseIcon } from "./components/ui";

type Toast = { id: number; message: string; tone: "ok" | "warn" };

export default function App() {
  const { status, reports, warning, create, dismissWarning, reload } = useReports();
  const [filters, setFilters] = useState<ReportFilters>(EMPTY_FILTERS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [posting, setPosting] = useState(false);
  const [focus, setFocus] = useState<FocusTarget>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const viewRef = useRef<{ center: [number, number]; zoom: number }>({
    center: JAPAN_CENTER,
    zoom: JAPAN_ZOOM,
  });

  const visible = useMemo(() => applyFilters(reports, filters), [reports, filters]);
  const carrierOptions = useMemo(() => carrierFilterOptions(reports), [reports]);
  const activeCount = countActiveFilters(filters);
  const selected = visible.find((r) => r.id === selectedId) ?? null;

  // フィルターで非表示になった投稿は選択を外す
  useEffect(() => {
    if (selectedId && !visible.some((r) => r.id === selectedId)) setSelectedId(null);
  }, [visible, selectedId]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), toast.tone === "warn" ? 6000 : 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const onSelect = useCallback((id: string) => setSelectedId(id), []);
  const onMapClick = useCallback(() => setSelectedId(null), []);
  const onViewChange = useCallback((center: [number, number], zoom: number) => {
    viewRef.current = { center, zoom };
  }, []);

  const onPosted = (report: Report, persisted: boolean) => {
    setPosting(false);
    // 投稿した地点が絞り込みで隠れないよう、条件を解除する
    if (applyFilters([report], filters).length === 0) setFilters(EMPTY_FILTERS);
    setSelectedId(report.id);
    setFocus({ id: report.id, lat: report.latitude, lng: report.longitude, key: Date.now() });
    setToast(
      persisted
        ? { id: Date.now(), message: "投稿しました", tone: "ok" }
        : {
            id: Date.now(),
            message: "投稿を表示しましたが、この端末に保存できませんでした。再読み込みすると消えます。",
            tone: "warn",
          },
    );
  };

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* モーダル表示中は背後の地図・ボタンを操作対象から外す */}
      <div inert={posting || filterOpen} className="absolute inset-0">
      <main className="absolute inset-0">
        <MapView
          reports={visible}
          selectedId={selectedId}
          onSelect={onSelect}
          onMapClick={onMapClick}
          focus={focus}
          onViewChange={onViewChange}
        />
      </main>

      {/* 上部：件数とフィルター */}
      <div className="pt-safe pointer-events-none absolute inset-x-0 top-0 z-[1000] px-3">
        <div className="mx-auto flex max-w-3xl items-start justify-between gap-2">
          <div
            className="pointer-events-auto rounded-full border border-ios-line bg-white/90 px-3.5 py-2 text-[13px] shadow-sm backdrop-blur"
            aria-live="polite"
          >
            {status === "loading" ? (
              <span className="text-ios-gray">読み込み中…</span>
            ) : (
              <>
                <span className="font-semibold tabular-nums">{visible.length}</span>
                <span className="text-ios-gray">
                  件{activeCount > 0 ? ` / ${reports.length}件` : ""}を表示
                </span>
              </>
            )}
          </div>
          <div className="pointer-events-auto flex items-center gap-2">
            {activeCount > 0 && (
              <button
                type="button"
                onClick={() => setFilters(EMPTY_FILTERS)}
                className="rounded-full border border-ios-line bg-white/90 px-3 py-2 text-[13px] text-ios-blue shadow-sm backdrop-blur"
              >
                解除
              </button>
            )}
            <button
              type="button"
              onClick={() => setFilterOpen(true)}
              aria-haspopup="dialog"
              className="flex items-center gap-1.5 rounded-full border border-ios-line bg-white/90 px-3.5 py-2 text-[14px] font-medium shadow-sm backdrop-blur active:bg-ios-bg"
            >
              <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M2 4 H14 M4.5 8 H11.5 M7 12 H9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              絞り込み
              {activeCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-ios-blue px-1.5 text-[12px] text-white tabular-nums">
                  {activeCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {warning && (
          <div className="pointer-events-auto mx-auto mt-2 flex max-w-md items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50/95 px-3.5 py-2.5 text-[13px] text-amber-900 shadow-sm">
            <p className="flex-1">{warning}</p>
            {status === "error" ? (
              <button type="button" onClick={() => void reload()} className="font-medium text-ios-blue">
                再試行
              </button>
            ) : (
              <button type="button" aria-label="閉じる" onClick={dismissWarning} className="p-1 text-amber-700">
                <CloseIcon />
              </button>
            )}
          </div>
        )}

        {status !== "loading" && reports.length > 0 && visible.length === 0 && (
          <div className="pointer-events-auto mx-auto mt-2 flex max-w-sm items-center justify-between gap-3 rounded-2xl border border-ios-line bg-white/95 px-4 py-3 text-[14px] shadow-sm">
            <span>条件に合う投稿がありません</span>
            <button type="button" onClick={() => setFilters(EMPTY_FILTERS)} className="font-medium text-ios-blue">
              すべて表示
            </button>
          </div>
        )}
      </div>

      {/* 下部：詳細カード or 投稿ボタン */}
      <div className="pb-safe pointer-events-none absolute inset-x-0 bottom-0 z-[1000] px-3">
        {selected ? (
          <ReportDetailCard report={selected} onClose={() => setSelectedId(null)} />
        ) : (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setPosting(true)}
              className="pointer-events-auto flex h-14 items-center gap-2 rounded-full bg-ios-blue pl-5 pr-6 text-[17px] font-semibold text-white shadow-[0_6px_20px_rgba(0,122,255,0.35)] active:scale-[0.98]"
            >
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                <path d="M9 2 V16 M2 9 H16" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
              投稿する
            </button>
          </div>
        )}
      </div>

      </div>

      {toast && (
        <div
          key={toast.id}
          role="status"
          className="animate-sheet pointer-events-none absolute inset-x-0 top-[calc(max(env(safe-area-inset-top),12px)+52px)] z-[1150] flex justify-center px-4"
        >
          <p
            className={
              toast.tone === "ok"
                ? "rounded-full bg-neutral-900/85 px-4 py-2 text-[14px] text-white shadow-lg"
                : "max-w-sm rounded-2xl bg-amber-50 px-4 py-2.5 text-[13px] text-amber-900 shadow-lg"
            }
          >
            {toast.message}
          </p>
        </div>
      )}

      {filterOpen && (
        <FilterSheet
          filters={filters}
          onChange={setFilters}
          carrierOptions={carrierOptions}
          resultCount={visible.length}
          onClose={() => setFilterOpen(false)}
        />
      )}

      {posting && (
        <PostFlow
          initialView={viewRef.current}
          onSubmit={create}
          onDone={onPosted}
          onCancel={() => setPosting(false)}
        />
      )}
    </div>
  );
}
