-- 미니모의고사: 정답과 교사용 해설의 열쇠를 서버에만 둡니다.
-- setup.sql 을 먼저 실행한 뒤 한 번 실행하세요. 여러 번 실행해도 괜찮아요.
--
-- 저장소가 공개라서 교사용 해설은 암호로 잠근 파일(mini/<회차>/teacher.enc)로만 올립니다.
-- 여는 열쇠(teacher_key)와 정답(answers)은 이 표에만 있고, 실제 값은 저장소에 적지 않아요.

create table if not exists public.mini_mock (
  round int primary key,
  answers int[] not null,
  teacher_key text not null default encode(extensions.gen_random_bytes(32), 'base64')
);
alter table public.mini_mock enable row level security;
revoke all on public.mini_mock from public, anon, authenticated;

-- 학생용 채점: 문항마다 맞았는지만 알려 주고 정답 번호는 돌려주지 않아요.
create or replace function public.mini_mock_grade(p_round int, p_answers int[])
returns json language plpgsql security definer set search_path = public, extensions as $$
declare key int[];
begin
  select answers into key from mini_mock where round = p_round;
  if key is null then return json_build_object('error', 'no_round'); end if;
  return json_build_object('right', (
    select json_agg(coalesce(p_answers[i] = key[i], false) order by i)
    from generate_subscripts(key, 1) i));
end $$;

-- 교사용: 선생님 비밀번호가 맞을 때만 정답과 해설 열쇠를 줍니다.
create or replace function public.teacher_mini_mock(p_tpw text, p_round int)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare err text := _teacher(p_tpw); k text;
begin
  if err is not null then return json_build_object('error', err); end if;
  select teacher_key into k from mini_mock where round = p_round;
  if k is null then return json_build_object('error', 'no_round'); end if;
  return json_build_object('key', k);
end $$;

revoke execute on function public.mini_mock_grade(int, int[]), public.teacher_mini_mock(text, int) from public, anon, authenticated;
grant execute on function public.mini_mock_grade(int, int[]), public.teacher_mini_mock(text, int) to anon;
