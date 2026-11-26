import { createClient } from "@/lib/supabase/client";

export async function uploadAvatar(
  userId: string,
  image: Blob
): Promise<string> {
  const supabase = createClient();
  const path = `${userId}/avatar.jpg`;

  const { error: uploadError } = await supabase.storage
    .from("avatars")
    .upload(path, image, { upsert: true, contentType: "image/jpeg" });

  if (uploadError) throw new Error(uploadError.message);

  const { data } = supabase.storage.from("avatars").getPublicUrl(path);
  const url = `${data.publicUrl}?v=${Date.now()}`;

  const { error: updateError } = await supabase
    .from("profiles")
    .update({ avatar_url: url })
    .eq("id", userId);

  if (updateError) throw new Error(updateError.message);
  return url;
}

export async function updateUsername(
  userId: string,
  username: string
): Promise<void> {
  const supabase = createClient();

  const { error } = await supabase
    .from("profiles")
    .update({ username })
    .eq("id", userId);

  if (error) {
    if (error.code === "23505") {
      throw new Error("That username is already taken");
    }
    if (error.code === "23514") {
      throw new Error("Username must be 3 to 30 characters");
    }
    throw new Error(error.message);
  }
}