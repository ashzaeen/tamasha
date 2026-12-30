# Mafia Engineer
Status: working
Now: Applying PM rulings DECISIONS #9, #12, #16, #19

## Progress
- [x] Roles, setup presets and house rules as data
- [x] Game state, dealing, redeal and win checks
- [x] Night resolution in spec order
- [x] Day: voting, Proxy, Mayor, last words, reveal
- [x] Host tools, undo, views and engine wiring
- [x] Tests for every rule, clash ruling and view
- [ ] Merge main, pnpm check green, open PR

## Questions for the product manager
- Q: If the Godfather (who carries out the kill) is blocked, does the kill happen? | Options: kill cancelled / another Mafia member kills | Chose: kill cancelled; the killer is the one who visits
- Q: Is a blocked Chatterbox's own block cancelled? | Options: blocks are simultaneous and all land / a blocked blocker loses its block | Chose: simultaneous; simplest and order-independent
- Q: Does a blocked player still visit (for the Lookout)? | Options: no visit / still visits | Chose: no visit; the action was cancelled
- Q: How does the Framer change a Detective result? | Options: framed non-Mafia reads Anti-Town and framed Mafia (Godfather too) reads Town / invert the normal reading | Chose: the first, as the spec words it
- Q: Two attacks on a Bulletproof or Godfather in one night | Options: one merged attack, one life lost / each attack costs a life | Chose: merged, matching "one death is announced"
- Q: Doctor "not the same player twice in a row" after a blocked or skipped night | Options: resets / still counts the earlier target | Chose: resets; only consecutive real protections count
- Q: When is the Doctor's self-save spent? | Options: when used (unless blocked) / only if it saved them | Chose: when used
- Q: Vigilante shot at a protected player | Options: shot spent / not spent | Chose: spent; only a block keeps it
- Q: Does the Mayor's extra vote need a reveal? | Options: always counts 2, reveal only shows the card / counts only after reveal | Chose: always 2, per "2 votes"
- Q: Tie at the top under Majority | Options: revote among tied, still needing a majority / nobody leaves | Chose: revote, then nobody
- Q: Every vote-out goes through a verdict step where the host confirms or records the Proxy | Options: always / only when a Proxy is alive | Chose: always, so the table cannot tell a Proxy is alive
- Q: Does a Proxy who steps in get last words, and is their card shown? | Options: yes, card shown / no | Chose: yes; the Proxy announces openly
- Q: Can the Mafia target a Mafia member? | Options: no / yes | Chose: no
- Q: Godfather extra life uses which player count? | Options: count at deal / living count | Chose: count at deal
- Q: Undo scope | Options: any host action, last 50 / eliminations and revivals only | Chose: any action, capped at 50
- Q: Jester win visibility | Options: host only until the game ends / announced at once | Chose: host only until the end
- Q: Balanced 19 says "Same as 17, plus Bodyguard" (equals row 18 plus 1 Vanilla). Typo for "Same as 18"? | Options: keep as written / change | Chose: kept as written
