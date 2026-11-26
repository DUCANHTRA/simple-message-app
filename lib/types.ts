export type Room = {
  id: string;
  name: string;
  isGroup: boolean;
};

export type Message = {
  id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  content: string | null;
  createdAt: string;
  pending?: boolean;
};