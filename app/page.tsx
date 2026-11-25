import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { LogoutButton } from "@/components/auth/logout-button";

export default async function HomePage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  if (!data?.claims) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("username")
    .eq("id", data.claims.sub)
    .single();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4">
      <p>Logged in as {profile?.username}</p>
      <LogoutButton />
    </main>
  );
}