import { cn } from "@/lib/utils";
import type { Message } from "@/lib/types";

type Props = {
  message: Message;
  isOwn: boolean;
};

export function MessageBubble({ message, isOwn }: Props) {
  const time = new Date(message.createdAt).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
  
  return (
    <div className={cn("flex", isOwn ? "justify-end" : "justify-start")}>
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
        <p className="whitespace-pre-wrap break-words">{message.content}</p>
        <p className="mt-1 text-right text-[10px] opacity-70">
          {message.createdAt}
        </p>
      </div>
    </div>
  );
}