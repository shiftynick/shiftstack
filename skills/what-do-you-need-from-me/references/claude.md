# Asking with Claude Code's `AskUserQuestion`

- Each call takes 1 to 4 questions, and each question 2 to 4 options. The
  tool adds "Other" on its own, so never add it yourself.
- Give each question a `header` chip of 12 characters at most, such as
  "Release" or "#1858 scope".
- Use `multiSelect: true` only when the options are independent, such as
  which of several issues to approve.
- Use an option's `preview` only when the user needs to compare concrete
  artifacts, such as wording, layouts or code. Previews work only on
  single-select questions.
- If there are more than 4 questions, make further calls in the order from
  step 1.

