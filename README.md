# Simple Message App

A real-time chat application built with Next.js and Supabase. Supports one-on-one and group conversations, image sharing, online presence, and typing indicators.

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Components | shadcn/ui (Base UI primitives) |
| Backend / DB | Supabase (Postgres + Realtime + Storage) |
| Auth | Supabase Auth (email + password) |
| Notifications | Sonner |
| Icons | Lucide React |

## Features

- **Authentication** — sign up, log in, log out; protected routes via middleware
- **One-on-one chats** — start a direct message with any other user
- **Group chats** — create a group, add or remove members, leave a group
- **Real-time messaging** — messages appear instantly via Supabase Realtime
- **Image messages** — attach a photo; images are resized client-side before upload
- **Optimistic UI** — sent messages appear immediately with a faded bubble, then confirm
- **Pagination** — older messages load on demand ("Load older messages")
- **Unread badges** — per-room unread counts, cleared when you open the room
- **Online presence** — green indicator when the other person is online
- **Typing indicators** — shows who is typing in the current room
- **User settings** — update display name and avatar
- **Dark mode** — system-aware theme toggle
- **Loading skeletons** — grey pulsing shapes while rooms and messages load
- **Error & not-found pages** — custom branded pages instead of Next.js defaults

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Set environment variables

Create a `.env.local` file in the project root:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Both values are found in your Supabase project under **Settings → API**.

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project structure

```
app/
  (auth)/login        Sign-in page
  (auth)/signup       Sign-up page
  settings/           User profile settings
  error.tsx           App-wide error boundary
  not-found.tsx       404 page
  layout.tsx          Root layout (fonts, theme, toaster)
  page.tsx            Home — redirects based on auth state

components/
  chat/               Chat UI (room list, message list, input, dialogs, skeletons)
  auth/               Logout button
  settings/           Settings form
  ui/                 shadcn primitives

lib/
  chat.ts             All database queries and subscriptions
  realtime.ts         Presence and typing channels
  profile.ts          Profile read/update helpers
  image.ts            Client-side JPEG resize
  types.ts            Shared TypeScript types
  supabase/           Supabase client factories (browser, server, proxy)
```

## Available scripts

```bash
npm run dev      # Start development server
npm run build    # Production build
npm run start    # Serve production build
npm run lint     # Run ESLint
```
