/** 출처·기준일 표기 (PRD 7장 화면 출처 문구). */
export function SourceNote({ kind }: { kind: "traffic" | "hotspots" | "both" }) {
  const traffic =
    "교통량: 천안시 교통정보센터 스마트교차로 통계(2026-11-21~12-20 평일 평균)";
  const hotspots =
    "사고다발: 도로교통공단 전국교통사고다발지역표준데이터(기준일 2025-09-24)";
  const lines =
    kind === "traffic" ? [traffic] : kind === "hotspots" ? [hotspots] : [traffic, hotspots];
  return (
    <p className="mt-6 text-[12px] leading-relaxed text-muted">
      출처 · {lines.join(" · ")} · 마지막 갱신 2026-12-21
    </p>
  );
}
