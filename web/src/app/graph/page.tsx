import { Suspense } from "react";
import { PageHeader } from "@/components/PageHeader";
import { SourceNote } from "@/components/SourceNote";
import { HourlyChart } from "@/components/HourlyChart";
import { getTraffic } from "@/lib/data";

/* S3 시간대 그래프: Supabase traffic_hourly(평일 평균)를 읽어 막대 24개로 그린다.
   결과 화면에서 오면 ?ix=교차로&h=출발 시간대 로 그 교차로를 고르고 내 출발 막대를 강조한다. */
export default function GraphPage(props: PageProps<"/graph">) {
  return (
    <>
      <PageHeader title="시간대 그래프" />
      <main className="px-4 py-5">
        <p className="text-[15px] text-muted">교차로·접근로별 00~23시 평일 평균 교통량</p>
        <div className="mt-4">
          <Suspense fallback={<p className="text-[14px] text-muted">그래프를 불러오는 중…</p>}>
            <Chart searchParams={props.searchParams} />
          </Suspense>
        </div>
        <p className="mt-4 rounded-lg border border-line p-3 text-[14px]">
          교통량 참고용입니다. 한산하다고 안전한 것은 아닙니다.
        </p>
        <SourceNote kind="traffic" />
      </main>
    </>
  );
}

async function Chart({ searchParams }: Pick<PageProps<"/graph">, "searchParams">) {
  const [q, data] = await Promise.all([searchParams, getTraffic()]);
  if (!data) {
    return <p className="rounded-lg border border-line p-3 text-[14px]">그래프를 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요.</p>;
  }
  const ix = Number(q.ix);
  const h = typeof q.h === "string" && /^\d{1,2}$/.test(q.h) && Number(q.h) < 24 ? Number(q.h) : null;
  return <HourlyChart key={`${ix}-${h}`} intersections={data.intersections} rows={data.rows} initialIx={ix} myHour={h} />;
}
