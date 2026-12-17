-- =====================================================================
--  ENGLISH STUDY CENTER 로그인·학습 기록 데이터베이스 (Supabase)
--
--  사용법: Supabase 대시보드 > SQL Editor 에 이 파일 전체를 붙여 넣고
--  맨 아래 '선생님 비밀번호' 한 줄만 바꾼 뒤 Run 을 누르세요.
--  여러 번 실행해도 기존 학생·기록은 지워지지 않아요.
--
--  구조: 학생과 선생님은 아래 함수(RPC)로만 데이터에 접근합니다.
--  표(table)는 모두 RLS 로 잠가서 공개 키로는 직접 읽거나 쓸 수 없어요.
--  학생 비밀번호를 바꾸는 함수는 선생님용(teacher_set_student)뿐입니다.
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.app_settings (
  id int primary key default 1 check (id = 1),
  teacher_hash text not null
);

create table if not exists public.students (
  id bigserial primary key,
  name text not null unique,
  pw_hash text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.sessions (
  token text primary key,
  student_id bigint not null references public.students(id) on delete cascade,
  created_at timestamptz not null default now(),
  last_seen timestamptz not null default now()
);

-- 학생 기기의 학습 저장값(단어장·진도 등)을 키별로 보관
create table if not exists public.kv (
  student_id bigint not null references public.students(id) on delete cascade,
  key text not null,
  value text not null,
  updated_at timestamptz not null default now(),
  primary key (student_id, key)
);

-- 하루·영역별 학습 시간(초)
create table if not exists public.study_time (
  student_id bigint not null references public.students(id) on delete cascade,
  day date not null,
  section text not null,
  seconds int not null default 0,
  primary key (student_id, day, section)
);

-- 접속 기록 (login: 로그인, visit: 로그인된 상태로 사이트를 연 시각)
create table if not exists public.access_log (
  id bigserial primary key,
  student_id bigint not null references public.students(id) on delete cascade,
  at timestamptz not null default now(),
  kind text not null
);
create index if not exists access_log_student_at on public.access_log (student_id, at);

-- 비밀번호 연속 실패 기록 (무작위 대입 방지)
create table if not exists public.login_fail (
  who text not null,
  at timestamptz not null default now()
);
create index if not exists login_fail_who_at on public.login_fail (who, at);

alter table public.app_settings enable row level security;
alter table public.students     enable row level security;
alter table public.sessions     enable row level security;
alter table public.kv           enable row level security;
alter table public.study_time   enable row level security;
alter table public.access_log   enable row level security;
alter table public.login_fail   enable row level security;

revoke all on public.app_settings, public.students, public.sessions, public.kv,
  public.study_time, public.access_log, public.login_fail from anon, authenticated;

-- ---------------------------------------------------------------- 내부 함수

create or replace function public._throttled(p_who text)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  delete from login_fail where at < now() - interval '1 day';
  return (select count(*) from login_fail where who = p_who and at > now() - interval '10 minutes') >= 10;
end $$;

-- 선생님 비밀번호 확인: 맞으면 null, 틀리면 오류 이름을 돌려줍니다.
-- (예외를 던지면 실패 기록까지 취소되므로 값으로 돌려줘요.)
create or replace function public._teacher(p_tpw text)
returns text language plpgsql security definer set search_path = public, extensions as $
declare h text;
begin
  -- Always check the teacher password, even after repeated failures.
  select teacher_hash into h from app_settings where id = 1;
  if h is null or p_tpw is null or crypt(p_tpw, h) <> h then
    if _throttled('#teacher') then
      perform pg_catalog.pg_sleep(0.5);
    else
      insert into login_fail(who) values ('#teacher');
    end if;
    return 'bad_teacher_password';
  end if;
  return null;
end $;

create or replace function public._student(p_token text)
returns bigint language plpgsql security definer set search_path = public, extensions as $$
declare sid bigint;
begin
  update sessions set last_seen = now() where token = p_token returning student_id into sid;
  if sid is null then raise exception 'bad_session'; end if;
  return sid;
end $$;

-- ---------------------------------------------------------------- 학생용

create or replace function public.student_login(p_name text, p_password text)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare s students; t text; v_who text := 's:' || lower(btrim(coalesce(p_name, '')));
begin
  if _throttled(v_who) then return json_build_object('error', 'too_many_attempts'); end if;
  select * into s from students where name = btrim(p_name);
  if s.id is null or crypt(coalesce(p_password, ''), s.pw_hash) <> s.pw_hash then
    insert into login_fail(who) values (v_who);
    return json_build_object('error', 'bad_login');
  end if;
  delete from login_fail where who = v_who;
  t := encode(gen_random_bytes(24), 'hex');
  insert into sessions(token, student_id) values (t, s.id);
  insert into access_log(student_id, kind) values (s.id, 'login');
  return json_build_object('token', t, 'name', s.name,
    'has_data', exists(select 1 from kv where student_id = s.id));
end $$;

-- 로그인된 상태로 사이트를 열 때마다 호출. 10분 안에 다시 열면 접속 기록은 하나로 봅니다.
create or replace function public.student_session(p_token text)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare sid bigint := _student(p_token);
begin
  if not exists (select 1 from access_log where student_id = sid and at > now() - interval '10 minutes') then
    insert into access_log(student_id, kind) values (sid, 'visit');
  end if;
  return json_build_object('name', (select name from students where id = sid));
end $$;

create or replace function public.student_logout(p_token text)
returns void language sql security definer set search_path = public, extensions as $$
  delete from sessions where token = p_token;
$$;

create or replace function public.data_pull(p_token text)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare sid bigint := _student(p_token);
begin
  return coalesce((select json_object_agg(key, value) from kv where student_id = sid), '{}'::json);
end $$;

create or replace function public.data_push(p_token text, p_set jsonb, p_del text[])
returns void language plpgsql security definer set search_path = public, extensions as $$
declare sid bigint := _student(p_token); r record;
begin
  if p_del is not null then
    delete from kv where student_id = sid and key = any(p_del);
  end if;
  for r in select * from jsonb_each_text(coalesce(p_set, '{}'::jsonb)) loop
    if length(r.key) > 200 or length(r.value) > 2000000 then continue; end if;
    insert into kv(student_id, key, value) values (sid, r.key, r.value)
      on conflict (student_id, key) do update set value = excluded.value, updated_at = now();
  end loop;
  if (select coalesce(sum(length(value)), 0) from kv where student_id = sid) > 20000000 then
    raise exception 'too_much_data';
  end if;
end $$;

-- p_entries: [{"day":"2026-12-16","section":"독해","seconds":60}, ...]
create or replace function public.time_log(p_token text, p_entries jsonb)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare sid bigint := _student(p_token); e jsonb; sec int; d date;
begin
  for e in select * from jsonb_array_elements(coalesce(p_entries, '[]'::jsonb)) loop
    if e->>'section' not in ('문법','독해','말하기','쓰기','듣기','모의고사') then continue; end if;
    d := (e->>'day')::date;
    if d < current_date - 3 or d > current_date + 1 then continue; end if;
    sec := least(greatest(coalesce((e->>'seconds')::int, 0), 0), 3600);
    if sec = 0 then continue; end if;
    insert into study_time(student_id, day, section, seconds) values (sid, d, e->>'section', sec)
      on conflict (student_id, day, section)
      do update set seconds = least(study_time.seconds + excluded.seconds, 86400);
  end loop;
end $$;

-- ---------------------------------------------------------------- 선생님용

create or replace function public.teacher_students(p_tpw text)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare err text := _teacher(p_tpw);
begin
  if err is not null then return json_build_object('error', err); end if;
  return json_build_object('students', coalesce((select json_agg(json_build_object(
      'name', s.name,
      'created_at', s.created_at,
      'last_access', (select max(at) from access_log a where a.student_id = s.id)
    ) order by s.name) from students s), '[]'::json));
end $$;

-- 학생 추가 또는 비밀번호 바꾸기 (바꾸면 그 학생의 기존 로그인은 모두 끊어져요)
create or replace function public.teacher_set_student(p_tpw text, p_name text, p_password text)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare err text := _teacher(p_tpw); n text := btrim(coalesce(p_name, '')); sid bigint;
begin
  if err is not null then return json_build_object('error', err); end if;
  if n = '' or length(n) > 40 then return json_build_object('error', 'bad_name'); end if;
  if length(coalesce(p_password, '')) < 4 then return json_build_object('error', 'short_password'); end if;
  insert into students(name, pw_hash) values (n, crypt(p_password, gen_salt('bf')))
    on conflict (name) do update set pw_hash = excluded.pw_hash
    returning id into sid;
  delete from sessions where student_id = sid;
  return json_build_object('ok', true);
end $$;

create or replace function public.teacher_rename_student(p_tpw text, p_name text, p_new_name text)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare err text := _teacher(p_tpw); n text := btrim(coalesce(p_new_name, ''));
begin
  if err is not null then return json_build_object('error', err); end if;
  if n = '' or length(n) > 40 then return json_build_object('error', 'bad_name'); end if;
  if exists (select 1 from students where name = n) then return json_build_object('error', 'name_taken'); end if;
  update students set name = n where name = btrim(p_name);
  return json_build_object('ok', true);
end $$;

create or replace function public.teacher_delete_student(p_tpw text, p_name text)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare err text := _teacher(p_tpw);
begin
  if err is not null then return json_build_object('error', err); end if;
  delete from students where name = btrim(p_name);
  return json_build_object('ok', true);
end $$;

-- 기간 안의 영역별 학습 시간과 접속 기록 (날짜는 한국 시간 기준)
create or replace function public.teacher_report(p_tpw text, p_from date, p_to date)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare err text := _teacher(p_tpw);
begin
  if err is not null then return json_build_object('error', err); end if;
  return json_build_object(
    'time', coalesce((select json_agg(json_build_object(
        'name', s.name, 'day', t.day, 'section', t.section, 'seconds', t.seconds))
      from study_time t join students s on s.id = t.student_id
      where t.day between p_from and p_to), '[]'::json),
    'access', coalesce((select json_agg(json_build_object(
        'name', s.name, 'at', a.at, 'kind', a.kind) order by a.at)
      from access_log a join students s on s.id = a.student_id
      where a.at >= (p_from::timestamp at time zone 'Asia/Seoul')
        and a.at <  ((p_to + 1)::timestamp at time zone 'Asia/Seoul')), '[]'::json)
  );
end $$;

create or replace function public.teacher_change_password(p_tpw text, p_new text)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare err text := _teacher(p_tpw);
begin
  if err is not null then return json_build_object('error', err); end if;
  if length(coalesce(p_new, '')) < 6 then return json_build_object('error', 'short_password'); end if;
  update app_settings set teacher_hash = crypt(p_new, gen_salt('bf')) where id = 1;
  return json_build_object('ok', true);
end $$;

-- ---------------------------------------------------------------- 권한

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function
  public.student_login(text, text),
  public.student_session(text),
  public.student_logout(text),
  public.data_pull(text),
  public.data_push(text, jsonb, text[]),
  public.time_log(text, jsonb),
  public.teacher_students(text),
  public.teacher_set_student(text, text, text),
  public.teacher_rename_student(text, text, text),
  public.teacher_delete_student(text, text),
  public.teacher_report(text, date, date),
  public.teacher_change_password(text, text)
to anon;

-- ---------------------------------------------------------------- 선생님 비밀번호
-- 아래 '여기에-선생님-비밀번호' 를 원하는 비밀번호(6자 이상)로 바꾸고 실행하세요.
-- 처음 한 번만 저장됩니다. 나중에 바꾸려면 선생님 화면의 '비밀번호 변경'을 쓰세요.
insert into public.app_settings(id, teacher_hash)
values (1, extensions.crypt('여기에-선생님-비밀번호', extensions.gen_salt('bf')))
on conflict (id) do nothing;
