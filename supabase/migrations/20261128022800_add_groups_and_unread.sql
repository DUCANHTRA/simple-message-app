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