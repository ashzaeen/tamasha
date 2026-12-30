# Tamasha docs

Everything written about Tamasha so far. Who owns each area is in [OWNERS.md](../OWNERS.md). Rulings that settle conflicts between documents are in [DECISIONS.md](DECISIONS.md).

## Documents

Every document has a Markdown version, the one to edit, and a PDF made from it for reading and sharing. Both carry a version number in the file name.

| Document | Version | Files |
| --- | --- | --- |
| Product Requirements Document | v1 | `product/Tamasha - Product Requirements Document - v1` (.md, .pdf) |
| Murubbi Shune Felbe - Game Spec | v1 | `games/murubbi-shune-felbe/Murubbi Shune Felbe - Game Spec - v1` (.md, .pdf) |
| Tamasha Mafia - Game Spec | v1 | `games/mafia/Tamasha Mafia - Game Spec - v1` (.md, .pdf). The PDF is the original; the .md was typed out from it word for word |
| Tamasha Design System | v1 | `design/Tamasha Design System - v1` (.md, .pdf), a copy of `design/design-system/README.md` |
| Ashtesi, Rastay - Game Spec | Not written yet | `games/ashtesi-rastay/`. For now the game is described only in the PRD |

Other material:

| Folder | Holds |
| --- | --- |
| `design/design-system/` | The design system package, unpacked: tokens (`tokens.css`, `tokens.json`), component notes and HTML previews. Its files are generated; do not edit them by hand |
| `design/mocks/` | The home screen mock ("Home - Alive"), the source of truth for the visual style. Open it in a browser |
| `design/archive/` | The original design system zip, kept as received |

## Versioning

- The v1 files are the documents as they were received on 2026-12-30. They are not edited after that.
- To change a document, copy it to the next version (`- v2.md`), make the changes there, fold in any rulings from DECISIONS.md, and make a new PDF from it.
- The PRD links to the game specs on claude.ai. The files in this folder are now the copies to use.

## Which document wins

1. DECISIONS.md wins over every v1 document.
2. A game spec wins over the PRD for that game. Both the PRD and the specs say so.
3. The home mock is the source of truth for look and feel. Other screens in the design system are proposals.
4. Anything else goes to the product manager.

## Known gaps

- Balanced setup, 19 players: the Mafia spec says "Same as 17, plus Bodyguard", the same as for 18 players. Probably a typo; to be settled in playtests.
- Ashtesi, Rastay has no full spec yet (see DECISIONS.md, #6).
