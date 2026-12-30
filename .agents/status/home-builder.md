# Home Builder
Status: working
Now: native key-value store for the language, then shelf swap and shop lines

## Progress
- [ ] Phase 1: a usable home (layout, cards into games, language remembered)
- [ ] Phase 2: the scene ported from the mock
- [ ] Phase 3: alive (load-shedding, seasons, lines)
- [ ] Phase 4: Family friendly switch and its Settings mirror
- [ ] Phase 5: first run, empty states, polish, web build

## Questions for the product manager
- Q: The mock is drawn on a 390-wide canvas. How should home fit other widths? | Options: scale the whole canvas (narrow phones shrink text a little: 360px wide draws 12px labels at 11px) / reflow per width | Chose: scale the canvas, capped at 1.3x and centred on wide screens, so home stays exactly the mock
- Q: The PRD says each home card shows player count and setup type; the mock shows neither. | Options: add a small chip on each card / show them only after tapping / leave them out | Chose: leave out for now (mock wins on look); backlog item in Phase 3 to add them without breaking the look
- Q: The mock's large card says "Play" in Bangla too. | Options: keep "Play" / "খেলো" | Chose: keep "Play" as the mock has it
