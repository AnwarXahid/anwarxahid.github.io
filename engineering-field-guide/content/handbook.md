# Senior Software Engineer Interview Handbook

**Target:** Experienced generalist/backend engineers preparing for Google-style L4/L5 or Amazon-style SDE II/III interviews. Representative questions, not a verified list of questions used by either company. Python is used for the optional implementation exercises. Scale and workload figures are illustrative assumptions.

## 1. System design: the interview method

In a 45–60 minute practice round, spend approximately 5 minutes on requirements, 5 on workload and interfaces, 10 on the initial architecture, 15–25 on the hardest trade-offs, and the remainder on failures and testing. This is a practice allocation, not a company rule. Clarify whether you need strict ordering, global deployment, freshness, durability, data retention, and acceptable downtime. Design around those requirements rather than naming products.

### Capacity and reliability

- Average QPS = requests per day / 86,400. Peak QPS must be separately estimated. 100 million requests/day gives roughly 1,157 average QPS.
- Little's law: L = arrival rate × mean time in a stable system. At 20,000 QPS and 0.1 s mean latency, the system holds about 2,000 requests on average. This is not necessarily the number of threads needed.
- Estimate storage from records/day × bytes/record × retention × replicas, then account separately for indexes, compression, temporary files and backups. 1 million 1 KB records/day is about 1 GB/day before overhead.
- 99.99% time-based availability permits about 52.6 minutes of downtime per 365-day year. Request-based SLOs count successful requests instead. Use error budgets to decide when reliability work takes priority over new features.
- In a simple M/M/1 queue, mean time in system = 1/(service rate − arrival rate). Near saturation, latency grows rapidly; real service times may not match the model.
- Amdahl's law: speedup = 1/[(1−p)+p/N], where p is parallelizable fraction and N is workers. Adding workers cannot remove sequential bottlenecks.

### High-value questions and sample answers

**1. Why does scaling out sometimes reduce throughput?** More workers can create contention on the database, synchronization, cache coherence and network overhead. Measure throughput versus concurrency and identify the shared bottleneck. Reduce shared state, batch operations and limit concurrency before adding capacity.

**2. How do you stop retry storms?** Enforce end-to-end deadlines, bounded retries with exponential backoff and jitter, retry budgets and idempotency. Retry transient failures only. Avoid each layer independently retrying, which multiplies total attempts.

**3. What is a circuit breaker versus a bulkhead?** A breaker temporarily stops calls to an unhealthy dependency; a bulkhead isolates resources such as connection pools so that one dependency cannot exhaust all capacity. Both are different from a timeout, which bounds one operation.

**4. Why can p99 get worse when each microservice looks fast?** Fan-out waits for the slowest dependency. If 100 independent calls each have 1% chance of exceeding a threshold, the chance at least one exceeds it is 1−0.99^100, about 63%. Correlations can change this result. Reduce fan-out, impose deadlines, and use bounded hedging only where extra load is safe.

**5. How do you protect a database after cache failure?** Request coalescing, bounded fallback concurrency, stale serving if acceptable, TTL jitter, rate limits and recovery warming. A cache is not a substitute for provisioning a realistic fallback.

**6. Replication versus sharding?** Replication adds copies for availability and read scaling; sharding partitions storage and workload. Replicas can lag; shards introduce routing, cross-shard transactions and rebalancing. Hot keys can remain hot after sharding.

**7. What does CAP actually say?** During a partition, a distributed service cannot guarantee both linearizability and availability as defined by CAP. It is not a general rule that all databases permanently choose any two of three. PACELC additionally describes latency/consistency trade-offs during normal operation.

**8. How does quorum work?** For N replicas, R+W>N gives intersecting read and write quorums under a fixed replica set. It does not by itself guarantee linearizability: version handling, concurrency, membership and the replication protocol matter. Majority consensus protocols add rules for safe commitment and leadership.

**9. What does Raft do?** Elect a leader, replicate an ordered log, commit entries according to quorum and term rules, and apply committed operations to replicated state machines. A minority partition cannot commit new entries. It is not Byzantine fault tolerant.

**10. How do you prevent split brain writes?** Use consensus-backed leadership and fencing tokens enforced by the resource receiving writes. A lease alone is insufficient because a paused process can resume after expiry.

**11. At-most-once vs at-least-once vs exactly-once?** At-most-once may lose work; at-least-once may repeat work. Exactly-once externally visible effects require a defined boundary, deduplication, transactional state or a destination providing idempotency. A broker's delivery guarantee does not automatically cover an external payment API.

**12. What is transactional outbox?** In one local transaction insert both domain changes and an event into an outbox table. A relay publishes events; the consumer deduplicates using event ID. This eliminates the database/message broker dual-write gap, not every possible duplicate.

**13. When do you use a Saga?** When a business operation spans services without one ACID transaction. Each step commits locally; failures trigger compensating actions or forward recovery. Compensation is not necessarily equivalent to undoing the original effect. Use a durable workflow state and reconciliation.

**14. Queue vs stream?** A work queue typically distributes jobs to workers; a retained event log allows consumers to replay and independently track positions. Some products support both patterns. Partitioned logs normally guarantee ordering within a partition rather than across all partitions.

**15. How do you design a distributed rate limiter?** Token bucket with capacity B and refill rate r permits controlled bursts while limiting long-run rate. Make the consume/refill operation atomic. Use per-key state, expiry and safe time handling; global limits can use centralized state or partitioned quotas with explicit approximation. Decide fail-open vs fail-closed by risk.

**16. How do you deploy without downtime?** Rolling or canary release, readiness probes, graceful connection draining, rollback, and compatible schema/API changes. Use expand–migrate–contract for breaking database changes. Monitor errors, latency, saturation and correctness during release.

**17. What do you monitor?** Request rate, errors, latency distribution, saturation, queue age, dependency failures and business invariants. Use traces for request paths and structured logs for diagnosis. Alert on user impact and actionable signals; do not log secrets or private data.

### Worked system design A: URL shortener

Requirements: create mapping, redirect, optional expiry and analytics. Assume 100 million reads/day and 1 million writes/day; about 1,157 and 12 average QPS respectively, with peak factors to be clarified. API: POST /urls; GET /{id}. Table: short_id PK, long_url, created_at, expires_at. Use a unique ID encoded Base62 (seven characters provide about 3.52 trillion possible strings) or random codes with a uniqueness check. Cache mappings; use CDN if redirect semantics permit. DB sharding by short ID only when necessary. Analytics goes through a queue. Protect against spam, open-redirect abuse, malformed URLs and hot keys. Use 302 for changeable redirects; permanent caching from a 301 can undermine analytics and edits. Follow-up: if cache fails, cap database fallback; if a region fails, routing and replication determine availability and freshness.

### Worked system design B: E-commerce checkout / ticket booking

Invariant: confirmed sales must not exceed inventory. API POST /reservations with idempotency key, POST /checkout, GET /orders/{id}. For quantity one, a local atomic conditional update decreases available inventory only when it is positive; check affected row count, and insert a reservation in the same transaction. Give reservation an expiry and explicit state. Payment is an external operation: use provider idempotency, durable workflow state and an outbox. On payment success confirm the reservation; on timeout reconcile the provider status before retrying or releasing. Expiry and confirmation compete via conditional state transitions; define the business policy for late payment (refund or fulfill if possible). Do not hold database transactions open across external calls. Under hot demand, queue admission and partition by event or inventory unit if appropriate, without relaxing the no-oversell invariant. Verify with concurrent booking tests, failure injection and reconciliation reports.

### Worked system design C: Chat application

Define one-to-one and group chat, offline messages, ordering per conversation, and delivery/read receipts. Clients connect through WebSocket gateways. Authenticate and authorize conversation access. Persist messages before acknowledging, give each client message an idempotency ID, and assign a server ordering sequence per conversation if required. Publish durable events to recipient delivery workers; offline clients fetch from last acknowledged cursor. Partition conversation data by conversation ID. Use presence as soft, expiring state rather than strong global truth. Push notifications for disconnected devices. Reconnect with cursor, deduplicate, and handle gaps. Group chat may use fan-out-on-write for smaller groups and pull or hybrid mechanisms for very large groups. End-to-end encryption, multi-device keys and global ordering are separate design requirements, not automatic properties of WebSockets.

### Worked system design D: News feed

Define timeline ranking vs chronological, freshness, visibility and pagination. Store posts and follower relationships. For ordinary accounts, asynchronously fan out post IDs to followers' feed stores. For celebrities, fetch recent posts on read and merge with precomputed feeds (hybrid). Cache post content, use cursor pagination, and validate visibility/deletion at read time when needed. Feed generation is eventually consistent; posting itself may require read-your-writes. A celebrity post should not generate millions of synchronous writes on the request path. Monitor fan-out queue age and feed freshness.

### Worked system design E: Distributed job scheduler

API submits job with schedule, payload reference, priority and idempotency key. Durable job records contain state, next run time, attempt count and lease version. Scheduler identifies due jobs (indexed DB or timer partitions) and enqueues runnable tasks. Workers acquire leases; use heartbeat, fencing and conditional state transitions. Expired work is retried with backoff; permanent failures go to a dead-letter path. For periodic jobs define whether missed executions are skipped, coalesced or replayed. For dependencies use DAG validation and indegree-based readiness; persist completion. Avoid pretending a priority queue provides durable scheduling by itself. Make task effects idempotent.

### Additional architecture practice

- Video platform: multipart upload to object storage, transcode asynchronously into bitrate variants, serve through CDN, metadata database, authorization and content lifecycle.
- File sync: immutable chunks, hashes, manifest versions, upload missing chunks, conflict resolution and resumable transfers. Hashes establish integrity, not authorization.
- Ride matching: geospatial cells, frequent location updates, candidate search in nearby cells, matching service, atomic driver assignment, expiry and retries. GPS can be stale.
- Search: crawl or ingest, normalize/tokenize, build inverted index, retrieve ranked candidates, cache, update via CDC, measure freshness and relevance.
- Notification system: event intake, user preferences, deduplication, channel-specific workers, provider rate limits, retries, dead-letter queue and delivery metrics.

## 2. Databases: interview questions and answers

**18. B+ tree vs LSM tree?** B+ tree indexes navigate page-sized ordered nodes to linked leaves; point and range access are predictable. LSM writes enter memory and a WAL, flush to immutable sorted runs, then compact. LSM trades write locality for read/space amplification and background compaction. Neither is universally faster. Measure read/write mix, range scans, latency, disk budget and maintenance cost.

**19. Why isn't a hash index always faster?** It can be excellent for equality, but does not naturally support ordered traversal, prefix/range queries or ORDER BY. A B-tree supports ordered access. Disk locality and page caching can dominate theoretical comparison complexity.

**20. Composite index (a,b,c): which queries use it?** Leading equality constraints and then a range are a common efficient pattern. Queries on b alone often cannot efficiently seek this index, although optimizers can sometimes use skip scans or other plans. Test EXPLAIN; a covering index may avoid a table lookup, depending on visibility and engine.

**21. Why does adding an index slow writes?** Updates must maintain index entries, consuming I/O, storage, memory and WAL. Random insertions can split pages. Indexes also compete for cache. Add indexes to serve actual query patterns, not every field.

**22. MVCC vs locking?** MVCC keeps versions for visibility under a snapshot, reducing reader/writer blocking. It does not eliminate write conflicts or guarantee serializability. Long transactions can retain old versions and increase bloat.

**23. Isolation anomalies?** Dirty read sees uncommitted changes; nonrepeatable read sees a changed row on reread; phantom sees changed membership of a predicate; lost update overwrites concurrent work; write skew violates a cross-row invariant. Actual isolation behavior varies by engine. Serializable guarantees equivalent results to some serial execution, often via retries or locking.

**24. How do you prevent overselling?** Atomic conditional update with affected-row validation; insert reservation in same transaction. For invariants across multiple rows use appropriate locking, constraints or serializable isolation. Retry serialization failures safely.

**25. Optimistic vs pessimistic concurrency?** Optimistic compares a version or condition at write time and retries conflicts; good when conflict is rare. Pessimistic locks early; useful for some high-contention operations but introduces waits/deadlocks. Select based on contention and invariant.

**26. What is WAL?** Log changes durably before corresponding data pages must be persisted; recovery can replay logged changes according to engine semantics. Commit durability depends on flush and replication settings. WAL is not a replacement for backups.

**27. SQL vs NoSQL?** Choose by access pattern, transaction scope, relationships, operational model, scale and consistency. Distributed relational databases exist, and NoSQL products may provide transactions. Start with the simplest system meeting the requirements.

**28. How do you troubleshoot a slow query?** Inspect actual execution plan, row estimates, scans, joins, sort spills, lock waits, statistics, index selectivity and I/O. EXPLAIN ANALYZE executes a query on many engines, so use caution for writes or expensive production operations. Optimize bottleneck, remeasure and test regressions.

**29. Offset vs cursor pagination?** Large OFFSET often scans/discards preceding entries and shifts under inserts/deletes. Cursor pagination seeks using a stable ordered key such as (created_at,id), ideally indexed. It avoids many of those issues, but a mutable sort key or changing dataset can still cause duplicates/misses absent snapshot semantics.

**30. How do you migrate a huge production table?** Add backward-compatible schema, deploy compatible readers/writers, backfill in bounded batches, validate counts/checksums/invariants, switch traffic, then remove old schema. Monitor locks, replica lag, throughput, and have rollback plan.

### SQL practice with sample answers

**Second-highest distinct salary** (NULL if no second salary): `SELECT MAX(salary) FROM employees WHERE salary < (SELECT MAX(salary) FROM employees);`

**Top three distinct salaries per department, including ties:** use `DENSE_RANK() OVER (PARTITION BY department_id ORDER BY salary DESC)` in a subquery and filter rank <= 3. Filter NULL salaries if they are not meaningful. Use ROW_NUMBER if exactly three rows are required with deterministic tie-breaking.

**Customers with no orders:** `SELECT c.id FROM customers c WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);` NOT EXISTS avoids the NULL pitfalls of NOT IN.

**Latest order per customer:** `ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY created_at DESC, id DESC)`, filter row number 1. Deterministic ID breaks timestamp ties.

**Prevent overselling:** `UPDATE inventory SET available = available - 1 WHERE product_id = ? AND available > 0;` Check affected rows before recording reservation. The parameter placeholder is driver-specific.

## 3. Algorithms and data structures: pattern recognition

| Pattern | Signal | Typical complexity / example |
|---|---|---|
| Hash map | Fast membership, frequency, complements | Expected O(n), Two Sum |
| Two pointers | Sorted input or opposite ends | O(n), sorted Two Sum |
| Sliding window | Contiguous range, maintain state | Often O(n), longest distinct substring |
| Prefix sum + map | Exact subarray sum, negatives allowed | Expected O(n), subarray sum K |
| Binary search | Sorted domain or monotone predicate | O(log n) or O(n log range) |
| Heap | Streaming top K, merge sorted lists | O(n log k) |
| Monotonic stack | Next greater/smaller boundary | O(n) |
| Monotonic deque | Moving-window min/max | O(n) |
| Sort + sweep | Overlaps or simultaneous events | O(n log n) |
| BFS | Minimum hops with equal edge costs | O(V+E) |
| DFS | Connectivity, tree traversal, cycles | O(V+E) |
| Topological sort | Dependencies in a DAG | O(V+E) |
| Dijkstra | Nonnegative edge weights | O((V+E) log V) with appropriate heap |
| Union-Find | Incremental undirected connectivity | Amortized O(alpha(n)) per operation |
| Dynamic programming | Overlapping subproblems and reusable states | States × transition cost |
| Trie | Prefix search | O(length) per lookup with suitable child structure |
| Backtracking | Enumerating valid combinations | Often exponential |
| Greedy | Local decision can be proved safe | Problem-dependent |

### Worked questions (solution intuition + complexity)

**31. Two Sum**: [2,7,11,15], target 9 → indices [0,1]. Scan, look up target−current in a hash map of earlier elements, then insert. Expected O(n) time and O(n) space. In sorted input, two pointers use O(1) extra space.

**32. Longest substring without repeating characters**: abcabcbb → 3. Maintain left boundary and last-seen position; on repeat, set left=max(left,last_seen+1). Update max length. O(n) expected time, O(distinct characters) space.

**33. Subarray sum equals K**: [1,−1,0], K=0 → 3. A subarray sum is prefix[j]−prefix[i]. Track counts of prior prefix sums, initialize count[0]=1, add count[current−K] before inserting current. O(n) expected time/space. Sliding window fails generally with negative values.

**34. Merge intervals**: [[1,3],[2,6],[8,10]] → [[1,6],[8,10]]. Sort by start and merge when next start <= current end for closed intervals. O(n log n) time, O(n) output. Clarify endpoint conventions.

**35. Meeting rooms II**: [[0,30],[5,10],[15,20]] → 2 rooms. Sort by start, maintain min-heap of end times of active meetings, pop all ends <= next start, push new end, track maximum size. O(n log n) time, O(n) space. Half-open intervals permit immediate reuse.

**36. Top K frequent elements**: [1,1,1,2,2,3], k=2 → [1,2]. Count frequency, maintain min-heap of size k. O(n+u log k) expected time, O(u+k) space, where u is unique count. Buckets can give O(n) time at extra space cost.

**37. Kth largest element**: [3,2,1,5,6,4], k=2 → 5. Use size-k min-heap O(n log k), or randomized quickselect expected O(n), worst O(n²). Median-of-medians guarantees linear worst-case selection. Heap works for streams.

**38. Number of islands**: Grid of 0/1 cells. Start BFS/DFS at each unvisited 1, mark entire four-connected component, increment count. O(rows×cols) time, O(rows×cols) worst auxiliary space. Clarify whether diagonal adjacency counts and whether mutation is permitted.

**39. Course schedule**: Directed edges prerequisite→course. Use indegree and Kahn's algorithm. If processed nodes fewer than total, a cycle prevents completion. O(V+E). Can return one valid ordering; not necessarily unique.

**40. Shortest path**: Use BFS for equal edge weights; Dijkstra for nonnegative weights; Bellman–Ford for negative weights and reachable negative-cycle detection. Dijkstra's correctness relies on finalized shortest distances under nonnegative weights.

**41. Coin change**: coins [1,2,5], amount 11 → 3. dp[0]=0; dp[x]=min(dp[x−coin]+1) over valid coins, unreachable = infinity. O(amount×number of coins), O(amount) space. Pseudopolynomial in numeric amount. Greedy fails for coins [1,3,4], amount 6.

**42. Longest increasing subsequence**: [10,9,2,5,3,7,101,18] → 4. Maintain smallest possible tail for each subsequence length, binary search first tail >= current for strictly increasing variant. O(n log n) time, O(n) space. Tails array is not necessarily a valid subsequence; store predecessor indices to reconstruct one.

**43. LRU cache**: Hash map key→node plus doubly linked list ordered by recency. On get/update move node to most recent end; when full evict least recent. Expected O(1) per operation, O(capacity) space. Handle zero capacity, concurrency and TTL separately.

**44. Median from data stream**: Max-heap for lower half, min-heap for upper half. Keep sizes differing at most one and every lower value <= every upper value. Insert O(log n), median O(1), space O(n). For huge streams consider approximate quantile algorithms.

**45. Trapping rainwater**: Two pointers with left_max and right_max. Advance the side with smaller current boundary maximum, adding its difference from current height. O(n) time and O(1) space. Invariant: a known taller opposite boundary makes the lower side's trapped water final.

**46. Minimum processing capacity**: Work [3,6,7,11], deadline 8 integer time slots, tasks individually rounded up. Speed 4 requires 1+2+2+3=8 slots; speed 3 requires 10. The predicate is monotone: if speed s works, higher speeds work. Binary search first feasible speed. O(n log max(work)). Requires at least as many slots as nonzero tasks under these assumptions.

**47. Detect linked-list cycle**: Slow moves one step, fast moves two. A meeting indicates a cycle. To find its entry, move one pointer to head, then both one step until meeting. O(n) time and O(1) space.

### Reference implementations (Python 3)

```python
from collections import defaultdict, deque

def subarray_sum(nums, k):
    counts = defaultdict(int, {0: 1})
    prefix = answer = 0
    for x in nums:
        prefix += x
        answer += counts.get(prefix - k, 0)
        counts[prefix] += 1
    return answer


def course_order(n, edges):  # edges: (prerequisite, course)
    graph = [[] for _ in range(n)]
    indegree = [0] * n
    for a, b in edges:
        graph[a].append(b)
        indegree[b] += 1
    ready = deque(i for i in range(n) if indegree[i] == 0)
    order = []
    while ready:
        a = ready.popleft()
        order.append(a)
        for b in graph[a]:
            indegree[b] -= 1
            if indegree[b] == 0:
                ready.append(b)
    return order if len(order) == n else None


def longest_distinct(s):
    left = best = 0
    seen = {}
    for right, ch in enumerate(s):
        left = max(left, seen.get(ch, -1) + 1)
        seen[ch] = right
        best = max(best, right - left + 1)
    return best
```

Complexities: subarray_sum O(n) expected time/space; course_order O(V+E) time/space; longest_distinct O(n) expected time and O(distinct characters) space. These are illustrative implementations, not production APIs.

## 4. Coding, low-level design and CS fundamentals

**48. How do you make code thread-safe?** Identify shared mutable state and required invariants. Protect compound operations with locks, atomics appropriate to the invariant, ownership or message passing. A thread-safe collection alone does not make a read-then-write sequence atomic.

**49. What causes deadlock?** Mutual exclusion, hold-and-wait, no preemption and circular wait are the classical necessary conditions. Use consistent lock acquisition order, short critical sections, and appropriate retries. Distinguish deadlock from starvation and livelock.

**50. Processes vs threads vs async?** Processes normally isolate address spaces; threads share process memory; async tasks yield cooperatively at suspension points. Async is useful for many concurrent I/O operations, not automatic CPU parallelism. Blocking a shared event loop delays other tasks.

**51. Why does an array often outperform a linked list?** Contiguous memory improves cache locality and prefetching; linked list pointer chasing can cause cache misses. Big-O hides constants and memory-access cost. Lists can still be appropriate for known-node insertions or stable references.

**52. TCP vs UDP?** TCP is a reliable ordered byte stream, not a message protocol. UDP sends datagrams without built-in reliability/ordering. QUIC adds transport capabilities over UDP and supports multiple streams. Choose based on application semantics, not just speed.

**53. HTTP connection reuse and multiplexing?** Reuse avoids repeated handshake cost. HTTP/2 multiplexes streams but packet loss in underlying TCP can affect streams; HTTP/3 uses QUIC to reduce cross-stream transport head-of-line blocking. Application dependencies can still block.

**54. How do you design a maintainable service?** Keep business rules isolated from transport/storage, define narrow interfaces at useful boundaries, inject external dependencies for tests, and avoid abstraction without a demonstrated need. Favor composition when it simplifies change.

**55. Low-level design: parking lot.** Model ParkingLot, Level, Spot, Vehicle, Ticket and Payment or policy interfaces. Separate allocation policy from ticket lifecycle. Atomic spot assignment prevents duplicates. States: available, reserved, occupied; define reservation expiry and payment failures. Test full capacity, concurrent entry, repeated exit and invalid tickets.

**56. Low-level design: elevator.** Model elevator state, request queues and dispatch policy. Within a car, serve requests along direction when appropriate (SCAN-like scheduling), then reverse. Multi-car dispatcher considers direction, distance, occupancy and fairness. Handle emergency/safety controls as separate constraints; simple software scheduling is not sufficient for actual physical safety certification.

**57. Low-level design: vending machine.** State machine for idle, item selected, payment accepted, dispensing, completed/refund. Model inventory, payment and dispensing interfaces separately. Define atomic reservations, idempotent payment and behavior when dispensing fails.

**58. How do you test a production change?** Unit tests for pure business rules; integration tests for database/queue behavior; contract tests for service interfaces; end-to-end tests for critical flows; concurrency and fault injection for failure cases. Validate metrics, rollback and schema compatibility before deployment.

**59. How do you debug a service that suddenly became slow?** Confirm scope and onset, check recent changes, examine request rate/errors/latency/saturation, trace slow requests, investigate DB execution plans and locks, queue lag, dependency calls, CPU/memory/GC. Mitigate first if impact is severe, then establish causal evidence. Avoid changing five variables simultaneously.

**60. Authentication vs authorization?** Authentication proves identity; authorization verifies permissions for a resource/action. Enforce authorization server-side for each protected operation. Parameterize SQL, validate inputs, avoid secrets in logs, use least privilege and protect credentials. Encryption alone does not establish authorization.

### Coding round checklist

Restate input/output and constraints. Ask about empty input, duplicates, negative values, overflow and mutation. Explain brute force briefly, derive the improved solution, state its invariant, implement clearly, dry-run a normal case and an edge case, and state time/space complexity. Do not claim hash operations are deterministic O(1) or that all nested loops are quadratic. Prefer a simple correct implementation over obscure optimizations.

## 5. Behavioral and senior engineering judgment

Amazon SDE III public guidance emphasizes Leadership Principles as well as technical assessment. Google public preparation material emphasizes communication and technical preparation; the exact loop varies by role. Prepare real stories, never invented personal achievements. Use STAR (Situation, Task, Action, Result), explain your individual contribution, alternatives, evidence, impact and learning.

Practice questions: (1) A major failure you owned. (2) A disagreement with a senior engineer. (3) A difficult architectural trade-off. (4) An ambiguous customer requirement. (5) A time you improved cost or performance. (6) A time you mentored someone. (7) A deadline you missed. (8) A decision you reversed after new evidence. (9) A risky migration. (10) A project whose scope you reduced to deliver value.

Example answer structure, not a fabricated personal story: 'We observed [metric/customer impact]. I owned [specific responsibility]. I compared [alternatives] using [evidence], chose [decision] because [trade-off], and implemented [actions]. The outcome was [measured result]. I later learned [lesson] and changed [process].'

## 6. Final review: what makes an excellent answer?

A strong engineer defines correctness before choosing tools; can derive algorithmic complexity; identifies the actual bottleneck; knows the guarantees and limitations of a database or queue; explains what happens when a dependency fails; and can verify the proposed design. Practice adapting answers under changed constraints rather than memorizing an architecture.

Official preparation references:
- Amazon SDE II: https://atoz.amazon/en-us/jobs/hiring-process/interview-prep/software-development-engineer-ii
- Amazon SDE III: https://atoz.amazon/en-us/jobs/hiring-process/interview-prep/software-development-engineer-iii
- Google technical interview advice: https://blog.google/company-news/inside-google/life-at-google/google-engineer-shares-her-technical-interview-tips/
- Google technical interview preparation video: https://www.youtube.com/watch?v=we7ba0slWrc
- Google mock coding interview: https://www.youtube.com/watch?v=Ti5vfu9arXQ

This handbook is a curated high-coverage practice set, not an exhaustive computer science curriculum or a guarantee of hiring outcomes. Sample solutions are authored for this guide; specific interview questions and formats can vary.
