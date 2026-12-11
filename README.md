# PostgreSQL for Backend Engineers — GitHub Pages site

A phone-first, no-build static site for learning the SQL a mid-level backend
engineer uses daily — plus a senior deep-dive track (lessons 7–10: internals,
planner statistics, replication/HA, production operations) — focused on
PostgreSQL. No frameworks, no analytics —
plain HTML/CSS/JS, so it loads fast on mobile and works from any static host.

**Live site:** after enabling Pages (below), it will be at
`https://noopenryu.github.io/readstore/`

## What's inside

| Lesson | Topic |
|---|---|
| 1 | [Modeling & types](lessons/01-modeling-and-types.html) — bigint vs UUID, `timestamptz`, money as cents, constraints, JSONB decisions |
| 2 | [Queries in depth](lessons/02-queries-in-depth.html) — JOIN fan-out, aggregation, CTEs, window functions, `DISTINCT ON` |
| 3 | [Writes & transactions](lessons/03-writes-and-transactions.html) — upserts (`ON CONFLICT`), `RETURNING`, isolation levels, locking, deadlocks, optimistic locking |
| 4 | [Indexes & EXPLAIN](lessons/04-indexes-and-explain.html) — composite/partial/covering indexes, GIN, reading `EXPLAIN ANALYZE` |
| 5 | [Performance patterns](lessons/05-performance-and-patterns.html) — keyset pagination, N+1 fixes, JSONB querying, full-text search, `pg_stat_*` admin queries |
| 6 | [Backend playbook](lessons/06-backend-playbook.html) — RBAC schema, soft deletes, idempotency keys, safe migrations, interview drills, one-page cheat sheet |
| 7 | [Internals: MVCC, VACUUM & bloat](lessons/07-internals-mvcc-vacuum.html) — **senior** · tuple versions, HOT updates, visibility map, autovacuum/freeze, WAL & checkpoints |
| 8 | [Planner, statistics & advanced indexes](lessons/08-planner-statistics-indexes.html) — **senior** · misestimate triage, extended statistics, join algorithms, parallel query, BRIN/GiST/Bloom |
| 9 | [Concurrency, replication & scale](lessons/09-concurrency-replication-scale.html) — **senior** · write skew/SSI, advisory locks, `SKIP LOCKED` queues, outbox, streaming vs logical replication, PgBouncer |
| 10 | [Production operations](lessons/10-production-operations.html) — **senior** · partitioning, tuning arithmetic, `pg_stat_statements`/wait events, PITR & tested restores, RLS, incident runbooks |

**Senior-track research:** [docs/senior-roadmap.md](docs/senior-roadmap.md) — the gap analysis
(competency matrix, deliberately-deprioritised topics, 4-week lab plan, interview
signals) behind lessons 7–10.

Features: lesson search on the home page, per-lesson quizzes with explanations,
copy buttons on every code block, exercises with reveal-answers, and progress
tracking (`localStorage` only — no account, no tracking). The UI is
mobile-first: ≥48px tap targets, a bottom navigation bar with safe-area
insets, horizontally-scrollable code/tables, and dark-mode support via
`prefers-color-scheme`. One running example schema (users / products /
orders / order_items) is used throughout.

## Enable GitHub Pages

This repo is configured for **branch-based** Pages (enabled via the API):
**Settings → Pages → Source: Deploy from a branch → `main` / `(root)`**.
Every push to `main` redeploys automatically; there's a `.nojekyll` file so
Jekyll doesn't interfere. To re-enable from scratch: push to `main`, then set
that source in Settings → Pages and wait ~1 minute for the first build.

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Structure

```
index.html                  home, curriculum, search, progress
lessons/*.html              the ten lessons (1–6 core, 7–10 senior deep-dive)
docs/senior-roadmap.md      senior-topic research / gap analysis
assets/css/home.css         home-page styles (mobile-first)
assets/css/style.css        lesson-page styles (light + dark)
assets/js/main.js           copy buttons, quizzes, progress, search
```

## Editing

Lessons are plain HTML — edit a file, push, done. Keep code blocks in
`<pre><code>` (a Copy button is added automatically), quizzes as
`.quiz` blocks with `data-correct="true|false"` options and a
`.quiz-feedback[data-explain]`, and completion buttons carrying
`data-complete-btn="<slug>"` matching the home-page card slug.
