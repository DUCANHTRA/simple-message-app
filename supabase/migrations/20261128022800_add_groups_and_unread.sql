alter table public.room_members
  add column last_read_at timestamptz not null default now();

create function public.mark_room_read(_room_id uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.room_members
  set last_read_at = now()
  where room_id = _room_id
    and user_id = (select auth.uid());
$$;

create function public.get_unread_counts()
returns table (room_id uuid, unread bigint)
language sql
stable
set search_path = ''
as $$
  select m.room_id, count(msg.id) as unread
  from public.room_members m
  join public.messages msg
    on msg.room_id = m.room_id
   and msg.created_at > m.last_read_at
   and msg.sender_id <> (select auth.uid())
   and msg.deleted_at is null
  where m.user_id = (select auth.uid())
  group by m.room_id;
$$;

create function public.create_group_room(group_name text, member_usernames text[])
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  clean_name text := trim(group_name);
  member_ids uuid[];
  missing text;
  new_room uuid;
begin
  if me is null then
    raise exception 'Not logged in';
  end if;

  if char_length(clean_name) < 1 or char_length(clean_name) > 50 then
    raise exception 'Group name must be 1 to 50 characters';
  end if;

  if coalesce(array_length(member_usernames, 1), 0) = 0 then
    raise exception 'Add at least one person';
  end if;

  if array_length(member_usernames, 1) > 49 then
    raise exception 'Too many people';
  end if;

  select u.username into missing
  from unnest(member_usernames) as u(username)
  where not exists (
    select 1 from public.profiles p where p.username = u.username
  )
  limit 1;

  if missing is not null then
    raise exception 'User not found: %', missing;
  end if;

  select array_agg(distinct p.id) into member_ids
  from public.profiles p
  where p.username = any (member_usernames)
    and p.id <> me;

  if member_ids is null then
    raise exception 'Add at least one person other than yourself';
  end if;

  insert into public.rooms (name, is_group, created_by)
  values (clean_name, true, me)
  returning id into new_room;

  insert into public.room_members (room_id, user_id)
  select new_room, unnest(array_append(member_ids, me));

  return new_room;
end;
$$;

create function public.add_group_member(_room_id uuid, member_username text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  new_member uuid;
begin
  if not exists (
    select 1 from public.rooms
    where id = _room_id and is_group and created_by = me
  ) then
    raise exception 'Only the creator of a group can add people';
  end if;

  select id into new_member
  from public.profiles
  where username = member_username;

  if new_member is null then
    raise exception 'User not found';
  end if;

  insert into public.room_members (room_id, user_id)
  values (_room_id, new_member)
  on conflict do nothing;
end;
$$;

create function public.remove_group_member(_room_id uuid, _user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if not exists (
    select 1 from public.rooms where id = _room_id and is_group
  ) then
    raise exception 'This is not a group';
  end if;

  if _user_id <> me and not exists (
    select 1 from public.rooms
    where id = _room_id and created_by = me
  ) then
    raise exception 'Only the creator can remove other people';
  end if;

  delete from public.room_members
  where room_id = _room_id and user_id = _user_id;
end;
$$;

revoke execute on function public.mark_room_read(uuid) from public, anon;
grant execute on function public.mark_room_read(uuid) to authenticated;

revoke execute on function public.get_unread_counts() from public, anon;
grant execute on function public.get_unread_counts() to authenticated;

revoke execute on function public.create_group_room(text, text[]) from public, anon;
grant execute on function public.create_group_room(text, text[]) to authenticated;

revoke execute on function public.add_group_member(uuid, text) from public, anon;
grant execute on function public.add_group_member(uuid, text) to authenticated;

revoke execute on function public.remove_group_member(uuid, uuid) from public, anon;
grant execute on function public.remove_group_member(uuid, uuid) to authenticated;

alter publication supabase_realtime add table public.room_members;