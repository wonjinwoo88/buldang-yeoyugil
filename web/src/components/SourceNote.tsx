import { getSources } from "@/lib/data";
import { StaleBadge } from "./StaleBadge";

/** 출처·기준일 표기 (PRD 7장 화면 출처 문구) + N1 마지막 갱신일·오래된 데이터 표시. */
export async function SourceNote({ kind }: { kind: "traffic" | "hotspots" | "both" }) {
  const src = await getSources();
  const t = src?.find((s) => s.id === 1);
  const h = src?.find((s) => s.id === 2);
  const traffic = `교통량: 천안시 교통정보센터 스마트교차로 통계(${t?.period ?? "2026-11-21~12-20 평일 평균"})`;
  const hotspots = `사고다발: 도로교통공단 전국교통사고다발지역표준데이터(${h?.period ?? "기준일 2025-09-24"})`;
  const lines = kind === "traffic" ? [traffic] : kind === "hotspots" ? [hotspots] : [traffic, hotspots];
  const updated = (kind === "hotspots" ? h : t)?.updated_at;
  return (
    <p className="mt-6 text-[12px] leading-relaxed text-muted">
      출처 · {lines.join(" · ")} ·{" "}
      {updated ? <>마지막 갱신 {updated}</> : "갱신일을 불러오지 못했어요."}
      {updated && kind !== "hotspots" ? <StaleBadge updated={updated} /> : null}
    </p>
  );
}
