import type { RealtimeChannel } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";

export function trackOnline(
  userId: string,
  onChange: (onlineIds: Set<string>) => void
): () => void {
  const supabase = createClient();
  let channel: RealtimeChannel | null = null;

  // Wait one tick before connecting. In development, React starts the page,
  // stops it and starts it again at once. This way only the last start connects.
  const timer = setTimeout(() => {
    const ch = supabase.channel("online", {
      config: { presence: { key: userId } },
    });
    channel = ch;

    ch.on("presence", { event: "sync" }, () => {
      onChange(new Set(Object.keys(ch.presenceState())));
    }).subscribe(async (status) => {
      if (status === "SUBSCRIBED") {
        await ch.track({ online_at: new Date().toISOString() });
      }
    });
  }, 0);

  return () => {
    clearTimeout(timer);
    if (channel) supabase.removeChannel(channel);
  };
}

export type TypingChannel = {
  sendTyping: () => void;
  sendStopped: () => void;
  leave: () => void;
};

export function joinTyping(
  roomId: string,
  userId: string,
  username: string,
  onChange: (names: string[]) => void
): TypingChannel {
  const supabase = createClient();
  let channel: RealtimeChannel | null = null;
  let subscribed = false;
  let lastSent = 0;

  const typers = new Map<
    string,
    { username: string; timer: ReturnType<typeof setTimeout> }
  >();

  function publish() {
    onChange(Array.from(typers.values()).map((typer) => typer.username));
  }

  function removeTyper(id: string) {
    const typer = typers.get(id);
    if (!typer) return;
    clearTimeout(typer.timer);
    typers.delete(id);
    publish();
  }

  // Same one-tick wait as in trackOnline
  const startTimer = setTimeout(() => {
    const ch = supabase.channel(`typing-${roomId}`);
    channel = ch;

    ch.on("broadcast", { event: "typing" }, ({ payload }) => {
      const id = payload.userId as string;
      const name = payload.username as string;

      const existing = typers.get(id);
      if (existing) clearTimeout(existing.timer);

      typers.set(id, {
        username: name,
        timer: setTimeout(() => removeTyper(id), 3000),
      });
      publish();
    })
      .on("broadcast", { event: "stopped" }, ({ payload }) => {
        removeTyper(payload.userId as string);
      })
      .subscribe((status) => {
        subscribed = status === "SUBSCRIBED";
      });
  }, 0);

  function send(event: "typing" | "stopped") {
    if (!channel || !subscribed) return;
    channel.send({
      type: "broadcast",
      event,
      payload: { userId, username },
    });
  }

  return {
    sendTyping() {
      const now = Date.now();
      if (now - lastSent < 2000) return;
      lastSent = now;
      send("typing");
    },
    sendStopped() {
      lastSent = 0;
      send("stopped");
    },
    leave() {
      clearTimeout(startTimer);
      typers.forEach((typer) => clearTimeout(typer.timer));
      typers.clear();
      if (channel) supabase.removeChannel(channel);
    },
  };
}