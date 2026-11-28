"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Menu, Plus } from "lucide-react";
import { toast } from "sonner";
import {
  PAGE_SIZE,
  fetchMessageById,
  fetchMessages,
  fetchMessagesAfter,
  fetchRooms,
  sendMessage,
  subscribeToRoom,
  uploadChatImage,
} from "@/lib/chat";
import { resizeToJpeg } from "@/lib/image";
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
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { joinTyping, trackOnline, type TypingChannel } from "@/lib/realtime";
import { TypingIndicator } from "@/components/chat/typing-indicator";

type Props = {
  currentUserId: string;
  currentUsername: string;
  currentAvatarUrl: string | null;
};

export function ChatApp({ currentUserId, currentUsername, currentAvatarUrl }: Props) {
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
  const latestConfirmedRef = useRef<string | null>(null);

  const [onlineUserIds, setOnlineUserIds] = useState<Set<string>>(new Set());
  const [typingNames, setTypingNames] = useState<string[]>([]);
  const typingRef = useRef<TypingChannel | null>(null);

  // The one place that adds a message to the list. It skips ids we already have.
  const addMessage = useCallback((message: Message) => {
    setMessages((previous) =>
      previous.some((m) => m.id === message.id)
        ? previous
        : [...previous, message]
    );
  }, []);

  // Remember the time of the newest saved message (for catching up)
  useEffect(() => {
    const confirmed = messages.filter((m) => !m.pending);
    latestConfirmedRef.current = confirmed.length
      ? confirmed[confirmed.length - 1].createdAt
      : null;
  }, [messages]);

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

  // Listen for new messages in the open room
  useEffect(() => {
    if (!selectedRoomId) return;
    let active = true;

    const unsubscribe = subscribeToRoom(
      selectedRoomId,
      async (messageId) => {
        try {
          const message = await fetchMessageById(messageId);
          if (active) addMessage(message);
        } catch {
          // Ignore. The message will show up on the next load.
        }
      },
      async () => {
        const after = latestConfirmedRef.current;
        if (!after) return;
        try {
          const missed = await fetchMessagesAfter(selectedRoomId, after);
          if (active) missed.forEach(addMessage);
        } catch {
          // Ignore. The next load will fill the gap.
        }
      }
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, [selectedRoomId, addMessage]);

    // Who is online (one connection for the whole app)
  useEffect(() => trackOnline(currentUserId, setOnlineUserIds), [currentUserId]);

  // Who is typing in the open room
  useEffect(() => {
    if (!selectedRoomId) return;

    const typing = joinTyping(
      selectedRoomId,
      currentUserId,
      currentUsername,
      setTypingNames
    );
    typingRef.current = typing;

    return () => {
      typing.leave();
      typingRef.current = null;
    };
  }, [selectedRoomId, currentUserId, currentUsername]);

  function handleSelectRoom(roomId: string) {
    if (roomId !== selectedRoomId) {
      setMessages([]);
      setHasMore(false);
      setLoadingMessages(true);
      setTypingNames([]);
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

  async function handleSend(text: string, image: File | null) {
    if (!selectedRoomId) return;
    typingRef.current?.sendStopped();
    const roomId = selectedRoomId;
    const tempId = `temp-${crypto.randomUUID()}`;
    let previewUrl: string | null = null;

    try {
      // 1. Shrink the picture
      const blob = image ? await resizeToJpeg(image) : null;
      if (blob) previewUrl = URL.createObjectURL(blob);

      // 2. Show a faded bubble right away
      addMessage({
        id: tempId,
        roomId,
        senderId: currentUserId,
        senderName: currentUsername,
        senderAvatarUrl: currentAvatarUrl,
        content: text || null,
        imagePath: null,
        imageUrl: previewUrl,
        createdAt: new Date().toISOString(),
        pending: true,
      });

      // 3. Upload the picture, then 4. save the message
      const imagePath = blob ? await uploadChatImage(roomId, blob) : null;
      const message = await sendMessage(
        roomId,
        currentUserId,
        text || null,
        imagePath
      );

      // 5. Swap the faded bubble for the real one
      setMessages((previous) => {
        if (previous.some((m) => m.id === message.id)) {
          return previous.filter((m) => m.id !== tempId);
        }
        return previous.map((m) => (m.id === tempId ? message : m));
      });
    } catch (error) {
      setMessages((previous) => previous.filter((m) => m.id !== tempId));
      toast.error("Could not send the message");
      throw error;
    } finally {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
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
            onlineUserIds={onlineUserIds}
            onSelect={handleSelectRoom}
          />
        )}
      </ScrollArea>
      <div className="flex items-center justify-between gap-2 border-t p-3">
        <Link
          href="/settings"
          className="flex min-w-0 items-center gap-2 hover:underline"
        >
          <Avatar className="size-8">
            <AvatarImage src={currentAvatarUrl ?? undefined} alt={currentUsername} />
            <AvatarFallback>{currentUsername[0]?.toUpperCase()}</AvatarFallback>
          </Avatar>
          <span className="truncate text-sm">{currentUsername}</span>
        </Link>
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
          <div className="min-w-0">
            <p className="truncate">{selectedRoom?.name ?? "Pick a room"}</p>
            {selectedRoom?.otherUserId &&
              onlineUserIds.has(selectedRoom.otherUserId) && (
                <p className="text-xs font-normal text-green-600">Online</p>
              )}
          </div>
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
            <TypingIndicator names={typingNames} />
            <MessageInput
              onSend={handleSend}
              onTyping={() => typingRef.current?.sendTyping()}
            />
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