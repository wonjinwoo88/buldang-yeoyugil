import { PageHeader } from "@/components/PageHeader";
import { SourceNote } from "@/components/SourceNote";
import { HourlyChart } from "@/components/HourlyChart";
import { getTraffic } from "@/lib/data";

/* S3 시간대 그래프: Supabase traffic_hourly(평일 평균)를 읽어 막대 24개로 그린다. */
export default async function GraphPage() {
  const data = await getTraffic();
  return (
    <>
      <PageHeader title="시간대 그래프" />
      <main className="px-4 py-5">
        <p className="text-[15px] text-muted">교차로·접근로별 00~23시 평일 평균 교통량</p>
        <div className="mt-4">
          {data ? (
            <HourlyChart intersections={data.intersections} rows={data.rows} />
          ) : (
            <p className="rounded-lg border border-line p-3 text-[14px]">그래프를 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요.</p>
          )}
        </div>
        <p className="mt-4 rounded-lg border border-line p-3 text-[14px]">
          교통량 참고용입니다. 한산하다고 안전한 것은 아닙니다.
        </p>
        <SourceNote kind="traffic" />
      </main>
    </>
  );
}
