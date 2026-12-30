# Tamasha Art Style Guide - v1

Every image in Tamasha is made with Gemini Nano Banana Pro, checked against this guide, and approved by a person (PRD, "Technical requirements"). This guide makes the images look like one world: a Dhaka rooftop and wall during load-shedding, drawn like a sticker book.

Sources, in order of authority: [DECISIONS.md](../../DECISIONS.md), the [Design System v1](../Tamasha%20Design%20System%20-%20v1.md), the component previews in `docs/design/design-system/components/*/preview.html` (the crow and cat in `Cast`, objects in `Objects`) and the home mock `docs/design/mocks/Tamasha theme directions - Home - alive.html`. Where an image and the home mock disagree, the mock wins.

Status: v1, written without test images (see "Test images" at the end). Frozen once merged; changes go in a v2 file (see docs/README.md).

## 1. The world

A rooftop and a plaster wall in a Dhaka para at night, the current just gone. Purple brick, a navy sky, a few warm bulbs and a candle flame as the only light. Paper, marigold and sindoor things stuck on the wall like stickers. A crow watches from a wire; a street cat naps on a ledge.

Mood: warm, cheeky, close. Never scary, never gloomy, never gritty. Load-shedding is cosy, not a disaster.

## 2. Drawing rules (every image)

| Rule | Exact value |
| --- | --- |
| Fills | Flat. One solid colour per shape. No gradients, except light itself (a flame, a bulb glow, current returning) |
| Outline | Ink `#0d0b14`. 2.5px on a 100px-tall object (about 2.5% of the object's height); 1.5-2px on inner detail. Same width all the way round: no tapering brush lines. Rounded joins and caps |
| Smallest detail | Nothing thinner than the inner-detail line (about 1.5%). Nothing that vanishes at 96px wide |
| Depth | Hard drop: an offset copy of the shape in ink, no blur. Large cards 7px per 300px of art, small objects 4px per 100px, down and to the right. Overlap shapes for depth |
| Shadows | Never soft, never blurred, never ambient occlusion, never glow except real light sources |
| Texture | Drawn, not photographic: brick lines, halftone dots, wood grain, torn paper edges, tape, creases. Each texture is flat shapes or line work |
| Corners | Rounded and friendly on objects. Organic, slightly wobbly edges on paper and plaster |
| Tilt | Stickers and cards tilt 1 degree or less, unless a torn or stuck-on look needs more |
| Perspective | Flat, front-on or a slight three-quarter. No deep perspective, no photo lighting, no 3D render look |
| Air | At least 48px of bare space between scene objects at 1x (design system "Space"). Images hold one subject, not a collage |
| Background | Subject on a flat chroma key (section 8), cut out afterwards. No scene behind it unless the asset is a scene |

Each object gets three things (design system "Objects"): a **silhouette** you could name in black, a **material detail** (grain, knobs, stitching) and a **story detail** showing someone uses it (lace cover on the TV, a pencil in the cassette, one torn strip on a calendar).

## 3. Palette

Use only these. Hex values come from `docs/design/design-system/tokens.json`. Art is drawn for the **Load-shedding** (`blackout`) theme by default; "Current ashche" values are given where they differ, for scenery that must work in both.

| Token | Hex | Used for in art |
| --- | --- | --- |
| ink | `#0d0b14` | Every outline and hard drop |
| night | `#161d45` (current `#2b3a7a`) | Sky |
| wall | `#2c2145` (current `#46356b`) | Plaster and brick body |
| brick | `#35284f` (current `#523f7a`) | Lightest brick; use three close shades around it |
| sky-far | `#27306a` | Far rooftops |
| sky-near | `#0f1231` | Near rooftops |
| paper | `#f3e7c9` | Cards, posters, chalk, bubbles |
| paper-bright | `#ffffff` | Small highlights only, text on sindoor |
| marigold | `#ffb21e` | Flame, bulbs, the lead accent |
| marigold-deep | `#e8960f` | Shaded side of marigold paper |
| sindoor | `#c92c41` | Mafia, danger, headlines. One large block per image |
| teal | `#17a398` | Good, ready, safe things |
| pink | `#e8558c` | Kites, pencils, charms, party accents |
| cat | `#ff9a3c` | The street cat only. Nothing else is this orange |
| wood | `#9a5a36` | Shelves, counters, TV cabinet |
| terracotta | `#c9603f` | Shop front, bricks |
| tin | `#4a5cab` | Shutters |
| tin-light | `#8e99d6` | Tin highlights and the crow's outline |
| glass | `#8ed6d0` | Screens, jars |

Rules:
- At most one large sindoor block and one large marigold block per image (besides the game cards, which are defined by their own colours).
- Marigold leads, sindoor starts and warns, teal confirms, pink decorates.
- A tint, shade or highlight is allowed only if it is one step from a token (for example the cat's stripe `#c9601c`, the crow's beak `#6e6880`). Write such colours into the prompt as hex.
- Nano Banana Pro drifts on colour. Name every hex in the prompt and check the result with a colour picker before approval (section 9).

## 4. People: silhouettes, not faces

- People are **ink silhouettes with cut-out details**: a flat ink shape with a few paper or marigold cut-outs (a topi, a lungi pattern, glasses, a bun, a stick, a lantern). Think poster cut-out, not portrait.
- **No cartoon faces.** No eyes, noses or mouths on people. A cut-out of glasses or a moustache is fine; it is a prop, not a face.
- Bodies are plain and friendly. Never exaggerate size, shape, skin, teeth, hair or age for a laugh. Never caricature a group.
- No real person's likeness, no celebrity pose, no recognisable public figure.
- Skin tone is never shown because the people are silhouettes. Do not recolour a silhouette to hint at an ethnicity, religion or class.
- Clothing is everyday and respectful: punjabi, saree, lungi, school uniform, cap, shawl. Not costume or mockery. Religious dress is never the joke.
- Teasing lives in the **situation** (the nosy elder peeking, the friend who is late), never in the body or background of a person.

## 5. The crow and the street cat

Two recurring characters (design system "Cast"). They are the only animals with faces.

**The crow ("Crow Mia")** hosts: tips, teasing, toasts, loading.
- Body: ink `#05060f` fill, outline in tin-light `#8e99d6` at 1.6px on the 100px character (it must read against the dark sky). Inner wing patch `#1b2050`. Beak `#6e6880`, with its own ink-grey fill.
- Eye: one marigold `#ffb21e` (or paper) round eye with an ink pupil. One eye is visible. No eyebrows, no mouth.
- Perched on a real edge (wire, ledge, antenna) with feet curled round it. Never floating.
- One crow per image. The crow never insults looks or background.

**The street cat** is indifferent: idle, sleeping, offline, "nothing here yet".
- Body: cat orange `#ff9a3c`, ink outline 2.5px, stripes `#c9601c`, inner detail line 1.6px.
- Face is minimal: closed-eye arcs and whiskers only. No open staring eyes, no smile.
- Naps on edges and counters. Tail is a separate shape (it is animated in code), drawn with a thick ink stroke and a thinner orange stroke on top.
- One cat per image.

Cast poses are listed in section 7. Every pose keeps the same body proportions and palette, so generate each pose with the previous approved one as a reference image.

## 6. Era objects, seasons, culture

**Era objects replace generic icons.** Daily life first (rickshaw, tong, to-let sign, coaching posters, gully cricket), then 90s, 2000s and 2010s things people remember: wooden TV with a lace cover, cassette with a pencil, brick phone with a charm, cha glass, hand fan, kerosene lamp, coil, kite, ferris wheel, clothesline, a plastic chair, a CNG, a school bag.
- Hint at what people remember. Never copy a show's characters, a brand's logo or label, a packaging design or song lyrics. Generic is the rule: "a cassette", not a named label; "a cola bottle with no label", not a brand.
- One joke per object.
- Text inside art is not drawn by the model (section 8).

**Seasons** change decorations only, never control colours or layout. Follow the calendar; Eid follows the lunar date.

| Season | Decoration |
| --- | --- |
| পৌষ (winter) | Kites in pink, marigold and teal, a shawl on the line |
| বর্ষা (rain) | Slanted rain lines in tin-light, wet-brick darker shades, an umbrella |
| বৈশাখ | Alpona patterns on the wall in paper, a hand fan, a paper garland |
| ঈদ | Crescent and star lanterns in marigold, small bunting |

Season pieces are separate assets (section 7) so the app can show or hide them. No religious joke is ever made with a season piece.

## 7. Avoid

From the design system, plus content rules:
- Soft gradient washes, blurred glows, emoji as art, icon-font clip art, dense collage with no air, confetti as decoration, photographic textures, 3D or glossy looks, text rendered by the model, stock-looking "AI sheen".
- Faces on people, caricature, exaggerated bodies, gore, weapons pointed at anyone, blood. (Mafia is a party game: a crossed-out sheet, a rolled newspaper and a toy pistol shape are fine; realistic firearms are not.)
- Anything a person would have to explain away in a family dawat.

## 8. Content rules (PRD, "Content and privacy rules")

- **Original work only.** No copying of a TV or film character, a brand, a logo, a mascot, a film still, a poster or a song. No "in the style of" a named living artist, studio or show in prompts.
- No politics (no party flags, leaders, slogans), no religion jokes, no slurs, no body shaming. Religious objects such as lanterns appear only as warm decoration, never as a joke.
- Images follow the Family friendly rules: the built-in art must be safe with the switch **on**. Mature-only art is not made for launch. Anything meant only for the switch-off state needs a note from the product manager first.
- No real people, no real places that are recognisable private property, no real product packaging.
- No selfies or photos of real people are ever used as art (selfies never leave the phones, PRD).
- No hidden or visible watermark text, signature or "AI" badges added by us. The model embeds its own invisible SynthID watermark; leave it in place.
- Text that must appear on a poster or sign is **not generated**. Leave blank paper, a blank sign or a clean label area, and set the Bangla and English text in code from `LocalizedText`, so the language switch works. In Bangla copy a game is গেম, never খেলা.
- Voice for any caption in the prompt log or alt text: cheeky best friend, teases the play, never looks or background.
- Record in the prompt log (section 11) that the image is original, and which reference images (if any) were used. Reference images must be our own approved art.

## 9. Asset list for launch

All paths are under `apps/mobile/assets/art/`. Sizes are the **logical size in React Native points** at 1x; 2x and 3x are exact multiples. Artwork is drawn at a master size of 3x or more and downscaled, never upscaled.

### Format and files

- Transparent background, always, except full scenes. Gemini image models do not return transparency, so every subject is generated on a **flat chroma key** (`#00ff66` green, which is not in the palette) and cut out afterwards; check edges for green fringe and clean them before export.
- **PNG** for images up to 128pt on the long side. **WebP** (lossy, quality 90, alpha kept) above that, to keep the APK small. If an edge looks soft in WebP, use lossless.
- Three files per asset: `name.webp`, `name@2x.webp`, `name@3x.webp` (or `.png`). React Native picks the right one when the code does `require('.../name.webp')`.
- Budget: any single 3x file under 150 KB; the whole `art/` folder under 6 MB at launch. The app runs on low-cost Android phones.
- Masters (large PNG with the key still in) are **not** committed to `apps/mobile/assets`. They live in `docs/design/art/masters/` only when small enough to review (under 1 MB each); otherwise only the approved cut-outs are committed.

### Naming and folders

- Lower-case kebab-case English, no spaces, no Bangla in file names, no version numbers (git is the version).
- Pattern: `<group>/<subject>[-<variant>].<ext>`, with `@2x` and `@3x` suffixes. Examples: `cast/crow-perched.png`, `games/mafia-card.webp`, `mafia/roles/doctor.webp`.
- Folders: `games/`, `cast/`, `objects/`, `seasons/`, `mafia/roles/`, `mafia/misc/`, `murubbi/twists/`, `ashtesi/` (later).
- A manifest `apps/mobile/assets/art/ART.md` (one line per asset: file, prompt id, approved by, date) lives beside the images. It is the record that every image was approved.

### Games (card art, bottom right of the GameCard)

| Asset | Size (1x) | Format | Subject idea (original) |
| --- | --- | --- | --- |
| `games/ashtesi-card` | 160 x 160 | WebP | A ringing brick phone with a charm, a rickshaw wheel peeking behind it. Late One energy |
| `games/murubbi-card` | 160 x 160 | WebP | An elder in ink silhouette cupping a hand to an ear behind a lace curtain, a speech bubble blank |
| `games/mafia-card` | 160 x 160 | WebP | A rolled para newspaper and a hat on a tea stall bench, one candle |

A card art asset must also work on cream, marigold and sindoor card fills; keep an ink outline all round and the drop. Large "today's pick" card uses the 3x file.

### Cast (crow and street cat)

| Asset | Size (1x) | Format |
| --- | --- | --- |
| `cast/crow-perched` (idle on a wire) | 96 x 72 | PNG |
| `cast/crow-talking` (beak open, for bubbles) | 96 x 72 | PNG |
| `cast/crow-flying` (entrance, wings up) | 120 x 90 | PNG |
| `cast/crow-peek` (half body over an edge) | 96 x 60 | PNG |
| `cast/cat-sitting` (idle) | 96 x 56 | PNG |
| `cast/cat-sleeping` (offline, empty) | 96 x 48 | PNG |
| `cast/cat-stretch` (waking up) | 96 x 56 | PNG |
| `cast/cat-tail` (tail only, separate shape for animation) | 40 x 40 | PNG |

### Objects (era objects, used as icons)

Each is 64 x 64 at 1x, PNG, with the silhouette, material detail and story detail described in section 2.

`objects/tv`, `objects/cassette`, `objects/phone`, `objects/cha-glass`, `objects/coil`, `objects/hand-fan`, `objects/kerosene-lamp`, `objects/newspaper`, `objects/kite`, `objects/to-let-sign`, `objects/plastic-chair`, `objects/cricket-bat`.

### Seasons

PNG, 96 x 96 or 160 x 48 for strips: `seasons/poush-kite`, `seasons/borsha-umbrella`, `seasons/boishakh-alpona-strip`, `seasons/eid-lantern`.

### Mafia role card art (13 stage 1 roles)

Size 120 x 120 at 1x, WebP, one per role. Bangla names are from the Mafia spec, "Roles - Names". Every card uses the same frame, so the art must not give a role away by position, colour or glow before it is held (spec: "Every card uses the same screen, colour and glow until it is held"). Team colour appears only on the revealed card, as the fill of the background shape behind the art: Town teal, Mafia sindoor, Third Party marigold (ink outline in all cases).

| File | English | Bangla | Team | Subject idea (silhouette + one prop) |
| --- | --- | --- | --- | --- |
| `mafia/roles/vanilla-townie` | Vanilla Townie | পাবলিক | Town | Plain silhouette holding a cha glass |
| `mafia/roles/doctor` | Doctor | ডাক্তার | Town | Silhouette with a stethoscope cut-out and a small bag |
| `mafia/roles/detective` | Detective | গোয়েন্দা | Town | Silhouette with a magnifying glass, collar up |
| `mafia/roles/vigilante` | Vigilante | হিরো | Town | Silhouette with a gamchha tied as a cape, a cricket bat |
| `mafia/roles/lookout` | Lookout | নাইট গার্ড | Town | Silhouette with a torch and a whistle, on a stool |
| `mafia/roles/proxy` | Proxy | বলির পাঁঠা | Town | A silhouette with a flower garland and a startled goat-shaped paper tag. Playful, not mocking |
| `mafia/roles/bulletproof` | Bulletproof | কৈ মাছ | Town | A tough koi fish in a flat shield shape, one scale pattern |
| `mafia/roles/mayor` | Mayor | চেয়ারম্যান | Town | Silhouette with a sash and a rubber stamp. No party symbol, no flag |
| `mafia/roles/godfather` | Godfather | বড় ভাই | Mafia | Silhouette in a shawl, a toothpick, a raised cha glass |
| `mafia/roles/goon` | Goon | চ্যালা | Mafia | Silhouette carrying a stick of sugarcane, hurrying |
| `mafia/roles/chatterbox` | Chatterbox | গল্পবাজ | Mafia | Silhouette with a big blank speech bubble |
| `mafia/roles/framer` | Framer | এডিটর | Mafia | Silhouette with scissors and a half-cut paper photo with no real face (blank shape) |
| `mafia/roles/jester` | Jester | নাটকবাজ | Third Party | Silhouette in a theatre mask held as a cut-out prop and a paper crown |

Other Mafia art (not role cards): `mafia/misc/card-back` (120 x 120, the shared hidden-card face), `mafia/misc/newspaper-header` (blank masthead strip, 320 x 80, text set in code).

### Murubbi Shune Felbe twist characters

Each twist bursts in as a character (spec: "Twist entrance"). 160 x 160 at 1x, WebP, silhouettes with cut-out props. Names from the Murubbi spec, "Twists".

| File | Twist | Subject idea |
| --- | --- | --- |
| `murubbi/twists/murubbi-ashche` | Murubbi Ashche! | Elder silhouette with a walking stick and a cough puff, in a doorway |
| `murubbi/twists/pasher-basar-aunty` | Pasher Basar Aunty | Silhouette leaning out of a window with a paper fan, a curious tilt |
| `murubbi/twists/current-gese` | Current Gese | A dark bulb with a dead filament and a lit candle, no character |
| `murubbi/twists/mehman-ashche` | Mehman Ashche | A group of three silhouettes at a door with a tray of sweets |
| `murubbi/twists/choto-bhai` | Choto Bhai | Small silhouette on tiptoes pointing, a card in hand |
| `murubbi/twists/bua` | Bua | Silhouette with a broom and a duster, brisk |
| `murubbi/twists/rishta-uncle` | Rishta Uncle | Silhouette with a folder and a wedding-card envelope, a paper tag on the folder (blank, text set in code) |

These are teasing the situation, not the person. Never tie a twist character to a real group, a religion, a region or a body type.

## 10. Prompt templates for Nano Banana Pro

### Model and API (recorded from search, to be re-checked)

| Item | Value |
| --- | --- |
| Product name | Nano Banana Pro = Gemini 3 Pro Image |
| Model id | `gemini-3-pro-image` (stable). The earlier preview id `gemini-3-pro-image-preview` is the older name |
| Where documented | Gemini API model page `https://ai.google.dev/gemini-api/docs/models/gemini-3-pro-image`, image generation guide `https://ai.google.dev/gemini-api/docs/image-generation`, Google Cloud page `https://docs.cloud.google.com/gemini/platform/models/gemini/3-pro-image` |
| Status per Google Cloud | GA, released 28 May 2026, retirement not earlier than 28 May 2027 |
| Inputs | Up to 14 reference images (about 5 for character consistency) |
| Price quoted | About US$0.134 per image at 1K and 2K, US$0.24 at 4K |
| Newer models | Search results also list Nano Banana 2 (`gemini-3.1-flash-image`) and Nano Banana 3 (`gemini-nano-banana-3`). The PRD names Nano Banana Pro, so this guide stays on `gemini-3-pro-image`. The product manager decides whether to move |

**Caveat: unverified.** The writer of this guide could not open the Google docs pages (the session blocked `ai.google.dev`; see Questions). The model id and facts above come from search result summaries of those pages, not from reading the pages. Before the first real generation, open the model page and confirm the id, the retirement date and the request format below.

### Request shape (from memory of the Gemini API; verify)

`POST https://generativelanguage.googleapis.com/v1beta/models/gemini-3-pro-image:generateContent`, header `x-goog-api-key: $GEMINI_API_KEY`, body with `contents[].parts[]` holding the prompt text (and optional `inlineData` reference images), and `generationConfig` with `responseModalities: ["TEXT","IMAGE"]` and `imageConfig` holding an `aspectRatio` such as `"1:1"` and an `imageSize` such as `"2K"`. The image comes back as base64 `inlineData` in the response parts. The key is read from the environment, never written to a file or a log. Use the official `@google/genai` SDK if you prefer; its call is `ai.models.generateContent({ model: "gemini-3-pro-image", contents, config })`.

### The two blocks

Every prompt is the **style block** (fixed, copied exactly) plus a **subject block** (what changes). Never edit the style block in one prompt only; change it in a new version of this guide.

**Style block (fixed):**

```
Flat sticker-book illustration of a Bangladeshi Dhaka street scene object, made for a mobile party game.
Flat solid fills only, no gradients, no blur, no soft shadows, no 3D, no photo realism, no glow except a real flame or bulb.
Every shape has the same thick ink outline in #0d0b14, even width, rounded corners, outline about 2.5 percent of the object's height; inner detail lines about 1.5 percent.
Depth comes only from a hard offset drop shape in #0d0b14, down and to the right, no blur, plus overlapping shapes.
Texture is drawn with flat line work: brick lines, halftone dots, wood grain, torn paper edges, tape, creases.
Palette only: ink #0d0b14, night #161d45, wall #2c2145, brick #35284f, paper #f3e7c9, marigold #ffb21e, marigold deep #e8960f, sindoor #c92c41, teal #17a398, pink #e8558c, cat orange #ff9a3c, wood #9a5a36, terracotta #c9603f, tin #4a5cab, tin light #8e99d6, glass #8ed6d0.
People are flat ink silhouettes with cut-out details, never faces, no eyes, no nose, no mouth.
Original design. No brand, logo, character, show, film or song reference. No text, letters, numbers or signs with writing: leave blank paper for text.
Warm, cheeky, family friendly mood. Load-shedding evening, cosy.
Subject isolated and centred on a flat pure #00ff66 background, filling about 80 percent of the frame, with clear space around it.
```

**Subject block (per image):**

```
SUBJECT: <what it is, one sentence>
SILHOUETTE: <the shape you could name in black>
MATERIAL DETAIL: <one inner material detail>
STORY DETAIL: <one thing showing someone uses it>
COLOURS: <which palette hex values lead, at most one large sindoor and one large marigold block>
POSE / VIEW: <view and pose>
ASPECT: <1:1 or other>
```

**Negative block (append to every prompt):**

```
Avoid: gradients, soft shadows, 3D render, photo, text, watermark, signature, faces on people, realistic guns, logos, brand packaging, flags, political symbols, religious jokes, caricature, clutter, more than one subject.
```

For poses of the cast, attach the approved crow or cat image as a reference and add: `Keep the same character, proportions, outline and colours as the reference image. Change only the pose.`

### Worked example 1: game card art, Ashtesi, Rastay

```
[Style block]
SUBJECT: A ringing brick-style mobile phone with a swinging charm, with half a rickshaw wheel peeking out behind it.
SILHOUETTE: A chunky rectangle phone with rounded corners and a short antenna, rickshaw wheel as a spoked circle behind.
MATERIAL DETAIL: Rubbery keypad drawn as a grid of flat paper-coloured rounded squares; scratch marks as short ink lines on the casing.
STORY DETAIL: A pink bead charm on a string swinging, and three small curved ring lines beside the phone to show it is ringing.
COLOURS: marigold #ffb21e as the one large block (phone casing), glass #8ed6d0 for the screen, pink #e8558c for the charm, wheel in tin #4a5cab, paper #f3e7c9 keypad.
POSE / VIEW: Slightly tilted 1 degree, front view, phone upright.
ASPECT: 1:1
[Negative block]
```

### Worked example 2: the crow, perched pose

```
[Style block]
SUBJECT: The crow host character perched on a thin electric wire, looking to the left.
SILHOUETTE: A round-chested crow with a long pointed beak, a fan tail and thin legs curled over a wire.
MATERIAL DETAIL: One inner wing patch in #1b2050; feather tips drawn as three small flat notches on the tail.
STORY DETAIL: A tiny paper kite string tied round one foot, as if it stole it.
COLOURS: body fill #05060f, outline in tin light #8e99d6 (exception: use tin light for the outline instead of ink, so the crow reads on a dark sky), beak #6e6880, one round marigold #ffb21e eye with an ink pupil, wire in ink.
POSE / VIEW: Side view, standing, head slightly tilted, beak closed. One eye visible, no mouth, no eyebrow.
ASPECT: 4:3
[Negative block]
```

(The crow is the one case where the style block's ink outline is replaced by tin light; the prompt says so explicitly.)

### Worked example 3: Mafia role card, Doctor

```
[Style block]
SUBJECT: The Doctor role for a party game card: a flat ink silhouette of a para doctor carrying a small medicine bag.
SILHOUETTE: A standing figure in a long coat, bag in one hand, seen from the front, no face.
MATERIAL DETAIL: Cut-out stethoscope in paper #f3e7c9 hanging round the neck; stitched seam lines on the bag as short dashes.
STORY DETAIL: A tiny teal medicine bottle sticking out of the pocket, and a torn paper prescription strip tucked in the bag.
COLOURS: silhouette in ink #0d0b14, cut-outs in paper #f3e7c9 and teal #17a398 (one small teal accent), bag in wood #9a5a36.
POSE / VIEW: Front view, standing straight, 1 degree tilt, square composition. Do not add a team background colour: the app adds it when the card is revealed.
ASPECT: 1:1
[Negative block]
```

## 11. Approval workflow

Nothing ships unapproved.

1. **Generate** with the templates above. Keep every attempt's prompt (style block version, subject block, negative block, model id, date, aspect, size, reference images) in `docs/design/art/prompt-log.md`. Never log the API key or paste it anywhere.
2. **Self-check** against this guide before showing anyone: palette (colour-pick the hex values), outline even and ink, no gradients or soft shadows, no faces on people, no text, no brand or logo, no flags or political or religious jokes, no body jokes, silhouette readable at 96px wide, one subject, 48px of air. Fix with a new prompt or a manual touch-up; do not hand-draw over a rejected look to hide it.
3. **Prepare** the cut-out (remove the key colour, check edges) and export 1x, 2x and 3x in the format and sizes of section 9.
4. **Open a pull request** to `main`, branch `docs/art-<topic>` (art lives with the docs area until the product manager says otherwise). The PR description lists each image, its prompt id, a contact sheet (all new images on one page next to the previous approved ones), the self-check ticked, and any reference images used. Images in the PR are not yet in `apps/mobile/assets/art`, they are in `docs/design/art/pending/`.
5. **The product manager approves** each image by name in the PR (a review comment, a checked box or a reply). Anything not named is not approved. A rejected image gets a reason; the prompt log keeps it.
6. **Move** approved files into `apps/mobile/assets/art/<group>/` in a second commit and add their lines to `ART.md` with the approver and date. Only this commit adds art to the app. The Core owner (product manager) owns `apps/mobile`.
7. **Never** merge generated art that lacks a PR approval, even for a temporary placeholder. Placeholders are drawn from tokens in code, not generated.
8. **Revisions** to an approved image repeat the whole flow; the old file is replaced, not edited in place without a PR.

## 12. Test images

Not made in this version. The environment variable `GEMINI_API_KEY` was not set when the guide was written, so no test images were generated and no style drift has been measured. First job for whoever has a key: generate the six tests (three game cards, crow, cat, one Mafia role card) with the templates in section 10, save them in `docs/design/art/tests/`, record any drift here in a v2 (likely areas: model adding gradients or soft shadows, drawing text, giving people faces, drifting off the palette hex values, uneven outline widths, a non-flat background).
