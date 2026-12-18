import { useCallback, useEffect, useState } from "react";
import type { NewReport, Report } from "../types/report";
import {
  reportRepository,
  type CreateResult,
  type ReportRepository,
} from "../data/reportRepository";

type State =
  | { status: "loading"; reports: Report[]; warning: null }
  | { status: "ready"; reports: Report[]; warning: string | null }
  | { status: "error"; reports: Report[]; warning: string };

export function useReports(repo: ReportRepository = reportRepository) {
  const [state, setState] = useState<State>({
    status: "loading",
    reports: [],
    warning: null,
  });

  const load = useCallback(async () => {
    setState((s) => ({ status: "loading", reports: s.reports, warning: null }));
    try {
      const { reports, warning } = await repo.list();
      setState({ status: "ready", reports, warning });
    } catch {
      setState((s) => ({
        status: "error",
        reports: s.reports,
        warning: "投稿を読み込めませんでした。",
      }));
    }
  }, [repo]);

  useEffect(() => {
    void load();
  }, [load]);

  const create = useCallback(
    async (input: NewReport): Promise<CreateResult> => {
      const result = await repo.create(input);
      setState((s) => ({
        status: "ready",
        reports: [...s.reports, result.report],
        warning: s.warning,
      }));
      return result;
    },
    [repo],
  );

  const dismissWarning = useCallback(() => {
    setState((s) =>
      s.status === "ready" ? { ...s, warning: null } : s,
    );
  }, []);

  return { ...state, reload: load, create, dismissWarning };
}
