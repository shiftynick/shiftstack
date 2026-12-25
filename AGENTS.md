# Working on these skills

This repository is public. Keep private project names, thread links, account
details and secrets out of files, commits and pull requests.

## Testing

- Start test runs and judges with T3's `delegate_task`, not with your
  harness's own subagents. Built-in subagents hide usage-limit stops and can
  wait for a permission that nobody sees.
- Use a different provider for judges than for the coordinator and the model
  that did the work. Run at most four at once.
- Let every run and judge write its result to its own file. After any stop,
  list the missing files and start only those, on another provider if the
  limit hasn't reset.
- Keep test files in `.eval/` in this repository, which Git ignores, not in
  `/tmp`, so that judges may run commands on them.

## Merging a skill

Skill folders on a machine can link to a checkout of this repository. Once a
merge to `main` is pulled there, every agent on that machine uses it. Before
you merge a new or changed skill that drives a tool, app, device or service:

1. Start one fresh agent outside this repository with `delegate_task`. Point
   it at the branch's `SKILL.md` and give it one small real task.
2. If it fails, fix the skill and try again with another fresh agent.
3. Say in the pull request what the task was and how it went.
