"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { resizeToSquareJpeg, validateImage } from "@/lib/image";
import { updateUsername, uploadAvatar } from "@/lib/profile";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Props = {
  userId: string;
  initialUsername: string;
  initialAvatarUrl: string | null;
};

export function SettingsForm({
  userId,
  initialUsername,
  initialAvatarUrl,
}: Props) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [avatarUrl, setAvatarUrl] = useState(initialAvatarUrl);
  const [uploading, setUploading] = useState(false);

  const [username, setUsername] = useState(initialUsername);
  const [savedUsername, setSavedUsername] = useState(initialUsername);
  const [savingUsername, setSavingUsername] = useState(false);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // so the same file can be picked again
    if (!file) return;

    const problem = validateImage(file);
    if (problem) {
      toast.error(problem);
      return;
    }

    setUploading(true);
    try {
      const image = await resizeToSquareJpeg(file);
      const url = await uploadAvatar(userId, image);
      setAvatarUrl(url);
      toast.success("Picture updated");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handleUsernameSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = username.trim();
    if (trimmed === savedUsername) return;

    setSavingUsername(true);
    try {
      await updateUsername(userId, trimmed);
      setSavedUsername(trimmed);
      setUsername(trimmed);
      toast.success("Username updated");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save");
    } finally {
      setSavingUsername(false);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <section className="flex items-center gap-4">
        <Avatar className="size-24">
          <AvatarImage src={avatarUrl ?? undefined} alt={savedUsername} />
          <AvatarFallback className="text-2xl">
            {savedUsername[0]?.toUpperCase()}
          </AvatarFallback>
        </Avatar>

        <div className="flex flex-col gap-2">
          <Button
            variant="outline"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
          >
            {uploading ? "Uploading..." : "Change picture"}
          </Button>
          <p className="text-xs text-muted-foreground">
            JPG, PNG or WebP, up to 5 MB.
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>
      </section>

      <form onSubmit={handleUsernameSubmit} className="flex flex-col gap-3">
        <Label htmlFor="username">Username</Label>
        <Input
          id="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          minLength={3}
          maxLength={30}
          required
        />
        <Button
          type="submit"
          disabled={savingUsername || username.trim() === savedUsername}
        >
          {savingUsername ? "Saving..." : "Save username"}
        </Button>
      </form>
    </div>
  );
}