import Link from "next/link";
import { MessageCircle, Users, Image as ImageIcon, Zap } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ModeToggle } from "@/components/mode-toggle";
import { cn } from "@/lib/utils";

export default function WelcomePage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <MessageCircle className="size-6" />
            <span className="text-lg font-semibold">Simple Message App</span>
          </div>
          <div className="flex items-center gap-2">
            <ModeToggle />
            <Link href="/login" className={buttonVariants({ variant: "ghost" })}>
              Log in
            </Link>
            <Link href="/signup" className={buttonVariants()}>
              Sign up
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-16">
        {/* Hero */}
        <section className="mx-auto max-w-3xl text-center">
          <h1 className="mb-4 text-4xl font-bold tracking-tight sm:text-5xl">
            Chat in real-time with anyone, anywhere
          </h1>
          <p className="mb-8 text-lg text-muted-foreground">
            A modern messaging experience built for speed and simplicity. Start
            conversations, share moments, and stay connected.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/signup" className={buttonVariants({ size: "lg" })}>
              Get started
            </Link>
            <Link
              href="/login"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
            >
              Log in
            </Link>
          </div>
        </section>

        {/* Features */}
        <section className="mx-auto mt-24 grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="flex flex-col items-center gap-3 p-6 text-center">
              <div className="flex size-12 items-center justify-center rounded-lg bg-primary/10">
                <MessageCircle className="size-6 text-primary" />
              </div>
              <h3 className="font-semibold">Instant messaging</h3>
              <p className="text-sm text-muted-foreground">
                Send and receive messages in real-time with zero delay
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex flex-col items-center gap-3 p-6 text-center">
              <div className="flex size-12 items-center justify-center rounded-lg bg-primary/10">
                <Users className="size-6 text-primary" />
              </div>
              <h3 className="font-semibold">Group chats</h3>
              <p className="text-sm text-muted-foreground">
                Create groups and chat with multiple people at once
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex flex-col items-center gap-3 p-6 text-center">
              <div className="flex size-12 items-center justify-center rounded-lg bg-primary/10">
                <ImageIcon className="size-6 text-primary" />
              </div>
              <h3 className="font-semibold">Share photos</h3>
              <p className="text-sm text-muted-foreground">
                Send images instantly with automatic compression
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex flex-col items-center gap-3 p-6 text-center">
              <div className="flex size-12 items-center justify-center rounded-lg bg-primary/10">
                <Zap className="size-6 text-primary" />
              </div>
              <h3 className="font-semibold">Online presence</h3>
              <p className="text-sm text-muted-foreground">
                See who&apos;s online and when they&apos;re typing
              </p>
            </CardContent>
          </Card>
        </section>

        {/* CTA */}
        <section className="mx-auto mt-24 max-w-2xl rounded-lg border bg-card p-8 text-center">
          <h2 className="mb-4 text-2xl font-bold">Ready to start chatting?</h2>
          <p className="mb-6 text-muted-foreground">
            Create an account for free and start chatting in under a minute.
          </p>
          <Link href="/signup" className={buttonVariants({ size: "lg" })}>
            Create your account
          </Link>
        </section>
      </main>

      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>Built with Next.js and Supabase</p>
        </div>
      </footer>
    </div>
  );
}
