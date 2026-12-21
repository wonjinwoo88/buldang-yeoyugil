import { Suspense } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { SourceNote } from "@/components/SourceNote";
import { CrowdTap } from "@/components/CrowdTap";
import { getTraffic } from "@/lib/data";
import { BUFFER_MIN, compute, MODES, parseInputs } from "@/lib/calc";
import { LEVEL_TEXT, type Level } from "@/lib/types";

/* S2 결과 카드: 주소의 입력값 + 평일 평균으로 추천 출발 시각·혼잡 단계·한산한 시간대 3개 */
const btn = "flex min-h-12 items-center justify-center rounded-lg border border-line bg-surface px-3 text-[15px] font-semibold";
const LEVEL_TONE: Record<Level, string> = {
  many: "bg-level-many text-bg",
  normal: "bg-level-normal text-bg",
  few: "bg-level-few text-bg",
};

export default function ResultPage(props: PageProps<"/result">) {
  return (
    <>
      <PageHeader title="결과" back={{ href: "/", label: "다시 입력" }} />
      <main className="px-4 py-5">
        <Suspense fallback={<p className="text-[15px] text-muted">계산하는 중…</p>}>
          <ResultBody searchParams={props.searchParams} />
        </Suspense>
        <SourceNote kind="both" />
      </main>
    </>
  );
}

function EmptyInput() {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5">
      <p className="text-[16px]">먼저 홈에서 도착 시각을 넣어 주세요.</p>
      <Link href="/" className={`${btn} mt-4`}>홈으로</Link>
    </div>
  );
}

async function ResultBody({ searchParams }: Pick<PageProps<"/result">, "searchParams">) {
  const inp = parseInputs(await searchParams);
  if (!inp) return <EmptyInput />;

  const data = await getTraffic();
  const place = data?.intersections.find((i) => i.id === inp.ix);
  // B1: 데이터는 읽었는데 그런 교차로가 없으면 입력 문제로 안내한다
  if (data && !place) return <EmptyInput />;
  const r = data && place ? compute(inp, data.rows) : null;
  if (!data || !place || !r || !r.hasData) {
    return (
      <p className="rounded-2xl border border-line bg-surface p-5 text-[16px]" role="alert">
        지금은 교통량을 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요. 급한 상황이면 112로 바로 연락하세요.
      </p>
    );
  }

  const hh = (h: number) => `${String(h).padStart(2, "0")}시대`;
  return (
    <>
      <section className="rounded-2xl border border-line bg-surface p-5" aria-label="추천 출발 시각">
        <p className="text-[14px] text-muted">
          {place.label} · {MODES[inp.mode]} {inp.minutes}분 · {inp.arrive} 도착
        </p>
        <p className="mt-2 text-[14px] text-muted">추천 출발 시각</p>
        <p className="mt-1 text-5xl font-bold tracking-tight">
          {r.prevDay ? <span className="mr-2 align-middle text-2xl">전날</span> : null}
          {r.depart}
        </p>
        <p className="mt-1 text-[13px] text-muted">도착 {inp.arrive} − 소요 {inp.minutes}분 − 여유 {BUFFER_MIN}분</p>
        <p className="mt-4 flex items-center gap-2 text-[16px]">
          {hh(r.hour)} 혼잡 단계
          <span className={`rounded-md px-2 py-0.5 font-bold ${LEVEL_TONE[r.now.level]}`}>{LEVEL_TEXT[r.now.level]}</span>
        </p>
        <p className="mt-1 text-[13px] text-muted">교차로 전체 평일 평균 {r.now.total.toLocaleString()}대</p>
      </section>

      <section className="mt-4 rounded-2xl border border-line bg-surface p-5" aria-label="더 한산한 시간대">
        <h2 className="text-[16px] font-bold">더 한산한 시간대 {r.calm.length}개</h2>
        <p className="mt-1 text-[13px] text-muted">추천 출발 시각부터 2시간 전까지 중 덜 붐비는 순</p>
        <ol className="mt-3 space-y-2">
          {r.calm.map((s, i) => (
            <li key={s.hour} className="flex items-center justify-between gap-2 rounded-lg border border-line px-3 py-2">
              <span className="text-[15px]">
                <b>{i + 1}.</b> {hh(s.hour)}
                <span className="ml-2 text-[13px] text-muted">
                  {s.hour === r.hour ? "추천 시각과 같은 시간대" : s.vsDepart < 0 ? `${hh(r.hour)}보다 ${-s.vsDepart}% 적음` : `${hh(r.hour)}보다 ${s.vsDepart}% 많음`}
                </span>
              </span>
              <span className={`shrink-0 rounded-md px-2 py-0.5 text-[14px] font-bold ${LEVEL_TONE[s.level]}`}>{LEVEL_TEXT[s.level]}</span>
            </li>
          ))}
        </ol>
      </section>

      <p className="mt-4 rounded-lg border border-line p-3 text-[14px]">
        교통량 참고용입니다. 한산하다고 안전한 것은 아닙니다. 사고다발 지점은 아래에서 따로 확인하세요.
      </p>

      <CrowdTap ix={place.id} place={place.label} />

      <div className="mt-4 grid grid-cols-2 gap-2">
        <Link href={`/graph?ix=${inp.ix}&h=${r.hour}`} className={btn}>그래프로 보기</Link>
        <Link href="/hotspots" className={btn}>사고다발 지점 보기</Link>
      </div>
      <Link href="/hotspots" className="mt-3 block text-[14px] text-accent underline underline-offset-4">
        불당동 사고다발 지점 6곳 보기
      </Link>
      <Link href="/" className={`${btn} mt-3`}>다시 입력</Link>
    </>
  );
}
