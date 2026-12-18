import type { ReactNode } from "react";
import type { Usability } from "../types/report";
import { usabilityColor } from "../constants/labels";

export function cx(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

/** 利用状況を電波アンテナ風の本数で表す（1: 4本 〜 4: 0本） */
export function SignalBars({
  usability,
  size = 18,
}: {
  usability: Usability;
  size?: number;
}) {
  const active = usability === 4 ? 0 : 5 - usability;
  const color = usabilityColor(usability);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      aria-hidden="true"
      className="shrink-0"
    >
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x={1 + i * 5}
          y={14 - i * 4}
          width="3.4"
          height={5 + i * 4}
          rx="1.2"
          fill={i < active ? color : "#D1D1D6"}
        />
      ))}
      {usability === 4 && (
        <path
          d="M13 3 L19 9 M19 3 L13 9"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export function Chip({
  selected,
  onClick,
  children,
  color,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
  color?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cx(
        "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm transition-colors",
        selected
          ? "border-ios-blue bg-ios-blue text-white"
          : "border-ios-line bg-white text-neutral-800 active:bg-ios-bg",
      )}
    >
      {color && (
        <span
          className="h-2.5 w-2.5 rounded-full ring-2 ring-white/70"
          style={{ background: color }}
        />
      )}
      {children}
    </button>
  );
}

/** 一覧から 1 つ選ぶ大きめの選択肢（iOS の設定画面風） */
export function OptionRow({
  selected,
  onClick,
  title,
  description,
  leading,
}: {
  selected: boolean;
  onClick: () => void;
  title: string;
  description?: string;
  leading?: ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className={cx(
        "flex w-full items-center gap-3 rounded-2xl border px-4 py-3.5 text-left transition-colors",
        selected
          ? "border-ios-blue bg-blue-50/60"
          : "border-ios-line bg-white active:bg-ios-bg",
      )}
    >
      {leading}
      <span className="min-w-0 flex-1">
        <span className="block text-[16px] font-medium text-neutral-900">
          {title}
        </span>
        {description && (
          <span className="mt-0.5 block text-[13px] text-ios-gray">
            {description}
          </span>
        )}
      </span>
      <span
        className={cx(
          "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2",
          selected ? "border-ios-blue bg-ios-blue" : "border-neutral-300",
        )}
        aria-hidden="true"
      >
        {selected && (
          <svg width="12" height="12" viewBox="0 0 12 12">
            <path
              d="M2.5 6.2 L5 8.6 L9.5 3.6"
              fill="none"
              stroke="#fff"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </span>
    </button>
  );
}

export function CloseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
      <path
        d="M2 2 L12 12 M12 2 L2 12"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ChevronLeft() {
  return (
    <svg width="11" height="18" viewBox="0 0 11 18" aria-hidden="true">
      <path
        d="M9 2 L2 9 L9 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function RoundIconButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex h-8 w-8 items-center justify-center rounded-full bg-ios-bg text-neutral-500 active:bg-neutral-200"
    >
      {children}
    </button>
  );
}
