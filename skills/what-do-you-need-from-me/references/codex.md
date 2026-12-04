# Asking with Codex's `request_user_input`

- Each call takes 1 to 3 questions, and each question 2 to 3 options. The
  client adds a free-text answer on its own, so never add an "Other" option
  yourself.
- Give each question a short `header` of 12 characters at most, and a stable
  `id` in snake_case.
- Every option is single-choice. To approve several independent items, ask
  one question per item, or group them into a few clear options such as
  "Approve all", "Approve these" and "None".
- If there are more than 3 questions, make further calls in the order from
  step 1.

