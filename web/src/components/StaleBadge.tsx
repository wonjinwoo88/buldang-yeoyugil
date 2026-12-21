"use client";
import { useSyncExternalStore } from "react";

/*
 * N1: 교통량은 운영자가 30일마다 갱신한다. 마지막 갱신일에서 35일이 넘으면 "최신 데이터 아님"을 띄운다.
 * 오늘 날짜는 휴대폰에서 읽는다(서버 미리 그리기와 어긋나지 않게 처음에는 아무것도 그리지 않음).
 */
export const STALE_DAYS = 35;
const noop = () => () => {};
const today = () => new Date().toISOString().slice(0, 10);

export function StaleBadge({ updated }: { updated: string }) {
  const now = useSyncExternalStore(noop, today, () => null);
  if (!now) return null;
  const days = Math.floor((Date.parse(now) - Date.parse(updated)) / 86_400_000);
  if (!(days > STALE_DAYS)) return null;
  return (
    <span role="status" className="ml-1 rounded bg-level-normal px-1.5 py-0.5 font-bold text-bg">
      최신 데이터 아님 · 마지막 갱신 {days}일 전
    </span>
  );
}
