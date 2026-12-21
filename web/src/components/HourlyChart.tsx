"use client";

import { useMemo, useState } from "react";
import { LEVEL_TEXT, type HourRow, type Intersection, type Level } from "@/lib/types";

const LEVEL_BG: Record<Level, string> = { many: "bg-level-many", normal: "bg-level-normal", few: "bg-level-few" };
const field = "mt-1 block w-full min-h-12 rounded-lg border border-line bg-surface px-3 text-base text-ink";

/** S3: 교차로·접근로를 고르면 00~23시 막대 24개를 그린다. 막대를 누르면 그 시간 값·단계를 보여 준다. */
export function HourlyChart({ intersections, rows, initialIx, myHour = null }: {
  intersections: Intersection[]; rows: HourRow[]; initialIx?: number; myHour?: number | null;
}) {
  const [interId, setInterId] = useState(
    intersections.some((i) => i.id === initialIx) ? (initialIx as number) : intersections[0].id,
  );
  const approaches = useMemo(
    () => [...new Set(rows.filter((r) => r.intersection_id === interId).map((r) => r.approach))],
    [rows, interId],
  );
  const [approach, setApproach] = useState(approaches[0]);
  const current = approaches.includes(approach) ? approach : approaches[0];
  const bars = rows.filter((r) => r.intersection_id === interId && r.approach === current);
  const peak = Math.max(...bars.map((b) => b.weekday_avg), 0);
  const [picked, setPicked] = useState<number | null>(myHour);
  const sel = picked === null ? null : bars.find((b) => b.hour === picked);
  // 한 줄 해설: 내 출발 시간대와 그 한 시간 앞을 비교 (예: "07시는 08시보다 23% 적은 편이에요")
  const mine = myHour === null ? undefined : bars.find((b) => b.hour === myHour);
  const before = myHour === null ? undefined : bars.find((b) => b.hour === myHour - 1);
  const pct = mine && before && mine.weekday_avg > 0 ? Math.round(((before.weekday_avg - mine.weekday_avg) / mine.weekday_avg) * 100) : null;
  const hh = (h: number) => String(h).padStart(2, "0") + "시";

  return (
    <div>
      <div className="grid grid-cols-2 gap-2">
        <label className="text-[14px] font-semibold">
          교차로
          <select className={field} value={interId} onChange={(e) => { setInterId(Number(e.target.value)); setPicked(null); }}>
            {intersections.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
          </select>
        </label>
        <label className="text-[14px] font-semibold">
          접근로
          <select className={field} value={current} onChange={(e) => { setApproach(e.target.value); setPicked(null); }}>
            {approaches.map((a) => <option key={a} value={a}>{a.split("_")[1]}쪽에서</option>)}
          </select>
        </label>
      </div>

      {peak === 0 ? (
        <p className="mt-4 text-[14px] text-muted">이 접근로는 이 기간 기록이 없어요. 다른 접근로를 골라 주세요.</p>
      ) : (
        <>
          <div className="mt-4 flex h-52 items-end gap-[3px] rounded-xl border border-line bg-surface p-3" role="group" aria-label="시간대별 평일 평균 막대">
            {bars.map((b) => (
              <button
                key={b.hour}
                type="button"
                onClick={() => setPicked(b.hour)}
                aria-label={`${b.hour}시 ${b.weekday_avg.toLocaleString()}대, ${LEVEL_TEXT[b.level]}${b.hour === myHour ? ", 내 출발 시간대" : ""}`}
                aria-pressed={picked === b.hour}
                className="flex h-full flex-1 flex-col items-center justify-end gap-1"
              >
                <span
                  className={`w-full rounded-sm ${LEVEL_BG[b.level]} ${picked === b.hour ? "ring-2 ring-ink" : ""} ${b.hour === myHour ? "outline-2 outline-offset-1 outline-accent" : ""}`}
                  style={{ height: `${Math.max(2, (b.weekday_avg / peak) * 100)}%` }}
                />
                <span className={`text-[9px] leading-none ${b.hour === myHour ? "font-bold text-accent" : "text-muted"}`}>
                  {b.hour === myHour || b.hour % 3 === 0 ? b.hour : "\u00a0"}
                </span>
              </button>
            ))}
          </div>
          {mine && (
            <p className="mt-3 text-[15px]">
              <span className="font-semibold text-accent">내 출발 {hh(mine.hour)}대</span>
              {pct !== null && pct !== 0 && ` · ${hh(mine.hour - 1)}는 ${hh(mine.hour)}보다 ${Math.abs(pct)}% ${pct < 0 ? "적은" : "많은"} 편이에요`}
            </p>
          )}
          <p className="mt-2 flex gap-3 text-[12px] text-muted" aria-hidden>
            <span><i className="mr-1 inline-block size-2.5 rounded-sm bg-level-few" />적음</span>
            <span><i className="mr-1 inline-block size-2.5 rounded-sm bg-level-normal" />보통</span>
            <span><i className="mr-1 inline-block size-2.5 rounded-sm bg-level-many" />많음</span>
          </p>
          <p className="mt-3 min-h-6 text-[15px]" aria-live="polite">
            {sel
              ? `${sel.hour}시: 평일 평균 ${sel.weekday_avg.toLocaleString()}대 · ${LEVEL_TEXT[sel.level]}`
              : "막대를 누르면 그 시간의 값과 단계가 보여요."}
          </p>
        </>
      )}
    </div>
  );
}
