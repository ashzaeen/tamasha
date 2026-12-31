# Networker
Status: blocked
Now: Only the live Supabase test remains, blocked (no Supabase project; needs the product manager to follow docs/supabase-setup.md)

## Progress
- [x] Transport interface, in-memory transport, Supabase Realtime transport (lazy-loaded)
- [x] Room codes, tokens, join links, protocol
- [x] HostRoom (host-authoritative sync, approvals, rejoin, host restart snapshot), PlayerSession, TvSession
- [x] Tests: view isolation, rejoin, host approval, dropped connections, host restart
- [x] docs/supabase-setup.md (what to create, security design, limits)
- [x] Join page apps/mobile/src/app/join/[code].tsx, JoinQr component, app config with in-memory fallback, web export bundles
- [ ] Not done: live test against a real Supabase project (none exists); Supabase docs/limits could not be read (network blocked)

- Order #chat-2: backlog written; DECISIONS #30 late-join hook (engine.join) and #31 join base URL default done
- Mafia late-join hook landed; added its room-level view test (ghost phone receives no role)

- DECISIONS #38 built: join carries an optional avatar id (validated short lowercase token; Core keeps it opaque), shown in roster, saved in snapshots, picked on the join page

## Questions for the product manager
- Q: How does a typed-code join stay safe, since the code is short? | Options: approve every typed-code join / trust the code / always require the QR | Chose: typed-code joins and all rejoins by name wait for host approval; only QR joins (which carry a 128-bit room key) are auto-admitted. Known residual risk is written up in docs/supabase-setup.md
- Q: Should the host be able to add a player mid-game? (Murubbi: joins get a hand next round) | Options: deny late joins / add a join hook to GameEngine / spectate | Chose (superseded by DECISIONS #30, now built): deny with reason "started"; adding a player needs a GameEngine contract change, which is Core's call
- Q: How does the host know who sent an action? reduce(state, action) has no sender | Options: change the contract to reduce(state, action, ctx) with ctx.actor / convention that actions carry playerId / host wrapper | Chose: convention. The host refuses an action whose `playerId` field differs from the sender (override with the `authorize` option). Games should put the actor in `playerId`
- Q: Which dependencies were added? | Options: only the QR library / also expo-crypto | Chose: @supabase/supabase-js (core), react-native-qrcode-svg and expo-crypto (mobile). expo-crypto because phones lack crypto.getRandomValues and tokens must not use Math.random. Versions chosen from the npm registry because `expo install` could not reach api.expo.dev
- Q: Where is the join page hosted? | Options: static host of the web export / Expo hosting / other | Chose: left to the product manager; new env key EXPO_PUBLIC_JOIN_BASE_URL (Core should list it in AGENTS.md)
