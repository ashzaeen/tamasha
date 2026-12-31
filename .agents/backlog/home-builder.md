# Home Builder backlog

Scope: the whole Home screen per the PRD ("Core app flow" 1), the design system v1 and the mock
`docs/design/mocks/Tamasha theme directions - Home - alive.html` (look and feel source of truth),
plus DECISIONS #3 (Family friendly switch on home, mirrored in Settings).
Area: `apps/mobile` shell (home, routing into games, web build) and additive `packages/ui` scene pieces.

Phases 1-3 landed in PR #3 (an earlier Home Builder session); this backlog was rebuilt on 2026-12-30
from what is on main. A duplicate port from this session was reverted on `home/alive` and not merged.

## Phase 1: a usable home (done in #3)
- [x] Home layout from the mock on a 390-wide board scaled to the phone: sky, logo, keys, বাং | EN, crow bubble, three game cards, wall
- [x] Game cards open `/game/<id>`; cards land and sink under the finger
- [x] Every home string in Bangla and English (`apps/mobile/src/home/strings.ts`)
- [x] Language and Family friendly remembered on the device (`apps/mobile/src/state/settings.ts`, AsyncStorage)

## Phase 2: the scene (done in #3)
- [x] Sky with turning wheel and blinking bulbs, crow, kite, clothesline, cat with tail flick
- [x] Wall, notices, shelf with swap, shutted shop with lines
- [x] Tap lines for crow, kite, clothesline, cat, shop, shelf and cards

## Phase 3: alive (done in #3)
- [x] Load-shedding every 14-30s with a warm pool of light, current returns with confetti once
- [x] Seasons by month, season chip previews the next; Eid only from the chip
- [x] Card meta chips: player range and setup type (PRD Core app flow 1)

## Phase 4: Family friendly and the keys
- [x] Family friendly switch on home, on by default (DECISIONS #3)
- [x] Settings screen (wall background) with the Family friendly mirror and the language switch; the settings key opens it (DECISIONS #3)
- [x] Packs key opens the shutted shop "coming soon" screen (empty state for the pack library)
- [x] Family setting reaches games: optional `familyFriendly` on `GameScreenProps`, passed by `apps/mobile/src/app/game/[id].tsx` from the home setting (DECISIONS #27; landed on main in 15cf3fb by Murubbi Screens, checked here)

## Phase 5: first run, empty states, polish
- [x] First run: the crow introduces itself and points at today's game once; remembered
- [x] Coming back from a game, the crow teases the game just played
- [x] Offline / empty states use the shop or the sleeping cat with one line (packs: the shut shop; unknown link or game: the sleeping cat; home itself needs no network)
- [x] Paper-grain overlay from the mock (a 128px tileable noise image, static, no blend mode)
- [x] Performance pass: static art memoised (cards, header, shelf, overlays, stable handlers), loops paused off screen and in the background; the 60fps measurement waits on the real-device item
- [x] Accessibility pass: scenery hidden from screen readers, tappable scenery labelled, 44px targets (48 board units or hitSlop, so 44px on a 360-wide phone), focus order (title, switches, games, then scenery)
- [x] Web build screenshots of home and settings in both languages, reduced motion on and off (docs/design/screenshots/home)
- [ ] Check on a real Android device or emulator (needs a person): motion at 60fps, and that the header hitSlop grows touch areas (RNGH web cannot show it)

## Phase 6: dev tools (DECISIONS #39)
- [x] Hidden dev-only `/dev/room` page: host phone, player phones (add/remove, drop signal) and the TV side by side over Core's MemoryHub, game chips for every everyone's-phones game, both languages; a production build shows the not-found page there
- [x] Fix found with it: Core `HostRoom.start()` now tells listeners, so Murubbi's everyone's-phones host leaves the lobby (it stayed on "Everyone in" after Start)
- [x] `/dev/ui` gets the same `__DEV__` guard as `/dev/room`, so no dev page ships in production (DECISIONS #39)
