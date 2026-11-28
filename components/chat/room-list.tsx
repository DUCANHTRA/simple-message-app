import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Room } from "@/lib/types";

type Props = {
  rooms: Room[];
  selectedRoomId: string | null;
  onlineUserIds: Set<string>;
  onSelect: (roomId: string) => void;
};

export function RoomList({
  rooms,
  selectedRoomId,
  onlineUserIds,
  onSelect,
}: Props) {
  return (
    <div className="flex flex-col">
      {rooms.map((room) => {
        const isOnline =
          room.otherUserId !== null && onlineUserIds.has(room.otherUserId);

        return (
          <button
            key={room.id}
            onClick={() => onSelect(room.id)}
            className={cn(
              "flex items-center gap-3 px-4 py-3 text-left hover:bg-muted",
              room.id === selectedRoomId && "bg-muted"
            )}
          >
            <div className="relative">
              <Avatar>
                <AvatarImage src={room.avatarUrl ?? undefined} alt={room.name} />
                <AvatarFallback>{room.name[0]?.toUpperCase()}</AvatarFallback>
              </Avatar>
              {isOnline && (
                <span
                  aria-label="Online"
                  className="absolute bottom-0 right-0 size-3 rounded-full border-2 border-background bg-green-500"
                />
              )}
            </div>
            <p className="min-w-0 flex-1 truncate font-medium">{room.name}</p>
          </button>
        );
      })}
    </div>
  );
}