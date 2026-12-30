# Artist
Status: blocked
Now: Blocked: Gemini API returns 429 (free-tier quota) for gemini-3-pro-image; billing must be enabled on the key's project. No images generated.

## Progress
- [x] Read AGENTS.md, DECISIONS.md, docs README, design system, PRD, specs, previews
- [x] Wrote docs/design/art/Tamasha Art Style Guide - v1.md (world, rules, palette, people, cast, era objects, seasons, content rules, asset list, prompt templates, approval workflow)
- [x] Test images skipped: GEMINI_API_KEY not set
- [ ] Product manager to approve the guide and confirm the Gemini model id against Google's docs

## Questions for the product manager
- Q: Gemini API rejects image generation (run 3) | Options: enable billing on the Google AI Studio project of the key / supply a key from a billed project / switch to a free-tier model | Chose: stop with Status: blocked. The key is accepted and the models list shows `gemini-3-pro-image` (also `gemini-3-pro-image-preview`, `gemini-3.1-flash-image`, `gemini-2.5-flash-image`), so the id is confirmed against the live API (ai.google.dev docs were still unreachable). Every generateContent call (6 of 6) failed with HTTP 429: "You exceeded your current quota, please check your plan and billing details. ... Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests / generate_content_free_tier_input_token_count". Fix: enable billing, then re-run.
- Q: Which Gemini image model id and API? | Options: gemini-3-pro-image (Nano Banana Pro) / gemini-3.1-flash-image (Nano Banana 2) / gemini-nano-banana-3 | Chose: gemini-3-pro-image, matching the PRD name "Nano Banana Pro". Search results (not the docs pages themselves) also list newer models; ai.google.dev was blocked in this session so the id and request shape are unverified. Allow ai.google.dev and re-check.
- Q: Test images? | Options: skip / generate | Chose: skip, GEMINI_API_KEY was not set. Section 12 of the guide lists what to test.
- Q: Transparent backgrounds? | Options: generate on chroma key and cut out / ask the model for transparency | Chose: chroma key #00ff66, because Gemini image output has no alpha (from memory, unverified).
- Q: Crow outline colour? | Options: tin-light outline as in the Cast preview / ink outline like everything else | Chose: tin-light, to follow the design system, so it reads on the dark sky.
- Q: Formats? | Options: PNG small and WebP large / all PNG / all WebP | Chose: PNG up to 128pt, WebP above, 3x file under 150 KB.
- Q: Role art subjects (13) and twist characters (7)? | Options: my ideas / wait for the Mafia and Murubbi owners | Chose: my ideas, as suggestions only; owners can change them.
- Q: GEMINI_API_KEY missing again on run 2 | Options: add it to the routine's environment secrets / skip images | Chose: stop with Status: blocked; no images generated. Add the key to the environment and re-run.
