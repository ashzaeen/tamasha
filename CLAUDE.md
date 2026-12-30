@AGENTS.md

# Claude Code notes

Everything in AGENTS.md applies. These notes are only for Claude Code.

## Asking the product manager

Whenever you have a question for the product manager, or they have to make a decision, ask it as multiple choice through the `AskUserQuestion` tool. Never list questions in plain text and wait for typed answers, and that includes the open questions at the end of a plan.

- Put the recommended option first and mark it "(Recommended)".
- Batch related questions, up to 4 per call.
- Keep labels short and put the trade-off in the description.
- If the answer is a question, answer it, then ask again.
- Skip the question when there is an obvious conventional default: pick it and say so.

In a cloud session with no one to answer, pick the recommended option, note the question and your choice in the PR description, and keep going.

## Shared tooling in `.claude/`

- `/new-game`: add a new game package the standard way.
- `/spec-check`: compare the current change against its spec and DECISIONS.md before pushing.
- `spec-reviewer` subagent: a read-only review of a change against the spec.

Personal preferences go in `CLAUDE.local.md` or your own `~/.claude/CLAUDE.md`, never in this file.
