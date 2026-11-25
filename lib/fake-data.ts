export const CURRENT_USER_ID = "me";

export type Room = {
  id: string;
  name: string;
  lastMessage: string;
};

export type Message = {
  id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  content: string;
  createdAt: string;
};

export const fakeRooms: Room[] = [
  { id: "room-1", name: "Sam", lastMessage: "Test message number 30" },
  { id: "room-2", name: "Study group", lastMessage: "Yes, see you at 5" },
  { id: "room-3", name: "Lee", lastMessage: "" },
];

export const fakeMessages: Message[] = [
  ...Array.from({ length: 30 }, (_, i) => ({
    id: `r1-${i}`,
    roomId: "room-1",
    senderId: i % 3 === 0 ? CURRENT_USER_ID : "sam",
    senderName: i % 3 === 0 ? "Me" : "Sam",
    content: `Test message number ${i + 1}`,
    createdAt: `10:${String(i).padStart(2, "0")}`,
  })),
  {
    id: "r2-1",
    roomId: "room-2",
    senderId: "lee",
    senderName: "Lee",
    content: "Are we meeting today?",
    createdAt: "09:00",
  },
  {
    id: "r2-2",
    roomId: "room-2",
    senderId: CURRENT_USER_ID,
    senderName: "Me",
    content: "Yes, see you at 5",
    createdAt: "09:02",
  },
];