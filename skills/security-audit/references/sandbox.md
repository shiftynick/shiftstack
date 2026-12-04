# Sandbox and write isolation

These rules apply in both modes. They are stated once here; other files point
to this one.

## Reading versus running

Reading source is always allowed and is always read-only. Running anything the
target controls (builds, tests, processes, browsers, emulators, fuzzers, or
processing a fixture with target code) is allowed only inside an OS-enforced
sandbox that has all of these controls:

- No external network. Use an isolated loopback namespace only when the check
  needs a local client and server.
- An empty environment filled from an explicit allowlist of safe values, with
  `HOME`, temporary directories and caches inside the agent's `scratch/`.
- The target and toolchain mounted read-only. The target's processes can write
  only inside the agent's assigned `scratch/` directory.
- Explicit low limits on CPU, memory, processes, file size, disk and wall-clock
  time, for every check, not only ones expected to be expensive.

Examples that can provide this on Linux: `bwrap` with `--unshare-net`,
`--clearenv`, read-only binds and one writable bind for scratch, wrapped in
`prlimit` or `systemd-run --user --scope` with resource properties; or a
container with `--network none`, `--read-only`, a single writable scratch
volume and CPU, memory and PID limits. Check that each control actually took
effect before relying on it.

If any control can't be enforced, don't run target code. Keep the lead as
`needs_validation`, name the missing sandbox control as the blocker, and give a
safe validation plan.

Also:

- Don't install dependencies or let a build fetch them. Use only tools already
  present.
- An agent may make a disposable copy of the source inside its own `scratch/`
  when a build must write beside the source.
- Use dummy principals, fixtures and secrets. Never use real credentials.
- Never probe deployed endpoints, external services, shared infrastructure,
  production identities, other users' data, or live control planes. Never test
  availability against a live or shared process, publish anything, alter a
  release, or spend paid API quota.
- Stop at the minimum local effect that settles the claim: a wrong return
  value, an unauthorized dummy record, a sanitizer report, a policy
  difference. Don't build persistence, post-exploitation or concealment
  material.
- If the deciding fact is outside source and the sandboxed fixture, the lead is
  `needs_validation`.

When recording a reproduced check, record the command, the exact input, the
sandbox limits, and only the allowlisted environment variable names and safe
values needed to reproduce it. Never capture the ambient environment,
inherited variables, credentials, authentication state or unrelated host
paths. Launch from an empty environment instead of redacting one afterwards.

## Write isolation in a full audit

The parent (the agent running the audit) is the only writer of the shared run
files: `run-metadata.json`, `architecture.md`, `coverage-ledger.json`,
`findings.json` and `REPORT.md`.

Each hunter or verifier gets its own directory,
`<output-dir>/agents/<agent-id>/`, holding `scratch/` and `artifacts/`.

- Agent IDs match `^[a-z0-9][a-z0-9_-]{0,63}$` and are never a Windows device
  name (`con`, `prn`, `aux`, `nul`, `com1`–`com9`, `lpt1`–`lpt9`). Lowercase
  only, so no two IDs collide on a case-insensitive filesystem.
- The agent and every process it runs write only to its own `scratch/`.
- `artifacts/` belongs to the parent. It is never exposed to the sandbox, and
  only the parent's own promotion code writes to it.
- No agent changes shared files, target source, retained artifacts or another
  agent's directory. Don't fall back to `/tmp` or the home directory for
  writes.
- Never expose a retained output directory (other than the agent's own
  `scratch/`), another agent's directory, the host home directory,
  credentials, sockets or shared services to target code.

In guidance mode, keep nothing the target's code produced.

## Promoting scratch files to evidence

Everything in `scratch/` is attacker-controlled once target code has run. Only
the parent promotes a file from `scratch/` to `artifacts/`, and only after the
sandbox and all its processes have exited. Hunters and verifiers never do
this; they only name the files they want kept.

Before execution, the parent opens and keeps directory descriptors for the
agent's `scratch/` and `artifacts/` (never passed to the agent or sandbox), and
records the allowlist of expected scratch-relative files with per-file and
total byte limits. Then, for each allowlisted file:

1. Reject an absolute or empty path, and any `.`, `..` or symlinked component.
2. Walk each directory from the kept scratch descriptor with no-follow,
   descriptor-relative opens. Never reopen by path.
3. Open the file no-follow and non-blocking. `fstat` it: it must be a regular
   file with exactly one link and within the size limits. Enforce the limits
   again while reading, copy exactly the checked size, then `fstat` again and
   reject any change in identity, type, link count or size.
4. Walk the destination directories the same way from the kept artifacts
   descriptor. Each existing component must be a real directory; create
   missing ones exclusively, then reopen and check them no-follow.
5. Create the destination file exclusively without following links, check it
   is a regular file with one link, and copy from the checked source
   descriptor.
6. Use equivalent race-safe calls on non-POSIX systems.

Never copy `scratch/` recursively or by glob, never extract an archive into
`artifacts/`, and never promote a symlink, FIFO, socket, device, directory,
hard-linked file, file that changed, or file over its limit. If a check can't
be enforced or fails, discard the file. If it was the deciding evidence, keep
the lead as `needs_validation` with the promotion failure as its blocker.
