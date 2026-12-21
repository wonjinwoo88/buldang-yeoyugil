"use server";
/*
 * N3 체감 한 번 누르기. 공개 키로만 부른다: 표에는 넣기만 되고, 읽기는 최근 30분 숫자 합계 함수뿐이다.
 * 글·기기 번호·위치는 보내지 않는다.
 */
import { supabase } from "@/lib/supabase";
import type { CrowdCounts, Feeling } from "@/lib/types";

const FEELINGS: Feeling[] = ["busy", "normal", "calm"];
const okIx = (ix: unknown): ix is number => Number.isInteger(ix) && (ix as number) >= 1 && (ix as number) <= 32767;

export async function loadCrowdCounts(ix: number): Promise<CrowdCounts | null> {
  if (!okIx(ix)) return null;
  const { data, error } = await supabase.rpc("get_crowd_counts", { ix });
  const row = Array.isArray(data) ? data[0] : null;
  return error || !row ? null : { busy: row.busy, normal: row.normal, calm: row.calm };
}

export async function sendCrowdTap(ix: number, feeling: Feeling): Promise<CrowdCounts | null> {
  if (!okIx(ix) || !FEELINGS.includes(feeling)) return null;
  const { error } = await supabase.from("crowd_taps").insert({ intersection_id: ix, feeling });
  if (error) return null;
  return loadCrowdCounts(ix);
}
