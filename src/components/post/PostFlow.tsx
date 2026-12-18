import { useCallback, useEffect, useRef, useState } from "react";
import type { NewReport, Report } from "../../types/report";
import { ValidationError } from "../../data/reportRepository";
import { ChevronLeft, CloseIcon, cx, RoundIconButton } from "../ui";
import {
  emptyDraft,
  isDirty,
  stepError,
  STEPS,
  toNewReport,
  type Draft,
  type StepKey,
} from "./draft";
import { LocationStep } from "./LocationStep";
import {
  CarrierStep,
  ConfirmStep,
  DateStep,
  FrequencyStep,
  GenreStep,
  Question,
  UsabilityStep,
} from "./Steps";

type Props = {
  initialView: { center: [number, number]; zoom: number };
  onSubmit: (input: NewReport) => Promise<{ report: Report; persisted: boolean }>;
  onDone: (report: Report, persisted: boolean) => void;
  onCancel: () => void;
};

const CONFIRM_INDEX = STEPS.length - 1;

export function PostFlow({ initialView, onSubmit, onDone, onCancel }: Props) {
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [index, setIndex] = useState(0);
  /** 確認画面の「修正」から来た場合は、次へで確認画面に戻る */
  const [fromConfirm, setFromConfirm] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);

  const step = STEPS[index]!;
  const error = stepError(step.key, draft);

  const update = useCallback((patch: Partial<Draft>) => {
    setDraft((d) => ({ ...d, ...patch }));
    setSubmitError(null);
  }, []);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
    setShowErrors(false);
  }, [index]);

  const requestClose = useCallback(() => {
    if (isDirty(draft)) setConfirmDiscard(true);
    else onCancel();
  }, [draft, onCancel]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") requestClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [requestClose]);

  const goNext = async () => {
    if (error) {
      setShowErrors(true);
      return;
    }
    if (step.key !== "confirm") {
      setIndex(fromConfirm ? CONFIRM_INDEX : index + 1);
      if (fromConfirm) setFromConfirm(false);
      return;
    }
    const input = toNewReport(draft);
    if (!input) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const { report, persisted } = await onSubmit(input);
      onDone(report, persisted);
    } catch (e) {
      setSubmitError(
        e instanceof ValidationError
          ? e.errors.join("\n")
          : "投稿できませんでした。時間をおいてもう一度お試しください。",
      );
      setSubmitting(false);
    }
  };

  const goBack = () => {
    if (fromConfirm) {
      setFromConfirm(false);
      setIndex(CONFIRM_INDEX);
    } else if (index > 0) {
      setIndex(index - 1);
    }
  };

  const onEdit = (key: StepKey) => {
    setFromConfirm(true);
    setIndex(STEPS.findIndex((s) => s.key === key));
  };

  const nextLabel =
    step.key === "confirm"
      ? submitting
        ? "投稿中…"
        : "投稿する"
      : fromConfirm
        ? "確認画面に戻る"
        : "次へ";

  return (
    <div className="fixed inset-0 z-[1200] flex items-stretch justify-center bg-black/25 sm:items-center sm:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="通信しづらかった場所を投稿"
        className="animate-sheet flex h-full w-full max-w-lg flex-col bg-white sm:h-[min(820px,94vh)] sm:rounded-[24px] sm:shadow-2xl"
      >
        {/* ヘッダー */}
        <header className="pt-safe border-b border-ios-line px-4 pb-3 sm:pt-3">
          <div className="flex h-9 items-center justify-between">
            <button
              type="button"
              onClick={goBack}
              disabled={index === 0 && !fromConfirm}
              className="flex h-9 items-center gap-1.5 pr-2 text-[16px] text-ios-blue disabled:invisible"
            >
              <ChevronLeft />
              戻る
            </button>
            <p className="text-[15px] font-semibold">
              {step.title}
              <span className="ml-1.5 font-normal text-ios-gray tabular-nums">
                {index + 1}/{STEPS.length}
              </span>
            </p>
            <RoundIconButton label="投稿をやめる" onClick={requestClose}>
              <CloseIcon />
            </RoundIconButton>
          </div>
          <div className="mt-3 flex gap-1" aria-hidden="true">
            {STEPS.map((s, i) => (
              <span
                key={s.key}
                className={cx(
                  "h-1 flex-1 rounded-full transition-colors",
                  i <= index ? "bg-ios-blue" : "bg-neutral-200",
                )}
              />
            ))}
          </div>
        </header>

        {/* 本文 */}
        <div ref={bodyRef} className="flex-1 overflow-y-auto px-5 py-5">
          {step.key === "location" && (
            <>
              <Question>どこで通信しづらかったですか？</Question>
              <LocationStep draft={draft} update={update} initialView={initialView} />
            </>
          )}
          {step.key === "date" && <DateStep draft={draft} update={update} />}
          {step.key === "carrier" && <CarrierStep draft={draft} update={update} />}
          {step.key === "genre" && <GenreStep draft={draft} update={update} />}
          {step.key === "usability" && <UsabilityStep draft={draft} update={update} />}
          {step.key === "frequency" && <FrequencyStep draft={draft} update={update} />}
          {step.key === "confirm" && <ConfirmStep draft={draft} onEdit={onEdit} />}
        </div>

        {/* フッター */}
        <footer className="pb-safe border-t border-ios-line px-5 pt-3">
          {(showErrors && error) || submitError ? (
            <p role="alert" className="mb-2 whitespace-pre-line text-center text-[13px] text-red-500">
              {submitError ?? error}
            </p>
          ) : null}
          <button
            type="button"
            onClick={goNext}
            disabled={submitting}
            className={cx(
              "h-[52px] w-full rounded-2xl text-[17px] font-semibold transition-colors",
              error ? "bg-neutral-200 text-neutral-400" : "bg-ios-blue text-white active:opacity-80",
            )}
          >
            {nextLabel}
          </button>
        </footer>
      </div>

      {confirmDiscard && (
        <div className="fixed inset-0 z-[1300] flex items-center justify-center bg-black/30 p-8">
          <div role="alertdialog" aria-modal="true" aria-labelledby="discard-title" className="w-full max-w-[280px] overflow-hidden rounded-2xl bg-white/95 text-center shadow-xl backdrop-blur">
            <div className="px-4 py-5">
              <p id="discard-title" className="text-[17px] font-semibold">
                投稿をやめますか？
              </p>
              <p className="mt-1 text-[13px] text-neutral-600">入力した内容は破棄されます。</p>
            </div>
            <div className="grid grid-cols-2 border-t border-ios-line">
              <button
                type="button"
                autoFocus
                onClick={() => setConfirmDiscard(false)}
                className="h-11 border-r border-ios-line text-[17px] text-ios-blue"
              >
                続ける
              </button>
              <button type="button" onClick={onCancel} className="h-11 text-[17px] font-semibold text-red-500">
                やめる
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
