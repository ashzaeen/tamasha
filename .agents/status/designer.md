# Designer
Status: done
Now: finished and green; waiting for the Integrator to merge PR #5

## Progress
- [x] motion.ts spring presets (press, release, popIn, sheet, stamp, page), timings, ambient
- [x] haptics helper (tap, select, stamp, reveal, success, warn; no-op on web)
- [x] usePress: UI-thread press with 5px sink, spring release, haptic, screen-reader activate
- [x] Buttons: Key (primary, start, ready, quiet, wide, disabled), IconKey (drawn glyphs, paper and dark), HoldKey (hold to see)
- [x] Controls: SwitchPlate (rocker + words), Chip (tag or selectable), ChipRow
- [x] Sheet: taped cream paper, slides and settles, drag down to dismiss, fades under reduced motion
- [x] SpeechBubble: four tail corners, pops from the corner, live region for toasts
- [x] GameCard: large and small, three tones, ported card art, sinks and straightens on press, staggered landing
- [x] CoilTimer: spiral coil burns outside-in between ticks, ember glows and smokes, sindoor + pulse in the last 10s
- [x] PlayerCups: cha glasses fill with a sloshing meniscus, steam when full, saucer lift when picked, AddCup
- [x] ScoreBoard: chalk tallies in fives drawn stroke by stroke, number pops, leader in marigold
- [x] ShopSign: frame, red panel, rivets, code spacing, swings in from its nails
- [x] Verdicts: Stamp slams down with squash, ink settles, firm haptic, rubber specks
- [x] WallNotices: PaintedWarning, Poster (coaching Sir silhouette, tape, torn edge, halftone), ToLetPoster (tap to tear strips)
- [x] Gallery route apps/mobile/src/app/dev/ui.tsx, every component and state, বাং | EN switch
- [x] Web export checked against each preview.html in both languages, with reduced motion on, and press, hold, switch and sheet driven in a browser
- [x] Unit tests for the coil geometry, tally grouping and text fitting
- [ ] Check motion on a real Android device or emulator (not possible from a cloud session; needs a person)

## Questions for the product manager
- Q: GestureHandlerRootView must wrap the app for gesture presses. Where? | Options: root _layout.tsx / each screen | Chose: root _layout.tsx (Core file, one wrap; every screen needs it)
- Q: The previews use a few art colours that are not tokens (tape, cha, skin, deep teal for the "cleared" stamp, poster shades). | Options: add them to tokens.json v3 / keep them art-only / drop them | Chose: art-only in src/art/palette.ts, never for controls or screen text. The deep teal is stamp text, so it may deserve a real `teal-deep` token in v3
- Q: Some preview sizes are not tokens (sign radius 14, switch slot 34x48, stamp border 2 + 1.5 for the double rule). | Options: add size tokens / use preview values | Chose: preview values inside the component, so screens still use only tokens
- Q: Gesture-handler presses are not reachable with Tab and Enter on the web join page. | Options: add keyboard handlers on web now / later with the join page / never | Chose: later, with the Networker's join page, since home and games run on the phone
- Q: Should /dev/ui ship in release builds? | Options: keep it reachable by URL / hide behind __DEV__ | Chose: keep it reachable (not linked anywhere) so web exports can be reviewed; hide it before launch
- Q: Disabled keys: fade the colour, or go flat? | Options: 45% opacity / flat lilac-grey with ink text | Chose: flat lilac-grey at 60%, because faded marigold read as brown on the wall
