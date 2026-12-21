"use client";

import { useMemo, useState } from "react";
import { LEVEL_TEXT, type HourRow, type Intersection, type Level } from "@/lib/types";

const LEVEL_BG: Record<Level, string> = { many: "bg-level-many", normal: "bg-level-normal", few: "bg-level-few" };
const field = "mt-1 block w-full min-h-12 rounded-lg border border-line bg-surface px-3 text-base text-ink";

/** S3: 교차로·접근로를 고르면 00~23시 막대 24개를 그린다. 막대를 누르면 그 시간 값·단계를 보여 준다. */
export function HourlyChart({ intersections, rows }: { intersections: Intersection[]; rows: HourRow[] }) {
  const [interId, setInterId] = useState(intersections[0].id);
  const approaches = useMemo(
    () => [...new Set(rows.filter((r) => r.intersection_id === interId).map((r) => r.approach))],
    [rows, interId],
  );
  const [approach, setApproach] = useState(approaches[0]);
  const current = approaches.includes(approach) ? approach : approaches[0];
  const bars = rows.filter((r) => r.intersection_id === interId && r.approach === current);
  const peak = Math.max(...bars.map((b) => b.weekday_avg), 0);
  const [picked, setPicked] = useState<number | null>(null);
  const sel = picked === null ? null : bars.find((b) => b.hour === picked);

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
                aria-label={`${b.hour}시 ${b.weekday_avg.toLocaleString()}대, ${LEVEL_TEXT[b.level]}`}
                aria-pressed={picked === b.hour}
                className="flex h-full flex-1 flex-col items-center justify-end gap-1"
              >
                <span
                  className={`w-full rounded-sm ${LEVEL_BG[b.level]} ${picked === b.hour ? "ring-2 ring-ink" : ""}`}
                  style={{ height: `${Math.max(2, (b.weekday_avg / peak) * 100)}%` }}
                />
                <span className="text-[9px] leading-none text-muted">{b.hour % 3 === 0 ? b.hour : "\u00a0"}</span>
              </button>
            ))}
          </div>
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
