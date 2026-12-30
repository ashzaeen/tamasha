# UI (@tamasha/ui)

Owner: the product manager (OWNERS.md, "Core").

The design system in React Native: tokens (`tokens.ts`) and shared components (`Key.tsx` so far).

## Rules

- `tokens.ts` mirrors `docs/design/design-system/tokens.json`. Change the design system first, then this file. Never add a colour or size that is not a token.
- A component goes here only when two or more areas use it, or the design system names it (GameCard, SpeechBubble, CoilTimer, PlayerCups, ScoreBoard, ShopSign, Sheet, Verdicts and so on). Build each to its README in `docs/design/design-system/components/<Name>/`, and match its `preview.html`.
- Components take text as props; they never hold copy in one language.
- Every component: accessibility label and role, 44px tap targets, press sinks 5px, reduced motion respected.
