# UI (@tamasha/ui)

Owner: the product manager (OWNERS.md, "Core").

The design system in React Native: tokens (`tokens.ts`), motion presets (`motion.ts`), haptics (`haptics.ts`), the shared press hook (`press.tsx`) and the components: Key, IconKey, HoldKey, SwitchPlate, Chip, Sheet, SpeechBubble, GameCard, CoilTimer, PlayerCup, ScoreBoard, ShopSign, Stamp, PaintedWarning, Poster, ToLetPoster. Scene pieces (Backgrounds, Cast, Objects, Shelf, ShuttedShop) live in `src/scene/`. See every component and state at the `/dev/ui` route.

Art-only shades used inside drawn SVG live in `src/art/palette.ts`; they are never for controls or text on screens.

## Rules

- `tokens.ts` mirrors `docs/design/design-system/tokens.json`. Change the design system first, then this file. Never add a colour or size that is not a token.
- A component goes here only when two or more areas use it, or the design system names it (GameCard, SpeechBubble, CoilTimer, PlayerCups, ScoreBoard, ShopSign, Sheet, Verdicts and so on). Build each to its README in `docs/design/design-system/components/<Name>/`, and match its `preview.html`.
- Components take text as props; they never hold copy in one language.
- Every component: accessibility label and role, 44px tap targets, press sinks 5px, reduced motion respected.

## Feel: the quality bar

The product manager wants this to feel premium and fluid, like a top-tier game, while looking like the Home - Alive mock. Treat these as requirements, not polish for later.

- **Motion runs on the UI thread.** Use `react-native-reanimated` (worklets) for every animation and `react-native-gesture-handler` for presses, holds and drags. No `Animated` from react-native, no JS-thread timers driving visuals. Target 60fps on a low-cost Android phone.
- **Press feel:** the key sinks 5px under the finger once it rests 60ms without moving (`PRESS_DELAY_MS`), and springs back on release (spring, not linear). A quicker tap still shows a full sink. Moving past 10px (`PRESS_SLOP`) is a scroll: the press cancels with no sink and no haptic. Hold-to-reveal shows progress and releases instantly.
- **Scroll over anything:** a drag that starts on a key, card or switch must scroll the screen. Every press goes through `usePress` (which sets the web `touchAction`), every `GestureDetector` around a press gets `touchAction={PRESS_TOUCH_ACTION}`, and scrolling screens use the gesture-handler `ScrollView`.
- **Springs over durations** for anything that moves in response to a finger. Keep one shared set of motion presets in `src/motion.ts` (press, pop-in, sheet, stamp, page) and reuse them everywhere.
- **Haptics** (`expo-haptics`): a light tick on key press, a firmer one on stamps and reveals. Never the only signal: browsers and iPhones may lack it.
- **Arrivals:** cards and stamps land with a little overshoot; sheets slide and settle; nothing just appears. Ambient scene motion stays slow (wheel 40s a turn, bulbs 2.3s, tail 3.2s).
- **Drawn art is SVG** (`react-native-svg`), matching the previews in `docs/design/design-system/components/*/preview.html`: flat fills, ink outlines, hard drops, drawn texture.
- **Reduced motion:** when the system asks for it, drop loops and random blackouts and use quick fades instead of movement.
- **Check on a real Android device or emulator,** not only the web, before calling motion done.
