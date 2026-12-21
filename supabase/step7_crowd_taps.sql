-- 7단계 N3 체감 한 번 누르기 (PRD 5-2, 7장)
-- 글 없음: 교차로 번호와 붐빔 정도(3종)만 받는다. 30분 지나면 지운다. 앱은 숫자 합계만 읽는다.
create table if not exists public.crowd_taps (
  id bigint generated always as identity primary key,
  intersection_id smallint not null references public.intersections(id),
  feeling text not null check (feeling in ('busy', 'normal', 'calm')),
  created_at timestamptz not null default now()
);
create index if not exists crowd_taps_ix_time on public.crowd_taps (intersection_id, created_at);

alter table public.crowd_taps enable row level security;

-- 공개 키: 넣기만, 그것도 두 칸만(시각은 서버가 정함). 원본 줄은 읽지 못함.
revoke all on public.crowd_taps from anon, authenticated;
grant insert (intersection_id, feeling) on public.crowd_taps to anon;
create policy crowd_taps_insert_anon on public.crowd_taps
  for insert to anon
  with check (feeling in ('busy', 'normal', 'calm'));

-- 한꺼번에 몰아 넣기 방지: 한 교차로에 최근 30분 300건이 넘으면 거절
create or replace function public.crowd_taps_guard() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.crowd_taps
      where intersection_id = new.intersection_id
        and created_at > now() - interval '30 minutes') >= 300 then
    raise exception 'too many taps';
  end if;
  return new; -- created_at은 공개 키에 쓰기 권한이 없어 기본값 now()가 들어간다

end $$;
revoke all on function public.crowd_taps_guard() from public, anon, authenticated;
drop trigger if exists crowd_taps_guard on public.crowd_taps;
create trigger crowd_taps_guard before insert on public.crowd_taps
  for each row execute function public.crowd_taps_guard();

-- 앱이 읽는 유일한 통로: 최근 30분 숫자 합계
create or replace function public.get_crowd_counts(ix smallint)
returns table (busy int, normal int, calm int)
language sql stable security definer set search_path = '' as $$
  select count(*) filter (where feeling = 'busy')::int,
         count(*) filter (where feeling = 'normal')::int,
         count(*) filter (where feeling = 'calm')::int
  from public.crowd_taps
  where intersection_id = ix and created_at > now() - interval '30 minutes';
$$;
revoke all on function public.get_crowd_counts(smallint) from public;
revoke execute on function public.get_crowd_counts(smallint) from authenticated; -- 로그인 기능 없음
grant execute on function public.get_crowd_counts(smallint) to anon; -- 의도: 숫자 합계만 공개(보안 점검기 경고 0028은 알고 둠)

-- 30분 지난 기록은 5분마다 지운다
create extension if not exists pg_cron;
select cron.schedule('crowd_taps_cleanup', '*/5 * * * *',
  $$delete from public.crowd_taps where created_at < now() - interval '30 minutes'$$);
