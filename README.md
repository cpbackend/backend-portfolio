# Backend & Systems Engineer

**I find the actual root cause, change as little as possible, and prove it with tests.**

Available for contract work · UTC+8 · replies within one business day

`PHP 8 / Yii2` · `TypeScript / Node` · `Scala 3 / ZIO` · `PostgreSQL` · `AWS S3 / IAM` · `Security remediation`

---

## Selected work

### 1. Security remediation: hardcoded cloud credentials and a silent data-integrity bug

`BAWES-Universe/studenthub` · PHP 8 / Yii2 / AWS S3 · *patch available on request*

**The problem.** Two upload endpoints discarded the return value of their storage call. When the
temp-to-permanent bucket copy failed, the controller still saved the new filename and answered
`success` — leaving the database pointing at an object that did not exist. Four other endpoints
called `save()` with no exception handling, so a database failure surfaced as a bare HTTP 500.

**What I changed.**

- The two upload endpoints now check the storage result and return a structured `error` payload
  *before* any write happens.
- All four `save()` calls wrapped in `try/catch` with structured logging, so callers get an error
  object instead of a 500.
- Replaced committed access keys in five environment configs with `getenv() ?: null`, following
  the convention already established in the repository. Missing config now fails closed at use time
  rather than booting with blank credentials.

**Evidence.** 6 files, +118/−20. `php -l` passes on all six changed files and on their pre-change
baselines (12/12), so nothing pre-existing is hidden behind a green check.

**Stated honestly up front.** The repository ships no `vendor/`, so PHPUnit could not run locally.
The media-conversion config block was deliberately left untouched and the diff proves it.

---

### 2. Driver adapter: accepting connection URLs that omit the user or host

`prisma/orm` · TypeScript / PostgreSQL driver adapter · *patch available on request*

**The problem.** `psql mydb` and `postgresql:///mydb` are valid in libpq — the OS user and local
socket fill in what you left out. The adapter passed the URL's empty strings straight to `pg`, and
an empty string is a *set* value, so the fallback never happened and the connection failed with
`User '' was denied access`. A second path rejected `postgres://app@/db` outright because
`new URL()` throws on it.

**What I changed.**

- Skip connection settings whose URL value is the empty string, letting `pg` apply its own
  defaults — exactly what `psql mydb` does.
- When `new URL` throws, accept the URL only if the authority names no host (empty authority, or a
  bare `user@`). Everything else keeps the same error taxonomy.
- Both changes are narrow: a fully specified URL traverses the identical code path as before.

**Evidence.** 66/66 tests pass (vitest, pg 8.22.0), 7 new cases added across 2 source and 2 test files.

**Stated honestly up front.** One of the two suites needs packages whose `exports` point at build
artifacts the monorepo's turbo chain did not produce on this machine. Those three cases were written
but **not executed** — flagged explicitly rather than claimed as green.

---

### 3. Performance: removing a race fast-path that cost more than it saved

`zio/zio` · Scala 3 / ZIO · *patch available on request*

**The problem.** `ZIO.timeoutTO` showed overhead far beyond what the operation should cost. The
internal path entered a race the moment a positive duration was supplied, allocating a competing
fiber even when the timeout could never fire usefully.

**What I changed.**

- Short-circuit the degenerate cases — zero, negative and infinite durations — before the racing
  fast-path, so they no longer allocate a race they cannot win.
- Added regression tests covering the boundary durations so the condition cannot silently regress.

**Evidence.** 2 files, 8.5 KB patch, boundary cases 0 / negative / infinite covered.

**Note on method.** An earlier attempt had deleted concurrency test files and disabled a stress-test
plugin in order to make the build pass locally. Those 1,372 lines of deletions were discarded; only
the source fix and its tests were kept. A local build workaround is not a deliverable.

---

## How I work

- **Root cause before code.** Two of the three cases above had a cheaper "fix" available that would
  have hidden the real defect. Both writeups explain why the narrow change is the correct one.
- **Never overclaim.** Every unexecuted test, every unrunnable suite and every workaround is written
  into the writeup, not left for the reviewer to discover.
- **Smallest correct diff.** Conventions already established in the repository are followed rather than
  reinvented. Untouched code stays untouched, and the diff is the proof.
- **Tests as evidence.** Where a suite could not run, I say so and show what I ran instead, plus a
  baseline comparison.

---

## Stack

| | |
| --- | --- |
| Languages | PHP 8, TypeScript, JavaScript, Scala 3, Python, SQL, PowerShell |
| Backend | Yii2, Node.js, REST API design, driver adapters, PostgreSQL, MySQL, SQLite |
| Cloud & security | AWS S3 / IAM, credential remediation, fail-closed config, structured error logging |
| Testing | PHPUnit, vitest, ScalaTest / ZIO Test, lint baselines, regression-first patches |
| Also | Git, CI pipelines, data pipelines, Linux, technical documentation and PR writing |

---

## Good fit for

- Bug diagnosis on an unfamiliar codebase — root cause found and written up clearly
- Security remediation: hardcoded credentials, fail-open config, silently swallowed errors
- Test coverage on code that currently has none
- Driver / adapter / integration layer work
- Reviewing or rescuing a pull request someone else abandoned

**Not a fit for:** front-end or visual design work, or "just make the tests pass" — if the tests are
right and the code is wrong, I fix the code.

---

## Contact

Every patch, root-cause writeup and review note above is held as a local branch and sent on request.
None of them are claimed to be merged upstream.
