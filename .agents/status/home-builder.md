# Home Builder
Status: working
Now: building the home screen layout from the scene components

## Progress
- [x] Extract the mock: layout, every string, lines, seasons, shelf sets, blackout timing
- [x] Scene components in packages/ui/src/scene (Backgrounds, Cast, Objects, Shelf, ShuttedShop)
- [ ] Home screen layout in apps/mobile/src/home with game cards opening /game/<id>
- [ ] বাং | EN switch remembered on the device, Family friendly switch in apps/mobile/src/state
- [ ] Ambient motion, load-shedding blackout and return, seasons, shelf swap, tap lines
- [ ] Reduced motion, haptics, both languages checked against mock screenshots

## Questions for the product manager
- Q: The mock's art uses ~35 shades that are not tokens (brick shades, crow body, wheel, skin). Add them to tokens.json? | Options: keep as an art-only palette / add to tokens / recolour to nearest token | Chose: art-only palette in packages/ui/src/scene/art.ts, never used for screens, so the art matches the mock exactly
- Q: Bangla inside drawn art (shop sign, posters, cassette) | Options: SVG text / real Text over the SVG | Chose: real Text overlays, since SVG text can break Bangla conjuncts on Android and real text stays readable to screen readers
