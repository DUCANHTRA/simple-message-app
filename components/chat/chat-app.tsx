"use client";


import { useState } from "react";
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
import { ScrollArea } from "@/components/ui/scroll-area";

type Props = {
    currentUsername: string;
};

export function ChatApp({ currentUsername }: Props ){
    const [ messages, setMessages] = useState<Message[]>(fakeMessages);
    const [selectedRoomId, setSelectedRoomId] = useState<string>(
        fakeRooms[0].id
    );

    const selectedRoom = fakeRooms.find((room) => room.id === selectedRoomId);
    const roomMessages = messages.filter(
        (message) => message.roomId === selectedRoomId
    );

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

    return(
        <div className="flex h-dvh">
            <aside className="flex w-80 flex-col border-r">
                <div className="border-b p-4 font-semibold">Rooms</div>
                <ScrollArea className="min-h-0 flex-1">
                    <RoomList
                        rooms={fakeRooms}
                        selectedRoomId={selectedRoomId}
                        onSelect={setSelectedRoomId}
                    />
                </ScrollArea>
                <div className="flex items-center justify-between gap-2 border-t p-3">
                    <span className="truncate text-sm">{currentUsername}</span>
                    <LogoutButton />
                </div>
            </aside>

            <main className="flex min-w-0 flex-1 flex-col">
                <header className="border-b p-4 font-semibold">
                    {selectedRoom?.name}
                </header>
                <MessageList messages={roomMessages} currentUserId={CURRENT_USER_ID} />
                <MessageInput onSend={handleSend} />
            </main>
        </div>
    )
}