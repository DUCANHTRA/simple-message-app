"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import {
  CURRENT_USER_ID,
  fakeMessages,
  fakeRooms,
  type Message,
} from "@/lib/fake-data";
import { RoomList } from "@/components/chat/room-list";
import { MessageList } from "@/components/chat/message-list";
import { MessageInput } from "@/components/chat/message-input";
import { LogoutButton } from "@/components/auth/logout-button";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

type Props = {
  currentUsername: string;
};

export function ChatApp({ currentUsername }: Props) {
  const [messages, setMessages] = useState<Message[]>(fakeMessages);
  const [selectedRoomId, setSelectedRoomId] = useState<string>(
    fakeRooms[0].id
  );
  const [drawerOpen, setDrawerOpen] = useState(false);

  const selectedRoom = fakeRooms.find((room) => room.id === selectedRoomId);
  const roomMessages = messages.filter(
    (message) => message.roomId === selectedRoomId
  );

  function handleSelectRoom(roomId: string) {
    setSelectedRoomId(roomId);
    setDrawerOpen(false);
  }

  function handleSend(text: string) {
    const newMessage: Message = {
      id: crypto.randomUUID(),
      roomId: selectedRoomId,
      senderId: CURRENT_USER_ID,
      senderName: "Me",
      content: text,
      createdAt: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    setMessages((previous) => [...previous, newMessage]);
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="border-b p-4 font-semibold">Rooms</div>
      <ScrollArea className="min-h-0 flex-1">
        <RoomList
          rooms={fakeRooms}
          selectedRoomId={selectedRoomId}
          onSelect={handleSelectRoom}
        />
      </ScrollArea>
      <div className="flex items-center justify-between gap-2 border-t p-3">
        <span className="truncate text-sm">{currentUsername}</span>
        <LogoutButton />
      </div>
    </div>
  );

  return (
    <div className="flex h-dvh">
      <aside className="hidden w-80 border-r md:block">{sidebar}</aside>

      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent side="left" className="w-80 p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>Rooms</SheetTitle>
          </SheetHeader>
          {sidebar}
        </SheetContent>
      </Sheet>

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-2 border-b p-4 font-semibold">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label="Open rooms"
            onClick={() => setDrawerOpen(true)}
          >
            <Menu />
          </Button>
          {selectedRoom?.name}
        </header>
        <MessageList messages={roomMessages} currentUserId={CURRENT_USER_ID} />
        <MessageInput onSend={handleSend} />
      </main>
    </div>
  );
} 