# Home Builder
Status: blocked
Now: 2026-12-31 14:05 UTC: guarded /dev/ui for production like /dev/room; no new orders or rulings for home. Only the real-Android check is left, and it needs a person

## Progress
- [x] Extract the mock: layout, every string, lines, seasons, shelf sets, blackout timing
- [x] Scene components in packages/ui/src/scene (Backgrounds, Cast, Objects, Shelf, ShuttedShop)
- [x] Home screen layout in apps/mobile/src/home with game cards opening /game/<id>
- [x] বাং | EN switch remembered on the device, Family friendly switch in apps/mobile/src/state
- [x] Ambient motion, load-shedding blackout and return, seasons, shelf swap, tap lines
- [x] Both languages, taps, seasons, shelf swap, blackout and return, card navigation and reduced motion checked on web against mock screenshots
- [x] Settings remembered across reloads; pnpm check green
- [ ] Check motion on a real Android device or emulator (none available in this cloud session)
- [x] Merged main and moved home onto @tamasha/ui: GameCard, SpeechBubble, usePress, a11yPress, spring, timing, haptics, card art

- [x] Settings screen with the Family friendly mirror and the language switch (DECISIONS #3); the settings key opens it
- [x] Packs key opens the shut shop as the pack library's coming-soon and empty state
- [x] First run: the crow introduces itself once (remembered); coming back from a game it teases the game just played
- [x] Empty states: an unknown link or game id lands on the sleeping cat with one line and a key home (was a silent redirect during render)
- [x] Paper grain over home: a bundled tileable noise image at 10%, static, so it costs no frames
- [x] Performance: a new bubble line, blackout or season no longer redraws the cards, header, shelf or overlays (memo + stable handlers)
- [x] Accessibility: ~25 unlabelled scenery images hidden from screen readers; reading order is title, keys, switches, bubble, games, then scenery; tap zones 48 board units; header controls get hitSlop through a new optional `hitSlop` on @tamasha/ui usePress (additive)
- [x] Web screenshots of home, settings and packs in both languages, reduced motion on and off, in docs/design/screenshots/home
- [x] Phase 4-5 from .agents/backlog/home-builder.md, except the two items below
- [x] Family setting reaches games: the game route passes `familyFriendly` from the home setting (DECISIONS #27)
- Order #chat-2: the `familyFriendly` prop on GameScreenProps (#27) was already added and wired by Murubbi Screens (15cf3fb); checked the route passes the home setting and checked home's English card says Uncle Heard That (#26). Nothing else to change

- [x] Scroll vs tap (PM request): drags that start on cards, keys or switches scroll; presses wait 60ms to sink, cancel past 10px, haptic only on a real tap; web touch-action fixed in @tamasha/ui usePress

- [x] DECISIONS #39: dev-only `/dev/room` (apps/mobile/src/dev): host Screen, phones and TV over MemoryHub with the real HostRoom/PlayerSession; tests prove each phone sees only its own view. Checked on web: Murubbi joined 3 phones, started, each phone got its own hand, TV the public view; Mafia loads; both languages
- [x] Core fix found with it (small, in packages/core): `HostRoom.start()` did not notify `subscribe` listeners (restart did), so Murubbi's everyone's-phones host stayed on the lobby after Start in the real app too. Added `this.changed()` plus a test

- [x] `/dev/ui` now shows the not-found page in production builds, same `__DEV__` guard as `/dev/room` (DECISIONS #39)

## Questions for the product manager
- Q: Home is drawn on a 390 board scaled to the phone, so 44-unit controls are 41px on a 360-wide phone | Options: hitSlop (touch grows, look unchanged) / draw controls bigger than the mock | Chose: hitSlop via a new optional `hitSlop` on @tamasha/ui usePress (additive Core change) and 48-unit invisible tap zones
- Q: Offline state for home | Options: a crow line when offline (needs a network-info package) / none, home needs no network | Chose: none for home, since every home feature works offline; joining by phone is the Networker's and shows its own error
- Q: The mock's art uses ~35 shades that are not tokens (brick shades, crow body, wheel, skin). Add them to tokens.json? | Options: keep as an art-only palette / add to tokens / recolour to nearest token | Chose: art-only palette in packages/ui/src/scene/art.ts, never used for screens, so the art matches the mock exactly
- Q: Bangla inside drawn art (shop sign, posters, cassette) | Options: SVG text / real Text over the SVG | Chose: real Text overlays, since SVG text can break Bangla conjuncts on Android and real text stays readable to screen readers
- Q: The mock has no Family friendly switch on screen (only its handler). Where does it go? | Options: under the বাং | EN switch / on the wall lower down / a chip by the logo | Chose: a small switch plate under বাং | EN, top right, so it is seen without scrolling (DECISIONS.md #3)
- Q: PRD wants player count and setup type on each card; the mock shows neither | Options: add a small teal chip / leave as the mock | Chose: a teal chip with the player range and a phone glyph (one phone or everyone's phones); the large card also names the setup in words
- Q: Season on open | Options: always পৌষ like the mock / by calendar month | Chose: by month (Apr-May বৈশাখ, Jun-Sep বর্ষা, else পৌষ); ঈদ moves with the moon so it is only reached from the chip
- Q: Packs and Settings keys have no screens yet | Options: hide them / show a crow line | Chose: keep them as in the mock; a tap makes the bubble say the screen is on its way (new copy in both languages)
- Q: Remembering settings needed a storage package | Options: @react-native-async-storage/async-storage / expo-sqlite kv-store | Chose: AsyncStorage 2.2.0 (the SDK 58 version, installed with expo install), as it works on web and in Expo Go
- Q: The mock lays a paper-grain noise filter over the whole screen; react-native-svg has no feTurbulence | Options: skip it / a bundled grain image / a dot pattern | Chose: a bundled 128px tileable noise PNG, repeated over home at 10% with no blend mode (cheap on Android)
- Q: @tamasha/ui SwitchPlate is a tall vertical plate; in the header it would cover the crow and wheel | Options: compact local plate / move the switch down the wall / add a compact variant to SwitchPlate | Chose: a compact sideways plate in apps/mobile/src/home/Header.tsx for now; suggest a `compact` SwitchPlate variant in Core
- Q: The setup chip has no slot in @tamasha/ui GameCard | Options: carry it in the art slot / add a prop to GameCard (Core) | Chose: carried in the art slot so it sinks with the card; a `meta` slot on GameCard would be cleaner if the PM wants it
- Q: Settings has only Family friendly and Language so far; content deletion requests and the analytics opt-out (PRD) belong to the Settings owner and have no builder | Options: add them here later / leave for a Settings builder | Chose: leave them for the Settings owner; the screen has room for more cards
- Q: Family friendly is not passed to games yet | Answered by DECISIONS #27: optional prop, now wired
- Q: Nobody can check motion and touch areas on a real Android phone from a cloud session | Options: PM runs `pnpm dev` on a mid-range Android and reports / add an emulator to CI later | Chose: wait for the PM; every other home item is done
- Q: First-run intro and coming-back lines are new copy (not in the mock) | Options: keep / rewrite / drop | Chose: keep, in the crow's voice: "আমি কাক মিয়া। আজকের গেম নিচে, টিপ দাও।" and one tease per game
- Q: How is /dev/room kept out of production? | Options: runtime `__DEV__` guard (route shows not-found in production) / strip the route at build time | Chose: the `__DEV__` guard, same place as other routes; the code is unreachable in production. /dev/ui now has the same guard
- Q: HostRoom.start() not notifying listeners is a Core behaviour change | Options: keep the one-line fix / revert and let Murubbi re-render itself | Chose: keep it; restart() already notifies and the doc says the host screen follows, so this matches the intent. Murubbi Screens and Mafia Screens can now use /dev/room for the everyone's-phones walk
