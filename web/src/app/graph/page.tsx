import { PageHeader } from "@/components/PageHeader";
import { SourceNote } from "@/components/SourceNote";

/* S3 시간대 그래프: 2단계는 빈 막대 24개 자리만. 실제 값은 3단계(Supabase)에서. */
const HOURS = Array.from({ length: 24 }, (_, h) => h);

export default function GraphPage() {
  return (
    <>
      <PageHeader title="시간대 그래프" />
      <main className="px-4 py-5">
        <p className="text-[15px] text-muted">교차로·접근로별 00~23시 평일 평균 교통량</p>

        <div
          className="mt-4 flex h-48 items-end gap-[3px] rounded-xl border border-line bg-surface p-3"
          role="img"
          aria-label="시간대별 막대 자리 (데이터 연결 전)"
        >
          {HOURS.map((h) => (
            <div key={h} className="flex flex-1 flex-col items-center gap-1">
              <div className="h-6 w-full rounded-sm bg-line" />
              <span className="text-[9px] text-muted">{h % 3 === 0 ? h : ""}</span>
            </div>
          ))}
        </div>
        <p className="mt-2 text-[13px] text-muted">데이터 연결 전입니다(3단계에서 실제 막대로 바뀝니다).</p>

        <p className="mt-4 rounded-lg border border-line p-3 text-[14px]">
          교통량 참고용입니다. 한산하다고 안전한 것은 아닙니다.
        </p>
        <SourceNote kind="traffic" />
      </main>
    </>
  );
}
