export type RoomMember = {
  id: string;
  username: string;
  avatarUrl: string | null;
};

export type Room = {
  id: string;
  name: string;
  isGroup: boolean;
  avatarUrl: string | null;
  otherUserId: string | null;
  createdBy: string | null;
  members: RoomMember[];
};

export type Message = {
  id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  senderAvatarUrl: string | null;
  content: string | null;
  imagePath: string | null;
  imageUrl: string | null;
  createdAt: string;
  pending?: boolean;
};