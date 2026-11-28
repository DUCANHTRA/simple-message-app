import { createClient } from "@/lib/supabase/client";
import type { Message, Room } from "@/lib/types";

export const PAGE_SIZE = 30;

type RoomRow = {
  id: string;
  name: string | null;
  is_group: boolean;
  created_by: string | null;
  room_members: {
    user_id: string;
    profiles: { username: string; avatar_url: string | null } | null;
  }[];
};

function toRoom(row: RoomRow, currentUserId: string): Room {
  let name = row.name;
  let avatarUrl: string | null = null;
  let otherUserId: string | null = null;

  if (!row.is_group) {
    const other = row.room_members.find(
      (member) => member.user_id !== currentUserId
    );
    name = other?.profiles?.username ?? "Unknown";
    avatarUrl = other?.profiles?.avatar_url ?? null;
    otherUserId = other?.user_id ?? null;
  }

  return {
    id: row.id,
    name: name ?? "Unnamed room",
    isGroup: row.is_group,
    avatarUrl,
    otherUserId,
    createdBy: row.created_by,
    members: row.room_members.map((member) => ({
      id: member.user_id,
      username: member.profiles?.username ?? "Unknown",
      avatarUrl: member.profiles?.avatar_url ?? null,
    })),
  };
}

export async function fetchRooms(currentUserId: string): Promise<Room[]> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("rooms")
    .select(
      "id, name, is_group, created_by, room_members(user_id, profiles(username, avatar_url))"
    )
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

type MessageRow = {
  id: string;
  room_id: string;
  sender_id: string;
  content: string | null;
  image_path: string | null;
  created_at: string;
  profiles: { username: string; avatar_url: string | null } | null;
};

const MESSAGE_COLUMNS =
  "id, room_id, sender_id, content, image_path, created_at, profiles(username, avatar_url)";

function toMessage(row: MessageRow): Message {
  return {
    id: row.id,
    roomId: row.room_id,
    senderId: row.sender_id,
    senderName: row.profiles?.username ?? "Unknown",
    senderAvatarUrl: row.profiles?.avatar_url ?? null,
    content: row.content,
    imagePath: row.image_path,
    imageUrl: null,
    createdAt: row.created_at,
  };
}

export async function fetchMessages(
  roomId: string,
  before?: string
): Promise<Message[]> {
  const supabase = createClient();

  let query = supabase
    .from("messages")
    .select(MESSAGE_COLUMNS)
    .eq("room_id", roomId)
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(PAGE_SIZE);

  if (before) {
    query = query.lt("created_at", before);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);

  const rows = (data ?? []) as unknown as MessageRow[];
    return withImageUrls(rows.map(toMessage).reverse());
}

export async function sendMessage(
  roomId: string,
  senderId: string,
  content: string |  null,
  imagePath: string | null = null
): Promise<Message> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("messages")
    .insert({ 
      room_id: roomId, 
      sender_id: senderId, 
      content ,
      image_path: imagePath,
    })
    .select(MESSAGE_COLUMNS)
    .single();

  if (error) throw new Error(error.message);

  const [message] = await withImageUrls([
    toMessage(data as unknown as MessageRow),
  ]);
  return message;
}

export async function fetchMessageById(messageId: string): Promise<Message> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("messages")
    .select(MESSAGE_COLUMNS)
    .eq("id", messageId)
    .single();

  if (error) throw new Error(error.message);
  const [message] = await withImageUrls([
    toMessage(data as unknown as MessageRow),
  ]);
  return message;
}

export async function fetchMessagesAfter(
  roomId: string,
  after: string
): Promise<Message[]> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("messages")
    .select(MESSAGE_COLUMNS)
    .eq("room_id", roomId)
    .is("deleted_at", null)
    .gt("created_at", after)
    .order("created_at", { ascending: true })
    .limit(100);

  if (error) throw new Error(error.message);

  const rows = (data ?? []) as unknown as MessageRow[];
    return withImageUrls(rows.map(toMessage));
}

export function subscribeToRoom(
  roomId: string,
  onNewMessage: (messageId: string) => void,
  onReconnect: () => void
): () => void {
  const supabase = createClient();
  let wasDisconnected = false;

  const channel = supabase
    .channel(`messages-${roomId}-${crypto.randomUUID()}`)
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "messages",
        filter: `room_id=eq.${roomId}`,
      },
      (payload) => onNewMessage(payload.new.id as string)
    )
    .subscribe((status) => {
      if (status === "SUBSCRIBED") {
        if (wasDisconnected) {
          wasDisconnected = false;
          onReconnect();
        }
      } else if (
        status === "CHANNEL_ERROR" ||
        status === "TIMED_OUT" ||
        status === "CLOSED"
      ) {
        wasDisconnected = true;
      }
    });

  return () => {
    supabase.removeChannel(channel);
  };
}

export async function uploadChatImage(
  roomId: string,
  image: Blob
): Promise<string> {
  const supabase = createClient();
  const path = `${roomId}/${crypto.randomUUID()}.jpg`;

  const { error } = await supabase.storage
    .from("chat-images")
    .upload(path, image, { contentType: "image/jpeg" });

  if (error) throw new Error(error.message);
  return path;
}

async function withImageUrls(messages: Message[]): Promise<Message[]> {
  const paths = messages
    .map((message) => message.imagePath)
    .filter((path): path is string => path !== null);

  if (paths.length === 0) return messages;

  const supabase = createClient();
  const { data, error } = await supabase.storage
    .from("chat-images")
    .createSignedUrls(paths, 3600);

  if (error || !data) return messages;

  const urlByPath = new Map<string, string>();
  data.forEach((item) => {
    if (item.path && item.signedUrl) urlByPath.set(item.path, item.signedUrl);
  });

  return messages.map((message) =>
    message.imagePath
      ? { ...message, imageUrl: urlByPath.get(message.imagePath) ?? null }
      : message
  );
}