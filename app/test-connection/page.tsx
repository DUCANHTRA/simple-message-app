import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";

async function ConnectionStatus() {
  const supabase = await createClient();
  const { error } = await supabase.auth.getSession();

  return <p>{error ? `Error: ${error.message}` : "Connected"}</p>;
}

export default function TestConnectionPage() {
  return (
    <main className="p-8">
      <h1 className="text-xl font-bold">Supabase connection</h1>
      <Suspense fallback={<p>Checking Supabase connection...</p>}>
        <ConnectionStatus />
      </Suspense>
    </main>
  );
}