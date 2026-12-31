# Networker backlog

## Phase 1 (done earlier)
- [x] Transport, rooms, join page, TV page, host-authoritative sync, rejoin, approvals, supabase-setup.md

## Phase 2
- [x] DECISIONS #30: optional `engine.join` late-join hook in Core; HostRoom admits late joiners (tests)
- [x] DECISIONS #31: join base URL default for GitHub Pages (/tamasha/app), document in supabase-setup.md and the web build config
- [x] Kick mid-game and late-join paths: view tests with the real Murubbi engine (Mafia has no join hook yet; add its test when it lands)
- [x] Mafia late-join view test over a real HostRoom (games/mafia/src/flow/lateJoinRoom.test.ts)
- [x] DECISIONS #38: optional avatar on the join (Core protocol, roster, snapshot, join page picker)
- [ ] Live test against a real Supabase project (blocked: none exists)
