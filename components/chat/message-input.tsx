"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Props = {
  onSend: (text: string) => Promise<void>;
};

export function MessageInput({ onSend }: Props) {
  const [text, setText] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;

    setText("");
    try {
      await onSend(trimmed);
    } catch {
      // The parent shows the error. Put the text back if the box is still empty.
      setText((current) => current || trimmed);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 border-t p-3">
      <Input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type a message..."
      />
      <Button type="submit">Send</Button>
    </form>
  );
}