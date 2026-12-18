import { useRef, useState } from "react";
import {
  FREQUENCY_LABELS,
  FREQUENCY_OPTIONS,
  GENRE_LABELS,
  GENRE_OPTIONS,
  MNO_OPTIONS,
  MVNO_NETWORK_LABELS,
  MVNO_OTHER,
  MVNO_PROVIDERS,
  networksForProvider,
  USABILITY_LABELS,
  USABILITY_OPTIONS,
} from "../../constants/labels";
import {
  formatJapaneseDate,
  normalizeDateInput,
  shiftDays,
  todayString,
  validateOccurredOn,
} from "../../lib/date";
import { CARRIER_NAME_MAX } from "../../lib/validation";
import { cx, OptionRow, SignalBars } from "../ui";
import { carrierName, type Draft, type StepKey } from "./draft";

type StepProps = { draft: Draft; update: (patch: Partial<Draft>) => void };

export function Question({ children }: { children: string }) {
  return <h2 className="mb-4 text-[22px] font-bold leading-snug">{children}</h2>;
}

/* ---------- 2. 日付 ---------- */

export function DateStep({ draft, update }: StepProps) {
  const today = todayString();
  const pickerRef = useRef<HTMLInputElement>(null);
  const [touched, setTouched] = useState(false);
  const v = validateOccurredOn(draft.occurred_on, today);

  const openPicker = () => {
    const el = pickerRef.current;
    if (!el) return;
    try {
      el.showPicker();
    } catch {
      el.focus();
      el.click();
    }
  };

  const quick = [
    { label: "今日", value: today },
    { label: "昨日", value: shiftDays(today, -1) },
    { label: "一昨日", value: shiftDays(today, -2) },
  ];

  return (
    <div>
      <Question>通信しづらくなったのはいつですか？</Question>
      <label htmlFor="occurred-on" className="mb-1.5 block text-[13px] font-medium text-ios-gray">
        日付（例：2026-12-19）
      </label>
      <div className="flex gap-2">
        <input
          id="occurred-on"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder="YYYY-MM-DD"
          value={draft.occurred_on}
          onChange={(e) => update({ occurred_on: e.target.value })}
          onBlur={() => {
            setTouched(true);
            update({ occurred_on: normalizeDateInput(draft.occurred_on) });
          }}
          aria-invalid={!v.ok}
          aria-describedby="occurred-on-help"
          className={cx(
            "h-12 min-w-0 flex-1 rounded-xl bg-ios-bg px-3.5 text-[18px] tabular-nums outline-none focus:ring-2",
            !v.ok && touched ? "ring-2 ring-red-400" : "focus:ring-ios-blue/40",
          )}
        />
        <button
          type="button"
          onClick={openPicker}
          aria-label="カレンダーから選ぶ"
          className="relative flex h-12 w-12 items-center justify-center rounded-xl border border-ios-line text-ios-blue active:bg-ios-bg"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
            <rect x="2.5" y="4" width="15" height="13.5" rx="3" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M2.5 8.5 H17.5 M6.5 2 V5.5 M13.5 2 V5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <input
            ref={pickerRef}
            type="date"
            tabIndex={-1}
            aria-hidden="true"
            max={today}
            value={v.ok ? draft.occurred_on : today}
            onChange={(e) => e.target.value && update({ occurred_on: e.target.value })}
            className="pointer-events-none absolute inset-0 opacity-0"
          />
        </button>
      </div>
      <p
        id="occurred-on-help"
        className={cx("mt-1.5 text-[13px]", v.ok ? "text-ios-gray" : "text-red-500")}
        aria-live="polite"
      >
        {v.ok ? formatJapaneseDate(draft.occurred_on) : v.message}
      </p>
      <div className="mt-4 flex gap-2">
        {quick.map((q) => (
          <button
            key={q.label}
            type="button"
            onClick={() => update({ occurred_on: q.value })}
            aria-pressed={draft.occurred_on === q.value}
            className={cx(
              "rounded-full border px-3.5 py-2 text-[14px]",
              draft.occurred_on === q.value
                ? "border-ios-blue bg-ios-blue text-white"
                : "border-ios-line active:bg-ios-bg",
            )}
          >
            {q.label}
          </button>
        ))}
      </div>
      <p className="mt-4 text-[13px] text-ios-gray">未来の日付は選べません。時刻の入力は不要です。</p>
    </div>
  );
}

/* ---------- 3. 通信キャリア ---------- */

export function CarrierStep({ draft, update }: StepProps) {
  const networks = draft.mvno_provider ? networksForProvider(draft.mvno_provider) : [];
  return (
    <div>
      <Question>どの通信キャリアを利用していますか？</Question>

      <div role="radiogroup" aria-label="キャリアの種類" className="grid grid-cols-2 gap-1 rounded-xl bg-ios-bg p-1">
        {(["MNO", "MVNO"] as const).map((t) => (
          <button
            key={t}
            type="button"
            role="radio"
            aria-checked={draft.carrier_type === t}
            onClick={() => update({ carrier_type: t })}
            className={cx(
              "h-10 rounded-lg text-[15px] font-medium transition-colors",
              draft.carrier_type === t ? "bg-white shadow-sm" : "text-neutral-500",
            )}
          >
            {t}
            <span className="ml-1 text-[12px] font-normal text-ios-gray">
              {t === "MNO" ? "大手・楽天" : "格安SIM"}
            </span>
          </button>
        ))}
      </div>

      {draft.carrier_type === "MNO" && (
        <div role="radiogroup" aria-label="キャリア" className="mt-4 flex flex-col gap-2">
          {MNO_OPTIONS.map((m) => (
            <OptionRow key={m} title={m} selected={draft.mno === m} onClick={() => update({ mno: m })} />
          ))}
        </div>
      )}

      {draft.carrier_type === "MVNO" && (
        <div className="mt-4">
          <p className="mb-2 text-[13px] font-medium text-ios-gray">MVNO 事業者</p>
          <div role="radiogroup" aria-label="MVNO 事業者" className="flex flex-col gap-2">
            {[...MVNO_PROVIDERS.map((p) => ({ key: p.name, label: p.name })), { key: MVNO_OTHER, label: "その他" }].map(
              (p) => (
                <OptionRow
                  key={p.key}
                  title={p.label}
                  selected={draft.mvno_provider === p.key}
                  onClick={() => {
                    const avail = networksForProvider(p.key);
                    update({
                      mvno_provider: p.key,
                      mvno_network:
                        draft.mvno_network && avail.includes(draft.mvno_network) ? draft.mvno_network : null,
                    });
                  }}
                />
              ),
            )}
          </div>
          {draft.mvno_provider === MVNO_OTHER && (
            <input
              type="text"
              aria-label="事業者名"
              value={draft.mvno_other_name}
              maxLength={CARRIER_NAME_MAX}
              onChange={(e) => update({ mvno_other_name: e.target.value })}
              placeholder="事業者名を入力"
              className="mt-2 h-11 w-full rounded-xl bg-ios-bg px-3.5 text-[16px] outline-none focus:ring-2 focus:ring-ios-blue/40"
            />
          )}

          {draft.mvno_provider && (
            <>
              <p className="mb-2 mt-5 text-[13px] font-medium text-ios-gray">利用回線</p>
              <div role="radiogroup" aria-label="利用回線" className="grid grid-cols-3 gap-2">
                {networks.map((n) => (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={draft.mvno_network === n}
                    onClick={() => update({ mvno_network: n })}
                    className={cx(
                      "h-12 rounded-xl border text-[14px] font-medium",
                      draft.mvno_network === n
                        ? "border-ios-blue bg-blue-50/60 text-ios-blue"
                        : "border-ios-line active:bg-ios-bg",
                    )}
                  >
                    {MVNO_NETWORK_LABELS[n]}
                  </button>
                ))}
              </div>
              <p className="mt-3 text-[12px] text-ios-gray">
                事業者と回線の対応は表示確認用の仮データです。
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------- 4. ジャンル ---------- */

export function GenreStep({ draft, update }: StepProps) {
  return (
    <div>
      <Question>どのジャンルの通信で困りましたか？</Question>
      <div role="radiogroup" aria-label="利用ジャンル" className="grid grid-cols-2 gap-2">
        {GENRE_OPTIONS.map((g) => {
          const selected = draft.genre === g.value;
          return (
            <button
              key={g.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => update({ genre: g.value })}
              className={cx(
                "flex h-20 flex-col items-center justify-center gap-1 rounded-2xl border text-[15px] font-medium transition-colors",
                selected ? "border-ios-blue bg-blue-50/60 text-ios-blue" : "border-ios-line active:bg-ios-bg",
              )}
            >
              <span className="text-[22px]" aria-hidden="true">
                {g.icon}
              </span>
              {g.label}
            </button>
          );
        })}
      </div>
      <p className="mt-4 text-[13px] text-ios-gray">
        1つだけ選べます。複数のジャンルで困った場合は、ジャンルごとに投稿してください。
      </p>
    </div>
  );
}

/* ---------- 5. 利用状況 ---------- */

export function UsabilityStep({ draft, update }: StepProps) {
  return (
    <div>
      <Question>どの程度利用できましたか？</Question>
      <div role="radiogroup" aria-label="利用状況" className="flex flex-col gap-2">
        {USABILITY_OPTIONS.map((u) => (
          <OptionRow
            key={u.value}
            title={u.label}
            selected={draft.usability === u.value}
            onClick={() => update({ usability: u.value })}
            leading={<SignalBars usability={u.value} size={24} />}
          />
        ))}
      </div>
    </div>
  );
}

/* ---------- 6. 頻度 ---------- */

export function FrequencyStep({ draft, update }: StepProps) {
  return (
    <div>
      <Question>この場所で通信が悪くなる頻度は？</Question>
      <div role="radiogroup" aria-label="頻度" className="flex flex-col gap-2">
        {FREQUENCY_OPTIONS.map((f) => (
          <OptionRow
            key={f.value}
            title={f.label}
            description={f.hint}
            selected={draft.frequency === f.value}
            onClick={() => update({ frequency: f.value })}
          />
        ))}
      </div>
    </div>
  );
}

/* ---------- 7. 確認 ---------- */

export function ConfirmStep({
  draft,
  onEdit,
}: {
  draft: Draft;
  onEdit: (step: StepKey) => void;
}) {
  const carrier =
    draft.carrier_type === "MVNO" && draft.mvno_network
      ? `${carrierName(draft)}（${MVNO_NETWORK_LABELS[draft.mvno_network]}）`
      : carrierName(draft);
  const rows: { step: StepKey; label: string; value: string; sub?: string }[] = [
    {
      step: "location",
      label: "場所",
      value: draft.place_name ?? "地図で選んだ地点",
      sub: [
        draft.memo.trim(),
        draft.latitude !== null && draft.longitude !== null
          ? `${draft.latitude.toFixed(6)}, ${draft.longitude.toFixed(6)}`
          : "",
      ]
        .filter(Boolean)
        .join(" ・ "),
    },
    { step: "date", label: "日付", value: formatJapaneseDate(draft.occurred_on) },
    { step: "carrier", label: "通信キャリア", value: carrier, sub: draft.carrier_type ?? "" },
    { step: "genre", label: "ジャンル", value: draft.genre ? GENRE_LABELS[draft.genre] : "未選択" },
    {
      step: "usability",
      label: "利用状況",
      value: draft.usability ? USABILITY_LABELS[draft.usability] : "未選択",
    },
    {
      step: "frequency",
      label: "頻度",
      value: draft.frequency ? FREQUENCY_LABELS[draft.frequency] : "未選択",
    },
  ];
  return (
    <div>
      <Question>この内容で投稿しますか？</Question>
      <ul className="divide-y divide-[var(--color-ios-line)] overflow-hidden rounded-2xl border border-ios-line">
        {rows.map((r) => (
          <li key={r.step} className="flex items-center gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="text-[12px] text-ios-gray">{r.label}</p>
              <p className="text-[15px] font-medium">{r.value}</p>
              {r.sub && <p className="truncate text-[12px] text-ios-gray tabular-nums">{r.sub}</p>}
            </div>
            <button
              type="button"
              onClick={() => onEdit(r.step)}
              aria-label={`${r.label}を修正`}
              className="shrink-0 rounded-full px-3 py-1.5 text-[14px] text-ios-blue active:bg-ios-bg"
            >
              修正
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[12px] leading-relaxed text-ios-gray">
        投稿は匿名で地図に表示されます。投稿した内容はこの端末のブラウザに保存されます（MVP版のため、他の人には共有されません）。
      </p>
    </div>
  );
}
