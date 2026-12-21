-- 불당 여유길 DB 구조 (PRD 7장). Supabase 마이그레이션 "init_schema"로 적용함.
-- 원칙: 모든 표에 RLS를 켠다. 앱은 공개용 키(anon)로 "읽기만" 한다.
--       넣기·고치기·지우기는 운영자가 Supabase 관리 화면에서만 한다(앱용 쓰기 정책 없음).
-- crowd_taps(체감 누르기, N3)는 30분 자동 삭제 작업과 함께 7단계에서 만든다(PRD 10장: 3단계에서 7단계로 미룰 수 있음).

-- 교차로
create table public.intersections (
  id          smallint primary key,
  name        text not null unique,          -- 원래 이름 (예: 불당4)
  label       text not null,                 -- 화면 이름 (예: 불당4 교차로)
  sort_order  smallint not null
);

-- 접근로별 시간대 평일 평균
create table public.traffic_hourly (
  id               bigint generated always as identity primary key,
  intersection_id  smallint not null references public.intersections(id),
  approach         text not null,            -- 접근로 (예: 불당4_북)
  hour             smallint not null check (hour between 0 and 23),
  weekday_avg      integer not null check (weekday_avg >= 0),  -- 평일 평균 대수
  level            text not null check (level in ('many','normal','few')),
  days_counted     smallint not null,
  unique (intersection_id, approach, hour)
);
-- 화면은 "교차로 하나의 접근로 24시간"을 읽으므로 이 순서로 찾는다
create index traffic_hourly_lookup on public.traffic_hourly (intersection_id, approach, hour);

-- 사고다발 지점 (공공데이터 원문)
create table public.accident_hotspots (
  id               smallint primary key,
  spot_code        text not null,            -- 사고지역관리번호
  type             text not null,            -- 보행어린이 / 자전거 등
  designated_year  smallint not null,        -- 사고연도(지정 연도)
  place_label      text not null,
  accidents        smallint not null,
  casualties       smallint not null,
  lat              double precision not null,
  lng              double precision not null,
  base_date        date not null              -- 데이터기준일자
);

-- 데이터 출처
create table public.data_sources (
  id          smallint primary key,
  name        text not null,
  provider    text not null,
  url         text not null,
  period      text not null,
  updated_at  date not null                  -- 우리가 마지막으로 넣은 날
);

-- RLS: 켜고, 누구나 읽기만 허용
alter table public.intersections     enable row level security;
alter table public.traffic_hourly    enable row level security;
alter table public.accident_hotspots enable row level security;
alter table public.data_sources      enable row level security;

create policy "누구나 읽기" on public.intersections     for select to anon, authenticated using (true);
create policy "누구나 읽기" on public.traffic_hourly    for select to anon, authenticated using (true);
create policy "누구나 읽기" on public.accident_hotspots for select to anon, authenticated using (true);
create policy "누구나 읽기" on public.data_sources      for select to anon, authenticated using (true);

-- 이중 잠금: 정책이 없어도 거절되지만, 쓰기 권한 자체도 앱 역할에서 뺀다
revoke insert, update, delete, truncate on
  public.intersections, public.traffic_hourly, public.accident_hotspots, public.data_sources
  from anon, authenticated;
