import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SettingsForm } from "@/components/settings/settings-form";

export default async function SettingsPage() {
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
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-6 p-4">
      <Link href="/" className="text-sm underline">
        Back to chat
      </Link>
      <h1 className="text-xl font-semibold">Settings</h1>
      <SettingsForm
        userId={data.claims.sub}
        initialUsername={profile?.username ?? ""}
        initialAvatarUrl={profile?.avatar_url ?? null}
      />
    </main>
  );
}