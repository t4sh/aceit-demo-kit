---
title: Performance Optimization
description: Making enterprise applications fast and scalable -- database tuning, caching, batch processing, monitoring, and capacity planning.
audience: both
category: skill
related:
  - skills/data-modeling.md
  - skills/reports-dashboards.md
  - skills/deployment-golive.md
  - roles/solution-architect.md
---

# Performance Optimization

## Purpose

Enterprise users expect sub-second response times for daily transactions and fast-loading dashboards. When performance degrades, productivity drops, users lose trust in the system, and they revert to spreadsheets and manual processes. Performance optimization is not a one-time activity -- it is an ongoing discipline of measuring, identifying bottlenecks, and tuning.

Use this skill when a builder needs to:
- Diagnose slow queries and optimize database access patterns
- Design and implement caching layers
- Schedule and tune batch jobs for large-volume processing
- Implement pagination and lazy loading for large datasets
- Set up monitoring, alerting, and SLA dashboards
- Plan capacity for growth

## Key Concepts

### Database Query Optimization

**Indexing strategies:**
- **Single-column index**: Accelerates queries that filter or sort by one column. Create indexes on columns that appear in WHERE clauses, JOIN conditions, and ORDER BY clauses.
- **Composite index**: An index on multiple columns. Column order matters: the index is useful for queries that filter on the first column, or the first and second column, but not for queries that filter only on the second column. Place the most selective column (fewest matching rows) first.
- **Covering index**: An index that contains all columns needed by a query, so the database can satisfy the query entirely from the index without reading the table. Dramatically reduces I/O for read-heavy queries.
- **Partial index**: An index that only includes rows matching a condition (e.g., WHERE status = 'Active'). Smaller than a full index, faster to scan, useful when queries consistently filter for a specific subset.
- **Index maintenance cost**: Every index speeds up reads but slows down writes (INSERT, UPDATE, DELETE) because the index must be updated. Over-indexing a high-write table degrades write performance. Target 3-7 indexes per table as a guideline; benchmark actual workloads.

**Query plan analysis:**
- Use EXPLAIN or EXPLAIN ANALYZE to see how the database executes a query.
- Look for: full table scans (Seq Scan) on large tables, nested loop joins on large datasets, sort operations on unindexed columns, and high row estimates vs. actual rows (indicates stale statistics).
- A query plan that scans 1 million rows to return 10 results has an optimization opportunity. Add an index or rewrite the query to use a more selective filter.

**N+1 query detection:**
- The N+1 problem: a query fetches N parent records, then executes 1 additional query per parent to fetch related child records. Result: 1 + N database round trips instead of 1 or 2.
- Example: fetching 100 purchase orders, then issuing 100 separate queries to fetch the line items for each PO.
- Solution: use eager loading (JOIN or IN-clause) to fetch parents and children in 1-2 queries. In Qore.loq, this often means configuring the entity relationship to eager-load related records or using a list view that fetches related data in bulk.
- Detection: monitor for query patterns where the same query template is executed hundreds of times in a single page load. APM tools highlight N+1 patterns automatically.

### Caching Layers

| Cache Layer | What It Caches | Scope | Invalidation | Latency Reduction |
|------------|---------------|-------|-------------|-------------------|
| **Application cache** | Computed values, configuration, session data | Per-application-instance or shared (Redis/Memcached) | TTL-based, event-based, or manual | Eliminates computation; microseconds vs milliseconds |
| **Query cache** | Database query results | Database server | Invalidated when underlying table data changes | Eliminates query execution; microseconds vs milliseconds |
| **CDN cache** | Static assets (JS, CSS, images, fonts) | Global edge network | TTL-based, cache-busting via versioned URLs | Eliminates network latency; edge vs origin |
| **Browser cache** | Static assets, API responses | Per-user browser | Cache-Control headers, ETags | Eliminates HTTP request entirely |

**Cache design principles:**
- **Cache what is read often and changes rarely**: Lookup tables, configuration settings, organizational hierarchies, GL account lists. These are read on every transaction but change infrequently.
- **Do not cache what changes frequently or must be real-time**: Inventory quantities (stale cache causes overselling), approval statuses (stale cache causes double-approvals), financial balances during close.
- **TTL (Time To Live)**: Every cached value must have an expiration. Without TTL, stale data persists indefinitely. Set TTL based on how much staleness is acceptable: 5 minutes for a dashboard, 1 hour for reference data, 24 hours for static configuration.
- **Cache invalidation**: The two hardest problems in computer science are cache invalidation, naming things, and off-by-one errors. Prefer TTL-based expiration for simplicity. Use event-based invalidation (clear cache when the source record changes) only when staleness is unacceptable.
- **Cache stampede**: When a popular cache entry expires, many concurrent requests simultaneously try to regenerate it, overloading the database. Mitigate with lock-based regeneration (only one request regenerates; others wait) or probabilistic early expiration (randomly expire slightly before TTL).

### Batch Job Scheduling

- **Off-peak windowing**: Schedule resource-intensive batch jobs (month-end close, data warehouse ETL, report generation, data archival) during off-peak hours (nights, weekends). Identify the off-peak window by analyzing system usage patterns across time zones.
- **Chunking**: Process large datasets in chunks (e.g., 1,000 records at a time) rather than loading the entire dataset into memory. Chunking prevents memory exhaustion and allows for progress checkpointing (if the job fails at chunk 500, restart from chunk 500, not from the beginning).
- **Parallelization**: Split batch work across multiple workers. Example: process invoices for region A on worker 1 and region B on worker 2. Requires that the work is partitionable without conflicts (two workers should not update the same record).
- **Idempotency**: Design batch jobs so that running them twice produces the same result as running them once. If a job fails mid-execution and is restarted, it should not create duplicate records or apply transformations twice.
- **Progress tracking**: Log the progress of long-running batch jobs (records processed, elapsed time, estimated time remaining). Expose this via a monitoring dashboard so operations staff can see whether a job is progressing or stuck.
- **Timeout and alerting**: Set maximum expected durations for batch jobs. If a job exceeds its expected duration by more than a threshold (e.g., 2x), trigger an alert. A batch job that normally runs for 30 minutes but has been running for 3 hours likely has a problem.

### Pagination Patterns

| Pattern | How It Works | Pros | Cons | Best For |
|---------|-------------|------|------|----------|
| **Offset-based** | `LIMIT 50 OFFSET 200` | Simple to implement; supports jump-to-page | Slow on large offsets (DB must skip N rows); inconsistent if data changes between pages | Small datasets (< 100K rows); admin interfaces |
| **Cursor-based (keyset)** | `WHERE id > last_seen_id ORDER BY id LIMIT 50` | Fast at any depth; consistent results | Cannot jump to arbitrary page; requires a unique, sequential sort key | Large datasets; infinite scroll; APIs |
| **Seek-based** | Like cursor but on a composite key (e.g., `WHERE (date, id) > (last_date, last_id)`) | Fast; works with non-unique sort columns | More complex query construction | Time-ordered data; event logs; transaction history |

**Pagination rules:**
- Default page size should be 25-50 records for UI list views. Allow power users to increase to 100-200 but never unlimited.
- Always display total record count (or approximate count) so users know the scope of the data.
- For exports, do not paginate -- stream all records to file. But apply a hard limit (e.g., 100K records) and direct larger exports to a background job.

### Lazy Loading vs. Eager Loading

- **Lazy loading**: Related data is fetched only when explicitly accessed. A PO header loads without its line items; line items load when the user clicks "View Lines." Reduces initial load time but can cause N+1 queries if not managed.
- **Eager loading**: Related data is fetched with the parent in a single query (JOIN). A PO header and its line items load together. Increases initial load time but eliminates subsequent round trips.

**Decision rule:**
- If the related data is always needed (invoice lines on an invoice detail screen), use eager loading.
- If the related data is sometimes needed (audit history on a record that is rarely reviewed), use lazy loading.
- If the related data is large (a customer's full order history while viewing their profile), use lazy loading with pagination.

### Connection Pooling

- A database connection pool maintains a set of pre-established database connections that are reused across application requests. Eliminates the overhead of establishing a new connection per request (TCP handshake, authentication, protocol negotiation).
- **Pool size**: Too small and requests queue waiting for a connection (latency spikes). Too large and the database is overwhelmed by concurrent connections (memory exhaustion, lock contention). A starting point: pool size = 2 * CPU cores of the database server. Benchmark under load and adjust.
- **Connection leak**: An application borrows a connection from the pool but never returns it (due to a bug, unhandled exception, or missing finally block). The pool gradually empties. Monitor: if the pool reaches 100% utilization and stays there, suspect a leak. Implement a connection timeout that forcibly reclaims connections idle for more than N seconds.
- **Read replicas**: Route read-only queries (reports, search, dashboards) to a read replica, reserving the primary database for writes. This effectively multiplies read capacity. Configure the connection pool with separate entries for the primary and replica.

### Background Job Queues

- Move long-running or non-urgent operations out of the user's request cycle and into a background queue. The user's request completes immediately with a "processing" status; the background worker handles the heavy lifting asynchronously.
- **Common candidates for background processing**: Report generation, email sending, data export, bulk operations (mass update, mass delete), integration sync jobs, document generation (PDF invoices, statements).
- **Queue design**: Use a persistent queue (Redis, RabbitMQ, SQS, or Qore.loq's built-in job scheduler) so that jobs survive application restarts. Implement retry logic with exponential backoff for transient failures. Set a maximum retry count to prevent infinite loops.
- **Priority queues**: Not all background jobs are equal. User-initiated exports should complete in minutes; nightly ETL can take hours. Use priority levels to ensure time-sensitive jobs execute first.
- **Dead letter queue**: A holding area for jobs that have failed all retry attempts. Monitor the dead letter queue daily; items there represent work that is not getting done.

### Monitoring and Alerting

**APM (Application Performance Monitoring):**
- Track response times for every endpoint and transaction type. Set baselines and alert on degradation.
- Monitor the breakdown: how much time is spent in the application layer vs. the database vs. external API calls?
- Track error rates: 5xx errors (server faults), 4xx errors (client errors, often indicating bad data or missing permissions).

**Custom metrics:**
- **Business metrics**: Transaction processing rate (invoices/hour), queue depth (pending approvals), batch job completion time.
- **Infrastructure metrics**: CPU utilization, memory usage, disk I/O, network throughput, connection pool utilization.
- **Saturation metrics**: How close each resource is to its capacity limit. A resource at 80% utilization is a warning; at 95% it is an emergency.

**SLA dashboards:**
- Display adherence to performance SLAs: "Invoice creation < 2 seconds (99th percentile)." Show current performance vs. target, trend over time, and breach count.
- Use percentiles (P50, P95, P99), not averages. An average response time of 500ms can hide a P99 of 10 seconds. The P99 is what the worst-affected users experience.

**Alerting rules:**
- **Threshold alerts**: Trigger when a metric exceeds a fixed value (e.g., P95 response time > 3 seconds for 5 consecutive minutes).
- **Anomaly alerts**: Trigger when a metric deviates significantly from its historical pattern (e.g., today's error rate is 3x higher than the same time last week).
- **Alert fatigue**: Too many alerts and the team ignores them. Every alert should be actionable. If an alert fires and the response is "ignore it," remove the alert or adjust the threshold.

### Capacity Planning

- **Growth modeling**: Project data volume, user count, and transaction volume 6-12 months forward. Use historical growth rates and known upcoming events (new product launch, seasonal peak, acquisition).
- **Headroom target**: Maintain at least 30-40% headroom on every constrained resource (CPU, memory, database connections, storage). When headroom drops below 30%, begin planning a scaling action.
- **Vertical scaling**: Increase the resources of the existing infrastructure (larger database instance, more memory). Simple but has an upper limit and often requires downtime.
- **Horizontal scaling**: Add more instances (application servers, read replicas). More complex but scales further. Requires the application to be stateless or to externalize state to a shared store.
- **Storage growth**: Database storage grows predictably with transaction volume. Estimate: (average record size * daily transaction count * retention period). Add overhead for indexes (typically 30-50% of table size) and temporary space for queries and maintenance operations.

## Workflow

### 1. Establish Performance Baselines

- Measure current response times for the top 10 most-used transactions (e.g., create invoice, search customer, approve PO, load dashboard).
- Measure batch job durations for all scheduled jobs.
- Record resource utilization during peak hours (CPU, memory, database connections, I/O).
- Document the current data volumes: row counts for top 10 largest tables, database size, index size.
- Define performance targets (SLAs): per-transaction response time targets and batch job duration targets.
- **Watch out for**: Measuring performance only during off-peak hours. Baselines must reflect peak-hour behavior, which is when performance problems actually affect users.
- **Output**: Performance baseline document with current measurements and target SLAs.

### 2. Identify Bottlenecks

- Use APM tools to identify the slowest transactions and their time breakdown (application, database, external calls).
- Run query plan analysis (EXPLAIN) on the slowest database queries. Look for full table scans, missing indexes, and inefficient joins.
- Check for N+1 query patterns: identify pages or API endpoints that generate an unusually high number of database queries.
- Review batch job logs for jobs that have been growing in duration over time (a sign of data volume outpacing the job's design).
- Check connection pool utilization: are requests waiting for database connections?
- **Watch out for**: Optimizing the wrong thing. A query that runs in 50ms but is called 10,000 times per minute is a bigger problem than a query that runs in 5 seconds but is called once per day. Prioritize by total impact (frequency * duration).
- **Output**: Prioritized list of bottlenecks with root cause analysis.

### 3. Optimize Database Access

- Add missing indexes based on query plan analysis. Validate that the index is used by re-running EXPLAIN after creation.
- Rewrite inefficient queries: replace correlated subqueries with JOINs, replace SELECT * with specific columns, add filter predicates to reduce the result set early.
- Resolve N+1 patterns by switching to eager loading or batch fetching for the affected relationships.
- For large aggregation queries (dashboards, reports), create materialized views refreshed on a schedule rather than computing aggregations on every request.
- Update database statistics so the query planner has accurate cardinality estimates.
- **Watch out for**: Adding indexes without monitoring write performance. After adding an index, check that INSERT/UPDATE performance on the table has not degraded below acceptable levels.
- **Output**: Optimized queries with before/after performance measurements.

### 4. Implement Caching

- Identify caching candidates: data that is read frequently and changes rarely (reference data, configuration, lookup tables, computed aggregates for dashboards).
- Choose the cache layer: application cache for per-instance data, shared cache (Redis) for cross-instance data, CDN for static assets.
- Set appropriate TTLs based on staleness tolerance.
- Implement cache invalidation for data that must reflect changes within a tighter window than the TTL allows.
- Monitor cache hit rate. A hit rate below 80% means the cache is not effectively reducing database load. Investigate: TTL too short? Cache key too specific? Data too volatile for caching?
- **Watch out for**: Caching user-specific data without including the user ID in the cache key. This leads to users seeing each other's data -- a security and correctness disaster.
- **Output**: Caching architecture documented with cache layers, TTLs, invalidation strategy, and hit rate monitoring.

### 5. Tune Batch Jobs

- Profile slow batch jobs: where is time spent? Reading data? Processing? Writing results? Waiting on external services?
- Implement chunking for jobs that process large datasets. Set chunk size based on memory constraints and acceptable processing time per chunk.
- Parallelize where possible: split work by partition key (region, entity type, date range) and process partitions concurrently.
- Ensure idempotency: the job can be restarted safely after a failure without duplicating work.
- Move batch jobs to off-peak windows. If the off-peak window is insufficient, optimize the job or increase infrastructure.
- Implement progress tracking and timeout alerting.
- **Watch out for**: Batch jobs that hold database locks for their entire duration. Long-held locks block other operations. Commit work in chunks and release locks between chunks.
- **Output**: Optimized batch jobs with documented run times, chunk sizes, and schedules.

### 6. Set Up Monitoring and Alerting

- Deploy APM to track response times, error rates, and throughput for all endpoints.
- Create custom metric dashboards for business-critical operations (transaction processing rate, queue depth, batch job progress).
- Build an SLA dashboard showing P50, P95, and P99 response times vs. targets.
- Configure threshold-based alerts for critical metrics (response time degradation, error rate spikes, resource saturation).
- Establish an on-call rotation and escalation process for performance alerts.
- Review alert volume weekly. Tune or remove noisy alerts that do not lead to action.
- **Watch out for**: Dashboards that nobody looks at. Assign dashboard owners and review cadences. A monitoring system that is not monitored is useless.
- **Output**: Monitoring and alerting configuration with dashboard URLs, alert rules, and escalation contacts.

### 7. Plan for Capacity

- Project data growth: estimate database size at 6 and 12 months based on current growth rates and known business changes.
- Project user growth: estimate concurrent user count at peak.
- Identify the first resource that will hit capacity (database storage, CPU, connections, application memory).
- Plan the scaling action: vertical upgrade, horizontal scale-out, data archival, or architectural change.
- Set calendar reminders to re-evaluate capacity quarterly.
- **Watch out for**: Assuming linear growth. Business events (acquisitions, product launches, seasonal peaks) cause step-function growth. Include known events in the projection.
- **Output**: Capacity plan with growth projections, resource limits, scaling triggers, and planned actions.

## Decision Guide

### Choosing an Optimization Target

| Symptom | Likely Cause | First Action |
|---------|-------------|-------------|
| Slow page loads for all users | Missing database index or full table scan | Run EXPLAIN on the slowest queries |
| Slow page loads that worsen over time | Growing data volume without corresponding index or archival | Check table sizes; add indexes or implement data archival |
| Intermittent slowness (sometimes fast, sometimes slow) | Connection pool exhaustion or lock contention | Check pool utilization and database lock waits |
| Slow initial page load, fast subsequent loads | Missing browser cache or CDN configuration | Check Cache-Control headers and CDN setup |
| Slow list views with many records | Missing pagination or loading all records | Implement cursor-based pagination |
| Slow dashboard loading | Expensive aggregation queries running on every load | Create materialized views or cache aggregation results |
| Batch jobs exceeding their window | Data volume growth, single-threaded processing | Profile the job; implement chunking and parallelization |
| System-wide degradation during batch jobs | Batch jobs competing with online users for resources | Move batches to off-peak windows; use read replicas for batch reads |

### Caching vs. Materialized View vs. Query Optimization

| Factor | Query Optimization | Materialized View | Application Cache |
|--------|-------------------|-------------------|-------------------|
| Staleness | None (real-time) | Controlled (refresh schedule) | Controlled (TTL) |
| Implementation effort | Low-Medium | Medium | Medium |
| Ongoing maintenance | Low | Medium (refresh monitoring) | Medium (invalidation logic) |
| Works for | Slow individual queries | Expensive aggregations | Frequently read, rarely changed data |
| Does NOT work for | Fundamentally expensive queries on massive data | Data that must be real-time | Data that changes frequently |

### Vertical vs. Horizontal Scaling

| Factor | Vertical Scaling | Horizontal Scaling |
|--------|-----------------|-------------------|
| Complexity | Low (resize instance) | High (load balancing, state management) |
| Downtime | Usually required | Can be zero-downtime |
| Upper limit | Hardware maximum | Theoretically unlimited |
| Cost curve | Linear then steep | More cost-effective at scale |
| Best for | Quick fix, moderate growth | Long-term scaling, high availability |

## Common Patterns

### Index-Only Scan for List Views
Create a covering index that includes all columns displayed in a list view (e.g., customer list: index on (name, email, city, status, created_date)). The database serves the entire list from the index without touching the table. Dramatically faster for list views with filters and sorting.

### Read Replica Offloading
Route all report queries, search queries, and dashboard queries to a read replica. The primary database handles only writes and transactional reads. This is often the single highest-impact performance improvement for enterprise apps with heavy reporting.

### Stale-While-Revalidate Cache Pattern
Serve cached data immediately (even if TTL has expired) while triggering an asynchronous background refresh. The user gets a fast response with slightly stale data; the cache is updated for the next request. Eliminates cache miss latency for non-critical data like dashboard counts and summary statistics.

### Batch Job Checkpoint and Restart
For long-running batch jobs, save a checkpoint after each chunk (e.g., "processed records 1-5000"). If the job fails at record 7,823, restart from chunk 5001 instead of from the beginning. Store the checkpoint in a persistent location (database table or file).

### Data Archival for Performance
Move historical records older than a retention threshold (e.g., transactions older than 2 years) from the active table to an archive table. Active table stays small and fast; archived data remains queryable via a separate archive interface. Reduces index size, improves write performance, and speeds up backups.

### Progressive Loading for Complex Pages
Load the page skeleton immediately (navigation, layout, headers). Then load sections asynchronously in priority order: primary data first (the record being viewed), secondary data next (related records), charts and analytics last. Users see the most important content within 500ms; supplementary content appears within 1-2 seconds.

### Anti-Patterns to Avoid

- **Premature optimization**: Spending a week optimizing a query that runs once a month and takes 30 seconds. Optimize what matters: high-frequency, user-facing operations first.
- **Over-indexing**: Adding an index for every possible query. Each index consumes storage and slows writes. Index strategically based on actual query patterns.
- **Unbounded queries**: API endpoints or list views that return all records with no limit. A table with 5 million records will crash the application if a user requests all of them.
- **Caching everything**: Caching volatile data leads to stale results. Caching rarely-accessed data wastes memory. Cache only the high-read, low-write data.
- **Ignoring the database query planner**: Writing complex queries without checking the execution plan. The database may choose a catastrophically bad plan that a single index could fix.
- **Monitoring without action**: Collecting metrics and building dashboards that nobody reviews. Monitoring is only valuable if someone is responsible for acting on alerts.
- **Scaling before optimizing**: Adding hardware to mask a poorly written query. A query that scans 10 million rows will still scan 10 million rows on a bigger server. Optimize the query first, then scale.

## Checklist

- [ ] Performance baselines established for top 10 transactions and all batch jobs
- [ ] SLA targets defined (P50, P95, P99 response times) for user-facing operations
- [ ] APM deployed and tracking all endpoints
- [ ] Query plan analysis (EXPLAIN) run on the 10 slowest queries
- [ ] Missing indexes identified and created; write performance impact verified
- [ ] N+1 query patterns identified and resolved
- [ ] Eager vs. lazy loading configured appropriately for each entity relationship
- [ ] Materialized views created for expensive aggregation queries (dashboards, reports)
- [ ] Caching implemented for high-read, low-write data with appropriate TTLs
- [ ] Cache hit rate monitored; target > 80%
- [ ] Cache keys include user/role context to prevent data leakage
- [ ] Pagination implemented on all list views and API endpoints (no unbounded queries)
- [ ] Batch jobs profiled and optimized (chunking, parallelization, idempotency)
- [ ] Batch jobs scheduled during off-peak hours
- [ ] Batch job progress tracking and timeout alerting configured
- [ ] Connection pool sized appropriately; connection leak monitoring in place
- [ ] Read replica configured for reporting and search queries (if applicable)
- [ ] Background job queue used for long-running operations (exports, bulk ops, notifications)
- [ ] Dead letter queue monitored for failed background jobs
- [ ] SLA dashboard built with P50/P95/P99 vs. targets
- [ ] Alert rules configured for response time degradation, error rate spikes, and resource saturation
- [ ] Alert rules reviewed for noise; non-actionable alerts removed
- [ ] Capacity plan created with 6-month and 12-month growth projections
- [ ] Data archival strategy defined for tables with high growth rates
- [ ] Capacity review scheduled quarterly

## Related

- [Data Modeling](skills/data-modeling.md) -- schema design (normalization, indexing) is the foundation of query performance
- [Reports & Dashboards](skills/reports-dashboards.md) -- report queries are often the heaviest database consumers
- [Deployment & Go-Live](skills/deployment-golive.md) -- performance testing is a go-live gate
- [Solution Architect](roles/solution-architect.md) -- the role that owns infrastructure and scaling decisions
