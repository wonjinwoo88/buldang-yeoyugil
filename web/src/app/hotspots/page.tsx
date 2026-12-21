import { PageHeader } from "@/components/PageHeader";
import { SourceNote } from "@/components/SourceNote";
import { getHotspots } from "@/lib/data";

/* S4 사고다발 지점: 3단계는 Supabase에서 읽은 목록. 지도는 4단계에서 목록 위에 붙인다. */
export default async function HotspotsPage() {
  const spots = await getHotspots();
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
        {spots === null ? (
          <p className="mt-2 text-[14px]">목록을 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요.</p>
        ) : spots.length === 0 ? (
          <p className="mt-2 text-[14px] text-muted">표시할 지점이 없어요.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {spots.map((s) => (
              <li key={s.id} className="rounded-xl border border-line bg-surface p-3">
                <p className="font-semibold">{s.place_label}</p>
                <p className="mt-1 text-[14px] text-muted">
                  {s.type} · 사고 {s.accidents}건 · 사상자 {s.casualties}명 · {s.designated_year}년 지정
                  {s.designated_year <= 2021 ? " · 오래된 자료" : ""}
                </p>
              </li>
            ))}
          </ul>
        )}

        <SourceNote kind="hotspots" />
      </main>
    </>
  );
}
