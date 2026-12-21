-- N3 시연용 가짜 체감 10줄 (PRD 8장). 시연 5~10분 전에 Supabase SQL 편집기에서 운영자가 실행한다.
-- 사람 이름·주소·글 없음. 30분이 지나면 5분마다 도는 정리 작업이 자동으로 지운다.
insert into public.crowd_taps (intersection_id, feeling, created_at) values
  (1, 'busy',   now() - interval '25 minutes'),
  (1, 'busy',   now() - interval '22 minutes'),
  (1, 'normal', now() - interval '20 minutes'),
  (2, 'calm',   now() - interval '18 minutes'),
  (2, 'normal', now() - interval '15 minutes'),
  (3, 'busy',   now() - interval '12 minutes'),
  (3, 'busy',   now() - interval '10 minutes'),
  (4, 'calm',   now() - interval '8 minutes'),
  (4, 'normal', now() - interval '5 minutes'),
  (1, 'busy',   now() - interval '2 minutes');
