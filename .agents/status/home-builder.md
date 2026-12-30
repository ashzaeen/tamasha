# Home Builder
Status: working
Now: checking both languages, taps, blackout and reduced motion against the mock

## Progress
- [x] Extract the mock: layout, every string, lines, seasons, shelf sets, blackout timing
- [x] Scene components in packages/ui/src/scene (Backgrounds, Cast, Objects, Shelf, ShuttedShop)
- [x] Home screen layout in apps/mobile/src/home with game cards opening /game/<id>
- [x] বাং | EN switch remembered on the device, Family friendly switch in apps/mobile/src/state
- [x] Ambient motion, load-shedding blackout and return, seasons, shelf swap, tap lines
- [ ] Reduced motion, haptics, both languages checked against mock screenshots

## Questions for the product manager
- Q: The mock's art uses ~35 shades that are not tokens (brick shades, crow body, wheel, skin). Add them to tokens.json? | Options: keep as an art-only palette / add to tokens / recolour to nearest token | Chose: art-only palette in packages/ui/src/scene/art.ts, never used for screens, so the art matches the mock exactly
- Q: Bangla inside drawn art (shop sign, posters, cassette) | Options: SVG text / real Text over the SVG | Chose: real Text overlays, since SVG text can break Bangla conjuncts on Android and real text stays readable to screen readers
- Q: The mock has no Family friendly switch on screen (only its handler). Where does it go? | Options: under the বাং | EN switch / on the wall lower down / a chip by the logo | Chose: a small switch plate under বাং | EN, top right, so it is seen without scrolling (DECISIONS.md #3)
- Q: PRD wants player count and setup type on each card; the mock shows neither | Options: add a small teal chip / leave as the mock | Chose: a teal chip with the player range and a phone glyph (one phone or everyone's phones); the large card also names the setup in words
- Q: Season on open | Options: always পৌষ like the mock / by calendar month | Chose: by month (Apr-May বৈশাখ, Jun-Sep বর্ষা, else পৌষ); ঈদ moves with the moon so it is only reached from the chip
- Q: Packs and Settings keys have no screens yet | Options: hide them / show a crow line | Chose: keep them as in the mock; a tap makes the bubble say the screen is on its way (new copy in both languages)
- Q: Remembering settings needed a storage package | Options: @react-native-async-storage/async-storage / expo-sqlite kv-store | Chose: AsyncStorage 2.2.0 (the SDK 58 version, installed with expo install), as it works on web and in Expo Go
