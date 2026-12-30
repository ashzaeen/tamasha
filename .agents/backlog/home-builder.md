# Home Builder backlog

Scope: the whole Home screen per the PRD ("Core app flow" 1), the design system v1 and the mock
`docs/design/mocks/Tamasha theme directions - Home - alive.html` (look and feel source of truth),
plus DECISIONS #3 (Family friendly switch on home, mirrored in Settings).
Area: `apps/mobile` shell (home, routing into games, web build) and additive `packages/ui` scene pieces.

## Phase 1: a usable home
- [x] Backlog and status file
- [x] Home strings: every home word and character line in one bn/en table (`apps/mobile/src/home/strings.ts`), with a test that every entry has both languages and Bangla never says খেলা
- [x] Home layout from the mock: night sky ground, logo + TAMASHA chip, বাং | EN pill under the top keys, packs and settings icon keys, crow greeting bubble by time of day, today's game (large card) + two small cards, wall below; tap a card to open its game. Both languages
- [x] Time-of-day greeting rule (late / morning / afternoon / evening) as a pure function with tests
- [ ] Language choice remembered on the device (web: localStorage, done; native: a key-value store, still memory only)

## Phase 2: the scene (port the mock's art to react-native-svg)
- [x] Mock-to-SVG converter script so art is ported exactly, colours mapped to tokens or the art palette
- [x] Sky: stars, moon, two rows of rooftops, wires with bulbs, ferris wheel (40s turn), bulbs blink 2.3s
- [x] Cast on the sky: crow on the wire, sleeping cat on the ledge with tail flick 3.2s, clothesline, kite
- [ ] Wall: bricks in four close purples, wavy ink ledge, lantern pool of light, drawn grain
- [x] Wall notices: "NO POSTERS" painted warning, coaching poster, TO-LET poster with tear strips, gully cricket chalk tally
- [ ] Shelf with era objects (TV, cassette, brick phone): two of three shown, tap swaps the set with a line
- [ ] Shutted shop (তামাশা স্টোর): sign, awning, half shutter "new game soon", eyes peek, jars, cat on counter, counter joke, its own bubble and tap lines
- [ ] Everything answers back: crow, kite, clothesline, cat, shop and shelf each cycle their lines in the speech bubble (pop from the corner)

## Phase 3: alive
- [ ] Load-shedding: random blackout every 14-30s, dims to a warm pool of light for ~5s with "যাহ! কারেন্ট গেল।", then current returns with confetti once and a cheer line. Off under reduced motion
- [ ] Seasons: পৌষ kites, বর্ষা rain, বৈশাখ alpona, ঈদ crescent and star lanterns; season picked from the date (Bangla calendar; Eid by a lunar date table) as a tested pure function; the season chip previews the next one
- [ ] Game card taps: card sinks, then opens the game; coming back home the crow teases the game you just played
- [ ] Card meta: player count and setup type on each card (PRD Core app flow 1) without breaking the mock's look

## Phase 4: Family friendly switch (DECISIONS #3)
- [ ] Family friendly switch on home (on by default), with its lines; remembered on the device
- [ ] App-wide family setting available to games (proposal for an additive Core prop; see Questions)
- [ ] Settings screen (wall background) with the Family friendly mirror and the language switch; settings key opens it
- [ ] Packs key opens the shutted shop "coming soon" state (empty state for the pack library)

## Phase 5: first run, empty states, polish
- [ ] First run: the crow introduces itself and points at today's game once; remembered
- [ ] Empty and offline states use the shop or sleeping cat with one line
- [ ] Reduced motion pass: no loops, no random blackout, fades instead of movement
- [ ] Performance pass: static art rasterised/memoised, animations on the UI thread only, scroll stays at 60fps on a low-cost Android
- [ ] Accessibility pass: scenery hidden from screen readers, tappable scenery labelled, 44px targets, focus order
- [ ] Web build: `expo export --web` and screenshots of home in both languages compared against the mock
- [ ] Check on a real Android device or emulator (needs a person)
