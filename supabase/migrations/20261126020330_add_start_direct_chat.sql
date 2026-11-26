create function public.start_direct_chat(other_username text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  other uuid;
  existing_room uuid;
  new_room uuid;
begin
  if me is null then
    raise exception 'Not logged in';
  end if;

  select id into other
  from public.profiles
  where username = other_username;

  if other is null then
    raise exception 'User not found';
  end if;

  if other = me then
    raise exception 'You cannot chat with yourself';
  end if;

  -- Is there already a 1:1 room with both of us?
  select r.id into existing_room
  from public.rooms r
  join public.room_members m1 on m1.room_id = r.id and m1.user_id = me
  join public.room_members m2 on m2.room_id = r.id and m2.user_id = other
  where r.is_group = false
  limit 1;

  if existing_room is not null then
    return existing_room;
  end if;

  insert into public.rooms (is_group, created_by)
  values (false, me)
  returning id into new_room;

  insert into public.room_members (room_id, user_id)
  values (new_room, me), (new_room, other);

  return new_room;
end;
$$;

revoke execute on function public.start_direct_chat(text) from public, anon;
grant execute on function public.start_direct_chat(text) to authenticated;