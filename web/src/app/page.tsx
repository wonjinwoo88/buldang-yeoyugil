import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";

/* S1 홈: 입력 4개 + 버튼 (2단계는 모양만, 계산·저장은 4단계에서 연결) */
const field = "mt-1 block w-full min-h-12 rounded-lg border border-line bg-surface px-3 text-base text-ink";

export default function HomePage() {
  return (
    <>
      <PageHeader title="출발 시각 찾기" />
      <main className="px-4 py-5">
        <p className="text-[15px] text-muted">
          도착 시각과 교차로를 넣으면, 최근 한 달 평일 교통량으로 덜 붐비는 출발 시각을 알려 드려요.
        </p>
        <p className="mt-2 text-[13px] text-muted">예: 도착 08:50, 걷기 15분</p>

        <form className="mt-5 space-y-4" aria-label="출발 시각 입력">
          <label className="block text-[15px] font-semibold">
            도착 시각
            <input type="time" name="arrive" defaultValue="08:50" className={field} />
          </label>

          <fieldset>
            <legend className="text-[15px] font-semibold">이동 수단</legend>
            <div className="mt-1 grid grid-cols-3 gap-2">
              {["걷기", "자전거·킥보드", "차"].map((m, i) => (
                <label
                  key={m}
                  className="flex min-h-12 items-center justify-center rounded-lg border border-line bg-surface text-[15px] has-checked:border-accent has-checked:text-accent"
                >
                  <input type="radio" name="mode" value={m} defaultChecked={i === 0} className="sr-only" />
                  {m}
                </label>
              ))}
            </div>
          </fieldset>

          <label className="block text-[15px] font-semibold">
            소요 시간(분)
            <input type="number" name="minutes" inputMode="numeric" min={1} max={120} defaultValue={15} className={field} />
          </label>

          <label className="block text-[15px] font-semibold">
            교차로
            <select name="intersection" defaultValue="불당4" className={field}>
              <option value="불당4">불당4 교차로</option>
              <option value="불당현대4">불당현대4 교차로</option>
              <option value="번영로(갤러리아)4">번영로(갤러리아)4 교차로</option>
              <option value="원형육교4">원형육교4 교차로</option>
            </select>
          </label>

          <Link
            href="/result"
            className="flex min-h-14 w-full items-center justify-center rounded-xl bg-accent text-lg font-bold text-bg"
          >
            출발 시각 알려줘
          </Link>
        </form>
      </main>
    </>
  );
}
