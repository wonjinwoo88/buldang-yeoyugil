"""research/data CSV -> seed.sql (PRD 7장 '공공데이터 가져오기').

교통량: 평일만, 모든 접근로 합계가 0인 날(결측, 2026-11-27)은 뺀 뒤 접근로·시간대별 평균.
level: 같은 접근로 24시간 최댓값 대비 70% 이상 many, 40% 이상 normal, 그 밖 few (팀 규칙).
사고다발: 천안 CSV에서 '불당동' 6줄, 원문 그대로.
실행: python -I scripts/make_seed.py  (vibe_splas 폴더에서)
"""
import csv
import datetime as dt
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "research" / "data"
OUT = ROOT / "seed.sql"

INTERSECTIONS = [  # (id, name, label)
    (1, "불당4", "불당4 교차로"),
    (2, "불당현대4", "불당현대4 교차로"),
    (3, "번영로(갤러리아)4", "번영로(갤러리아)4 교차로"),
    (4, "원형육교4", "원형육교4 교차로"),
]
HOURS = [f"{h:02d}시" for h in range(24)]


def q(s: str) -> str:
    return "'" + str(s).replace("'", "''") + "'"


def traffic_rows():
    rows = list(csv.DictReader(open(DATA / "cheonan_traffic_불당4곳_30일.csv", encoding="utf-8-sig")))
    day_total = defaultdict(int)
    for r in rows:
        day_total[r["일자"]] += int(r["합계"])
    missing = {d for d, t in day_total.items() if t == 0}

    def weekday(d):
        return dt.date.fromisoformat(d).weekday() < 5

    days = sorted({r["일자"] for r in rows if weekday(r["일자"]) and r["일자"] not in missing})
    sums = defaultdict(lambda: [0] * 24)
    for r in rows:
        if r["일자"] in days:
            for i, h in enumerate(HOURS):
                sums[(r["교차로명"], r["접근로명"])][i] += int(r[h])

    ids = {name: i for i, name, _ in INTERSECTIONS}
    out = []
    for (inter, appr), s in sorted(sums.items(), key=lambda x: (ids[x[0][0]], x[0][1])):
        avg = [round(v / len(days)) for v in s]
        peak = max(avg)
        for h, v in enumerate(avg):
            ratio = v / peak if peak else 0
            level = "many" if ratio >= 0.7 else "normal" if ratio >= 0.4 else "few"
            out.append((ids[inter], appr, h, v, level, len(days)))
    return out, days, missing


def hotspot_rows():
    rows = csv.DictReader(open(DATA / "accident_hotspots_천안.csv", encoding="utf-8-sig"))
    out = []
    for r in rows:
        if "불당동" not in r["사고지역위치명"]:
            continue
        label = r["사고지역위치명"].split("서북구 ", 1)[-1]
        out.append((r["사고지역관리번호"], r["사고유형구분"], int(r["사고연도"]), label,
                    int(r["사고건수"]), int(r["사상자수"]), r["위도"], r["경도"], r["데이터기준일자"]))
    return out


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    traffic, days, missing = traffic_rows()
    hotspots = hotspot_rows()
    lines = ["-- 자동 생성: scripts/make_seed.py (손으로 고치지 말 것)",
             f"-- 평일 {len(days)}일 ({days[0]}~{days[-1]}), 결측 제외: {', '.join(sorted(missing))}",
             "begin;",
             "truncate public.traffic_hourly, public.accident_hotspots, public.data_sources, public.intersections;"]
    lines.append("insert into public.intersections (id, name, label, sort_order) values\n" + ",\n".join(
        f"  ({i}, {q(n)}, {q(l)}, {i})" for i, n, l in INTERSECTIONS) + ";")
    lines.append("insert into public.traffic_hourly (intersection_id, approach, hour, weekday_avg, level, days_counted) values\n" + ",\n".join(
        f"  ({a}, {q(b)}, {c}, {d}, {q(e)}, {f})" for a, b, c, d, e, f in traffic) + ";")
    lines.append("insert into public.accident_hotspots (id, spot_code, type, designated_year, place_label, accidents, casualties, lat, lng, base_date) values\n" + ",\n".join(
        f"  ({n}, {q(a)}, {q(b)}, {c}, {q(d)}, {e}, {f}, {g}, {h}, {q(i)})" for n, (a, b, c, d, e, f, g, h, i) in enumerate(hotspots, 1)) + ";")
    lines.append("""insert into public.data_sources (id, name, provider, url, period, updated_at) values
  (1, '스마트교차로 교통량', '천안시 교통정보센터', 'https://its.cheonan.go.kr/stat/sis-stat.do', '2026-11-21~12-20 평일 평균', '2026-12-21'),
  (2, '전국교통사고다발지역표준데이터', '도로교통공단', 'https://www.data.go.kr/data/15029185/standard.do', '기준일 2025-09-24', '2026-12-21');""")
    lines.append("commit;")
    OUT.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"평일 {len(days)}일, 결측 {sorted(missing)}, 교통량 {len(traffic)}줄, 사고다발 {len(hotspots)}줄 -> {OUT.name}")


if __name__ == "__main__":
    main()
