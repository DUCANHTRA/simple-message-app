import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { ChatApp } from "@/components/chat/chat-app";

async function HomePageContent() {
  await connection();

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  if (!data?.claims) {
    redirect("/login");
  }

    const { data: profile } = await supabase
    .from("profiles")
    .select("username, avatar_url")
    .eq("id", data.claims.sub)
    .single();

  return (
    <ChatApp
      currentUserId={data.claims.sub}
      currentUsername={profile?.username ?? "Unknown"}
      currentAvatarUrl={profile?.avatar_url ?? null}
    />
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<main className="p-4">Loading...</main>}>
      <HomePageContent />
    </Suspense>
  );
}