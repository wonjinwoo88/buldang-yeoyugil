import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { SourceNote } from "@/components/SourceNote";

/* S2 결과 카드: 2단계는 틀만. 숫자는 4단계에서 계산해 채운다. */
const btn = "flex min-h-12 items-center justify-center rounded-lg border border-line bg-surface px-3 text-[15px] font-semibold";

export default function ResultPage() {
  return (
    <>
      <PageHeader title="결과" back={{ href: "/", label: "다시 입력" }} />
      <main className="px-4 py-5">
        <section className="rounded-2xl border border-line bg-surface p-5" aria-label="추천 출발 시각">
          <p className="text-[14px] text-muted">추천 출발 시각</p>
          <p className="mt-1 text-5xl font-bold tracking-tight">--:--</p>
          <p className="mt-3 text-[15px] text-muted">혼잡 단계: 계산 연결 전(4단계)</p>
          <p className="mt-1 text-[15px] text-muted">더 한산한 시간대 3개: 계산 연결 전(4단계)</p>
        </section>

        <p className="mt-4 rounded-lg border border-line p-3 text-[14px]">
          교통량 참고용입니다. 한산하다고 안전한 것은 아닙니다. 사고다발 지점은 아래에서 따로 확인하세요.
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <Link href="/graph" className={btn}>그래프로 보기</Link>
          <Link href="/hotspots" className={btn}>사고다발 지점 보기</Link>
        </div>
        <Link href="/hotspots" className="mt-3 block text-[14px] text-accent underline underline-offset-4">
          불당동 사고다발 지점 6곳 보기
        </Link>

        <SourceNote kind="both" />
      </main>
    </>
  );
}
