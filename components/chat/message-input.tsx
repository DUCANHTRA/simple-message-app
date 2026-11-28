"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { toast } from "sonner";
import { validateImage } from "@/lib/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Props = {
  onSend: (text: string, image: File | null) => Promise<void>;
  onTyping?: () => void;
};

export function MessageInput({ onSend, onTyping }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  const [image, setImage] = useState<File | null>(null);

  const previewUrl = useMemo(
    () => (image ? URL.createObjectURL(image) : null),
    [image]
  );

  // Free the preview from memory when it is replaced or removed
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const problem = validateImage(file);
    if (problem) {
      toast.error(problem);
      return;
    }
    setImage(file);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed && !image) return;

    const imageToSend = image;
    setText("");
    setImage(null);

    try {
      await onSend(trimmed, imageToSend);
    } catch {
      // The parent shows the error. Put things back if the user has not started something new.
      setText((current) => current || trimmed);
      setImage((current) => current ?? imageToSend);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2 border-t p-3">
      {previewUrl && (
        <div className="relative w-fit">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt="Picture to send"
            className="h-20 rounded-lg object-cover"
          />
          <button
            type="button"
            aria-label="Remove picture"
            onClick={() => setImage(null)}
            className="absolute -right-2 -top-2 rounded-full bg-background p-1 shadow"
          >
            <X className="size-3" />
          </button>
        </div>
      )}

      <div className="flex gap-2">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Add a picture"
          onClick={() => fileInputRef.current?.click()}
        >
          <ImagePlus />
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={handleFileChange}
        />
        <Input
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (e.target.value) onTyping?.();
          }}
          placeholder={image ? "Add a caption..." : "Type a message..."}
        />
        <Button type="submit">Send</Button>
      </div>
    </form>
  );
}