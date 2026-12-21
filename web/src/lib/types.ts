/* 화면(클라이언트)과 서버가 같이 쓰는 모양·이름표. 데이터 읽기 코드는 data.ts(서버 전용)에 둔다. */
export type Level = "many" | "normal" | "few";

export type Intersection = { id: number; name: string; label: string };
export type HourRow = { intersection_id: number; approach: string; hour: number; weekday_avg: number; level: Level };
export type Hotspot = {
  id: number; spot_code: string; type: string; designated_year: number; place_label: string;
  accidents: number; casualties: number; lat: number; lng: number; base_date: string;
};

export type Source = { id: number; name: string; period: string; updated_at: string };
export type Feeling = "busy" | "normal" | "calm";
export type CrowdCounts = Record<Feeling, number>;

export const LEVEL_TEXT: Record<Level, string> = { many: "많음", normal: "보통", few: "적음" };
