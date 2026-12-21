import "server-only";
import { cacheLife } from "next/cache";
import { supabase } from "./supabase";
import type { HourRow, Hotspot, Intersection } from "./types";

/*
 * 공공데이터는 운영자가 30일마다 손으로 갱신하므로 하루 단위로 캐시한다.
 * 실패하면 null을 돌려주고 화면이 오류 문구(PRD 6장)를 보여 준다.
 */
export async function getTraffic(): Promise<{ intersections: Intersection[]; rows: HourRow[] } | null> {
  "use cache";
  cacheLife("days");
  const [i, t] = await Promise.all([
    supabase.from("intersections").select("id,name,label").order("sort_order"),
    supabase.from("traffic_hourly").select("intersection_id,approach,hour,weekday_avg,level")
      .order("intersection_id").order("approach").order("hour"),
  ]);
  if (i.error || t.error || !i.data?.length) return null;
  return { intersections: i.data, rows: t.data as HourRow[] };
}

export async function getHotspots(): Promise<Hotspot[] | null> {
  "use cache";
  cacheLife("days");
  const { data, error } = await supabase.from("accident_hotspots").select("*").order("id");
  return error ? null : (data as Hotspot[]);
}
