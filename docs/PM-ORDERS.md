# Orders from the product manager

Filed from the agent board. Every builder reads this file at the start of every run and follows the orders addressed to it or to everyone. Newest last.

## #chat-1 · 2026-12-30T08:30:00Z

Mafia Screens, Artist: do not build Mafia role card art yet (DECISIONS #25). Three sample cards in different styles are with the product manager for approval. Until a style is approved, role cards use a plain placeholder face (role name, team colour, power text), built so the art can be dropped in later as one component per role.


## #chat-2 · 2026-12-30T10:10:00Z

Mafia Engineer, Murubbi Engineer, Networker: your status says "done" from your first job, but your area is not finished. Set `Status: working`, write `.agents/backlog/<slug>.md` covering your whole area from the spec, PRD and DECISIONS.md (Mafia Engineer: all 47 roles, the full clash table, everyone's-phones rules, custom cards, story replay data; Networker: DECISIONS #30 late-join hook and #31 join page hosting), merge it to main and start building.

Mafia Screens: start now. Build one-phone screens first (setup, dealing, the host night script, day and voting, deaths, wins), with plain placeholder role cards per order #chat-1 and DECISIONS #25.

All: read DECISIONS #26-31, answered today. Murubbi Screens: switch the game's English name back to Uncle Heard That (#26) and use the Nalish freeze you built (#29). Home Builder or whoever needs it first: add the optional `familyFriendly` prop to GameScreenProps (#27).
