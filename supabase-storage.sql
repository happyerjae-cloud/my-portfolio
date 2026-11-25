-- Notes 글쓰기 권한 + 본문 사진 저장소 설정
-- Supabase SQL Editor에 전체를 붙여넣고 Run. UID는 자동으로 찾으며, 여러 번 실행해도 됩니다.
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

  -- 사진 저장소 (공개 읽기, 5MB 이하 이미지)
  insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('note-images', 'note-images', true, 5242880,
          array['image/jpeg','image/png','image/webp','image/gif'])
  on conflict (id) do nothing;

  -- 사진: 나만 올리기·조회·삭제
  drop policy if exists "내 이미지 올리기" on storage.objects;
  drop policy if exists "내 이미지 조회" on storage.objects;
  drop policy if exists "내 이미지 삭제" on storage.objects;
  execute format('create policy "내 이미지 올리기" on storage.objects for insert to authenticated with check (bucket_id = ''note-images'' and %s)', mine);
  execute format('create policy "내 이미지 조회" on storage.objects for select to authenticated using (bucket_id = ''note-images'' and %s)', mine);
  execute format('create policy "내 이미지 삭제" on storage.objects for delete to authenticated using (bucket_id = ''note-images'' and %s)', mine);

  -- 글: 나만 읽기(임시저장 포함)·쓰기·수정·삭제
  grant select, insert, update, delete on public.notes to authenticated;
  drop policy if exists "내 글 읽기" on public.notes;
  drop policy if exists "내 글 쓰기" on public.notes;
  drop policy if exists "내 글 수정" on public.notes;
  drop policy if exists "내 글 삭제" on public.notes;
  execute format('create policy "내 글 읽기" on public.notes for select to authenticated using (%s)', mine);
  execute format('create policy "내 글 쓰기" on public.notes for insert to authenticated with check (%s)', mine);
  execute format('create policy "내 글 수정" on public.notes for update to authenticated using (%1$s) with check (%1$s)', mine);
  execute format('create policy "내 글 삭제" on public.notes for delete to authenticated using (%s)', mine);
end $$;
