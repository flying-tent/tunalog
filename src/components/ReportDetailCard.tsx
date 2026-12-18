import type { Report } from "../types/report";
import {
  FREQUENCY_LABELS,
  GENRE_OPTIONS,
  MVNO_NETWORK_LABELS,
  USABILITY_LABELS,
} from "../constants/labels";
import { formatJapaneseDate } from "../lib/date";
import { isSampleReport } from "../data/mockReports";
import { CloseIcon, RoundIconButton, SignalBars } from "./ui";

export function carrierText(r: Report): string {
  if (r.carrier_type === "MNO") return r.carrier_name;
  const net = r.mvno_network ? MVNO_NETWORK_LABELS[r.mvno_network] : "";
  return `${r.carrier_name}（${net}）`;
}

export function ReportDetailCard({
  report,
  onClose,
}: {
  report: Report;
  onClose: () => void;
}) {
  const genre = GENRE_OPTIONS.find((g) => g.value === report.genre);
  const sample = isSampleReport(report);
  return (
    <section
      aria-label="投稿の詳細"
      className="animate-sheet pointer-events-auto mx-auto w-full max-w-md rounded-[22px] border border-ios-line bg-white/95 p-4 shadow-[0_8px_30px_rgba(0,0,0,0.12)] backdrop-blur"
    >
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate text-[17px] font-semibold">
              {report.place_name ?? "地図で選んだ地点"}
            </h2>
            {sample && (
              <span className="rounded-md bg-ios-bg px-1.5 py-0.5 text-[11px] font-medium text-ios-gray">
                サンプル
              </span>
            )}
          </div>
          {report.memo && (
            <p className="mt-0.5 text-[14px] text-neutral-600">{report.memo}</p>
          )}
          <p className="mt-0.5 text-[13px] text-ios-gray">
            {formatJapaneseDate(report.occurred_on)}
          </p>
        </div>
        <RoundIconButton label="詳細を閉じる" onClick={onClose}>
          <CloseIcon />
        </RoundIconButton>
      </div>

      <div className="mt-3 flex items-center gap-3 rounded-2xl bg-ios-bg px-3.5 py-3">
        <SignalBars usability={report.usability} size={26} />
        <div>
          <p className="text-[15px] font-semibold">
            {USABILITY_LABELS[report.usability]}
          </p>
          <p className="text-[13px] text-ios-gray">
            {genre?.icon} {genre?.label}
          </p>
        </div>
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-[14px]">
        <div>
          <dt className="text-[12px] text-ios-gray">通信キャリア</dt>
          <dd className="font-medium">{carrierText(report)}</dd>
        </div>
        <div>
          <dt className="text-[12px] text-ios-gray">通信が悪くなる頻度</dt>
          <dd className="font-medium">{FREQUENCY_LABELS[report.frequency]}</dd>
        </div>
      </dl>
      {sample && (
        <p className="mt-3 text-[12px] text-ios-gray">
          これは表示確認用のサンプルデータで、実際の投稿ではありません。
        </p>
      )}
    </section>
  );
}
