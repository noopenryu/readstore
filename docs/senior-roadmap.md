# PostgreSQL Senior Engineer — Deep-Dive Roadmap (Research)

> Why this exists: the site's six original lessons (01–06) cover the *mid-level
> backend* core well — modeling, everyday queries, upserts, basic EXPLAIN,
> keyset pagination, RBAC/migrations. A senior engineer is expected to go
> further: explain **why** plans change, **what happens under concurrency**,
> and **how the system behaves (and fails) in production at scale**. This
> roadmap is the gap analysis that produced the new senior track (07–10).

## Method

1. Audited lessons 01–06 topic-by-topic (see the "Already covered" column).
2. Compared the gaps against the topical areas of the official PostgreSQL
   documentation (internals & MVCC, planner/statistics, index types,
   replication, partitioning, performance monitoring, backup/upgrade,
   security) and the failure modes that recur in production incident reports.
3. Kept only topics that change real decisions a senior backend engineer
   makes: schema/index choices, transaction design, timeouts/pooling,
   replication and backup strategy, and incident response.

No topic was added merely because it is obscure. Each one below maps to a
decision, a failure mode, or a question seniors actually get asked.

## Competency matrix

| # | Senior topic | The senior signal (what good looks like) | Gap in 01–06 | New |
|---|---|---|---|---|
| 1 | Storage engine & MVCC internals | Explains tuple versions, visibility, HOT updates; predicts why an UPDATE-heavy table slows down | Lesson 3 used transactions as an API; internals never shown | [07](../lessons/07-internals-mvcc-vacuum.html) |
| 2 | VACUUM / autovacuum / bloat / freeze | Reads `n_dead_tup`, tunes per-table autovacuum, spots a long transaction blocking cleanup | Only mentioned `pg_stat_*` names | [07](../lessons/07-internals-mvcc-vacuum.html) |
| 3 | WAL, checkpoints, crash recovery | Knows commit = WAL fsync first; why checkpoint tuning trades IO spikes vs recovery time | Not covered | [07](../lessons/07-internals-mvcc-vacuum.html), [09](../lessons/09-concurrency-replication-scale.html) |
| 4 | Planner & statistics deep dive | Diagnoses a rows=100 vs rows=500k misestimate; fixes with ANALYZE / extended statistics / expression index — not random index adding | Lesson 4 read plans at the surface | [08](../lessons/08-planner-statistics-indexes.html) |
| 5 | Advanced index types | Chooses BRIN/GiST/Bloom/`*_pattern_ops`, knows B-tree dedup & when index-only scans actually skip the heap (visibility map) | B-tree + GIN only | [08](../lessons/08-planner-statistics-indexes.html) |
| 6 | Concurrency anomalies & SSI | Reproduces write-skew; picks SERIALIZABLE + retry, advisory locks, or `SKIP LOCKED` deliberately | Isolation levels named, anomalies not demonstrated | [09](../lessons/09-concurrency-replication-scale.html) |
| 7 | Reliable messaging from Postgres | Builds a job queue (`FOR UPDATE SKIP LOCKED`) and a transactional outbox; knows at-least-once + idempotent consumers | Idempotency keys covered; queues/outbox not | [09](../lessons/09-concurrency-replication-scale.html) |
| 8 | Replication & HA | streaming vs logical replication trade-offs, sync vs async commit, replication-slot WAL retention danger, split-brain/fencing awareness | Not covered | [09](../lessons/09-concurrency-replication-scale.html) |
| 9 | Connection management | PgBouncer mode choice (session/transaction), prepared-statement and session-state caveats, `statement_timeout` safety rails | Not covered | [09](../lessons/09-concurrency-replication-scale.html), [10](../lessons/10-production-operations.html) |
| 10 | Declarative partitioning | RANGE/LIST/HASH design, partition pruning, retention by `DETACH`, uniqueness-must-include-partition-key rule | Mentioned partitioning once in search keywords | [10](../lessons/10-production-operations.html) |
| 11 | Configuration tuning without voodoo | `work_mem` × concurrency arithmetic, checkpoint spreading, `random_page_cost` on SSD — and when to leave defaults alone | "Increase shared_buffers and hope" was a quiz *wrong* answer | [10](../lessons/10-production-operations.html) |
| 12 | Observability & incident runbooks | `pg_stat_statements`, wait events, blocking-lock chains, disk-full / slot / lag / sequence-exhaustion triage | Admin queries listed, no triage flow | [10](../lessons/10-production-operations.html) |
| 13 | Backup, PITR & upgrades | Chooses pg_dump vs base backup + WAL archiving by RPO/RTO; has *tested* a restore; pg_upgrade vs logical-replication upgrade | Migrations covered; backup/restore not | [10](../lessons/10-production-operations.html) |
| 14 | Security at depth | Least-privilege roles, row-level security, safe `SECURITY DEFINER` (`search_path`), audit logging | RBAC modeled as app tables, DB privileges/RLS not | [10](../lessons/10-production-operations.html) |

## Deliberately deprioritised (and why)

- **Memorising exotic syntax** (every `jsonpath` operator, obscure
  aggregate incantations): searchable in the moment; seniors are hired for
  trade-off judgment, not recall.
- **Premature sharding / multi-master**: partitioning and read replicas solve
  most real scaling until they don't; sharding is a last resort because it
  taxes every query. Mentioned as a boundary, not taught as a default move.
- **Cargo-cult tuning**: "set `shared_buffers` to 50%", checkpoint voodoo,
  disabling the planner with `enable_*` switches in production. Lesson 10
  teaches the arithmetic instead.
- **Extension tourism** (TimescaleDB, Citus, pgvector…): worth knowing they
  exist (they change partitioning/vector answers), but the durable skill is
  vanilla PostgreSQL mechanisms underneath.

## Suggested 4-week lab plan (hands-on, local Postgres 14+)

| Week | Lab | Proves |
|---|---|---|
| 1 | Create a hot table, run an UPDATE loop, watch `n_dead_tup` climb, `VACUUM`/`ANALYZE`, verify with `pg_stat_user_tables`; repeat with a wide `fillfactor` and compare HOT behaviour | Lessons 07 mechanics |
| 2 | Seed skewed data (e.g. 99% one `status`), capture a badly misestimated plan, fix it with extended statistics; compare BRIN vs B-tree size/query time on a time-ordered table | Lesson 08 |
| 3 | Two sessions reproducing write-skew, then fix with SERIALIZABLE + retry; build a `SKIP LOCKED` job queue; create a replication slot, stop the consumer, watch WAL grow — then drop it | Lesson 09 |
| 4 | Partition an events table by month, `DETACH` an old partition; break something safely (blocking lock, runaway query) and triage it with `pg_stat_activity`; take a `pg_dump` and a base backup, restore both, time them | Lesson 10 |

## Interview signals this track prepares you for

- *"Our table keeps growing / queries get slower over months — why?"* → vacuum, bloat, freeze horizon (07).
- *This plan estimates 10 rows, runs 10 seconds. What now?"* → statistics, correlation, extended stats (08).
- *"Two on-call doctors, one must always be free — guarantee it in the DB?"* → write-skew, SERIALIZABLE/SSI, retries (09).
- *"Replica lag spiked / primary disk filled at 3am — first three queries?"* → slots, WAL retention, `pg_stat_replication` (09–10).
- *"How do you know your backup works?"* → PITR, tested restores, RPO/RTO (10).

## Sources (official documentation areas consulted)

PostgreSQL documentation, current major version, chapters: *Internals /
Routine Database Administration Tasks (vacuum)*, *Performance Tips /
Planner Statistics*, *Indexes*, *Transaction Isolation*, *Replication*
(streaming & logical), *Partitioning*, *Monitoring / pg_stat views*,
*Backup & Restore*, *Row Security Policies*. Version features referenced
assume PostgreSQL 14+ (HOT/visibility map and declarative partitioning are
older; insert-driven autovacuum analysis and B-tree deduplication are 13+).
