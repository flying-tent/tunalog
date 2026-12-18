import { useEffect, type ReactNode } from "react";
import { GENRE_OPTIONS, USABILITY_OPTIONS } from "../constants/labels";
import {
  countActiveFilters,
  EMPTY_FILTERS,
  toggle,
  type ReportFilters,
} from "../lib/filters";
import { Chip, CloseIcon, RoundIconButton } from "./ui";

type Props = {
  filters: ReportFilters;
  onChange: (f: ReportFilters) => void;
  carrierOptions: { mno: string[]; mvno: string[] };
  resultCount: number;
  onClose: () => void;
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="mt-5">
      <legend className="mb-2 text-[13px] font-medium text-ios-gray">{title}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

export function FilterSheet({
  filters,
  onChange,
  carrierOptions,
  resultCount,
  onClose,
}: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const active = countActiveFilters(filters);

  return (
    <div className="fixed inset-0 z-[1100] flex items-end justify-center sm:items-center">
      <button
        type="button"
        aria-label="絞り込みを閉じる"
        className="absolute inset-0 bg-black/20"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="filter-title"
        className="animate-sheet pb-safe relative flex max-h-[85vh] w-full max-w-lg flex-col rounded-t-[24px] bg-white shadow-xl sm:rounded-[24px]"
      >
        <div className="mx-auto mt-2 h-1.5 w-10 rounded-full bg-neutral-300 sm:hidden" />
        <div className="flex items-center justify-between px-5 pt-3">
          <h2 id="filter-title" className="text-[17px] font-semibold">
            絞り込み
          </h2>
          <RoundIconButton label="閉じる" onClick={onClose}>
            <CloseIcon />
          </RoundIconButton>
        </div>

        <div className="overflow-y-auto px-5 pb-4">
          <Section title="通信キャリア（MNO）">
            {carrierOptions.mno.map((c) => (
              <Chip
                key={c}
                selected={filters.carriers.includes(c)}
                onClick={() => onChange({ ...filters, carriers: toggle(filters.carriers, c) })}
              >
                {c}
              </Chip>
            ))}
          </Section>
          <Section title="通信キャリア（MVNO）">
            {carrierOptions.mvno.map((c) => (
              <Chip
                key={c}
                selected={filters.carriers.includes(c)}
                onClick={() => onChange({ ...filters, carriers: toggle(filters.carriers, c) })}
              >
                {c}
              </Chip>
            ))}
          </Section>
          <Section title="利用ジャンル">
            {GENRE_OPTIONS.map((g) => (
              <Chip
                key={g.value}
                selected={filters.genres.includes(g.value)}
                onClick={() => onChange({ ...filters, genres: toggle(filters.genres, g.value) })}
              >
                <span aria-hidden="true">{g.icon}</span>
                {g.label}
              </Chip>
            ))}
          </Section>
          <Section title="利用状況">
            {USABILITY_OPTIONS.map((u) => (
              <Chip
                key={u.value}
                color={u.color}
                selected={filters.usabilities.includes(u.value)}
                onClick={() =>
                  onChange({ ...filters, usabilities: toggle(filters.usabilities, u.value) })
                }
              >
                {u.label}
              </Chip>
            ))}
          </Section>
        </div>

        <div className="flex gap-3 border-t border-ios-line px-5 pt-3">
          <button
            type="button"
            disabled={active === 0}
            onClick={() => onChange(EMPTY_FILTERS)}
            className="h-12 rounded-2xl px-4 text-[16px] text-ios-blue disabled:text-neutral-300"
          >
            すべて解除
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-12 flex-1 rounded-2xl bg-ios-blue text-[16px] font-semibold text-white active:opacity-80"
          >
            {resultCount}件を表示
          </button>
        </div>
      </div>
    </div>
  );
}
