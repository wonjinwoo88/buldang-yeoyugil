"use client";

import { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { checkInputs, MODES, type Mode } from "@/lib/calc";

/*
 * S1 입력 폼 (PRD F1·F5)
 * 기기 저장: 교차로·이동 수단·소요 시간만 이 휴대폰 localStorage에 둔다. 서버로 보내지 않는다.
 */
const KEY = "buldang-yeoyugil:saved";
const CHANGED = "buldang-saved-changed";
type Saved = { mode: Mode; minutes: number; ix: number };
const DEFAULTS: Saved = { mode: "walk", minutes: 15, ix: 1 };

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(CHANGED, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(CHANGED, cb);
  };
}
const readRaw = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};
function parseSaved(raw: string | null): Saved | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw);
    if (v && v.mode in MODES && Number.isInteger(v.minutes) && Number.isInteger(v.ix)) return v;
  } catch {}
  return null;
}

export function DepartForm({ intersections }: { intersections: { id: number; label: string }[] }) {
  const raw = useSyncExternalStore(subscribe, readRaw, () => null);
  const saved = parseSaved(raw);
  const [notice, setNotice] = useState("");
  function clearSaved() {
    try {
      localStorage.removeItem(KEY);
    } catch {}
    window.dispatchEvent(new Event(CHANGED));
    setNotice("지웠어요.");
  }
  // 저장값이 생기거나 지워지면 폼을 그 값으로 다시 그린다
  return (
    <>
      <Fields key={raw ?? "none"} saved={saved} intersections={intersections} />
      <button type="button" onClick={clearSaved} className="mt-3 min-h-12 w-full rounded-lg border border-line text-[15px]">
        저장한 값 지우기
      </button>
      <p className="mt-2 min-h-6 text-[14px] text-muted" aria-live="polite">{notice}</p>
    </>
  );
}

const field = "mt-1 block w-full min-h-12 rounded-lg border border-line bg-surface px-3 text-base text-ink";

function Fields({ saved, intersections }: { saved: Saved | null; intersections: { id: number; label: string }[] }) {
  const router = useRouter();
  const init = saved ?? DEFAULTS;
  const [arrive, setArrive] = useState("08:50");
  const [mode, setMode] = useState<Mode>(init.mode);
  const [minutes, setMinutes] = useState(String(init.minutes));
  const [ix, setIx] = useState(init.ix);
  const [remember, setRemember] = useState(saved !== null);
  const [msg, setMsg] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const min = Number(minutes);
    const problem = checkInputs(arrive, minutes.trim() === "" ? NaN : min);
    if (problem) {
      setMsg(problem);
      return;
    }
    try {
      if (remember) localStorage.setItem(KEY, JSON.stringify({ mode, minutes: min, ix }));
    } catch {}
    const q = new URLSearchParams({ arrive, mode, min: String(min), ix: String(ix) });
    router.push(`/result?${q}`);
  }

  return (
    <form className="mt-5 space-y-4" aria-label="출발 시각 입력" onSubmit={submit} noValidate>
      <label className="block text-[15px] font-semibold">
        도착 시각
        <input type="time" name="arrive" value={arrive} onChange={(e) => setArrive(e.target.value)} className={field} />
      </label>

      <fieldset>
        <legend className="text-[15px] font-semibold">이동 수단</legend>
        <div className="mt-1 grid grid-cols-3 gap-2">
          {(Object.keys(MODES) as Mode[]).map((m) => (
            <label
              key={m}
              className="flex min-h-12 items-center justify-center rounded-lg border border-line bg-surface text-[15px] has-checked:border-accent has-checked:text-accent has-focus-visible:outline-2 has-focus-visible:outline-accent"
            >
              <input type="radio" name="mode" value={m} checked={mode === m} onChange={() => setMode(m)} className="sr-only" />
              {MODES[m]}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="block text-[15px] font-semibold">
        소요 시간(분)
        <input
          type="number" name="minutes" inputMode="numeric" min={1} max={120}
          value={minutes} onChange={(e) => setMinutes(e.target.value)} className={field}
        />
      </label>

      <label className="block text-[15px] font-semibold">
        교차로
        <select name="intersection" value={ix} onChange={(e) => setIx(Number(e.target.value))} className={field}>
          {intersections.map((i) => <option key={i.id} value={i.id}>{i.label}</option>)}
        </select>
      </label>

      <label className="flex min-h-12 items-center gap-3 text-[15px]">
        <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="size-5 accent-accent" />
        이 휴대폰에 저장 (교차로·이동 수단·소요 시간)
      </label>

      <p className="min-h-6 text-[15px] font-semibold text-level-many" role="alert">{msg}</p>

      <button type="submit" className="flex min-h-14 w-full items-center justify-center rounded-xl bg-accent text-lg font-bold text-bg">
        출발 시각 알려줘
      </button>

    </form>
  );
}
