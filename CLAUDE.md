# Tamasha - Claude instructions

## Asking the product manager

Whenever you have a question for the product manager, or they have to make a decision, ask it as multiple choice through the `AskUserQuestion` tool. Never list questions in plain text and wait for typed answers, and that includes the open questions at the end of a plan.

- Put the recommended option first and mark it "(Recommended)".
- Batch related questions, up to 4 per call.
- Keep labels short and put the trade-off in the description.
- If the answer is a question, answer it, then ask again.
- Skip the question when there is an obvious conventional default: pick it and say so.
