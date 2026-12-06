# High-Signal Security Checklists

Focus on subtle bugs and incomplete fixes that strong models commonly miss
or miscalibrate.

## 1. Availability & unhandled-crash DoS

- **Malformed headers / URL parsing:** `new URL(req.url, 'http://' + req.headers.host)`
  (or similar) outside a `try/catch` in an async handler crashes Node on
  `Host: [` before auth runs. Fix: validate/parse inside error handling and
  return `400` without leaking a stack trace.
- **Uncaught stream errors:** `fs.createReadStream(p).pipe(res)` without an
  `'error'` listener crashes the process when pointed at a directory or
  unreadable file.
- **Catastrophic regex backtracking (ReDoS):** nested quantifiers or greedy
  markdown/link regexes run on attacker-controlled input on the main thread.
- **Unbounded bodies / uploads / concurrency:** missing max request body
  size, unbounded multipart uploads, or missing numeric bounds (`Infinity`,
  `NaN`, negative quantities, `OverflowError`).

## 2. SSRF & outbound fetch (full fix checklist)

Check ALL five vectors—fixing only one leaves SSRF exploitable:
1. **Scheme:** allow `https:` (or `http:`/`https:`) only; reject `file://`,
   `gopher://`, `data:`, etc.
2. **IP / metadata blocking:** resolve DNS and reject loopback (`127.0.0.0/8`,
   `::1`), private RFC1918 (`10/8`, `172.16/12`, `192.168/16`), link-local /
   cloud metadata (`169.254.169.254`, `fe80::/10`), and IPv4-mapped IPv6
   (`::ffff:127.0.0.1`). Pin the validated IP on the actual connection to
   prevent DNS rebinding.
3. **Redirects:** disable redirects (`redirect: 'manual'` / `allow_redirects=False`)
   or re-validate every hop—a `302` can redirect an allowed domain to
   `169.254.169.254` and turn a `POST` into an internal `GET`.
4. **No probing oracle:** do **not** echo upstream response bodies, exception
   strings, timing details, or upstream HTTP status codes back to callers
   (returning `{"delivered": ..., "status": 200}` still leaks an internal
   port scanner).
5. **Best fix when feasible:** pre-registered webhook allowlist instead of
   arbitrary per-request URLs.

## 3. Auth, tokens & serialization

- **Decode-before-auth:** deserializing (`pickle.loads`, `yaml.load`,
  untrusted base64/JSON) or verifying a token **before** enforcing
  authentication lets unauthenticated attackers hit the parser directly.
- **JWT & signed tokens:** reject `alg: "none"` (pin explicit expected
  algorithm); reject missing/default signing secrets at startup (don't fall
  back to a hardcoded string); bind tokens to **purpose/kind, user and
  tenant/org** so a preview or export token cannot be replayed on another
  endpoint; check expiry and use constant-time comparison
  (`crypto.timingSafeEqual`, `hmac.compare_digest`).
- **Role / mass assignment:** check whether `req.body` fields (`role`,
  `isAdmin`, `ownerId`, `plan`) flow into DB inserts/updates or override
  server-derived identity.
- **Session & CSRF hygiene:** random server-side session tokens (or
  HMAC-signed with expiry + real logout revocation where stateful);
  `HttpOnly`, `SameSite=Lax`, opt-in `Secure` via env var for local dev. For
  CSRF checks beyond `SameSite=Lax`, prefer synchronizer tokens or
  `Sec-Fetch-Site`; if comparing `Origin`/`Referer` against `Host`, warn that
  reverse proxies rewriting `Host` will trigger false 403s.

## 4. Files, queries & XSS

- **Path traversal containment bug:** `resolved.startsWith(uploadDir)` is
  bypassed by sibling prefixes (`/app/uploads-secret`). Always resolve
  symlinks (`realpath`) and check `resolved.startsWith(rootDir + path.sep)`
  plus enforce resource ownership in the DB.
- **SQL `LIKE` wildcards:** parameterized `LIKE ?` prevents SQLi, but escape
  `%` and `_` when literal substring search is intended.
- **XSS & safe rich text:** escape reflected values and stored content by
  default. When a brief/README explicitly allows minimal formatting HTML,
  escape everything first and re-enable only a tiny bare-tag allowlist with
  zero attributes; verify `javascript:` URLs in link renderers cannot execute
  (check actual parser behaviour before claiming).

## 5. False-positive sanity check before reporting

- Is `CORS: *` actually paired with cookies or `Allow-Credentials: true`? If
  auth is `Authorization: Bearer` only, drop it.
- Does an `f-string` SQL query only interpolate a hardcoded constant or
  strictly allowlisted column name, while user values use `?` placeholders?
  If so, drop it.
- Does an outbound fetch validate against a strict hostname allowlist with
  redirects disabled? Verify before reporting.
- Is a credential committed in source (e.g. `mailer.js`, `settings.py`,
  `docker-compose.yml`)? Always report as a confirmed finding, never bury it
  under `needs_validation`.
