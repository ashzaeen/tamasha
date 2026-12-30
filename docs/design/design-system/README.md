# Tamasha

A Dhaka rooftop and wall during load-shedding, drawn like a sticker book. The home screen is the source of truth; every other screen borrows its method.

## The idea
1. **It is a place, not a menu.** Screens are spots in one neighbourhood: rooftop, wall, shelf, corner shop.
2. **Objects do the work of icons.** A coil is a timer, a cha glass is a player, a shop sign is a room code.
3. **Everything answers back.** If it looks touchable, it reacts with movement or a line.
4. **Lush art, calm controls.** Detail lives in scenery. Buttons and text stay plain and big.

## How a screen is built
Back to front:
1. Ground: `night` sky or `wall` brick.
2. Distance: stars, moon, ferris wheel, far then near rooftops.
3. Middle: wires, bulbs, clothesline, ledge.
4. Content: cream, marigold or sindoor cards.
5. Characters: the crow and the cat, perched on real edges.
6. Weather and light: rain, season pieces, load-shedding dark.

Arrival screens use all six. Working screens (turns, voting, typing) use 1, 4 and 5 only.

## Drawing rules
- Flat fills with an `ink` outline: 3px on controls, 2.5px on art, 1.5-2px on inner detail.
- Depth comes from hard drops and overlap, not soft shadows. Gradients are only for light (flame, current returning).
- Texture is drawn: bricks, halftone dots, wood grain, torn edges, tape, creases.
- Each object gets a silhouette, a material detail and a story detail (lace cover, pencil in the cassette, one torn tear-off strip).
- Cartoon faces stay rare. People on posters are ink silhouettes with cut-out details.
- Rounded, friendly corners; organic edges on paper and plaster.

## Colour
Night and purple brick make the dark base. `paper` carries reading. `marigold` leads, `sindoor` starts and warns, `teal` confirms, `pink` decorates. Use at most one large sindoor and one large marigold block in a view besides the game cards.

## Type and language

- In Bangla copy, a game is always গেম, never খেলা. The verb (খেলো, খেলবা) is fine.
Anek Bangla 800 for names, signs and keys. Hind Siliguri 700 for lines and labels. Bangla leads; Banglish supports. Nothing under 12px for anything that must be read; tiny poster print is decoration only.

## Two languages
A **বাং | EN** switch sits under the top keys on home and is remembered. It changes every word on every screen: titles, posters, signs, toasts and the drawn text inside art.
- Keep labels plain and put new jokes in character lines. Lean on the white lie, the nosy elder, the friend who is always late. Keep it short.
- Keep the culture: adda, lungi, manja, bhokatta, gully cricket, to-let, coaching "Sir", Crow Mia.
- English sets its own type size where a word runs wider (logo 48px against 66px). Check every component in both.

| Bangla | English |
| --- | --- |
| আসতেছি রাস্তায় | On My Way! |
| মুরুব্বি শুনে ফেলবে | Uncle Heard That |
| এখানে পোস্টার লাগাবেন না | NO POSTERS |
| ব্যাচেলর নিষেধ | No bachelors |
| বাকি চাহিয়া লজ্জা দিবেন না | No baki. Not even for your dulabhai |
| যাহ! কারেন্ট গেল। | Ugh! Current's gone. |

## Space
Screen edge 18px. Cards 12-24px apart. **Scene objects need at least 48px of bare wall between them**, and a character needs its own perch with nothing crowding it. When a row feels tight, add height and scroll.

## Motion
Ambient and slow: wheel 40s a turn, bulbs 2.3s, tail 3.2s. Press: sink 5px. Events: load-shedding (dim to a warm pool of light, about 5s), current returns (confetti once). Respect reduced motion: no loops, no random blackout.

## Voice
A cheeky best friend. Tease the play, never looks or background. Short.
- Hello: "আড্ডা জমুক। কে কে আছো?"
- Late: "রাত জেগে আড্ডা? ঘুমাবা না?"
- Error: "যাহ! কারেন্ট গেল। আবার try করো।"
- Locked: "দোকান এখনো খুলে নাই।"
- Destructive actions stay plain: "সব স্কোর মুছে যাবে। মুছবা?"

## Culture
Daily life first (rickshaw, tong, to-let, coaching posters, gully cricket), then 90s, 2000s and 2010s objects. Hint at things people remember; never copy a show's characters, a brand's logo or song lyrics. One joke per object.

## Seasons
পৌষ kites, বর্ষা rain, বৈশাখ alpona, ঈদ crescent and star lanterns. A season changes decorations only, never control colours or layout. Follow the calendar; Eid follows the lunar date.

## Screen patterns (proposed)
| Screen | Scene | Main parts |
| --- | --- | --- |
| Home | sky, wall, shelf, shop | GameCard, SpeechBubble, Shelf, ShuttedShop |
| Lobby | sky | ShopSign, PlayerCups, one Start key |
| Turn or round | wall | CoilTimer, one card, crow |
| Secret reveal | wall, dimmed | Sheet, "hold to see" key, no scenery that distracts |
| Voting | wall | PlayerCups as choices, Verdicts |
| Results | current returns | Verdicts, ScoreBoard |
| Settings | wall | Controls (family mode lives here) |
| Packs | shop | ShopSign, Shelf, shutter for locked |
| Empty, offline, loading | shop or cat | cat asleep, one line |

## Access
Tap targets 44px or more. State is shown by position or words as well as colour. Scenery is hidden from screen readers; tappable scenery has a label. Check small text on red and marigold outdoors.

## Avoid
Soft gradient washes, emoji as art, dense collage with no air, icon-font clip art, several competing buttons, confetti as decoration.

## Status
Concept components drawn in HTML and SVG from the home mock. No app code yet. Screens other than home are proposals.
