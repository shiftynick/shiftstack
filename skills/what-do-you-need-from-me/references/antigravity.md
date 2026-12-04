# Asking with Antigravity's `ask_question`

## Writing the options

- Give real, mutually exclusive options. Each question needs at least 2.
- Antigravity options are plain text with no separate description, so write
  each one as the user's own answer and fold in what it means, for example
  "Ship today; the old importer stops working for users on v1 (can be rolled
  back)". Put cost, risk, and whether it can be undone in the option text or
  the question.
- When one option is clearly better, put it first and start its text with
  "(Recommended)", giving the reason in a few words. Don't mark a
  recommendation when the choice is really a matter of the user's taste or
  priorities.

## The tool

- Pass all the questions in one call, as the `questions` list, in the order
  from step 1. Send a later call only for a question whose options depend on
  an earlier answer.
- The UI adds a write-in answer and numbers the options itself, so never add
  an "Other" option and don't number the options.
- Set `IsMultiSelect` to true only when the options are independent, such as
  which of several issues to approve. Don't write "select all that apply";
  the UI already says so.
- When a question mentions a file, link it as a Markdown link, for example
  [notes.md](file:///path/to/notes.md).
- Ask a trivial yes or no question in plain text instead of through
  `ask_question`.

