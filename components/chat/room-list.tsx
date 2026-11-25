import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { Room } from "@/lib/fake-data";

type Props = {
  rooms: Room[];
  selectedRoomId: string | null;
  onSelect: (roomId: string) => void;
};

export function RoomList({ rooms, selectedRoomId, onSelect }: Props) {
  return (
    <div className="flex flex-col">
      {rooms.map((room) => (
        <button
          key={room.id}
          onClick={() => onSelect(room.id)}
          className={cn(
            "flex items-center gap-3 px-4 py-3 text-left hover:bg-muted",
            room.id === selectedRoomId && "bg-muted"
          )}
        >
          <Avatar>
            <AvatarFallback>{room.name[0]}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate font-medium">{room.name}</p>
            <p className="truncate text-sm text-muted-foreground">
              {room.lastMessage || "No messages yet"}
            </p>
          </div>
        </button>
      ))}
    </div>
  );
}