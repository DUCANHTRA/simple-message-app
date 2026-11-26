"use client";

import { useEffect, useState } from "react";
import { Menu, Plus } from "lucide-react";
import { toast } from "sonner";
import { PAGE_SIZE, fetchMessages, fetchRooms, sendMessage } from "@/lib/chat";
import type { Message, Room } from "@/lib/types";
import { RoomList } from "@/components/chat/room-list";
import { MessageList } from "@/components/chat/message-list";
import { MessageInput } from "@/components/chat/message-input";
import { NewChatDialog } from "@/components/chat/new-chat-dialog";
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
  currentUserId: string;
  currentUsername: string;
};

export function ChatApp({ currentUserId, currentUsername }: Props) {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [newChatOpen, setNewChatOpen] = useState(false);

  const selectedRoom = rooms.find((room) => room.id === selectedRoomId);

  // Load my rooms once
  useEffect(() => {
    fetchRooms(currentUserId)
      .then(setRooms)
      .catch(() => toast.error("Could not load rooms"))
      .finally(() => setLoadingRooms(false));
  }, [currentUserId]);

  // Load the newest messages whenever the open room changes
  useEffect(() => {
    if (!selectedRoomId) return;
    let cancelled = false;

    fetchMessages(selectedRoomId)
      .then((page) => {
        if (cancelled) return;
        setMessages(page);
        setHasMore(page.length === PAGE_SIZE);
      })
      .catch(() => toast.error("Could not load messages"))
      .finally(() => {
        if (!cancelled) setLoadingMessages(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedRoomId]);

  function handleSelectRoom(roomId: string) {
    if (roomId !== selectedRoomId) {
      setMessages([]);
      setHasMore(false);
      setLoadingMessages(true);
      setSelectedRoomId(roomId);
    }
    setDrawerOpen(false);
  }

  function openNewChat() {
    setDrawerOpen(false);
    setNewChatOpen(true);
  }

  async function handleChatStarted(roomId: string) {
    setNewChatOpen(false);
    try {
      setRooms(await fetchRooms(currentUserId));
    } catch {
      toast.error("Could not refresh rooms");
    }
    handleSelectRoom(roomId);
  }

  async function handleLoadOlder() {
    if (!selectedRoomId || messages.length === 0) return;
    setLoadingOlder(true);
    try {
      const page = await fetchMessages(selectedRoomId, messages[0].createdAt);
      setMessages((previous) => [...page, ...previous]);
      setHasMore(page.length === PAGE_SIZE);
    } catch {
      toast.error("Could not load older messages");
    } finally {
      setLoadingOlder(false);
    }
  }

  async function handleSend(text: string) {
    if (!selectedRoomId) return;
    try {
      const message = await sendMessage(selectedRoomId, currentUserId, text);
      setMessages((previous) => [...previous, message]);
    } catch (error) {
      toast.error("Could not send the message");
      throw error;
    }
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="border-b p-4 font-semibold">Rooms</div>
      <div className="p-3">
        <Button className="w-full" onClick={openNewChat}>
          <Plus /> New chat
        </Button>
      </div>
      <ScrollArea className="min-h-0 flex-1">
        {loadingRooms ? (
          <p className="p-4 text-sm text-muted-foreground">Loading...</p>
        ) : rooms.length === 0 ? (
          <p className="p-4 text-sm text-muted-foreground">
            No chats yet. Start one!
          </p>
        ) : (
          <RoomList
            rooms={rooms}
            selectedRoomId={selectedRoomId}
            onSelect={handleSelectRoom}
          />
        )}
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
          {selectedRoom?.name ?? "Pick a room"}
        </header>

        {selectedRoomId ? (
          <>
            <MessageList
              roomId={selectedRoomId}
              messages={messages}
              currentUserId={currentUserId}
              loading={loadingMessages}
              hasMore={hasMore}
              loadingOlder={loadingOlder}
              onLoadOlder={handleLoadOlder}
            />
            <MessageInput onSend={handleSend} />
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center p-4 text-center text-sm text-muted-foreground">
            Pick a room from the list, or start a new chat.
          </div>
        )}
      </main>

      <NewChatDialog
        open={newChatOpen}
        onOpenChange={setNewChatOpen}
        onStarted={handleChatStarted}
      />
    </div>
  );
}