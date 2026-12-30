# Supabase setup for joining (Networker)

Players join over the internet through Supabase Realtime (DECISIONS.md #1). Joining needs **no database tables and no SQL**: it uses only Realtime Broadcast and Presence. This file says what the product manager creates, and how hidden information stays private.

## What to create

1. A Supabase project (any region close to Bangladesh, such as Singapore). The free plan is enough to start.
2. In **Project Settings → API**, copy two values:
   - **Project URL**
   - **anon / public key** (the publishable key). It is meant to be public.
   Never copy the `service_role` key anywhere in this repo or the app. It bypasses all protection.
3. In **Realtime → Settings** leave "Allow public access" **on** (the default). The protection described below does not depend on Realtime Authorization. See "Optional hardening" for the stricter setup.
4. Put the two values in a `.env` file in `apps/mobile/` (gitignored) and in the EAS and hosting secrets:

   | Key | Value |
   | --- | --- |
   | `EXPO_PUBLIC_SUPABASE_URL` | the Project URL |
   | `EXPO_PUBLIC_SUPABASE_ANON_KEY` | the anon / public key |
   | `EXPO_PUBLIC_JOIN_BASE_URL` | the address the join page is hosted at, such as `https://play.example.com` (no trailing slash). Unset, it defaults to `https://ashzaeen.github.io/tamasha/app` (DECISIONS #31). |

   `EXPO_PUBLIC_` values are bundled into the app and visible to anyone, so only public values go here. **New key for AGENTS.md:** `EXPO_PUBLIC_JOIN_BASE_URL` (Core should add it to the list there).
5. Host the web build (`pnpm --filter @tamasha/mobile exec expo export --platform web`, the `dist/` folder) on any static host with a "send every path to index.html" rule, so `/join/K7M2` opens the join page. Use the address from step 4 as `EXPO_PUBLIC_JOIN_BASE_URL`.
6. Check the plan's Realtime limits against the 20-player target (PRD, Technical requirements): concurrent connections, messages per second and channels per connection. A room of 20 uses about 22 connections and 1 channel per player on the host. These numbers change; read the current "Realtime → Limits" page before launch. **I could not read that page while building this (network blocked), so the limits are unchecked.**

Without the keys the app runs on an in-memory transport: one device can host and play, but no other phone can join. The join page shows a notice.

## How a room works

```
Host phone                     Supabase Realtime                     Player browser
  holds the full state          (relays messages)                     holds only its view
```

- The host picks a 4-character room code (letters and digits without lookalikes, such as `K7M2`), checks that no other host is on it, and also makes a random 128-bit **room key**.
- The QR code is `https://…/join/K7M2#k=<room key>`. The key sits in the URL fragment, so web servers and their logs never see it.
- A player's phone only ever hears the channel named after its own random token. The host sends each phone `engine.view(state, viewer)` for that player, and nothing else. A TV listens on the public channel and gets `engine.view(state, { kind: 'public' })`.
- Players send actions. The host checks each with `engine.reduce` and refuses anything illegal. By default an action carrying a `playerId` that is not the sender's is refused, so nobody can act as another player.

## Channels and why hidden information stays private

Plain Broadcast channels can be read by anyone who knows the channel name. So the design is: **no secret is ever sent on a channel whose name is guessable**.

| Channel | Name | Who can know the name | What travels on it |
| --- | --- | --- | --- |
| Lobby (QR) | `tmx:CODE:lobby:ROOMKEY` | Whoever scanned the QR | Join requests: name, anonymous device id, a random reply address |
| Lobby (typed) | `tmx:CODE:lobby` | Anyone who knows the 4-character code | The same join requests |
| Reply | `tmx:CODE:in:INBOX` | Only the requesting phone and the host (INBOX is 128 random bits) | "wait", "denied", or "admitted" with the player's private token |
| Private | `tmx:CODE:p:TOKEN` | Only that player's phone and the host (TOKEN is 128 random bits) | That player's view, their actions, errors |
| Public | `tmx:CODE:pub` | Anyone with the code | The public view for a TV and the list of names |

What this gives:

- **Another player cannot read your view.** Your view travels only on your private channel. The name of that channel is 128 random bits that were sent to you alone, on a reply channel only you knew the name of. Guessing it is not feasible.
- **Guessing the 4-character code gets you nothing secret.** A stranger who types a code joins the typed lobby, and the host must approve them by name before they get a token. Joins through the QR key are admitted at once, because holding the key shows you saw the QR. (Host option `autoAdmit: false` makes every join wait.)
- **Rejoining from a new phone needs the host.** A request with a name already in the game waits for the host's yes. On yes, the host issues a **new** token and cuts the old one off (the old phone is told it was replaced). A token that was replayed after that reaches nothing, because the host no longer listens on it.
- **A reload on the same phone needs no approval.** The browser keeps the token, reconnects to the same private channel and is sent its current view.
- **The room key and tokens are random, from the platform's secure generator** (`crypto.getRandomValues`; `expo-crypto` on phones). Never `Math.random`.
- **Browser players are counted through the host** by a random per-device id (`anonymousStats()`), never by name. Names stay on the devices and never go into analytics (AGENTS.md, Privacy rules).

Known limits, stated plainly:

- Someone who knows the 4-character code can watch the typed lobby, see a join request with its random reply address, and subscribe to that address. If the host then approves that join, the stranger would also receive the player's private token and could read that player's view. The host sees every name asking to join and approves each one by hand, so this needs a stranger who knows the code and is quick, but it is possible. The QR path is not exposed, because its lobby name contains the room key. Mitigations: keep `autoAdmit` on and tell players to use the QR, or use the optional hardening below. Product manager decision: accept this for launch, or ask Networker to design the hardened path.
- A public-view TV listener sees the names in the room. That is public information by design.
- The Supabase project owner can see message traffic in their own project. Nothing here is encrypted end to end.

## Optional hardening: Realtime Authorization

For a stricter setup, make the channels private so Supabase itself refuses a subscriber who is not allowed. Needs an anonymous sign-in per browser and policies on `realtime.messages`. This is **not** needed to meet the spec, and it needs a database table, so it is a product-manager decision (it adds a moving part, but no paid service).

1. **Authentication → Providers → Anonymous Sign-Ins**: enable.
2. The app calls `supabase.auth.signInAnonymously()` once per browser, and builds the transport with `createSupabaseTransport({ ..., privateChannels: true })`. (`privateChannels` is already supported by the transport.)
3. Create a table and policies. Sketch:

```sql
create table public.rooms (
  code text primary key,
  host uuid not null default auth.uid(),
  created_at timestamptz not null default now()
);
alter table public.rooms enable row level security;
create policy "anyone signed in can read rooms" on public.rooms for select to authenticated using (true);
create policy "a host creates their own room" on public.rooms for insert to authenticated with check (host = auth.uid());

-- Only the room's host may read or write the room's channels. Players need a per-token rule too:
-- issue the token through a small database function, and allow topics ending in that token.
create policy "host reads room channels" on realtime.messages for select to authenticated
  using (exists (select 1 from public.rooms r where realtime.topic() like 'tmx:' || r.code || ':%' and r.host = auth.uid()));
create policy "host writes room channels" on realtime.messages for insert to authenticated
  with check (exists (select 1 from public.rooms r where realtime.topic() like 'tmx:' || r.code || ':%' and r.host = auth.uid()));
```

The player side (a rule that lets a phone use only the one private channel it was issued) needs a `room_players(code, token, uid)` table filled by a host-called function. That is a design of its own; ask Networker for it if the product manager wants it.

## Testing joining without Supabase

All the rules above are tested with the in-memory transport (`MemoryHub` in `@tamasha/core`): a player's channel never receives another player's view, rejoin, host approval, host restart and dropped connections. Run `pnpm --filter @tamasha/core test`.
