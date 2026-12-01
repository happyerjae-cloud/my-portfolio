-- Works 관리 화면용 설정: 본문·영상 칸 추가 + 관리자 쓰기 권한
-- Supabase SQL Editor에 전체를 붙여넣고 Run. 여러 번 실행해도 됩니다.
-- 먼저 supabase-storage.sql이 실행되어 있어야 사진을 올릴 수 있습니다 (사진 저장소를 Notes와 함께 씁니다).
do $$
declare
  me uuid;
  mine text;
begin
  if (select count(*) from auth.users) <> 1 then
    raise exception 'Authentication → Users의 계정이 정확히 1개여야 합니다.';
  end if;
  select id into me from auth.users;
  mine := format('(select auth.uid()) = %L::uuid', me);

  alter table public.projects add column if not exists content text;
  alter table public.projects add column if not exists video_urls text[] not null default '{}';

  -- 작업물: 나만 읽기(비공개 포함)·등록·수정·삭제. 방문자는 공개한 것만 읽기 (기존 정책)
  grant select, insert, update, delete on public.projects to authenticated;
  drop policy if exists "내 작업물 읽기" on public.projects;
  drop policy if exists "내 작업물 등록" on public.projects;
  drop policy if exists "내 작업물 수정" on public.projects;
  drop policy if exists "내 작업물 삭제" on public.projects;
  execute format('create policy "내 작업물 읽기" on public.projects for select to authenticated using (%s)', mine);
  execute format('create policy "내 작업물 등록" on public.projects for insert to authenticated with check (%s)', mine);
  execute format('create policy "내 작업물 수정" on public.projects for update to authenticated using (%1$s) with check (%1$s)', mine);
  execute format('create policy "내 작업물 삭제" on public.projects for delete to authenticated using (%s)', mine);
end $$;
