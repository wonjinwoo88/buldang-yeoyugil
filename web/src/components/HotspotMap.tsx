"use client";

import { useEffect, useRef, useState } from "react";
import type { Map as LMap, CircleMarker } from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Hotspot } from "@/lib/types";

/*
 * S4 사고다발 지도 (PRD F3): Leaflet + 오픈스트리트맵(키 없음).
 * 점·목록 어느 쪽을 눌러도 같은 정보 상자가 열린다. 지도가 실패하면 목록만 남긴다.
 * 위치 권한은 쓰지 않는다(지도 중심은 불당동 고정).
 */
const OLD_BEFORE = 2021; // 이 해까지 지정분은 "오래된 자료"
const isOld = (s: Hotspot) => s.designated_year <= OLD_BEFORE;
const TYPE_COLOR: Record<string, string> = { 자전거: "#fb923c", 보행어린이: "#facc15" };

function infoHtml(s: Hotspot) {
  const esc = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  return `<strong>${esc(s.place_label)}</strong><br>${esc(s.type)} · 사고 ${s.accidents}건 · 사상자 ${s.casualties}명<br>${s.designated_year}년 지정${isOld(s) ? " · 오래된 자료" : ""}`;
}

export function HotspotMap({ spots }: { spots: Hotspot[] }) {
  const box = useRef<HTMLDivElement>(null);
  const markers = useRef(new Map<number, CircleMarker>());
  const map = useRef<LMap | null>(null);
  const [failed, setFailed] = useState(false);
  const [openId, setOpenId] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    const marks = markers.current;
    import("leaflet")
      .then((L) => {
        if (cancelled || !box.current) return;
        const m = L.map(box.current, { scrollWheelZoom: false });
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        }).addTo(m);
        for (const s of spots) {
          const c = L.circleMarker([s.lat, s.lng], {
            radius: 11, weight: 3, color: "#0f172a",
            fillColor: TYPE_COLOR[s.type] ?? "#38bdf8", fillOpacity: 0.95,
          })
            .bindPopup(infoHtml(s))
            .on("click", () => setOpenId(s.id))
            .addTo(m);
          marks.set(s.id, c);
        }
        m.fitBounds(L.latLngBounds(spots.map((s) => [s.lat, s.lng] as [number, number])).pad(0.25));
        map.current = m;
      })
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
      marks.clear();
    };
  }, [spots]);

  function openSpot(s: Hotspot) {
    setOpenId(s.id);
    const c = markers.current.get(s.id);
    if (c && map.current) {
      map.current.setView(c.getLatLng(), Math.max(map.current.getZoom(), 15));
      c.openPopup();
      box.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  return (
    <>
      {failed ? (
        <p className="mt-4 rounded-xl border border-dashed border-line bg-surface p-4 text-[14px]">
          지도를 불러오지 못해 목록으로 보여 드려요.
        </p>
      ) : (
        <div className="isolate mt-4 overflow-hidden rounded-xl border border-line">
          <div ref={box} className="h-72 w-full bg-surface" role="region" aria-label="불당동 사고다발 지점 지도" />
        </div>
      )}
      <p className="mt-2 flex gap-3 text-[12px] text-muted" aria-hidden>
        <span><i className="mr-1 inline-block size-2.5 rounded-full bg-level-normal" />보행어린이</span>
        <span><i className="mr-1 inline-block size-2.5 rounded-full bg-level-many" />자전거</span>
      </p>

      <h2 className="mt-5 text-base font-bold">지점 목록</h2>
      <ul className="mt-2 space-y-2">
        {spots.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              onClick={() => openSpot(s)}
              aria-expanded={openId === s.id}
              className={`w-full rounded-xl border bg-surface p-3 text-left ${openId === s.id ? "border-accent" : "border-line"}`}
            >
              <p className="font-semibold">{s.place_label}</p>
              <p className="mt-1 text-[14px] text-muted">
                {s.type} · 사고 {s.accidents}건 · 사상자 {s.casualties}명 · {s.designated_year}년 지정
                {isOld(s) ? " · 오래된 자료" : ""}
              </p>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
