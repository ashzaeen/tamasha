# Murubbi Shune Felbe - Game Spec

## Overview

Murubbi Shune Felbe is Tamasha’s fill-in-the-blank party game: players answer a prompt with the funniest card they have, and a Murubbi picks the winner. It takes 3-10 players and uses only original cards.

- **One tap to play:** every setting has a default.
- **The host controls everything:** every rule, card and twist can be changed in Settings, and setups can be saved.
- **Simple first:** the base game is learned in under 30 seconds. Twists are extra.
- **Cheeky but compliant:** as spicy as Google Play allows when Family friendly is off.

## Play modes and round flow

Both modes ship in the first release. The host is the game master who sets up the game. They play by default, or can switch to host-only, without cards or a score. A host-only game master can fire twists, pause, skip prompts, extend the timer, restart a round, adjust scores, approve or remove players and use a sound board.

|  | Own phones | One phone |
| --- | --- | --- |
| Joining | QR code, in the browser | Host enters names |
| Screen | Each phone, TV optional | Passed around |
| Hand | 7 private cards | 4 private cards |
| Reading answers | Murubbi reads aloud | Murubbi reads from the phone |

### Each round

1. A prompt appears, such as “Ammu checked my phone and found \_\_\_.”
2. Everyone except the Murubbi submits one card or writes their own. On one phone, each player holds to reveal their hand, picks and passes it on.
3. Answers appear shuffled and without names.
4. The Murubbi reads them aloud and picks a winner. After 30 seconds a heckle plays, but the pick is never forced. On one phone, the Murubbi is told to look away while cards are picked.
5. The writer is revealed and scores, hands refill and the Murubbi role moves to the next player.

### Turn rules

- **Turn order:** the first Murubbi is random, then the role follows join order. A host-only game master never takes a turn.
- **Swaps:** once per game, a player can swap up to 3 cards before submitting.
- **Two-blank prompts:** about 1 in 10 prompts needs two cards. The host can turn these off.
- **Nalish window:** 5 seconds after the pick, before the writer is revealed. Everyone except the Murubbi and the writer can call it.
- **Nalish steal:** a correct call takes the writer’s point, even if it wins the game.
- **Several bribes:** any number of players can pay Ghush in the same round.

In group vote mode, Ghush and Murubbi Ashche are off. Nalish and the other twists still work. On one phone, everyone points at an answer on the count of three and the host taps the result.

## Cards and decks

There are separate Bangla and English decks, each with its own jokes, and the game master must choose one before every game. Each launch deck has 100 prompts and 400 answers.

| Theme | What it covers |
| --- | --- |
| Family and relatives | Ammu, Abbu, dawats, biye pressure, nosy aunties |
| Student life | Results, coaching, hall life, group projects, tong adda |
| Dhaka chaos and nostalgia | Traffic, load-shedding, rickshaws, 90s and 2000s childhood |
| Love and internet | Crushes, seen-zone, Facebook comments, situationships |

- **Family friendly:** on by default. Turning it off unlocks mature cards, which raises the app’s age rating.
- **Always out of built-in cards:** politics, religion, slurs and body shaming.
- **Write your own:** each player can write 2 answers per game.
- **Custom cards:** players add prompts and answers before a game. Family friendly does not filter them.
- **Host control:** remove any card, or play with built-in cards, custom cards or both.

## Judging, scoring and winning

A rotating Murubbi picks the winner by default, and the winning answer scores 1 point. The first to 5 points wins.

- **Group vote (optional):** everyone answers and votes, but not for their own card. The most votes scores 1 point, and ties all score.
- **Other endings:** a different point target, a set number of rounds or endless play.
- **Final tie:** tied leaders answer one sudden-death prompt, judged by a Murubbi who is not tied.

## Twists

One switch turns Twists on, and each twist then has its own toggle. The host chooses how often surprises happen, with at most one per round. Rarely means about every 5 rounds, sometimes every 3 and often every 2, with a little randomness.

### Surprise twists

| Twist | What happens | One phone |
| --- | --- | --- |
| Murubbi Ashche! | A cough sounds and players get 5 seconds to swap to an innocent answer. The Murubbi then picks the fake innocent: the one that secretly sounds worst | No |
| Pasher Basar Aunty | A random extra card joins the answers. If it wins, nobody scores for it and everyone is shamed. Naming Aunty in a Nalish still earns +1, and bribes are lost | Yes |
| Current Gese | Load-shedding: cards flash once, go dark and are picked from memory | Yes |
| Mehman Ashche | Guests arrive and every hand passes to the left | Yes |
| Choto Bhai | Shows one card from one player’s hand to everyone. It is burned and they must play another | Yes |
| Bua | “Cleans up” and secretly swaps one card in every hand | Yes |
| Rishta Uncle | Asks the round winner an awkward question, answered in character. The room votes thumbs up for +1 point or down for -1 | Yes |

### Player moves

Each can be used once per game, in both modes.

- **Nalish:** before the writer is revealed, name who wrote the winning answer. Only the first tap counts each round. If right, you take the point. If wrong, you lose 1.
- **Ghush:** pay 1 point to mark your answer with a bribe the Murubbi can see. The Murubbi sees a money tag but not who paid. If it wins, it scores 2. If not, the point is gone. It needs at least 1 point and is off in group voting. A player on 0 can still call Nalish, at no risk.

## Screen flow (own phones)

| Step | Player | Murubbi | TV |
| --- | --- | --- | --- |
| Lobby | Enters a name, with an optional avatar or selfie | Not chosen yet | QR code and who has joined |
| Prompt and submit | Prompt, hand, blank card, swap and Ghush buttons | Prompt and who is still choosing | Prompt, timer and who is pending |
| Waiting | Live status and heckle reactions | Same | Same |
| Reveal | Watches | Taps to show answers one by one | One answer at a time |
| Pick | Watches | All answers listed, taps the winner | All answers |
| Nalish | 5-second button and name picker | Waits | Countdown |
| Result | Writer and scores | Writer and scores | Winner and scores |
| Next round | Waits | The next Murubbi taps to start | Who judges next |

- **Always on the TV:** a scoreboard strip, a small QR code for late joiners and an animated Murubbi character.
- **Without a TV:** prompts, answers and scores show on every phone.
- **Selfies:** kept on the phones in the room, deleted after the game, never uploaded and never on the shareable image.

## Screen flow (one phone)

1. **Setup:** one person types the names or loads a saved group. Avatars and selfies are optional.
2. **Prompt:** the Murubbi reads it aloud from large text on screen.
3. **Hand-off:** there is no separate screen. The next player’s name shows on the hold button.
4. **Turn:** hold to see the hand, tap a card and confirm. Cards hide on release and the screen blanks after submitting. Ghush is a button on this screen.
5. **Blank card:** opening it adds 30 seconds to the turn timer.
6. **Reveal and pick:** the Murubbi taps through the answers one by one and picks a winner.
7. **Nalish:** the first player to shout gets the phone from the Murubbi and opens the name picker.
8. **Result:** writer and scores show, then the next Murubbi taps to start.

## Settings and defaults

Play starts with these defaults. The host can change any of them and save the setup for next time. Only Google Play’s limits and the built-in card rules are locked.

| Setting | Default | Other choices |
| --- | --- | --- |
| Mode | Own phones | One phone |
| TV screen | Off | On |
| Deck language | None, chosen before every game | Bangla or English |
| Themes | All four | Any mix |
| Family friendly | On | Off |
| Card source | Built-in and custom | Either one alone |
| Hand size | 7, or 4 on one phone | 3-10 |
| Write-your-own cards | 2 per player | None to unlimited |
| Judging | Rotating Murubbi | Group vote |
| Game end | 5 points | Other target, rounds, endless |
| Answer timer | 45 seconds | 30, 60 or off |
| Missed timer | Random card plays | Skip, public shaming, lose a point |
| Twists | Off | On, with a toggle for each |
| Twist frequency | Sometimes | Rarely or often |
| Twist points | As listed above | Adjustable |
| Joining mid-game | Anytime, at the lowest score | At zero, host approval, lobby only |
| End screen | Everything on | A toggle for each item |
| Host role | Plays | Host only, with extra controls |
| Lowest score | Stops at zero | Negative scores allowed |

### Settings screen

Presets sit at the top beside a group’s saved setups, with Cards, Rounds, Twists and Room sections below. The game master can change anything except mode and language mid-game, and changes apply from the next round.

| Preset | What it sets |
| --- | --- |
| Classic | All defaults: no twists, 5 points |
| Pura Pagol | All twists on, often |
| Quick Adda | 3 points, 30-second timer |
| Dawat Safe | Family friendly, all twists on, rarely |

## Tutorial and twist entrances

- **Tutorial:** three skippable cards cover the base rules the first time. Each twist is explained the first time it appears.
- **Twist entrance:** a 2-second takeover where the character bursts in with a sound on the TV and phones, and phones buzz.

## End titles

| Title | Who gets it |
| --- | --- |
| Murubbi’s Favourite | Most round wins |
| Ghush Master | Most successful bribes |
| CID Officer | Best Nalish record |
| False Alarm | Worst Nalish record |
| Net Problem | Most missed timers |
| Essay Writer | Longest custom answers |
| Aunty’s Rival | Lost to Aunty |
| Family Disappointment | Lowest score |

## Ending and edge cases

The end screen shows:

- **Funny titles**, such as Ghush Master or Murubbi’s Favourite
- **Best answers replay** of the winning lines
- **Shareable image** of the top answer. Player names are a host toggle, off by default
- **Loser’s dare**, a harmless one picked by the winner

| Situation | What happens |
| --- | --- |
| Someone joins mid-game | Gets a hand next round, at the lowest score |
| Someone disconnects | Rejoins with the same hand and score |
| The Murubbi leaves | The next player judges the round, and their own answer is dropped |
| Fewer than 3 players remain | The game pauses |

## Card writing

Claude drafts the cards in batches by theme, for both languages. Ashzaeen and the co-developers cut, rewrite and approve them before any card ships.

The full decks are on hold until Ashzaeen adds writing skills and instructions.

## Test deck

Placeholder cards for building and testing one game, not launch content. It covers 3 players with 7 cards each, with played cards reshuffled.

### English prompts

1. Ammu checked my phone and found \_\_\_.
2. I was late because of \_\_\_.
3. The real reason the wedding was delayed: \_\_\_.
4. My CGPA dropped because of \_\_\_.
5. When the power went out, everyone suddenly \_\_\_.
6. Abbu’s favourite topic at dinner is \_\_\_.
7. The rickshaw puller refused to go because of \_\_\_.
8. My crush left me on seen for \_\_\_.
9. The aunty next door knows everything about \_\_\_.
10. Nothing ruins an adda faster than \_\_\_.

### English answers

1. a suspicious screenshot
2. my cousin in Canada
3. one extra plate of biryani
4. Dhaka traffic
5. a 3-hour nap
6. the neighbour’s Wi-Fi password
7. a BCS guidebook
8. a very emotional hilsa
9. my old SSC photo
10. “five more minutes”
11. a missing left sandal
12. group project trauma
13. a tong stall loan
14. Ammu’s flying slipper
15. a Facebook poet
16. the last piece of chicken
17. a fake doctor’s note
18. an uncle’s life advice
19. 47 unread family group messages
20. a mosquito with ambition
21. the TV remote
22. a surprise relative
23. coaching centre drama
24. borrowed money nobody mentions
25. my “just a friend”
26. a broken charger
27. an unpaid mess bill
28. winter morning bathing
29. a selfie with the groom
30. pretending to study

### Bangla prompts

1. আম্মু আমার ফোন চেক করে পেল \_\_\_।
2. আমার দেরি হওয়ার কারণ \_\_\_।
3. বিয়ে পিছানোর আসল কারণ \_\_\_।
4. আমার সিজিপিএ কমেছে \_\_\_ এর জন্য।
5. কারেন্ট যাওয়ার সাথে সাথে সবাই শুরু করল \_\_\_।
6. ডিনারে আব্বুর প্রিয় টপিক \_\_\_।
7. রিকশাওয়ালা মামা যাবে না, কারণ \_\_\_।
8. ক্রাশ আমাকে সিন করে রেখে দিল, কারণ \_\_\_।
9. পাশের বাসার আন্টি \_\_\_ নিয়ে সব জানে।
10. আড্ডা নষ্ট করতে \_\_\_ একাই যথেষ্ট।

### Bangla answers

1. একটা সন্দেহজনক স্ক্রিনশট
2. কানাডার কাজিন
3. এক প্লেট এক্সট্রা বিরিয়ানি
4. ঢাকার জ্যাম
5. তিন ঘণ্টার ভাতঘুম
6. পাশের বাসার ওয়াইফাই পাসওয়ার্ড
7. বিসিএস গাইড
8. একটা ইমোশনাল ইলিশ
9. আমার এসএসসির ছবি
10. "আর পাঁচ মিনিট"
11. হারানো বাম পায়ের স্যান্ডেল
12. গ্রুপ প্রজেক্টের ট্রমা
13. টং দোকানের বাকি
14. আম্মুর উড়ন্ত স্যান্ডেল
15. ফেসবুক কবি
16. মুরগির শেষ পিস
17. ভুয়া মেডিকেল সার্টিফিকেট
18. আঙ্কেলের জীবন উপদেশ
19. ফ্যামিলি গ্রুপের ৪৭টা মেসেজ
20. একটা উচ্চাকাঙ্ক্ষী মশা
21. টিভির রিমোট
22. হঠাৎ হাজির মেহমান
23. কোচিংয়ের ড্রামা
24. ধার নেওয়া টাকা, যা কেউ তোলে না
25. আমার "জাস্ট ফ্রেন্ড"
26. নষ্ট চার্জার
27. মেসের বাকি বিল
28. শীতের সকালে গোসল
29. জামাইয়ের সাথে সেলফি
30. পড়ার ভান
