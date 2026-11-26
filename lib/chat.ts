import { createClient } from "@/lib/supabase/client";
import type { Message, Room } from "@/lib/types";

export const PAGE_SIZE = 30;

type RoomRow = {
  id: string;
  name: string | null;
  is_group: boolean;
  room_members: {
    user_id: string;
    profiles: { username: string } | null;
  }[];
};

function toRoom(row: RoomRow, currentUserId: string): Room {
  let name = row.name;

  if (!row.is_group) {
    const other = row.room_members.find(
      (member) => member.user_id !== currentUserId
    );
    name = other?.profiles?.username ?? "Unknown";
  }

  return {
    id: row.id,
    name: name ?? "Unnamed room",
    isGroup: row.is_group,
  };
}

export async function fetchRooms(currentUserId: string): Promise<Room[]> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("rooms")
    .select("id, name, is_group, room_members(user_id, profiles(username))")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  const rows = (data ?? []) as unknown as RoomRow[];
  return rows.map((row) => toRoom(row, currentUserId));
}

export async function startDirectChat(username: string): Promise<string> {
  const supabase = createClient();

  const { data, error } = await supabase.rpc("start_direct_chat", {
    other_username: username,
  });

  if (error) throw new Error(error.message);
  return data as string;
}