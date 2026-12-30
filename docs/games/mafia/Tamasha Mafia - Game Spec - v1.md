# Tamasha Mafia - Game Spec

This is the full design for Tamasha’s Mafia game for 5 to 20 players, on one shared phone or everyone’s own. Default setups and role limits will be tuned in playtests. The app runs in Bangla or English, and each role has a name in both.

## Modes

One game engine runs four setups: two ways to use phones and two kinds of narrator.

|  | Human host | App narrator |
| --- | --- | --- |
| **One phone** | Cards are passed around, then the host takes the phone. Night happens out loud and the host records it. | The phone is passed around by day and night. Every player takes a private turn each night. |
| **Everyone’s phones** | Players act on their own phones. The host runs the game from theirs. | Everyone plays, including whoever created the game. |

- A human host sees every card and does not play.
- 5 to 20 players, not counting a human host.
- With the app narrating on everyone’s phones, the creator’s phone shows only their own card, plus pause and remove player.

### What works where

| Feature | One phone, host | One phone, app | Phones, host | Phones, app |
| --- | --- | --- | --- | --- |
| Jailor, Medium | No | No | Yes | Yes |
| Free-text custom powers | Yes | No | Yes | No |
| Little Girl | Yes, peeks in person | No | Yes, peeks on phone | Yes, peeks on phone |
| Wills | No | No | Yes | Yes |
| Eliminated players’ reactions | In Ghost Lounge | In Ghost Lounge | Yes | No |
| Mason pair chat | No | No | Yes, if turned on | Yes, if turned on |

## Setup and dealing

Setup takes four steps, and the last game’s choices are remembered.

1. Choose one phone or everyone’s phones, then human host or app narrator.
2. Add players by name or from a saved group, use numbered players with no names, or let them join by QR code on their own phones. Names must be unique.
3. Pick the Party (default) or Balanced setup, then edit it if you like. It must equal the player count and include at least one Mafia member and one Town member.
4. Set house rules. A human host also sets a PIN.

### Default setups

The app offers two presets. **Party** is the default: more Mafia, and every player gets a power, even a small one.

#### Party (default)

| Players | Mafia | Third Party | Town |
| --- | --- | --- | --- |
| 5 | Chatterbox | - | Detective, Doctor, Lookout, Proxy |
| 6 | Chatterbox, Framer | - | Same as 5 |
| 7 | Chatterbox, Framer | - | Same as 6, plus Bulletproof |
| 8 | Chatterbox, Framer | - | Same as 7, plus Mayor |
| 9 | Godfather, Chatterbox, Framer | - | Same as 8 |
| 10 | Godfather, Chatterbox, Framer | Jester | Same as 8 |
| 11 | Godfather, Chatterbox, Framer | Jester | Same as 10, plus Vigilante |
| 12 | Godfather, Chatterbox, Framer | Jester | Same as 11, plus Escort |
| 13 | Godfather, Chatterbox, Framer, Silencer | Jester | Same as 12 |
| 14 | Godfather, Chatterbox, Framer, Silencer | Jester | Same as 13, plus Old Hag |
| 15 | Godfather, Chatterbox, Framer, Silencer | Jester | Same as 14, plus Cupid |
| 16 | Godfather, Chatterbox, Framer, Silencer | Jester | Same as 15, plus Mason pair, without Lookout |
| 17 | Godfather, Chatterbox, Framer, Silencer, Hammerer | Jester | Same as 16 |
| 18 | Godfather, Chatterbox, Framer, Silencer, Hammerer | Jester | Same as 17, plus Bodyguard |
| 19 | Godfather, Chatterbox, Framer, Silencer, Hammerer | Jester, Executioner | Same as 18 |
| 20 | Godfather, Chatterbox, Framer, Silencer, Hammerer | Jester, Executioner | Same as 19, plus Tracker |

#### Balanced

| Players | Mafia | Third Party | Town power roles | Vanilla |
| --- | --- | --- | --- | --- |
| 5 | Goon | - | Detective, Doctor | 2 |
| 6 | Goon | - | Detective, Doctor | 3 |
| 7 | 2 Goons | - | Detective, Doctor | 3 |
| 8 | 2 Goons | - | Detective, Doctor, Vigilante | 3 |
| 9 | Goon, Chatterbox | - | Detective, Doctor, Tracker | 4 |
| 10 | Godfather, Goon | Jester | Detective, Doctor, Vigilante | 4 |
| 11 | Godfather, Chatterbox | Jester | Detective, Doctor, Vigilante, Lookout | 4 |
| 12 | Godfather, Chatterbox, Goon | Jester | Detective, Doctor, Vigilante, Lookout | 4 |
| 13 | Godfather, Chatterbox, Goon | Serial Killer | Detective, Doctor, Vigilante, Lookout, Mason pair | 3 |
| 14 | Godfather, Chatterbox, Framer | Serial Killer | Detective, Doctor, Vigilante, Lookout, Mason pair | 4 |
| 15 | Godfather, Chatterbox, Framer | Serial Killer | Detective, Doctor, Vigilante, Lookout, Mason pair, Escort | 4 |
| 16 | Godfather, Chatterbox, Framer, Goon | Serial Killer, Jester | Detective, Doctor, Vigilante, Lookout, Mason pair, Escort | 3 |
| 17 | Godfather, Chatterbox, Framer, Goon | Serial Killer, Jester | Same as 16, plus Mayor | 3 |
| 18 | Godfather, Chatterbox, Framer, Goon | Serial Killer, Jester | Same as 17, plus Bodyguard | 3 |
| 19 | Godfather, Chatterbox, Framer, Goon | Serial Killer, Jester | Same as 17, plus Bodyguard | 4 |
| 20 | Godfather, Chatterbox, Framer, Goon | Serial Killer, Jester | Same as 18, plus Veteran | 4 |

The Mason pair counts as two players. These setups use only roles that work in all four modes. They draw on the Mafia-to-Town balance of forum setups such as Matrix6, with more power roles added.

The host can swap any role in either preset. The app warns about a lopsided deck but lets the host keep it.

### Setup library

The setup screen lists every setup in one place, and more can be added at any time.

- **More app setups:** new ready-made setups can be added later as packs, without changing the game itself. They arrive through app updates, as other packs do.
- **Make your own:** choose a name, player count and the number of each role, then save it on the phone. Saved setups can be edited, copied or deleted.
- **Download as a file:** any setup can be saved as a file and shared.
- **Import:** opening a setup file adds it to the library after a preview.
- **What the file holds:** role counts, role limits, house rules and any custom cards the setup uses.
- **Checks:** the app blocks a setup that does not fit the player count or mode, and says why.

### House rules

| Setting | Options | Default |
| --- | --- | --- |
| Game starts with | Night or Day | Night |
| Vote on day one (day start) | Allowed or talk only | Talk only |
| Mafia can kill on night 1 | On or off | On |
| Votes needed | Majority or most votes | Majority |
| Majority ends the day early | On or off | Off |
| Tied vote | Revote among tied, or nobody leaves | Revote; a second tie removes nobody |
| Changing a vote | Until the timer ends, or locked | Until the timer ends |
| Voting for nobody | Allowed or not | Allowed |
| Last words for a voted-out player | On or off | On |
| Reveal a dead player’s card | Yes or no | No |
| Mafia know their teammates | Yes or no | Yes |
| Wills (everyone’s phones) | On or off | On |
| Discussion timer | 1 to 10 minutes | 3 minutes |
| Load-shedding events | On or off | Off |
| Ghosts can see | All cards or public information | Public only |
| Mason pair chat (everyone’s phones) | On or off | Off |
| Mafia full chat (everyone’s phones) | On or off | Off |

### Dealing on one phone

1. The screen says “Pass to [name]”.
2. The player presses and holds to see their card. Letting go hides it.
3. They tap Done, and the next name appears.
4. A redeal button reshuffles everything if someone saw a wrong card.
5. After the last player, the phone goes to the host and unlocks with the PIN. With the app narrating, play starts.

### Dealing on everyone’s phones

1. Players join the host phone’s Wi-Fi or hotspot, scan the QR code and type their name.
2. The host starts once everyone is in.
3. Each phone receives only its own card, shown by press and hold.
4. The first phase starts when every player has tapped Ready, or the host skips the wait.

## Gameplay

The game alternates night and day until a win condition is met, starting with whichever the host chose.

### Night

- **One phone, host:** the app gives the host a script that wakes each role in turn. The host records each choice.
- **One phone, app narrator:** each living player takes a private turn. Players without powers answer a decoy question.
- **Everyone’s phones:** all players act at once. Results resolve automatically.
- **Mafia kill:** Mafia members see each other’s picks live and must agree. If the host or creator forces the night to end first, one of their picks is chosen at random.
- **Who visits:** the Godfather carries out the kill, or a random Mafia member if there is none. This matters for Lookout, Tracker, Bodyguard and Veteran.

If the game starts with a day, setup powers such as Cupid and Guardian Angel act on the first night.

### Night resolution order

| Step | What happens | Roles |
| --- | --- | --- |
| 1. Redirect | Targets are moved | Witch (control), Transporter, Mafia Driver |
| 2. Block | Actions are cancelled | Jailor, Escort, Chatterbox |
| 3. Disguise | Investigation results are altered | Framer |
| 4. Protect | Shields go up | Doctor, Guardian Angel, Bodyguard, Jailor, Witch save |
| 5. Kill | Attacks land | Veteran, Mafia, Serial Killer, Vigilante, JoaT, Witch poison, Arsonist, Jailor execution |
| 6. Aftermath | Changes and deaths apply | Cult Leader, both Silencers, Old Hag, Janitor, Forger, Retributionist, lovers, Announcer note |
| 7. Inform | Results are delivered | Detective, Consigliere, Tracker, Lookout |

### Day

1. A para news bulletin announces deaths, revealed cards, wills and Announcer notes.
2. Silenced or sent-away players are marked.
3. The group discusses while the timer runs.
4. Players vote.
5. A voted-out player’s card and will are shown if the house rules allow. The Proxy may step in first.

### Voting

- **Everyone’s phones:** votes are public and live. Each name shows who has voted for them.
- One phone: players point or raise hands. A human host taps who is out, or nobody; with the app narrating, the players record it.
- **Majority:** more than half of the votes that can be cast. **Most votes:** the highest count leaves.
- Mayor and Hammerer votes count extra.

### Winning

| Who | Wins when |
| --- | --- |
| Town | No Mafia, Serial Killer, Arsonist or Lone Wolf is alive |
| Mafia | They equal or outnumber everyone else, with no Serial Killer or Arsonist alive |
| Serial Killer, Arsonist | Last player alive, or one of the final two |
| Lone Wolf | Last player alive, or one of the final two |
| Cult Leader | Every living player is in the cult |
| Jester | Voted out. The game continues |
| Executioner | Their target is voted out. The game continues |
| Survivor | Alive at the end, alongside whoever wins |
| Guardian Angel | Their target is alive at the end |

The app checks after every death and conversion, shows the host a win alert, then plays a recap of all cards and each night.

## Roles

Every card has a team, a power, a timing and limits that the host can change. The default limits below will be tuned in playtests.

### Names

Each role shows its English name in English mode and its Bangla name in Bangla mode.

| Team in English | Team in Bangla |
| --- | --- |
| Town | পাড়া |
| Mafia | মাফিয়া |
| Third Party | বহিরাগত |

| Town role | Bangla |
| --- | --- |
| Vanilla Townie | পাবলিক |
| Doctor | ডাক্তার |
| Vigilante | হিরো |
| Detective | গোয়েন্দা |
| Lookout | নাইট গার্ড |
| Tracker | ফলোয়ার |
| Jailor | জেলার |
| Transporter | সিএনজি মামা |
| Bodyguard | বডিগার্ড |
| Bulletproof | কৈ মাছ |
| Escort | আড্ডাবাজ |
| Veteran | মুরব্বি |
| Masons | জিগরি দোস্ত |
| Announcer | মাইকম্যান |
| Mayor | চেয়ারম্যান |
| Jack of All Trades | অলরাউন্ডার |
| Retributionist | সেকেন্ড চান্স |
| Medium | ওঝা |
| Witch potions | কবিরাজ |
| Little Girl | পিচ্চি |
| Proxy | বলির পাঁঠা |
| Cupid | ঘটক |
| Old Hag | আম্মু |
| Town Silencer | হেডমাস্টার |

| Mafia role | Bangla |
| --- | --- |
| Godfather | বড় ভাই |
| Goon | চ্যালা |
| Chatterbox | গল্পবাজ |
| Framer | এডিটর |
| Consigliere | খবরি |
| Mafia Driver | ড্রাইভার মামা |
| Silencer | স্কচটেপ |
| Hammerer | হাতুড়ি |
| Strongman | পালোয়ান |
| Jack of All Scums | ধান্দাবাজ |
| Janitor | ক্লিনার |
| Forger | নকলবাজ |
| Minion | চামচা |

| Third Party role | Bangla |
| --- | --- |
| Guardian Angel | গার্ডিয়ান |
| Executioner | হেটার |
| Survivor | সুবিধাবাদী |
| Serial Killer | সাইকো |
| Witch (control) | ডাইনি |
| Amnesiac | ভুলোমন |
| Jester | নাটকবাজ |
| Arsonist | আগুনবাজ |
| Cult Leader | লিডার |
| Lone Wolf | একলা শেয়াল |

### Town

| Role | Power | Default limits |
| --- | --- | --- |
| Vanilla Townie | No power, only a vote | - |
| Doctor | Saves one player at night | Self-save once; not the same player twice in a row |
| Vigilante | Shoots at night | 2 shots; loses the rest after killing a non-Mafia player |
| Detective | Learns Town or Anti-Town. Third Party reads Anti-Town | Every night |
| Lookout | Learns who visited a player | Every night |
| Tracker | Learns whom a player visited | Every night |
| Jailor | Blocks and protects a prisoner, chats with them, may execute | 1 execution |
| Transporter | Swaps two targets | Every night |
| Bodyguard | Takes the attack meant for a player | Also kills the attacker: off |
| Bulletproof | Survives a night attack | 1 time |
| Escort | Blocks a player’s action | Every night |
| Veteran | Goes on alert and kills all visitors | 3 alerts |
| Masons | Two players picked at random know they are partners, and nothing more. Chat only if the host turns it on | One pair |
| Announcer | Sends a note that is announced publicly; cannot claim | 1 note a night |
| Mayor | Can reveal as Mayor; vote counts extra | 2 votes |
| Jack of All Trades | Heal, kill, block and investigate | Each once; one a night |
| Retributionist | Revives a dead Town player | Once, from night 3 |
| Medium | Chats with dead Town players at night | Every night |
| Witch potions | One save and one poison | Once each; one potion a night |
| Little Girl | May peek at the Mafia’s picks | Risks being caught |
| Proxy | Dies in place of a voted-out player | Once |
| Cupid | Is told who the two lovers are: if one dies, both die | First night; the app picks two Town lovers at random, not counting Cupid |
| Old Hag | Sends a player out of the next day’s talk and vote | Not the same player twice in a row |
| Town Silencer | Target cannot speak or vote the next day | Not the same player twice in a row; can speak but not vote: off |

### Mafia

| Role | Power | Default limits |
| --- | --- | --- |
| Godfather | Reads Town when investigated; has extra lives; carries out the kill | 1 extra life against night attacks, only with 10 or more players |
| Goon | No power beyond the team kill | - |
| Chatterbox | Blocks a player’s action | Every night |
| Framer | Makes Town look guilty, or Mafia look innocent | 1 player a night |
| Consigliere | Learns a player’s exact role | Every night |
| Mafia Driver | Swaps two targets | Every night |
| Silencer | Target cannot speak or vote next day | Can speak but not vote: off |
| Hammerer | Vote secretly counts as two | Passive |
| Strongman | A kill that ignores protection and blocks | 1 time |
| Jack of All Scums | Single-use mix of Mafia powers | Each once; one a night |
| Janitor | Hides a dead player’s card | 1 time |
| Forger | Rewrites a will before it is shown | 1 time |
| Minion | Knows the Mafia; they do not know the Minion | Reads Town; not counted as Mafia for winning |

### Third Party

| Role | Power and goal | Default limits |
| --- | --- | --- |
| Guardian Angel | Keep an assigned player alive | 2 protections |
| Executioner | Get an assigned Town player voted out | Becomes Jester if the target dies another way |
| Survivor | Stay alive to the end | No night power |
| Serial Killer | Kills nightly; be the last one | Every night |
| Witch (control) | Redirects another player’s action | Every night |
| Amnesiac | Takes a dead player’s role and side, announced to all | Once; not Godfather, Mayor or Jailor |
| Jester | Get voted out | Does not win if killed at night |
| Arsonist | Douses a player, or ignites everyone doused | One of the two each night |
| Cult Leader | Recruits a player; recruits keep their powers | 1 recruit a night |
| Lone Wolf | Wakes with the Mafia but must be the last one standing | No extra power |

## Role clashes and edge cases

The fixed night order settles most clashes, and these rulings cover the rest.

| Situation | Ruling |
| --- | --- |
| Escort or Jailor targets the Witch or a Transporter | No effect, since redirects happen first |
| Protected player is attacked | Survives, unless the attacker is the Strongman |
| Arsonist ignites a protected player | Fire ignores protection |
| Godfather or Bulletproof is attacked | Loses a life; dies when none are left |
| Doctor and Bodyguard protect the same player | Bodyguard takes the hit, and the Doctor can save the Bodyguard |
| Visitor to an alert Veteran | Dies, even if they came to help |
| Blocked player with a limited-use power | The use is not spent |
| Detective’s target was swapped | Result is about the new target; the Detective is not told |
| Two roles kill the same player | One death is announced |
| Both lovers, one protected | If one dies, both die, whatever protected the other |
| Voted-out lover | The other dies at once |
| Proxy replaces a voted-out Jester or Executioner target | No win, since that player was not voted out |
| Janitor cleans a body | Card and will stay hidden until the recap |
| Mafia do not know their teammates | Their live picks show without names |
| Cult Leader dies | No new recruits, and the cult win is off |
| Player leaves or disconnects for good | Host removes them and the app rechecks the win |
| Nobody is left alive | Draw |

### Little Girl on phones

1. During the Mafia’s turn she holds a button to see their current picks, without their names.
2. The longer she holds, the higher the chance the Mafia are warned that someone is peeking.
3. A warned Mafia get one guess. If it is right, she dies that night in addition to their target.

## Host mode and player screens

Host mode is the human host’s control room, locked by a PIN and able to override anything.

### Host screens

| Screen | What it does |
| --- | --- |
| Players | Grid of names. Tap one to see the card; eliminate, revive or undo |
| Night | Script and checklist in wake order; record choices, or watch them arrive live |
| Day | Timer, reminders of extra votes and who cannot vote, record who is out; on everyone’s phones, start and end the vote |
| Notes | A note per player, plus an automatic night-by-night log |
| Markers | Tags such as protected, checked, silenced, doused, lover |
| Sounds | Sound effects board |

- The screen locks when the app is closed or left idle. Reopening asks for the PIN.
- A forgotten PIN can be reset with a long hold, and everyone sees a warning that it was reset.
- Every elimination and revival asks once to confirm and can be undone.
- Free-text powers appear as a task for the host to rule on before the morning bulletin. This is the one exception to automatic results.

### Player screens on their own phones

- **Home:** hold to see my card, list of who is alive, today’s news.
- **Night:** every player gets a task with the same layout and length, so tapping reveals nothing. No sounds or vibration.
- **Vote:** living players’ names with live vote counts and voters.
- **Chat:** for Jailor and prisoner, Medium and the dead, and the Mason pair if the host turns it on. Both typed messages and one-tap preset lines. Chats close when night ends.
- **Will:** editable while alive, locked at death.
- **Out of the game (human host only):** harmless emoji and sound reactions sent to the host phone, with a cooldown the host sets. No secrets are shown.

## Custom cards, reliability and build order

Players can make their own cards and share them in the first version.

### Custom cards

- Fields: name, art or photo, description, team and power.
- Power: one ready-made power from the role list, with its limits, or free text.
- A free-text card is labelled “Host only” and is blocked from app-narrator decks.
- Sharing is by QR code or file. Large photos may only fit in the file.
- An imported card is previewed before it is saved.
- Custom cards stay on the device, and the Family friendly switch does not filter them.

### Saving and reconnecting

- The game saves after every action and can resume after a call, a crash or a dead battery.
- Players rejoin by name. The host approves a rejoin from a new device.
- A locked or sleeping phone must reconnect to its current screen within seconds.

### Technical needs

- The host phone runs a local web server, and all game logic and secrets stay on it.
- Browsers block keeping the screen awake on plain local web pages, so reconnecting matters.
- iPhone browsers do not support vibration, so nothing may depend on it.
- Some phones limit hotspot connections. Test with 20 players early; a shared router is the fallback.

### Build order

| Stage | Includes |
| --- | --- |
| 1 | One phone with a host: dealing, host tools, core roles, voting, win checks, Ghost Lounge, newspaper, story replay, role help, scoreboard and awards |
| 2 | All other one-phone roles, custom cards, app narrator on one phone, load-shedding events, practice game, balance meter |
| 3 | Everyone’s phones with a host: joining, night actions, public voting |
| 4 | App narrator on phones, chats, Little Girl peeking, wills, reactions |

Core roles for stage 1: Vanilla Townie, Doctor, Detective, Vigilante, Godfather, Goon, Jester, plus Chatterbox, Framer, Lookout, Proxy, Bulletproof and Mayor so the Party setup works up to 11 players.

### Done when

- A 10-player group can deal and start within two minutes.
- No phone ever receives another player’s hidden information.
- Each ruling in the clash table has a test.
- A game survives the host app being closed and reopened.

## Drama, ghosts and replay

The first release is one phone, very polished, with 13 great roles and nobody left bored after dying.

### Ghost Lounge

- In one-phone games, a dead player scans a QR code and joins as a ghost on their own phone. Living players keep using the shared phone.
- Ghosts chat with each other and bet on who the Mafia are.
- A host setting decides whether ghosts see all cards or only public information (default: public only).
- Bets are for bragging rights and do not score.

### Drama

- **Load-shedding events (off by default):** on a blackout night, one random power fails. A separate Silent Day event allows only gestures for one round.
- **Morning newspaper:** the night’s news as cheeky para headlines, written in advance so it works offline, and shareable as an image.
- **Story replay:** after the game, every night is replayed in order, showing who did what and who fooled whom.

### Beginners

- **Role help:** each card explains how to play it.
- **Practice game:** a two-minute guided round.
- **Balance meter:** shows whether a custom setup favours Town or Mafia.

### Across a hangout

- **Night scoreboard:** each member of the winning side gets a point, dead or alive.
- **Funny awards:** such as best liar and first to die.

### Host control and peeking

- The host can change everything that affects game length: timers, vote rules, roles and events.
- Every card uses the same screen, colour and glow until it is held, so nothing gives a role away.

## Screen flows: stage 1

Stage 1 is one phone with a human host.

1. **Players:** pick a saved group, then add or remove names. A no-names option labels everyone Player 1, Player 2 and so on.
2. **Roles:** choose a setup.
3. **House rules:** set them and the host PIN.
4. **Deal:** “Pass to [name]”, hold to see the card, Done.
5. **Night:** the host unlocks and goes one role per screen: a large script line, tap a target, Next.
6. **Morning:** the newspaper reveals what happened. After a death, this screen shows the Ghost Lounge QR.
7. **Day:** a public screen that is safe on the table shows the timer and who is alive. Host tools sit behind the PIN.
8. **Vote and reveal,** then back to night until someone wins.
9. **End:** winner, story replay, awards and scoreboard.

- **Vote:** the group counts hands and the host taps who is out, or nobody. The app reminds the host of extra votes and of players who cannot vote.
- **Morning:** the host taps through one headline at a time.
- **Story replay:** the host taps through, pausing to argue.
- **Next game:** two buttons, “Same players, deal again” and “Back to players”.

## Table rulings

- **Night 1:** the Mafia can kill. The host can turn this off.
- **Dead roles:** the night script still calls them, with a fake pause.
- **Detective result:** the host answers silently with a gesture: thumbs up for Town, thumbs down for Anti-Town.
- **Doctor save:** the newspaper only says nobody died.
- **Announcer:** types the note on the phone at night.
- **Proxy:** announces it openly, before the voted-out card is revealed.
- **Wills on one phone:** none, so the Forger works only on everyone’s phones.
- **Janitor:** the app warns the host if dead cards are hidden, since the power would do nothing.
- **Announcer:** not in any default setup, since it is fiddly. The host can add it.
- **Last words:** a voted-out player gets a short timer. Host setting, on by default.
- **Leavers and latecomers:** the host removes leavers. Newcomers join as ghosts until the next game.
- **Load-shedding trigger:** random or a host button, as the host chooses.
- **Headlines and awards:** follow the Family friendly switch.
- **Discussion timer:** an alarm sounds, and the host can add time.
- **Night sound:** an ambient track covers the noise of people moving.
- **Roster:** every role after stage 1 is built in at stage 2.
- **Add later:** Prince (ভিআইপি), who survives being voted out once, and Tough Guy (লোহার শরীর), who dies a day after being attacked.

## Everyone’s phones and app narrator

- **Mafia chat:** live picks always show. A host setting adds full chat, off by default.
- **Slow night:** there is no night timer. The game waits, and the host or creator can force it on.
- **Disconnects:** the game pauses for the player, with a skip button after a short wait.
- **Creator controls:** with the app narrating, only the creator can pause or remove players.
- **Narrator:** text only at first. Recorded or spoken voices can be added later, so keep narration lines separate from the screens.
- **Early vote:** discussion ends when most living players tap Ready to vote.
- **Ghost Lounge:** dead players join it automatically, with chat and bets.
- **Wills:** a short note of up to 280 characters, on everyone’s phones only.

## Open questions

- [ ] Playtest the default setups.
