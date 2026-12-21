import { createClient } from "@supabase/supabase-js";

/**
 * 공개용 키(publishable)로만 만드는 Supabase 연결.
 * 표는 RLS로 "읽기만" 열려 있으므로 이 키로는 쓰기·지우기가 거절된다.
 */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !key) {
  throw new Error("NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY 환경변수가 없습니다 (.env.example 참고).");
}

export const supabase = createClient(url, key, {
  auth: { persistSession: false },
});
