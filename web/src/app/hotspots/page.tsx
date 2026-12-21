import { PageHeader } from "@/components/PageHeader";
import { SourceNote } from "@/components/SourceNote";

/* S4 사고다발 지점: 2단계는 지도 자리와 목록 틀만. 지도·목록 데이터는 3·4단계에서. */
export default function HotspotsPage() {
  return (
    <>
      <PageHeader title="사고다발 지점" />
      <main className="px-4 py-5">
        <p className="rounded-lg border border-line p-3 text-[14px]">
          과거 사고가 여러 번 난 곳입니다. 다른 곳이 안전하다는 뜻은 아닙니다.
        </p>

        <div
          className="mt-4 flex h-64 items-center justify-center rounded-xl border border-dashed border-line bg-surface text-[14px] text-muted"
          aria-label="지도 자리"
        >
          지도 자리 (4단계에서 연결)
        </div>

        <h2 className="mt-5 text-base font-bold">지점 목록</h2>
        <p className="mt-2 text-[14px] text-muted">표시할 지점이 없어요. (3단계에서 6곳을 불러옵니다)</p>

        <SourceNote kind="hotspots" />
      </main>
    </>
  );
}
