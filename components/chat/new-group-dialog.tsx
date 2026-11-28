"use client";

import { useState } from "react";
import { createGroupRoom } from "@/lib/chat";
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
  onStarted: (roomId: string) => void;
};

export function NewGroupDialog({ open, onOpenChange, onStarted }: Props) {
  const [name, setName] = useState("");
  const [people, setPeople] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const usernames = people
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);

    try {
      const roomId = await createGroupRoom(name.trim(), usernames);
      setName("");
      setPeople("");
      onStarted(roomId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New group</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Group name"
            maxLength={50}
            required
          />
          <Input
            value={people}
            onChange={(e) => setPeople(e.target.value)}
            placeholder="Usernames, separated by commas"
            required
          />
          {error && <p className="text-sm text-red-500">{error}</p>}
          <Button type="submit" disabled={loading}>
            {loading ? "Creating..." : "Create group"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}