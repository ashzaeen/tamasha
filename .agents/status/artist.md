# Artist
Status: blocked
Now: Blocked on test images: GEMINI_API_KEY is not set in this session (checked without printing)

## Progress
- [x] Read AGENTS.md, DECISIONS.md, docs README, design system, PRD, specs, previews
- [x] Wrote docs/design/art/Tamasha Art Style Guide - v1.md (world, rules, palette, people, cast, era objects, seasons, content rules, asset list, prompt templates, approval workflow)
- [x] Test images skipped: GEMINI_API_KEY not set
- [ ] Product manager to approve the guide and confirm the Gemini model id against Google's docs

## Questions for the product manager
- Q: Which Gemini image model id and API? | Options: gemini-3-pro-image (Nano Banana Pro) / gemini-3.1-flash-image (Nano Banana 2) / gemini-nano-banana-3 | Chose: gemini-3-pro-image, matching the PRD name "Nano Banana Pro". Search results (not the docs pages themselves) also list newer models; ai.google.dev was blocked in this session so the id and request shape are unverified. Allow ai.google.dev and re-check.
- Q: Test images? | Options: skip / generate | Chose: skip, GEMINI_API_KEY was not set. Section 12 of the guide lists what to test.
- Q: Transparent backgrounds? | Options: generate on chroma key and cut out / ask the model for transparency | Chose: chroma key #00ff66, because Gemini image output has no alpha (from memory, unverified).
- Q: Crow outline colour? | Options: tin-light outline as in the Cast preview / ink outline like everything else | Chose: tin-light, to follow the design system, so it reads on the dark sky.
- Q: Formats? | Options: PNG small and WebP large / all PNG / all WebP | Chose: PNG up to 128pt, WebP above, 3x file under 150 KB.
- Q: Role art subjects (13) and twist characters (7)? | Options: my ideas / wait for the Mafia and Murubbi owners | Chose: my ideas, as suggestions only; owners can change them.
- Q: GEMINI_API_KEY missing again on run 2 | Options: add it to the routine's environment secrets / skip images | Chose: stop with Status: blocked; no images generated. Add the key to the environment and re-run.
