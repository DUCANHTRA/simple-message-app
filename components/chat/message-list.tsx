"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { MessageBubble } from "@/components/chat/message-bubble";
import type { Message } from "@/lib/types";

type Props = {
  roomId: string;
  messages: Message[];
  currentUserId: string;
  loading: boolean;
  hasMore: boolean;
  loadingOlder: boolean;
  onLoadOlder: () => void;
};

export function MessageList({
  roomId,
  messages,
  currentUserId,
  loading,
  hasMore,
  loadingOlder,
  onLoadOlder,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const savedScroll = useRef<{
    roomId: string;
    height: number;
    top: number;
  } | null>(null);

  const oldestId = messages[0]?.id;
  const newestId = messages[messages.length - 1]?.id;

  // 1. Go to the bottom when the room changes or a new message is added at the end
  useEffect(() => {
    const el = containerRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [roomId, newestId]);

  // 2. After older messages are added at the top, keep the view where it was
  useLayoutEffect(() => {
    const el = containerRef.current;
    const saved = savedScroll.current;
    if (el && saved) {
      if (saved.roomId === roomId) {
        el.scrollTop = el.scrollHeight - saved.height + saved.top;
      }
      savedScroll.current = null;
    }
  }, [oldestId, roomId]);

  function handleLoadOlder() {
    const el = containerRef.current;
    if (el) {
      savedScroll.current = {
        roomId,
        height: el.scrollHeight,
        top: el.scrollTop,
      };
    }
    onLoadOlder();
  }

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
        Loading...
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
        No messages yet. Say hi!
      </div>
    );
  }

  return (
    <div ref={containerRef} className="min-h-0 flex-1 overflow-y-auto">
      <div className="flex flex-col gap-2 p-4">
        {hasMore && (
          <div className="flex justify-center">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLoadOlder}
              disabled={loadingOlder}
            >
              {loadingOlder ? "Loading..." : "Load older messages"}
            </Button>
          </div>
        )}
        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            isOwn={message.senderId === currentUserId}
          />
        ))}
      </div>
    </div>
  );
}