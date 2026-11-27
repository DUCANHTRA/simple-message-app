import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Message } from "@/lib/types";

type Props = {
  message: Message;
  isOwn: boolean;
  onImageLoad?: () => void;
};

export function MessageBubble({ message, isOwn, onImageLoad }: Props) {
  const time = new Date(message.createdAt).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div
      className={cn(
        "flex items-end gap-2",
        isOwn ? "justify-end" : "justify-start"
      )}
    >
      {!isOwn && (
        <Avatar className="size-7">
          <AvatarImage
            src={message.senderAvatarUrl ?? undefined}
            alt={message.senderName}
          />
          <AvatarFallback className="text-xs">
            {message.senderName[0]?.toUpperCase()}
          </AvatarFallback>
        </Avatar>
      )}
      <div
        className={cn(
          "max-w-[75%] rounded-2xl px-3 py-2 text-sm",
          isOwn ? "bg-primary text-primary-foreground" : "bg-muted",
          message.pending && "opacity-60"
        )}
      >
        {!isOwn && (
          <p className="mb-1 text-xs font-medium">{message.senderName}</p>
        )}

        {message.imageUrl && (
          <a href={message.imageUrl} target="_blank" rel="noopener noreferrer">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={message.imageUrl}
              alt="Sent picture"
              onLoad={onImageLoad}
              className="mb-1 max-h-64 max-w-full rounded-lg object-cover"
            />
          </a>
        )}

        {message.content && (
          <p className="whitespace-pre-wrap break-words">{message.content}</p>
        )}

        <p className="mt-1 text-right text-[10px] opacity-70">{time}</p>
      </div>
    </div>
  );
}