# Mafia Engineer
Status: working
Now: Stage 2 batch F (Cupid, Janitor, Forger, Retributionist, Medium, Cult Leader, Announcer, Little Girl, Masons)

## Progress
- [x] Stage 1 engine (13 roles) with DECISIONS #8-24
- [x] Stage 2 batch A: Escort, Bodyguard, Veteran, Tracker, Strongman, Consigliere, Serial Killer, Serial Killer win rules
- [x] Stage 2 batch B: Transporter, Mafia Driver, Witch (redirects)
- [x] Stage 2 batch C: Jailor, Town Silencer, Silencer, Old Hag
- [x] Stage 2 batch D: Guardian Angel, Executioner, Survivor, Amnesiac, Lone Wolf, Minion
- [x] Stage 2 batch E: Arsonist, Hammerer, Jack of All Trades, Jack of All Scums, Witch potions
- [ ] Batch F, everyone's-phones rules, custom cards, replay data (see .agents/backlog/mafia-engineer.md)

## Notes for the Mafia Screens agent (additive API changes)
- New `BuiltRoleId`, `isBuiltRole`, `STAGE2_BUILT_ROLE_IDS`; `PlayerState.role` and view roles are now `BuiltRoleId`.
- `NightResult` gains `tracker` and `consigliere`; `DeathCause` gains `veteran`, `serial-killer`, `strongman`, `bodyguard`.
- `Outcome.result` gains `'third-party'` (Serial Killer win).
- Veteran goes on alert with a night action targeting themselves.

- Batch B API: `night-action` takes optional `second` (required for Transporter, Mafia Driver, Witch; `TWO_TARGET_ROLES`); `NightChoices.secondByActor`; `NightRecord.redirects`.
- Redirects ignore blocks, skip the Veteran's alert, and do not count as visits (Lookout/Tracker); Witch moves the victim's target onto the second player.

- Batch C API: `night-action.execute` (Jailor); `MafiaState.dayMarks`, `DayMark`, view `dayMarks`; `NightRecord.jailed`/`marks`; `NightResult` kind `jailed`; limits `jailor`, `townSilencer`, `silencer`, `oldHag`. Marked players cannot vote (tallyVotes refuses them).

- Batch D API: `PlayerState.assigned`, `assignGoals`, `countsAsMafia`, `AMNESIAC_FORBIDDEN`; view `me.assigned`; events `amnesiac-remembered` (public), `executioner-win`, `executioner-became-jester` (host); `NightRecord.remembered`. Executioner and Jester wins share `jesterWins`.

- Batch E API: `night-action.mode` (`PowerMode`, `MODAL_ROLES`), `execute` also ignites for the Arsonist (target null); `MafiaState.doused`; `PlayerState.used`; `VoteRound.shown` (public view shows a Hammerer as one vote); causes `arsonist`, `jack`, `poison`.

## Questions for the product manager
- Q: Does the Strongman's kill replace the Mafia's team kill that night or add to it? | Options: adds a second kill / replaces the team kill | Chose: adds a second kill, spent once
- Q: Does a Bodyguard intercepting a Strongman attack still absorb it? | Options: yes / no, it pierces | Chose: yes, redirects are not protection
- Q: Serial Killer winning with one other player left: do both win? | Options: only the killer / both | Chose: only the killer
- Q: Do Transporter swaps count as visits for Lookout and Tracker? | Options: yes / no | Chose: no, to keep results simple
- Q: May a Transporter or Witch target themselves? | Options: yes / no | Chose: no
- Q: Must the Executioner be alive when their target is voted out to win? | Options: yes / no | Chose: yes
- Q: Do Lone Wolf and Mafia both win with two left (one each)? | Options: Lone Wolf only / both | Chose: Lone Wolf only
- Q: When only the Minion is left on the Mafia side, who wins? | Options: Town / Mafia | Chose: Town (Minion not counted as Mafia)
- Q: Which Mafia powers does Jack of All Scums mix? | Options: block, frame, read, strong kill / other | Chose: block, frame, read, strong kill (one use each)
- Q: Does the Bodyguard intercept Arsonist fire? | Options: yes / no | Chose: no (fire ignores protection)
