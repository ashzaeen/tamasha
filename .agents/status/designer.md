# Designer
Status: working
Now: building the components on top of the new motion presets and press hook

## Progress
- [x] motion.ts spring presets (press, release, popIn, sheet, stamp, page), timings, ambient
- [x] haptics helper (tap, select, stamp, reveal, success, warn; no-op on web)
- [x] usePress: UI-thread press with 5px sink, spring release, haptic, screen-reader activate
- [x] Buttons: Key (primary, start, ready, quiet, wide), IconKey (drawn glyphs), HoldKey (hold to see)
- [ ] Controls: switch plates and chips
- [ ] Sheet
- [ ] SpeechBubble
- [ ] GameCard
- [ ] CoilTimer
- [ ] PlayerCups
- [ ] ScoreBoard
- [ ] ShopSign
- [ ] Verdicts
- [ ] WallNotices
- [ ] Gallery route apps/mobile/src/app/dev/ui.tsx, both languages
- [ ] Web export screenshots checked against each preview.html

## Questions for the product manager
- Q: GestureHandlerRootView must wrap the app for gesture presses. Where? | Options: root _layout.tsx / each screen | Chose: root _layout.tsx (Core file, one-line wrap; every screen needs it)
