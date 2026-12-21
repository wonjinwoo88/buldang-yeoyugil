/*
 * PRD 7장 계산 규칙 (팀이 정한 규칙, 공식 기준 아님)
 * - 추천 출발 = 도착 − 소요 시간 − 여유 10분
 * - 혼잡 단계 = 그 시간 값 ÷ 같은 대상의 24시간 최댓값: 70% 이상 많음, 40% 이상 보통, 그 미만 적음
 * - 한산한 시간대 3개 = 추천 출발 시각부터 2시간 전까지의 시간대 중 평균이 낮은 순 (일찍 출발하는 쪽만)
 */
import type { HourRow, Level } from "./types";

export const BUFFER_MIN = 10;
export const MODES = { walk: "걷기", bike: "자전거·킥보드", car: "차" } as const;
export type Mode = keyof typeof MODES;

export type Inputs = { arrive: string; mode: Mode; minutes: number; ix: number };

/** 입력 확인. 문제가 있으면 PRD 6장 S1 안내 문구를 돌려준다. */
export function checkInputs(arrive: string, minutes: number): string | null {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(arrive)) return "도착 시각을 넣어 주세요.";
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 120)
    return "소요 시간은 1분에서 120분 사이로 넣어 주세요.";
  return null;
}

/** 주소(?arrive=08:50&mode=walk&min=15&ix=1)에서 입력을 읽는다. 틀리면 null. */
export function parseInputs(q: Record<string, string | string[] | undefined>): Inputs | null {
  const one = (k: string) => (typeof q[k] === "string" ? (q[k] as string) : "");
  const arrive = one("arrive");
  const minutes = Number(one("min"));
  const ix = Number(one("ix"));
  const mode = one("mode") as Mode;
  if (checkInputs(arrive, minutes) || !(mode in MODES) || !Number.isInteger(ix) || ix < 1) return null;
  return { arrive, mode, minutes, ix };
}

const toMin = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));
export const toHHMM = (m: number) => {
  const d = ((m % 1440) + 1440) % 1440;
  return `${String(Math.floor(d / 60)).padStart(2, "0")}:${String(d % 60).padStart(2, "0")}`;
};

/** 추천 출발 시각(하루 안의 분). 자정을 넘기면 전날 시각으로 돈다. */
export function departMinutes(arrive: string, minutes: number) {
  return (((toMin(arrive) - minutes - BUFFER_MIN) % 1440) + 1440) % 1440;
}

export function levelOf(value: number, peak: number): Level {
  if (peak <= 0) return "few";
  const r = value / peak;
  return r >= 0.7 ? "many" : r >= 0.4 ? "normal" : "few";
}

/** 교차로 한 곳의 시간대별 합계(모든 접근로를 더한 값) 24개 */
export function intersectionTotals(rows: HourRow[], ix: number): number[] {
  const t = Array<number>(24).fill(0);
  for (const r of rows) if (r.intersection_id === ix) t[r.hour] += r.weekday_avg;
  return t;
}

export type Slot = { hour: number; total: number; level: Level; vsDepart: number };

export function compute(inp: Inputs, rows: HourRow[]) {
  const totals = intersectionTotals(rows, inp.ix);
  const peak = Math.max(...totals);
  const depart = departMinutes(inp.arrive, inp.minutes);
  const hour = Math.floor(depart / 60);
  const base = totals[hour];
  const slot = (h: number): Slot => ({
    hour: h,
    total: totals[h],
    level: levelOf(totals[h], peak),
    vsDepart: base > 0 ? Math.round(((totals[h] - base) / base) * 100) : 0,
  });
  // 출발 시각이 든 시간대와 그 앞 2시간(자정 이전으로는 넘어가지 않음) 중 낮은 순 3개
  const candidates = [hour - 2, hour - 1, hour].filter((h) => h >= 0).map(slot);
  const calm = [...candidates].sort((a, b) => a.total - b.total || a.hour - b.hour).slice(0, 3);
  // 도착 시각에서 빼다가 자정을 넘으면 전날 출발 (B2)
  const prevDay = toMin(inp.arrive) - inp.minutes - BUFFER_MIN < 0;
  return { depart: toHHMM(depart), prevDay, hour, now: slot(hour), calm, hasData: peak > 0 };
}
