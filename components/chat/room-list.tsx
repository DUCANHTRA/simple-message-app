import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Room } from "@/lib/types";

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
            <AvatarImage src={room.avatarUrl ?? undefined} alt={room.name} />
            <AvatarFallback>{room.name[0]?.toUpperCase()}</AvatarFallback>
          </Avatar>
          <p className="min-w-0 flex-1 truncate font-medium">{room.name}</p>
        </button>
      ))}
    </div>
  );
}