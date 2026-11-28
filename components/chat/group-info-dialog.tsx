"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { toast } from "sonner";
import { addGroupMember, removeGroupMember } from "@/lib/chat";
import type { Room } from "@/lib/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  room: Room | undefined;
  currentUserId: string;
  onChanged: () => Promise<void>;
  onLeft: () => Promise<void>;
};

export function GroupInfoDialog({
  open,
  onOpenChange,
  room,
  currentUserId,
  onChanged,
  onLeft,
}: Props) {
  const [username, setUsername] = useState("");
  const [busy, setBusy] = useState(false);

  if (!room) return null;

  const roomId = room.id;
  const isCreator = room.createdBy === currentUserId;

  async function run(action: () => Promise<void>) {
    setBusy(true);
    try {
      await action();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const name = username.trim();
    if (!name) return;

    run(async () => {
      await addGroupMember(roomId, name);
      setUsername("");
      await onChanged();
    });
  }

  function handleRemove(userId: string) {
    run(async () => {
      await removeGroupMember(roomId, userId);
      await onChanged();
    });
  }

  function handleLeave() {
    run(async () => {
      await removeGroupMember(roomId, currentUserId);
      await onLeft();
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{room.name}</DialogTitle>
        </DialogHeader>

        <ul className="flex flex-col gap-2">
          {room.members.map((member) => (
            <li key={member.id} className="flex items-center gap-2">
              <Avatar className="size-8">
                <AvatarImage
                  src={member.avatarUrl ?? undefined}
                  alt={member.username}
                />
                <AvatarFallback>
                  {member.username[0]?.toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="flex-1 truncate">
                {member.username}
                {member.id === room.createdBy && (
                  <span className="ml-2 text-xs text-muted-foreground">
                    creator
                  </span>
                )}
              </span>
              {isCreator && member.id !== currentUserId && (
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove ${member.username}`}
                  disabled={busy}
                  onClick={() => handleRemove(member.id)}
                >
                  <X />
                </Button>
              )}
            </li>
          ))}
        </ul>

        {isCreator && (
          <form onSubmit={handleAdd} className="flex gap-2">
            <Input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Add by username"
            />
            <Button type="submit" disabled={busy}>
              Add
            </Button>
          </form>
        )}

        <Button variant="outline" disabled={busy} onClick={handleLeave}>
          Leave group
        </Button>
      </DialogContent>
    </Dialog>
  );
}