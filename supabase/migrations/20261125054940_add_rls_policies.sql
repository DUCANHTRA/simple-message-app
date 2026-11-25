create function public.is_room_member(_room_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.room_members
    where room_id = _room_id
      and user_id = (select auth.uid())
  );
$$;

revoke execute on function public.is_room_member(uuid) from public, anon;
grant execute on function public.is_room_member(uuid) to authenticated;

create policy "Logged-in users can read profiles"
  on public.profiles
  for select
  to authenticated
  using (true);

create policy "Users can update their own profile"
  on public.profiles
  for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy "Members and creator can read rooms"
  on public.rooms
  for select
  to authenticated
  using (
    created_by = (select auth.uid())
    or public.is_room_member(id)
  );

create policy "Users can create rooms"
  on public.rooms
  for insert
  to authenticated
  with check (created_by = (select auth.uid()));

create policy "Members can see who is in their rooms"
  on public.room_members
  for select
  to authenticated
  using (public.is_room_member(room_id));

create policy "Room creator can add members"
  on public.room_members
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.rooms r
      where r.id = room_id
        and r.created_by = (select auth.uid())
    )
  );

create policy "Members can read messages"
  on public.messages
  for select
  to authenticated
  using (public.is_room_member(room_id));

create policy "Members can send messages"
  on public.messages
  for insert
  to authenticated
  with check (
    sender_id = (select auth.uid())
    and public.is_room_member(room_id)
  );