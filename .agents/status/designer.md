# Designer
Status: working
Now: gallery route, then PlayerCups, ScoreBoard, ShopSign, Verdicts, WallNotices

## Progress
- [x] motion.ts spring presets (press, release, popIn, sheet, stamp, page), timings, ambient
- [x] haptics helper (tap, select, stamp, reveal, success, warn; no-op on web)
- [x] usePress: UI-thread press with 5px sink, spring release, haptic, screen-reader activate
- [x] Buttons: Key (primary, start, ready, quiet, wide), IconKey (drawn glyphs), HoldKey (hold to see)
- [x] Controls: SwitchPlate (rocker + words), Chip (tag or selectable), ChipRow
- [x] Sheet: taped cream paper, slides and settles, drag down to dismiss, fades under reduced motion
- [x] SpeechBubble: four tail corners, pops from the corner, live region for toasts
- [x] GameCard: large and small, three tones, ported card art, sinks and straightens on press, staggered landing
- [x] CoilTimer: spiral coil burns outside-in between ticks, ember glows and smokes, sindoor + pulse in the last 10s
- [ ] PlayerCups
- [ ] ScoreBoard
- [ ] ShopSign
- [ ] Verdicts
- [ ] WallNotices
- [ ] Gallery route apps/mobile/src/app/dev/ui.tsx, both languages
- [ ] Web export screenshots checked against each preview.html

## Questions for the product manager
- Q: GestureHandlerRootView must wrap the app for gesture presses. Where? | Options: root _layout.tsx / each screen | Chose: root _layout.tsx (Core file, one-line wrap; every screen needs it)
