# Tamasha - Product Requirements Document

Tamasha is a free Android app of Bangladesh-themed party games for people hanging out in the same room. It launches with three games built in. One-phone games work without internet. It is needed for players to join on their own phones, to download packs and to upload data and custom content.

## Goals

- Get a group playing within a minute of opening the app.
- Make games that feel unmistakably Bangladeshi.
- Start conversation and laughter, not silent screen time.
- Keep it free at launch and cheap to run, using managed cloud services for uploads.

## Audience

- Friends at adda, dorms, trips and dawats in Bangladesh
- Bangladeshi friend and student groups abroad
- Families with mixed ages, using the Family friendly switch

## Design principles

1. **The phone starts the fun, then gets out of the way.**
2. **One host installs.** Others join with a browser when a game needs their phones.
3. **Rules take under 30 seconds to learn.**
4. **No sign-up, no AI features, and one-phone games work offline.**
5. **Yours to customize.**
6. **Ready to expand.** If Tamasha hits, it can grow to new countries and audiences without a rebuild. Bangladesh lives in the content, not the engine.
7. **Cheeky, but compliant.** Push mature humor as far as Google Play’s rules allow, because the games have to stay fun. Never cross into content that breaks them.

## Launch scope

| Game | Players | How it is played | Core skill |
| --- | --- | --- | --- |
| Ashtesi, Rastay | 4-10 | One phone | Lying on the spot |
| Murubbi Shune Felbe | 3-10 | Own phones (TV optional) or one phone | Being funny |
| Para Mafia (working title) | 5-20 | One phone or everyone’s phones | Deduction |

**In scope:** the three games, custom content, sound effects, Bangla and English interface text.

**Out of scope:** online play across different places, accounts, chat outside a game, AI features, ads, purchases, tip links and an iOS app.

## Core app flow

1. The home screen shows three game cards, each with player count and setup type. It also has a Family friendly switch, on by default. Turning it off unlocks more mature content in games and packs.
2. The host picks a game and enters player names. Names are remembered for the next game.
3. A three-card tutorial appears the first time, and can be skipped.
4. Players play rounds, with a scoreboard between them.
5. The end screen gives funny titles and offers a rematch or another game.

## Customization

Every game, current and future, lets players add their own content.

| Game | What players can create |
| --- | --- |
| Ashtesi, Rastay | Situations, secret words, power cards, dares and recorded sounds |
| Murubbi Shune Felbe | Prompt cards and answer cards |
| Para Mafia | Role cards with their own name, art or photo, description, team and power, plus narration lines and bulletins |

- **Must:** create, edit and delete custom content, and choose whether to mix it with the built-in deck or play it alone.
- **Must:** custom Mafia roles use a ready-made power or a free-text one. Free-text powers work only in games with a human host, who enforces them.
- **Should:** share a custom pack with friends as a file or QR code. Sharing custom Mafia cards is a must for the first version.
- Custom content is saved on the device and uploaded to our servers. The Family friendly switch filters built-in content and packs, not players’ own cards.

## User-created content

- **Must:** upload everything players create and save, including cards, situations, roles, photos and recordings, to our servers. If offline, upload when internet returns. Player selfies are the exception: they stay on the phones in the room, are deleted after the game and are never uploaded.
- **Must:** before the first save, show this notice with an “Agree and save” button: “Creations you save are uploaded to Tamasha, and we may review and use them in future games. Published ones may stay even if you ask us to delete your content.”
- **Must:** the Terms of Service give us a non-exclusive, royalty-free license. Players keep ownership.
- **Must:** nothing appears in the app for others until a person has reviewed it and removed names and personal details.
- **Must:** players can request deletion in settings. We delete their content, keeping only what the law requires or what is needed to handle abuse. Content already published in a pack may stay, as the Terms of Service and the notice say.

## Downloadable games and packs

The app stays lean: three games come built in, and players download anything extra only if they want it, like map packs in PUBG.

| Pack type | Contains | Delivery (proposed) |
| --- | --- | --- |
| Content pack | New cards, situations or sounds | Supabase Storage, on demand |
| Game pack | A whole new game | App update |

| Priority | Requirement |
| --- | --- |
| Must | The three launch games work right after install, with no extra download |
| Must | The app is built so games and packs can be added as separate modules |
| Should | A pack library showing size, download progress and a remove button |
| Should | Downloaded packs work offline, and a failed download can be retried |

Content packs download from Supabase without an app update. New games ship in app updates. The pack library can follow the first release.

## Game 1: Ashtesi, Rastay

One player is the late friend who swears they are on the way. Everyone else tries to find out where they really are.

### Round flow

1. The phone rings, and the chosen Late One picks it up.
2. They privately see their real situation and a secret word.
3. They turn on speaker play and open with “Ashtesi, rastay!”
4. Friends question them for 90 seconds.
5. Two surprise sounds play, and the Late One must explain each one.
6. The phone shows four possible situations. Friends vote at once by raising fingers.
7. The host records the votes, and the truth is revealed.

### Scoring

| Event | Points |
| --- | --- |
| A friend guesses wrong | Late One +1 |
| A friend guesses right | That friend +1 |
| Secret word used without being caught | Late One +2 |
| A friend correctly calls out the word (one try each) | That friend +1 |

If most friends guess right, the Late One is busted and gets a harmless dare. The game ends after everyone has been late once.

### Requirements

| Priority | Requirement |
| --- | --- |
| Must | Hidden reveal screen, timer, random sounds, four-option vote, scoreboard |
| Must | No repeated situation or sound within a session |
| Should | Power cards: Video Call, Pass to Driver, Ammu Joins |
| Must | Custom situations written by players |
| Could | Players record their own sounds |

**Starter content:** 60 situations across Classic, Campus and Eid packs, 30 original sounds and 60 secret words.

## Game 2: Murubbi Shune Felbe

Players fill in the blank with the worst possible answer, and a rotating Murubbi picks the winner. Example prompt: “Ammu checked my phone and found \_\_\_.” Full rules, twists, screens and settings are in the [Murubbi Shune Felbe - Game Spec](https://claude.ai/artifact/AS4DNUuoR2tUxvwHVhMFfn), which wins where the two differ.

### Round flow

1. Players join by QR on their own phones, or one phone is passed around.
2. The game master chooses the Bangla or English deck before every game.
3. Each player holds 7 private cards, or 4 on one phone.
4. Everyone except the Murubbi submits a card or writes their own, within 45 seconds by default.
5. The Murubbi reveals the answers one by one and picks a winner.
6. The winner scores 1 point and the role rotates. First to 5 points wins by default.

### Requirements

| Priority | Requirement |
| --- | --- |
| Must | Both modes: own phones (TV optional) and one phone |
| Must | QR join over the internet |
| Must | Private hands, anonymous answers, automatic scoring |
| Must | A player who disconnects can rejoin with their hand and score |
| Must | Players add their own cards, and can write 2 answers per game |
| Must | Every rule and card can be changed by the game master, with defaults, presets and saved setups |
| Must | A Twists switch with a toggle for each twist |
| Must | Rotating Murubbi judging, with group vote as an option |

**Starter content:** 100 prompts and 400 answers in each language, all original and tagged as family friendly or mature. Claude drafts them and the team approves them. Writing is on hold until instructions are added, and the spec holds a small test deck. The name, design and card text must not copy Cards Against Humanity.

## Game 3: Para Mafia

The Mafia hide among the people of a para (the Town), who must vote them out. 5 to 20 players choose how many phones to use and who runs the game.

| Setup | Human host | App narrator |
| --- | --- | --- |
| One phone | Cards are passed around, then the host runs the game from host mode. Night happens out loud. | Every player takes a private turn each night. |
| Everyone’s phones | Players act on their phones while the host runs the game from theirs. | Everyone plays, including whoever set up the game. |

A human host sees every card and does not play.

### Roles

Teams are Town, Mafia and Third Party, and every role has an English and a Bangla name. Stage 1 has 13 roles: Vanilla Townie, Doctor, Detective, Vigilante, Godfather, Goon, Jester, Chatterbox, Framer, Lookout, Proxy, Bulletproof and Mayor. The rest follow in stage 2, with Prince and Tough Guy to be added later. Full roles, default setups and rules are in the [Tamasha Mafia - Game Spec](https://claude.ai/artifact/DbnMbjBZ2S8wnWSPeXav97), which wins where the two differ.

### Round flow

1. Add players from a saved group, by name or as numbered players.
2. Pick the Party (default) or Balanced setup, or a saved one, and edit it. Set house rules and the host PIN.
3. On one phone, it is passed around and each player holds to see their card. On their own phones, players join in a browser.
4. Night: on one phone with a host, the host follows one screen per role, and dead roles are still called. With the app narrating, each player takes a private turn. On everyone’s phones, actions are sent from the phones and there is no night timer.
5. Morning: a para newspaper reveals what happened, one headline at a time.
6. Day: the group debates, three minutes by default.
7. Vote: public and live on players’ phones. On one phone with a host, the group counts hands and the host taps who is out.
8. The game repeats until a team or solo role wins, then shows the winner, story replay, funny awards and scoreboard.

### House rules

These are set before each game:

- night or day start (night by default), and whether the Mafia can kill on night one
- majority or most votes, ties, changing votes and voting for nobody
- whether a dead player’s card is revealed (hidden by default)
- whether Mafia members know their teammates
- last words, wills (everyone’s phones only) and discussion length
- load-shedding events (off by default)
- what ghosts can see (public information by default)

### Host tools

- **Lock:** a PIN protects host mode, which locks when idle. A forgotten PIN is reset with a long hold that everyone is warned about.
- **Players:** tap anyone to see their card, then eliminate, revive or undo at any time.
- **Tracking:** per-player notes, status markers and an automatic night-by-night log.
- **Running the game:** night script, public day screen, timer, vote reminders, ambient night track and sound effects.
- **Ending:** win alert, story replay, then “Same players, deal again” or “Back to players”.
- **Playing host:** with the app narrating on everyone’s phones, the creator sees only their own card and can pause or remove a player.

### Requirements

| Priority | Requirement |
| --- | --- |
| Must | One-phone and everyone’s-phones modes, each with a human host or the app as narrator |
| Must | Default setups by player count, private card reveal, narration and win detection |
| Must | The whole game in Bangla or English |
| Must | Night screens look and take about the same for every role |
| Must | Host mode with PIN lock and the host tools above |
| Must | Ghost Lounge: dead players join on their own phones by QR to chat and bet on the Mafia |
| Must | The game saves automatically, and players rejoin by name, with host approval from a new phone |
| Should | Morning newspaper, story replay, role help, scoreboard and funny awards |
| Should | Saved, downloadable and importable setups |
| Should | Eliminated players send harmless reactions (everyone’s phones with a host) |

**Starter content:** 40 narration lines and 15 morning bulletins.

## Future monetization

Tamasha launches completely free. These options may be considered later.

| Option | How it could work | Guardrails |
| --- | --- | --- |
| Ads | Shown between games or on the pack library | Never during a round or on a shared TV screen; family-safe ads only |
| Paid packs | One-time purchase of extra content or games, through Google Play Billing | The host’s purchase covers everyone in the room |
| Premium | One purchase that removes ads and unlocks premium packs | No subscription planned |

- The three launch games stay free.
- Adding ads means updating the privacy policy, data safety form and consent screens.
- Check payout, tax and eligibility rules for the publisher before turning on any income.

## Expansion readiness

The engine stays culture-neutral, and everything Bangladeshi sits in swappable packs.

- **Must:** cards, situations, roles, sounds and narration live in pack files tagged by language and region.
- **Must:** interface text uses translation files, never hardcoded text, and the browser screens are translatable too.
- **Must:** each game is its own module using shared players, scoring, timer and joining.
- **Should:** art, colors and fonts can change per pack, and layouts handle longer and right-to-left text.
- **Could:** keep Android-only code isolated, to make the iOS version easier.

**Test:** a new country pack should need no code changes. Translations, online play and accounts wait until the Bangladesh version proves itself.

## Technical requirements

- **App:** React Native, Android first, then iOS.
- **Multiplayer:** players join over the internet through Supabase, using a web page in their browser.
- **TV:** a separate view of the same web page, tested on real TV browsers.
- **Game logic:** kept on the host phone, so other screens never receive hidden information early.
- **Storage:** player names stay on the device. Saved custom content is also uploaded to our servers.
- **Performance:** runs smoothly on low-cost Android phones, with 20 players connected.
- **Accessibility:** large text, readable Bangla fonts, and captions for sounds.

* **Backend:** Supabase for joining, uploads, packs and anonymous player IDs.
* **Art:** Gemini Nano Banana Pro images, checked against one style guide and approved by a person. Motion is written in code, with Rive added only if a character needs it.

## Usage analytics

The app records how it is used, so we can see which games to improve.

- **Must:** track which games and packs are played, session and round length, player count, setup type, rounds finished or abandoned, rematches and crashes.
- **Must:** save events on the phone while offline and send them when internet returns.
- **Must:** count browser players through the host phone, with anonymous IDs only.
- **Must:** analytics events never include player names or precise location. Custom content is covered under User-created content.
- **Should:** let players turn analytics off in settings.
- **Proposed tools:** PostHog for analytics and Sentry for crashes.

**Collect in as much detail as possible:**

- **Gameplay:** every round, vote, score, timer, skip and quit point.
- **Content:** which cards, situations, sounds and roles are shown, skipped, picked or win.
- **Behavior:** screens visited, taps, time on each screen, tutorial skips, settings and Family friendly switch changes.
- **Groups:** group size, repeat sessions, time of day and how often the app is reopened.
- **Technical:** device model, Android version, language, country or city, network type, join failures and load times.
- **Feedback:** quick ratings after a game and on individual cards.
- **Opt-in only:** marketing or research use beyond what is listed here.

## Content and privacy rules

- No politics, religion jokes, slurs or body shaming.
- Only original or properly licensed art, sounds and text. No TV, film or song clips.
- Collect usage data, crash data and saved custom content, and say so clearly in the app.
- A published privacy policy and an accurate Play Store data safety form.

## Milestones

1. **Paper test:** play all three games with real groups and fix dull rules.
2. **App shell and Ashtesi, Rastay:** first playable build.
3. **Para Mafia:** one phone with a host first, very polished, including QR joining for the Ghost Lounge. Other one-phone roles and the app narrator follow, then everyone’s phones.
4. **Murubbi Shune Felbe:** one-phone and own-phones modes, then the TV screen.
5. **Closed test:** at least 12 testers for 14 days, if publishing from a new personal Play account.
6. **Public launch.**

## Success measures (proposed targets)

| Measure | Target |
| --- | --- |
| Test groups that ask for another round | 4 out of 5 |
| Time from opening the app to the first round | Under 60 seconds |
| Players who understand the rules without help | 9 out of 10 |
| Crash-free sessions | 99.5% or higher |

## Risks

| Risk | Response |
| --- | --- |
| Phone or TV joining fails on weak internet | Test early; keep two games on one phone |
| Cards and situations get repetitive | Custom content and new packs |
| Murubbi delays the launch | Ship the other two first if needed |
| The name is already taken | Check Play Store, domains and trademarks before designing the logo |

## Open questions

- [ ] Is Para Mafia the final name?
- [ ] Who writes and reviews the content?
- [ ] How mature can content get, given Play’s content rules and age rating?
