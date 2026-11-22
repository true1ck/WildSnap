# Chain Room — implementation backlog and delivery gates

Planning baseline · 19 September 2026

Companions: [production plan](PRODUCTION_PLAN.md), [level catalog](LEVEL_CATALOG.md).

This backlog describes future work. No item is marked implemented merely because it appears here. Milestones represent integrated, reviewable game builds, not isolated feature demos.

## 1. Ownership and dependency map

Roles: **Game** = simulation/gameplay engineer; **Client** = UI/platform engineer; **Backend** = API/tools engineer; **Design** = game/level designer; **Art** = artist/UI designer; **QA** = test/release support. One person can cover multiple roles, but the schedule must then account for that person's limited capacity.

```mermaid
flowchart LR
    M0[M0: feasibility and contracts] --> M1[M1: five-room polished slice]
    M1 --> M2[M2: engine, studio, content format]
    M2 --> M3[M3: accounts, sync, 40 rooms]
    M3 --> M4[M4: 60-room closed beta]
    M4 --> M5[M5: complete 120-room product]
    M5 --> M6[M6: soft launch and tuning]
    M6 --> M7[M7: production release]
```

Critical dependencies: freeze the numerical/physics contract before bulk level production; establish immutable content before sharing; establish secure identity and idempotent attempts before ranked results and purchases; test account recovery before inviting a large audience.

Create the new implementation as a workspace under `products/chain-room/` initially. This is a proposed path, to be created during implementation. Keep the old `chain-room/`, `concepts/`, and WildSnap root source available as references. Once production reaches beta, update repository entry documentation to point clearly to the new product. Do not copy old global state or storage code into the new architecture.

## 2. M0 — Definition and feasibility, weeks 1–2

| ID | Work and output | Owner | Depends on | Acceptance |
|---|---|---|---|---|
| FND-01 | Create workspace, development scripts, CI baseline, dependency/secret configuration conventions | Backend + Client | None | Clean checkout installs, builds, and runs one documented command per app; configuration has no embedded secrets |
| FND-02 | Create art/interaction bible with one room and menu composition | Art + Design | None | Selected objects, force fields, objectives, invalid states, touch targets, and reduced-motion behavior are specified |
| FND-03 | Implement a representative physics benchmark outside production UI | Game | FND-01 | Same canonical input runs under Node, browser, and device shell; numerical differences and CPU measurements recorded |
| FND-04 | Create minimal Android/iOS shell and web build | Client | FND-01 | Install/run on real Android and iPhone; launch, pause, resume, audio unlock, and canvas rendering verified |
| FND-05 | Benchmark startup, frame times, memory, touch, and thermal behavior | Game + Client + QA | FND-03, FND-04 | Named reference devices and network profile; measured report informs framework and tick-rate choice |
| FND-06 | Define content, blueprint, simulation event, save operation, and API schemas | Game + Backend | FND-03 | Version fields, numeric bounds, stable IDs, and compatibility rules agreed and represented as validated contracts |
| FND-07 | Create initial device support matrix and release prerequisites register | Client + QA | FND-04 | Supported OS/browser range, required plugins, store-account type, signing, domain, and credential owners recorded |

**Gate:** a feasible engine/platform combination, a selected art direction, measurable budgets, and a coherent contract. If the physics benchmark fails, resolve the numeric representation or framework choice here. Do not compensate by postponing determinism until leaderboards exist.

## 3. M1 — Five-room polished vertical slice, weeks 3–6

| ID | Work and output | Owner | Depends on | Acceptance |
|---|---|---|---|---|
| SLC-01 | Pure simulation package: launchers, marbles, ramps, springs, walls, sparks, bell | Game | FND-06 | No DOM/audio/network/timers in imports; fixed tick contract, stable contacts, win/fail events and bounded work |
| SLC-02 | Build editor controls: place, drag, tap-place, rotate, remove, undo/redo | Client + Game | SLC-01, FND-02 | Touch and mouse workflows; undo restores inventory; invalid placement explains the reason |
| SLC-03 | Production-quality first-world renderer and responsive gameplay layout | Art + Client | FND-02, SLC-01 | Visible hit surfaces match collision; supported aspect ratios have no hidden controls or objectives |
| SLC-04 | Guest identity, transactional local save, schema version, and basic history | Client + Backend | FND-06 | A clear survives force-close; failed attempt is recorded; malformed old data cannot block startup |
| SLC-05 | Build/run/result state machine and lifecycle handling | Client + Game | SLC-01, SLC-04 | Background and resume cannot double-complete, skip a save, or leave stale animation callbacks changing a new room |
| SLC-06 | Canonical blueprint serialization, replay runner, and initial golden corpus | Game | SLC-01 | Serialize/reload reproduces outcome; play speed and render frame rate do not change stars or ticks |
| SLC-07 | Implement W1-01 through W1-05 with hints and reference solutions | Design + Game | SLC-02, SLC-03, SLC-06 | Every room passes the content definition of done; clear and Perfect both exist |
| SLC-08 | Add audio, haptics adapter, accessibility settings, first-use onboarding | Art + Client | SLC-03, SLC-05 | Effects are readable without sound; audio resumes; settings survive restart; guidance is dismissible |
| SLC-09 | Instrument onboarding and conduct observed first-play sessions | Design + QA | SLC-07, SLC-08 | At least ten new-player sessions reviewed qualitatively; friction issues logged and iterated |

**Gate:** the first five rooms feel like a finished game on all three platforms, save reliably, and can be understood by new players. Ten testers inform usability; they do not establish market retention or a statistically reliable conversion rate.

## 4. M2 — Systems and content foundation, weeks 7–10

| ID | Work and output | Owner | Depends on | Acceptance |
|---|---|---|---|---|
| SYS-01 | Fan/conveyor, seesaw/domino, magnet/portal mechanics | Game | SLC-01, SLC-06 | Isolated interaction fixtures and combined golden replays pass; field/loop limits enforced |
| SYS-02 | Balloon/splitter and switch/gate mechanics | Game | SYS-01 | Marble count bounded; timed actions are simulation ticks; simultaneous signals resolve predictably |
| SYS-03 | Versioned content loader and prerequisite graph | Client + Backend | FND-06, SLC-07 | Immutable IDs, minimum engine version, checksums, main/mastery/finale unlock structure validated |
| SYS-04 | Internal level studio with visual editor and inspector | Backend + Design | SYS-03 | Author, preview, save draft, export revision, run verifier, and author three hint stages |
| SYS-05 | Automated level-validation pipeline | Game + Backend | SYS-02, SYS-04 | Every published room has clear/Perfect replays, budgets, assets, and compatible versions; failing revision cannot publish |
| SYS-06 | Progression projector and milestone entitlement rules | Game + Backend | SYS-03 | Completion union, single-attempt best stars, optional branches, and exactly-once milestone grants tested |
| SYS-07 | Download manager, starter pack, cache manifest, and update state machine | Client | SYS-03 | Partial/corrupt downloads recover; updates occur between attempts; full offline pack supported |
| SYS-08 | Production asset pipeline and all-gadget interaction previews | Art + Client | SYS-01, SYS-02 | Atlas budgets, source/license tracking, accessible symbols, and collider preview consistency |
| SYS-09 | Expand cross-platform deterministic test matrix and freeze engine v1 | Game + QA | SYS-01, SYS-02, SYS-05 | Reference corpus passes supported runtimes with identical authoritative hashes; physics changes require versioning |
| SYS-10 | Start continuous whole-campaign blockouts and world asset production | Design + Art | SYS-04, SYS-08 | Work proceeds across later worlds before their polish milestone; track draft-to-approved throughput and revise staffing/schedule from evidence |

**Gate:** engine and content formats support the entire planned game. All 12 tools are playable prototypes even though later-world art and rooms are not yet complete. Use measured finished-room throughput to revise the remaining schedule if necessary.

## 5. M3 — Accounts, cloud history, and 40-room alpha, weeks 11–14

| ID | Work and output | Owner | Depends on | Acceptance |
|---|---|---|---|---|
| DAT-01 | Database migrations, identity mappings, attempt ledger, progress projections, outbox | Backend | FND-06, SYS-06 | Fresh database and upgrade paths work; constraints prevent duplicate attempts, grants, and provider IDs |
| DAT-02 | Guest registration and account linking/recovery flows | Backend + Client | DAT-01 | Existing-account merge, canceled provider login, expired session, and two-device recovery are exercised |
| DAT-03 | Unified attempt submission and bounded sync-batch API | Backend | DAT-01, DAT-02 | Repeated operations give the same acknowledgment; changed payload under reused key is rejected |
| DAT-04 | Local outbox, cursor pull, tombstones, retry/backoff, offline indicators | Client | DAT-03, SLC-04 | Clear offline on device A, play on B, reconnect both; no lost clear and no duplicate reward |
| DAT-05 | Headless verification worker and durable job lifecycle | Backend + Game | DAT-03, SYS-09 | Worker crash/retry cannot double-award; hostile inputs bounded; verification results explain rejection |
| DAT-06 | Account/profile/history UI and history pagination | Client | DAT-04 | Failed and successful attempts visible; filters work; best replay references an actual attempt; offline cached view is clear |
| DAT-07 | Draft sync and explicit conflict copies | Client + Backend | DAT-04 | Editing one machine on two devices produces recoverable versions instead of silent overwrite |
| DAT-08 | Save migrations, prototype import, export, and account deletion | Backend + Client | DAT-04, DAT-06 | Corrupt/old records recover; legacy badge import does not fabricate new progress; deletion propagates to client state |
| DAT-09 | Complete worlds 1–2, 40 rooms and restoration scenes; continue later-world drafts | Design + Art | SYS-05, SYS-10 | All 40 approved; early puzzle difficulty tuned; later-world blockouts receive ongoing review |
| DAT-10 | Staging infrastructure, backup/restore, crash reporting, and support inspection | Backend + QA | DAT-01, DAT-05 | Restore rehearsal succeeds; error reports correlate with release/version; private records are role-restricted |

**Gate:** a player can move between web, Android, and iOS without losing acknowledged progress. Failures and retries are exercised deliberately, not inferred from a successful online demo.

## 6. M4 — Closed beta, 60 rooms, weeks 15–18

| ID | Work and output | Owner | Depends on | Acceptance |
|---|---|---|---|---|
| SOC-01 | Daily scheduler, entry tickets, grace period, archive and assistance classification | Backend + Design | DAT-05, SYS-05 | UTC boundary, stale device clock, interrupted upload, and expired ticket behavior tested |
| SOC-02 | Ranking comparator, persisted results, rebuildable cache, top/near-me queries | Backend | SOC-01 | Ties share rank; comparator fields stay within an actual result; cache rebuild matches database source |
| SOC-03 | Challenge links and spoiler-free public landing pages | Backend + Client | DAT-05, SYS-07 | Link pins revision/rules; preview bots receive metadata; absent/revoked links give a recoverable state |
| SOC-04 | App/Universal Link configuration and browser fallback | Client | SOC-03, FND-07 | Installed app, uninstalled app, short-code entry, signed-out user, and in-app browser all reach playable content |
| SOC-05 | Share cards, native sharing adapter, copy/download fallbacks | Art + Client | SOC-03 | Sender result is accurate; card hides full solution; all target platforms have a usable share path |
| SOC-06 | Shared replay viewer and friend result comparison | Client + Game | SOC-03, SLC-06 | Invalid/version-mismatched replay fails safely; solution viewing marked; challenge play does not bypass campaign prerequisites |
| SOC-07 | Daily and workshop navigation, sandbox machine library | Client + Design | DAT-07, SOC-01 | Saved drafts resume; unfamiliar gadgets have help; campaign/daily/workshop histories distinguish modes |
| SOC-08 | Complete world 3 and prepare first reviewed daily batch | Design + Art | SYS-05, DAT-09 | 60 campaign rooms approved; remaining 60 have playable internal drafts; at least 14 scheduled daily revisions have verified solutions |
| SOC-09 | Native/PWA beta hardening and opt-in reminders | Client + QA | SOC-04, SYS-07 | Cold offline native launch; cached web launch; audio interruptions; context loss; back-button behavior; notification opt-out |
| SOC-10 | Closed beta recruitment, dashboards, feedback and support process | Design + QA + Backend | SOC-08, SOC-09 | Real device cohort, usable feedback channel, privacy-appropriate analytics, daily triage ownership |

**Gate:** 60 rooms plus working cloud history, daily competition, and invitation play. Native testing starts much earlier in M0/M1; beta is the integrated release, not the first attempt to run on a phone.

## 7. M5 — Feature and content complete, weeks 19–22

| ID | Work and output | Owner | Depends on | Acceptance |
|---|---|---|---|---|
| CMP-01 | Polish, playtest, and approve the existing worlds 4–6 drafts and their finales | Design + Art | SYS-05, SOC-08 | 120 approved campaign rooms and the correct 102-main/18-optional prerequisite graph |
| CMP-02 | Complete 30-daily-room launch buffer and scheduling UI | Design + Backend | SOC-01, SOC-08 | All revisions verified; future schedule can be reviewed, replaced, or disabled with audit history |
| CMP-03 | 24 achievements and 18 earned cosmetics | Design + Client + Backend | SYS-06, DAT-04 | Grants deduplicate across devices; equip behavior persists; cosmetic differences never alter simulation |
| CMP-04 | Native purchase adapters and verified entitlement service | Backend + Client | DAT-02, DAT-05 | Store sandbox buy/cancel/pending/restore/refund flows; receipt replay cannot duplicate grants |
| CMP-05 | Cosmetic collection/store screens and launch pack assets | Art + Client | CMP-03, CMP-04 | Clear previews and localized store price; failed purchase keeps gameplay accessible; restore action visible |
| CMP-06 | Final accessibility, audio mix, localization scaffolding, and responsive pass | Art + Client + QA | CMP-01, CMP-05 | No color-only objectives; reduced motion; scaled text; keyboard placement; sound-off gameplay |
| CMP-07 | History archival path, replay retention jobs, and compatibility UI | Backend + Client | DAT-06, DAT-10 | Archived summaries remain queryable; unsynced data is never evicted; old replay availability labelled correctly |
| CMP-08 | Feature flags, content rollback, report handling, and admin access controls | Backend | CMP-02, DAT-10 | Kill invalid daily, reverse content manifest, remove public link, and disable purchases without losing saves |
| CMP-09 | Store materials, marketing landing content, support and account documents | Art + Design + Client | CMP-01, CMP-05 | Screenshots reflect actual game; support/deletion entry points work; current platform requirements reviewed |

**Gate:** all launch features exist and meet their defined behavior. Outstanding issues have owners and severity; “feature complete” does not imply ready for broad traffic.

## 8. M6 — Soft launch and capacity validation, weeks 23–26

| ID | Work and output | Owner | Depends on | Acceptance |
|---|---|---|---|---|
| REL-01 | Full regression and real-device performance matrix | QA + Client + Game | M5 gate | Release-quality build passes frame/startup/memory/thermal targets or documented scope adjustments |
| REL-02 | Save fault tests and account/purchase recovery audit | QA + Backend | DAT-08, CMP-04, CMP-07 | Process kill, lost acknowledgment, duplicate retry, expired session, migration interruption, refund, and reinstall cases pass |
| REL-03 | Traffic model, API/DB/worker benchmarks and autoscaling tests | Backend + QA | DAT-10, SOC-02 | Measured capacity, bottlenecks, costs, scaling limits, and retry behavior recorded for a representative dataset |
| REL-04 | Staged soft launch with controlled audience/platform rollout | Client + Backend + Design | REL-01, REL-02 | Rollback rehearsed; exposure can stop independently of existing players' offline progression |
| REL-05 | Retention, puzzle-friction, share funnel, and cost review | Design + Backend | REL-04 | Mature cohort reports include sample sizes, platform splits, attribution limitations, and candidate improvements |
| REL-06 | Tune weak rooms and onboarding; run limited growth experiments | Design + Client | REL-05 | Versioned changes, preselected success metrics, and no unresolved save/performance regression |

**Gate:** a stable product with evidence about its audience and its operating limits. For traffic, qualify a measured launch envelope first. Scenario-A and Scenario-B capacity expansion follow the engineering tests below, rather than being assumed from the architecture diagram.

## 9. M7 — Production launch, weeks 27–30, plus contingency

| ID | Work and output | Owner | Depends on | Acceptance |
|---|---|---|---|---|
| LCH-01 | Resolve launch-blocking bugs and finish release candidate | All owners | REL-06 | No known save-loss, purchase-integrity, deterministic-score, progression-blocker, or critical crash issue |
| LCH-02 | Store submission and review response | Client + Design | LCH-01, CMP-09 | Signed Android/iOS builds reviewed; applicable account testing completed; reviewer access works |
| LCH-03 | Operations rehearsal and support handover | Backend + QA | LCH-01 | Restore, content rollback, queue overload, key rotation, entitlement support, and daily replacement drills documented |
| LCH-04 | Release campaign and creator-ready challenge examples | Art + Design | LCH-01, SOC-05 | Real gameplay assets, spoiler-conscious challenge links, and accurate feature claims |
| LCH-05 | Gradual web/store rollout with monitored stop conditions | Backend + Client | LCH-02, LCH-03 | Rollout stages and owners explicit; crashes/sync failures/purchase faults can halt exposure |
| LCH-06 | First-month content/support schedule | Design + Backend | CMP-02, LCH-03 | 30-day daily buffer, weekly review, response ownership, and measured authoring capacity |

Weeks 31–32 reserve contingency for device issues, store review, release defects, and content tuning. Replan if a milestone gate slips; do not recover schedule by removing durability or reference-solution checks.

## 10. Acceptance scenarios that must become executable checks

### A. Progress and identity

1. Player clears W1-05 offline, force-closes immediately after the result, and reopens: the exact earned stars and attempt are present.
2. Device A clears a room with three stars while B records a slower one-star clear: sync preserves both summaries and the true best attempt.
3. One device achieves sparks with four gadgets; another achieves par without sparks: the merge does not invent a three-star attempt.
4. Server commits an attempt but the response is lost: replaying the request produces one attempt and one eligible reward grant.
5. Guest links to an existing account containing progress: merge is recoverable and cannot bind a different person's identity without proof.
6. Settings change on one device while campaign progress changes on another: neither overwrites the other.
7. Browser storage is cleared or app reinstalled: linked user restores cloud progress; unlinked guest sees an honest recovery limitation.
8. Two devices edit the same sandbox draft: both recoverable machines remain accessible.
9. An account deletion tombstone reaches an offline device later: private cloud data is not silently re-created through stale operations.

### B. Simulation, progression, and fairness

1. Same blueprint on 30/60/120-Hz displays, with pause and fast-forward: identical authoritative results.
2. An app goes to the background while a delayed gate action is pending: resume does not use elapsed wall-clock time to change the solution.
3. A split marble collects an already collected spark: reward remains single.
4. A blueprint exceeds inventory, entity bounds, or portal transfer limits: verifier rejects it without resource exhaustion.
5. Clearing world slot 16 opens slots 17–20; clearing 20 opens the next world even if 17–19 remain incomplete.
6. An invited new player completes W5-12: challenge history updates, but unrelated campaign prerequisites are unchanged.
7. A daily starts before UTC close and submits within ticket grace: eligible; a cached unticketed practice run is not ranked retroactively.
8. A leaderboard cache is deleted: it rebuilds from verified database results without changing rank semantics.
9. A content revision changes: an old challenge remains pinned to its own supported revision and verifier.

### C. Platform and commercial flows

1. Challenge URL opened with and without the app, from a messaging app: playable fallback and preserved room identity.
2. Network drops halfway through a world pack: prior valid pack remains usable; retry does not activate a partial manifest.
3. Native store returns pending/canceled/duplicate purchase callbacks: entitlement state stays correct.
4. Store purchase is restored on reinstall and then refunded: grant and revocation appear consistently when synchronized.
5. Audio interruption, viewport rotation, system back navigation, and WebGL context loss: recoverable gameplay state with no silent save corruption.
6. Storage quota is exhausted: show an actionable save warning, keep the current session recoverable, and avoid claiming a durable commit succeeded.

## 11. Capacity qualification plan

### Workloads

- Bootstrap/content-manifest burst after a release.
- Daily leaderboard reads concentrated on one hot challenge.
- Batched attempt writes, including duplicate and interrupted requests.
- Multi-device change pulls over large history datasets.
- Verification of typical and maximum-duration machines, including deliberately invalid submissions.
- Share creation with image generation and crawler reads.
- Purchase webhooks, account merges, and retention jobs alongside gameplay traffic.

### Test sequence

1. Establish per-operation CPU, database query cost, payload size, and worker throughput.
2. Test the anticipated soft-launch peak and a safety margin with realistic persisted history.
3. Ramp toward Scenario A: approximately 926 peak API requests/second and 278 attempt summaries/second under the production plan's assumptions. Test additional headroom, not only the exact average model.
4. Exercise restart/failover, cache loss, 24-hour daily rollover, slow object storage, verification backlog, and synchronized retry bursts.
5. When growth warrants it, qualify Scenario B: approximately 4,630 peak API requests/second and 1,389 attempt summaries/second, including its replay verification load. These are test targets, not a current supported capacity claim.
6. Revisit percentages using observed traffic. A lower average verification fraction cannot substitute for bounding worst-case competitive submissions.

Record p50/p95/p99 latency, error rate, queue age, DB connections/locks/IO, worker CPU per verified attempt, cache hit rate, throughput, and cost. Define autoscaling ceilings and admission controls before load exceeds them. A failure to meet the target produces an optimization task or a documented lower supported envelope.

## 12. Deferred expansion backlog

| ID | Expansion | Prerequisite to start | Required additions |
|---|---|---|---|
| NEXT-01 | Public community-created rooms | Healthy core retention and a functioning private workshop | Restricted content format, proof of solution, moderation/reporting/takedown, upload limits, discovery quality |
| NEXT-02 | Replay video export | Evidence that replay links/cards generate useful sharing | Platform codec/capture testing, frame/thermal budgets, export queue if needed, file retention |
| NEXT-03 | Clubs and group events | Measured friend-challenge use and support capacity | Membership roles, privacy controls, invitation limits, group rankings, abuse handling |
| NEXT-04 | New campaign world packs | Stable room production throughput and content demand | New mechanics evaluated through a slice, compatible versions, localization and art capacity |
| NEXT-05 | Rewarded cosmetics/ads | Retention and unit economics justify experiment | SDK quality/consent review, frequency caps, entitlement deduplication, holdout measurement |
| NEXT-06 | Additional regions/languages | Measured demand and operating capacity | Human localization, regional latency tests, support coverage, deployment requirements |
| NEXT-07 | Seasonal competitions | Reliable daily ranking and content calendar | Rules versioning, fair rewards, settlement windows, customer support for disputed results |

No deferred item is required to call the specified launch application complete. Adding one changes scope, schedule, and operating responsibilities.

## 13. First implementation sprint

This is the concrete starting assignment when implementation begins. It produces the foundation and one testable room; it does not attempt to implement all 120 rooms immediately.

1. Establish `products/chain-room/` and the workspace packages from the production plan.
2. Add build/typecheck/test commands and continuous integration for pure packages and the browser client.
3. Define `LevelDefinition`, `Blueprint`, `SimulationSnapshot`, `SimulationEvent`, and `AttemptSummary` contracts.
4. Implement canonical numerical helpers, marble motion, static collision, Ramp, Spring, and the bell objective.
5. Create headless fixtures for drop, bounce, launch, collision ordering, and repeated-run equality.
6. Implement a minimal Phaser renderer driven by snapshots and a command-based placement surface.
7. Build W1-01 and a representative stress fixture using the new data format.
8. Add web/Android/iOS shells and lifecycle instrumentation.
9. Measure the device matrix and document engine/tick-rate/plugin decisions.
10. Produce the art/interaction bible and the near-final W1-01 target before expanding the slice.

Sprint review artifacts: playable builds on each platform, reproducible benchmark report, contracts, golden replay results, selected visual direction, and a short list of measured risks. Continue directly into M1 only after the feasibility gate is satisfied.
