"use client";
import { useEffect, useState, useTransition } from "react";
import { loadCrowdCounts, sendCrowdTap } from "@/app/crowd-actions";
import type { CrowdCounts, Feeling } from "@/lib/types";

/*
 * N3: 지금 이 교차로가 어땠는지 한 번 누르기 (PRD 5-2, S2)
 * - 글 입력칸 없음, 버튼 3개만 / 최근 30분 숫자 합계만 보임
 * - 기기당 하루 2회: 횟수는 이 휴대폰(localStorage)에만 적고 서버로 보내지 않는다
 */
const KEY = "buldang-yeoyugil:taps";
const DAILY_MAX = 2;
const OPTIONS: { v: Feeling; label: string }[] = [
  { v: "busy", label: "붐빔" },
  { v: "normal", label: "보통" },
  { v: "calm", label: "한산" },
];
const today = () => new Date().toLocaleDateString("sv-SE"); // YYYY-MM-DD, 휴대폰 시간대 기준

function usedToday(): number {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "null") as { d: string; n: number } | null;
    return s && s.d === today() ? s.n : 0;
  } catch {
    return 0;
  }
}
function markUsed() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ d: today(), n: usedToday() + 1 }));
  } catch {
    /* 저장 공간을 못 쓰면 횟수 제한만 빠진다 */
  }
}

export function CrowdTap({ ix, place }: { ix: number; place: string }) {
  const [counts, setCounts] = useState<CrowdCounts | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();

  useEffect(() => {
    let alive = true;
    loadCrowdCounts(ix).then((c) => alive && setCounts(c)).catch(() => {});
    return () => {
      alive = false;
    };
  }, [ix]);

  const tap = (f: Feeling) => {
    if (usedToday() >= DAILY_MAX) {
      setMsg("오늘은 이미 두 번 알려 주셨어요. 고마워요.");
      return;
    }
    start(async () => {
      const c = await sendCrowdTap(ix, f).catch(() => null);
      if (!c) {
        setMsg("저장하지 못했어요. 급한 상황이면 112로 바로 연락하세요.");
        return;
      }
      markUsed();
      setCounts(c);
      setMsg("고마워요. 최근 30분 집계에 더했어요.");
    });
  };

  const total = counts ? counts.busy + counts.normal + counts.calm : 0;
  return (
    <section className="mt-4 rounded-2xl border border-line bg-surface p-5" aria-label="지금 어땠나요">
      <h2 className="text-[16px] font-bold">지금 {place}, 어땠나요?</h2>
      <p className="mt-1 text-[13px] text-muted">한 번 누르기 · 글은 받지 않아요 · 30분 뒤 자동 삭제 · 하루 2번까지</p>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {OPTIONS.map((o) => (
          <button
            key={o.v}
            type="button"
            disabled={pending}
            onClick={() => tap(o.v)}
            className="min-h-12 rounded-lg border border-line bg-bg text-[15px] font-semibold disabled:opacity-50"
          >
            {o.label}
          </button>
        ))}
      </div>
      <p className="mt-3 text-[14px]" aria-live="polite">
        {counts === null
          ? "최근 30분 집계를 불러오는 중이거나 불러오지 못했어요."
          : total === 0
            ? "최근 30분 동안 알려 준 사람이 없어요."
            : `최근 30분: 붐빔 ${counts.busy} · 보통 ${counts.normal} · 한산 ${counts.calm}`}
      </p>
      {msg ? <p className="mt-1 text-[14px] text-accent" role="status">{msg}</p> : null}
      <p className="mt-2 text-[12px] text-muted">사람들이 누른 느낌일 뿐, 공식 교통 정보가 아니에요.</p>
    </section>
  );
}
