import { PageHeader } from "@/components/PageHeader";
import { DepartForm } from "@/components/DepartForm";
import { getTraffic } from "@/lib/data";

/* S1 홈: 입력 4개 + [출발 시각 알려줘] + 기기 저장 (PRD F1·F5) */
const FALLBACK = [
  { id: 1, label: "불당4 교차로" },
  { id: 2, label: "불당현대4 교차로" },
  { id: 3, label: "번영로(갤러리아)4 교차로" },
  { id: 4, label: "원형육교4 교차로" },
];

export default async function HomePage() {
  const data = await getTraffic();
  const intersections = data?.intersections.map((i) => ({ id: i.id, label: i.label })) ?? FALLBACK;
  return (
    <>
      <PageHeader title="출발 시각 찾기" />
      <main className="px-4 py-5">
        <p className="text-[15px] text-muted">
          도착 시각과 교차로를 넣으면, 최근 한 달 평일 교통량으로 덜 붐비는 출발 시각을 알려 드려요.
        </p>
        <p className="mt-2 text-[13px] text-muted">예: 도착 08:50, 걷기 15분</p>
        <DepartForm intersections={intersections} />
      </main>
    </>
  );
}
