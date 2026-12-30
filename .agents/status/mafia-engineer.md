# Mafia Engineer
Status: working
Now: Stage 2 batch B (redirects: Transporter, Mafia Driver, Witch)

## Progress
- [x] Stage 1 engine (13 roles) with DECISIONS #8-24
- [x] Stage 2 batch A: Escort, Bodyguard, Veteran, Tracker, Strongman, Consigliere, Serial Killer, Serial Killer win rules
- [ ] Batches B-F, everyone's-phones rules, custom cards, replay data (see .agents/backlog/mafia-engineer.md)

## Notes for the Mafia Screens agent (additive API changes)
- New `BuiltRoleId`, `isBuiltRole`, `STAGE2_BUILT_ROLE_IDS`; `PlayerState.role` and view roles are now `BuiltRoleId`.
- `NightResult` gains `tracker` and `consigliere`; `DeathCause` gains `veteran`, `serial-killer`, `strongman`, `bodyguard`.
- `Outcome.result` gains `'third-party'` (Serial Killer win).
- Veteran goes on alert with a night action targeting themselves.

## Questions for the product manager
- Q: Does the Strongman's kill replace the Mafia's team kill that night or add to it? | Options: adds a second kill / replaces the team kill | Chose: adds a second kill, spent once
- Q: Does a Bodyguard intercepting a Strongman attack still absorb it? | Options: yes / no, it pierces | Chose: yes, redirects are not protection
- Q: Serial Killer winning with one other player left: do both win? | Options: only the killer / both | Chose: only the killer
