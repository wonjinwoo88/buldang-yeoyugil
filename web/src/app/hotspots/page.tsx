import { PageHeader } from "@/components/PageHeader";
import { SourceNote } from "@/components/SourceNote";
import { HotspotMap } from "@/components/HotspotMap";
import { getHotspots } from "@/lib/data";

/* S4 사고다발 지점: Supabase에서 읽은 6곳을 지도(Leaflet·OSM)와 같은 내용 목록으로 보여 준다. */
export default async function HotspotsPage() {
  const spots = await getHotspots();
  return (
    <>
      <PageHeader title="사고다발 지점" />
      <main className="px-4 py-5">
        <p className="rounded-lg border border-line p-3 text-[14px]">
          과거 사고가 여러 번 난 곳입니다. 다른 곳이 안전하다는 뜻은 아닙니다.
        </p>

        {spots === null ? (
          <p className="mt-4 text-[14px]">목록을 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요.</p>
        ) : spots.length === 0 ? (
          <p className="mt-4 text-[14px] text-muted">표시할 지점이 없어요.</p>
        ) : (
          <HotspotMap spots={spots} />
        )}

        <SourceNote kind="hotspots" />
      </main>
    </>
  );
}
