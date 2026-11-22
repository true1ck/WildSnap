# Chain Room: Little Machines — production plan

Version 1.0 · 19 September 2026 · Planning baseline

Companions: [level catalog](LEVEL_CATALOG.md), [implementation backlog](IMPLEMENTATION_BACKLOG.md).

## 1. Product definition

### The promise

“Build a little machine. Make something wonderful happen.”

Chain Room is a polished 2D physics puzzle game presented as a collection of handcrafted miniature workshops. The player places a small inventory of gadgets, releases a marble, and watches the machine ring a bell. A satisfying solution might bounce, float, split, turn a switch, open a gate, and finish with a musical flourish.

The distinctive pleasure is understanding and inventing a machine, then watching it work. The strongest shareable moments should come directly from those inventions: an improbable shortcut, an elegant two-piece solution, or an elaborate near miss.

### Audience and session design

- Primary audience: casual puzzle players and creative tinkerers who enjoy short, readable challenges.
- Art and copy: welcoming across age groups; the initial service is designed for a general audience, not specifically marketed to young children. Confirm target audience and store ratings before production registration and marketing.
- Session target: 3–8 minutes, usually 2–4 rooms or a daily challenge.
- First success target: within 60 seconds of becoming interactive, with optional assistance.
- Campaign room target: 1–4 minutes initially; 3–8 minutes for later optional mastery rooms.
- The entire puzzle fits in a portrait playfield. Desktop and tablet layouts add comfortable margins and panels without changing physics coordinates.
- Assumption: gameplay is solo and social competition is asynchronous. Real-time multiplayer is outside launch scope and has a different capacity model.

### Product pillars

| Pillar | Consequence for design |
|---|---|
| Readable cause and effect | Show force direction, contact points, portal pairings, and circuit connections before a run |
| Fast experimentation | Unlimited retries, undo/redo, retained placements, and a quick return to editing |
| Surprising solutions | Support alternative valid machines; show one good hint without enforcing a single layout |
| Tactile presentation | Distinct gadget silhouettes, responsive sound, optional haptics, and restrained animation |
| Progress worth keeping | Persistent rooms, stars, attempts, best machines, achievements, and workshop restoration |
| Sharing that starts play | A challenge link reaches the actual room on web or in the installed app |

## 2. Relationship to the prototype

This is a fresh production implementation informed by the concept. The existing files remain useful for comparing feel and understanding previous experiments.

Keep the idea of placing gadgets to guide a marble, the bell finish, fast retries, optional collectible routes, and shared daily challenges. Evaluate the existing level definitions as design references, not as the production campaign.

Build a new state model, content format, renderer presentation, menus, save system, authentication, backend, and test harness. Reuse small algorithms only after isolated tests establish their suitability.

Observed reference points:

- [Prototype README](../../chain-room/README.md) describes the current Phaser client and 24-room experiment.
- [Prototype save utilities](../../chain-room/src/core/core.ts) store a small unvalidated object in localStorage.
- [Prototype bootstrap](../../chain-room/src/main.ts) and [HUD](../../chain-room/src/ui/hud.ts) load separate save objects; the new application needs one repository and one consistent state projection.
- [Prototype simulation](../../chain-room/src/sim/engine.ts) mixes simulation, effects, audio calls, and wall-clock callbacks. Fixed stepping alone does not establish cross-platform determinism.
- Root WildSnap APIs and schemas belong to a separate concept and should remain outside the new game's application boundary.

Migration policy: maintain a separate, versioned import adapter for prototype saves. Old room numbers do not map directly to new room IDs. Offer a one-time “Founding Tinkerer” cosmetic and archived prototype progress; do not grant fabricated new-campaign completions or ranked scores. Invalid legacy JSON must not block startup.

## 3. The game loop

1. Enter a room. The launcher, bell, three optional sparks, obstacles, and available gadgets are immediately visible.
2. Place, rotate, and configure gadgets using touch or mouse. Invalid positions explain the problem.
3. Press Play. The level starts from its canonical initial state; background waiting never changes obstacle phases.
4. Watch the chain. Pause, change playback speed, or inspect the previous trail. Playback controls do not alter simulation results.
5. On failure, keep the blueprint and return to editing. Show the cause and offer a relevant hint after repeated difficulty.
6. On success, celebrate, save immediately, show stars and optional improvements, and offer Next, Retry, Watch, or Challenge a Friend.

Run controls are observational after launch. Editing a gadget stops the current attempt and creates a new attempt. No real-time dexterity or device frame rate should determine a ranked solution.

### Stars and mastery

- Star 1: satisfy every required objective and ring the main bell.
- Star 2: satisfy Star 1 and collect all three optional sparks.
- Star 3: satisfy Star 1 and use at most the published gadget par.
- The two bonus stars are independent. A clear under par with missed sparks earns two stars.
- All three stars on a single attempt earns Perfect. Do not merge complementary two-star attempts into a fictional Perfect.
- Best star count is the maximum achieved by an actual successful attempt. Keep that attempt's replay and metrics together.
- Completing a room unlocks progression regardless of stars. Stars unlock fixed cosmetic milestones and optional mastery recognition, not purchases or lives.
- Hints and solution viewing never invalidate campaign completion. Competitive daily submissions use a separate assistance classification.

### Progression

Launch has six worlds with 20 rooms each. Within each world, rooms 1–16 form a sequential main route; clearing room 16 opens the finale at room 20 and optional mastery rooms 17–19. Clearing room 20 opens the next world. Total: 102 main-route rooms and 18 optional mastery rooms.

Gadgets are learned in the campaign but every challenge provides its own fixed inventory. An invited player can try a later-world room without grinding earlier worlds. Show short, dismissible gadget demonstrations for unfamiliar tools. Such challenge completion is recorded separately and does not bypass the player's campaign prerequisites.

Every four main-route clears restore one detail in the world's miniature workshop. The finale activates the complete diorama. This is a visual reward track with fixed milestones, not a currency sink.

## 4. Worlds, tools, and content scope

| World | Mood and restoration | New gadgets | Puzzle emphasis |
|---|---|---|---|
| 1. The Pocket Workshop | Warm wood, brass, a sleeping desk clock | Ramp, Spring | Direction, bounce, height, clean placement |
| 2. Rooftop Breeze | Rooftop garden, fabric sails, a quiet windmill | Fan, Conveyor | Airflow, carrying, combining gentle forces |
| 3. Clockwork Carnival | Miniature fairground that gradually lights up | Seesaw, Domino | Trigger order and mechanical chain reactions |
| 4. Moonlight Observatory | Indigo skies, copper instruments, star charts | Magnet, Portal | Curved paths, momentum, spatial reasoning |
| 5. Cloud Post Office | Floating parcels, airships, a mail-sorting tower | Balloon, Splitter | Delayed release, multiple marbles, branching |
| 6. The Grand Orchestra | A silent mechanical concert hall | Switch, Gate | Signals, timing, coordinated finales |

Each gadget must earn its place with a visibly different rule. A mirrored ramp is a configuration of Ramp, not an extra gadget. The complete mechanics and all 120 proposed room designs are in the [level catalog](LEVEL_CATALOG.md).

Launch scope also includes 30 separately authored daily rooms, five sandbox backgrounds, 24 achievements, 18 earned cosmetics, and a small optional paid cosmetic collection. Daily rooms can reuse validated mechanics, but campaign room counts exclude daily variants and sandboxes.

Before launch, maintain a rolling 30-day daily schedule. Replenishment target: seven new or meaningfully remixed daily rooms per week, subject to actual content-team capacity. Keep a clearly labelled archive of previous daily rooms for practice.

## 5. Modes and scope boundaries

| Experience | Launch behavior | Later expansion |
|---|---|---|
| Campaign | 120 authored rooms, three-star mastery, restoration rewards | New world packs |
| Daily Machine | One server-scheduled room per UTC day, verified ranking, archive | Weekly themed series |
| Friend Challenge | Share any eligible room and challenge a friend's best machine | Clubs and group tournaments |
| Workshop | Local sandbox with unlocked gadgets; save named machines | Public level creation and discovery |
| Replay | Watch own and shared validated solutions; pause and scrub recorded states | Native video export and creator tools |
| Collection | Earned cosmetics, achievements, optional cosmetic purchases | Additional cosmetic collections |

Launch excludes open chat, public comments, user-uploaded art, real-time multiplayer, a public user-generated level feed, subscriptions, and paid power. These are separate product and operating commitments. The first release is complete when its defined modes work reliably, not when every possible feature exists.

Private sandbox drafts save and sync, but sharing arbitrary sandbox content publicly waits for the level-validation and moderation work described in the backlog.

## 6. First-time experience and navigation

### First five minutes

| Moment | Experience | Evidence to collect |
|---|---|---|
| First launch | Small branded loading screen and immediate guest game | Cold-start time and failures |
| Room 1 | Drop one ramp into a generous zone; release; see the bell ring | First placement and first clear |
| Room 2 | Adjust a ramp; optional second path visits sparks | Whether rotation is understood |
| Room 3 | Discover Spring with a short in-world demonstration | Whether a new rule transfers |
| First world-map visit | See the desk clock repair and next room highlighted | Continue rate |
| After room 3 or next natural pause | Offer “Back up your workshop”; dismissal is easy | Account linking without reduced play |
| After room 5 or an interesting success | Introduce challenge sharing | Share-to-recipient activation |

Ask for notification permission only after the player enables a reminder. Never place signup, a purchase, or notification permission before first play.

### Screen inventory

| Screen | Main purpose | Required alternate states |
|---|---|---|
| Home | Continue, daily room, workshop, profile | Offline; sync pending; new world available |
| World map | Show main path, mastery branches, restoration | Locked; incomplete download; completed world |
| Gameplay | Build and run a machine | Invalid placement; paused; backgrounded; failure; success |
| Result | Explain stars and suggest next action | Saved locally; verifying score; personal best; replay unavailable |
| Daily hub | Today's rules, countdown, ranking, archive | Offline practice; late entry; verification delayed |
| Challenge landing | Who challenged you, room preview, Play | Expired/revoked link; missing pack; unfamiliar gadget |
| History | All synced attempt summaries with filters | No history; offline cached page; older replay archived |
| Workshop library | Resume and manage saved sandbox machines | Draft conflict; incompatible engine version |
| Collection and store | Equip earned items and buy cosmetics | Pending purchase; restore; refund/revocation |
| Profile and account | Identity, progress, backup, cross-device recovery | Guest; linking conflict; session expired |
| Settings | Audio, accessibility, downloads, help, data controls | Storage full; deletion requested; support export |
| Help and support | Controls, gadget rules, problem reporting | Network unavailable; report queued |

Persistent navigation uses Play, Daily, Workshop, and Profile. Gameplay stays visually focused, with a clear exit and pause menu.

## 7. Visual, audio, and interaction direction

### Art direction

Use illustrated miniature machinery: rounded lacquered wood, brass joints, ceramic bells, soft fabric, and luminous marbles. The look should feel carefully made and inviting. Keep camera projection simple and consistent so a graphic's collision surface matches what the player sees.

The base palette is warm cream, deep ink, honey brass, and teal. Each world gets its own background accent. Interactive objects remain more saturated than scenery. Signals use distinct shapes and line patterns as well as color. Hazard edges are visibly different from harmless decoration.

Use a designed icon set, licensed readable typeface, authored animation, and sprite atlases. Commission or create cohesive production assets with a documented license and editable source. Any generated art is an input to the art pipeline and still requires consistency, readability, and export review.

### Gameplay layout

- Top: back/pause, room identity, compact objectives. Avoid covering the launcher or bell.
- Center: stable logical playfield with no decorative panel over the action.
- Bottom: gadget inventory with remaining counts, undo/redo, and a dominant Play button.
- Selected gadget: rotation/configuration controls appear near the thumb without hiding its placement preview.
- Desktop/tablet: move inventory and details to a side panel when space permits. Keep the same logical room.
- Target 48 logical-pixel touch controls, generous selectable outlines, visible keyboard focus, and scalable menu text.
- Tap-select then tap-place is supported alongside drag-and-drop; fine positioning has buttons/keys so precision never requires tiny dragging.

### Motion and sound rules

Placement gives immediate preview feedback, a small settle motion, and a brief sound. Invalid placement uses a stable outline and explanatory label. Contact animation never changes collider geometry accidentally. Win celebrations last roughly 1–2 seconds and can be skipped.

Author distinct sound families for materials and gadgets. Chain contacts form a short musical progression with rate limits and voice caps. Music ducks during important effects. Resume audio correctly after phone interruptions; never start sound before a browser permits it.

Respect reduced-motion preferences, expose separate music/effects/haptic toggles, replace shake with a static cue when requested, and make every required audio cue visible. Store settings separately from gameplay so an audio preference cannot overwrite progress.

### Production asset list

- Six world kits with backgrounds, props, restored/unrestored states, and finale animations.
- Twelve gadgets, each with idle, selected, invalid, active, and tutorial states where applicable.
- Launchers, bells, sparks, signal wires, hazards, marbles, and collision-readable effects.
- Home/map/result/profile/store UI kit and consistent icons.
- Six lightweight music arrangements plus one menu theme; reusable interaction sound library.
- App icons, splash art, share-card templates, store screenshots, and short gameplay trailers.
- Localization-ready strings; ship English initially with layout testing for expansion, and add actual translations only after human review.

## 8. Sharing, retention, and growth experiments

Virality is a hypothesis to test. The product should make sharing useful even when viral acquisition does not materialize.

### Core challenge loop

Player solves room → chooses Challenge → creates a version-pinned HTTPS link → recipient opens room immediately → recipient tries it → sees the comparison → can send a new challenge.

The first card shows the room and the sender's result without revealing the complete solution. “Watch solution” is explicit. For campaign/friend play it is unrestricted; opening an official or shared solution marks a daily competitive attempt assisted. Client-side assistance tracking is a fairness aid, not proof that a player has never seen an external solution.

Native apps use verified Android App Links and iOS Universal Links. The website is the fallback. Do not assume a store installation preserves a challenge context: let players reopen the original link or enter a short challenge code. [Android deep links](https://developer.android.com/training/app-links), [Apple universal links](https://developer.apple.com/documentation/xcode/supporting-universal-links-in-your-app).

### Launch sharing formats

- Compact text result with room name, stars, gadget count, and challenge URL.
- A static image card in portrait and square formats, with a spoiler-free preview.
- A replay page that loads the appropriate content and engine version.
- Native share sheet where supported, plus copy-link and image-download fallbacks.
- Pre-rendered link-preview metadata so messaging apps do not need to execute the game to display a card.

Video export is a later experiment: codecs, capture performance, and device support need their own quality work. Replay links are the initial reliable format.

### Retention without punishment

Daily rooms, workshop restoration, optional mastery, and new content give reasons to return. A missed daily does not erase campaign progress. A streak is a history badge with a grace rule, not a multiplier that dominates rankings. Notifications are opt-in and capped at one game reminder per day, with quiet hours and an off switch.

### Experiments in order

1. Compare spoiler-free result cards with replay-preview cards.
2. Compare “Beat my gadget count” with “Can you solve this?” invitations.
3. Measure web play before install versus an optional install suggestion after first success.
4. Test daily difficulty bands against return rate and frustration.
5. Give small cosmetic referral rewards only after a new recipient meaningfully plays; cap grants, exclude self-referrals, and monitor duplicate accounts.
6. After the core loop works, pilot community-created rooms with clear moderation and curation.

Avoid blocking progression behind invitations, automatic contact uploads, and reward prompts that interrupt retries.

### Metrics and definitions

| Metric | Definition | Initial decision target, not an industry benchmark |
|---|---|---|
| Activation | First eligible players completing room 3 in their first session | At least 70% |
| Day-1 / Day-7 / Day-30 retention | Same install/account cohort returns on that day; report guest uncertainty and platform separately | Explore 35% / 15% / 7% as soft-launch goals |
| Tutorial friction | Abandonment by onboarding step and device class | No unexplained large cliff |
| Share initiation | Activated players opening a share action | Improve without reducing continuation |
| Recipient activation | Unique eligible challenge recipients completing a room | Measure per channel and entry point |
| Effective referral factor | Unique activated referred players divided by eligible active senders in a specified window | Measure; do not promise greater than 1 |
| Puzzle fairness | Completion, attempts, hints, and failures by room/version | Investigate outlier rooms |
| Paid conversion | Purchasers divided by eligible players exposed to the store | Evaluate after retention |
| Reliability | Crash-free sessions and successful durable save commits | See release gates |

Analyze retention on mature cohorts, with sample counts and uncertainty intervals. Do not declare product-market fit from a small early test or from paid acquisition alone.

## 9. Business model

All 120 launch campaign rooms, essential hints, daily play, and sync remain free. Launch with a small optional non-consumable cosmetic pack: marble appearances, bell finishes, and workshop decoration. Sell transparent bundles with previews. No random rewards, paid gadgets, currency purchases, or score advantages.

Earned cosmetics use milestone entitlements, not a spendable wallet. That simplifies offline progress and avoids conflict-prone currency merging. Purchases require connectivity, server receipt validation, idempotent entitlement grants, restoration, and refund/revocation handling.

Use native store purchasing on iOS and Android. Web launches with earned cosmetics and synced eligible entitlements; a web checkout is a later, separately reviewed feature. Confirm cross-platform entitlement presentation and current store requirements before release. Apple's guidelines cover digital purchases and related review requirements. [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/).

Ads are outside initial launch. If economics later justify rewarded ads, prototype an optional cosmetic reward with frequency caps and compare retention; never tie an ad to every retry.

## 10. Architecture and code ownership

### Framework decision

Use TypeScript, Phaser, and Vite for the new client, plus a structured HTML/CSS interface for menus and accessible overlays. Use one chosen UI component approach consistently; the baseline is a small typed component layer with explicit state subscriptions, without adding a second rendering framework before the slice demonstrates a need.

Capacitor supplies iOS/Android containers and native bridges. Its official documentation supports adding it to an existing web project and accessing native SDKs. Phaser is a 2D web game framework. These are suitability reasons, not a guarantee of performance on every device. [Capacitor](https://capacitorjs.com/docs), [Phaser](https://docs.phaser.io/phaser/getting-started/what-is-phaser).

Milestone 0 benchmarks one representative room on a budget Android device, an older supported iPhone, iOS Safari, and desktop. Record cold startup, frame times, touch latency, memory, and battery/thermal behavior. If optimized Phaser cannot meet the slice budgets, compare the same room in Flutter/Flame or another engine before authoring the campaign. The backend and content contracts remain usable if that decision changes.

### Modules

```text
apps/
  game/                 browser client and Capacitor ios/android projects
  api/                  stateless HTTP application
  worker/               replay verification and background job processes
  studio/               internal level editor and operations interface
packages/
  simulation/           pure versioned rules and deterministic stepping
  contracts/            validated content, command, event, and API schemas
  progression/          prerequisites, stars, achievements, projections
  persistence/          local database adapters and sync protocol
  platform/             lifecycle, sharing, haptics, purchases, identity adapters
  presentation/         UI components, art tokens, localization bindings
content/
  campaigns/            manifests and stable progression graph
  levels/               immutable level revisions
  dailies/              publication schedule and validated variants
tests/
  golden-replays/       reference inputs, outcomes, and state hashes
infra/
  environments/         reproducible staging/production configuration
```

Use a workspace monorepo and one lockfile. Keep production apps isolated from the existing concept folders. Avoid moving unrelated WildSnap source as part of this work.

### Dependency rules

- Simulation depends only on pure math, data contracts, and its own rules. It cannot import the renderer, browser, audio, storage, network, or wall-clock time.
- Presentation observes snapshots and events and submits commands; it does not award stars or mutate authoritative progress directly.
- Progression consumes completed attempt results and produces a projection; it does not call platform APIs.
- Repositories and platform adapters are injected once at bootstrap. No global mutable save object shared by convention.
- API and worker use the same published simulation version as the client for verification.
- Keep named backend modules in a modular monolith; deploy worker processes separately because replay CPU and API latency have different needs.

```mermaid
flowchart TD
    CDN[CDN: client, assets, immutable levels] --> Client[Web / Android / iOS client]
    Client <--> Local[Transactional local save database]
    Client <--> API[Stateless API modules]
    API <--> DB[PostgreSQL: identity, attempts, progress, entitlements]
    DB --> Outbox[Transactional outbox and durable jobs]
    Outbox --> Worker[Versioned verification and background workers]
    Worker --> DB
    Worker --> Cache[Rebuildable ranking/cache projections]
    API --> Cache
    API <--> Objects[Object storage: blueprints, replays, share cards]
```

## 11. Simulation and replay specification

Determinism is a deliverable to prove. The earlier prototype's fixed-step comment is not evidence of identical outcomes on different browsers.

### Proposed numerical contract

- Prototype a fixed 120-Hz tick with fixed-point positions/velocities, bounded integer intermediates, and explicit rounding rules. Final rate is selected at the benchmark gate and becomes part of `engineVersion`.
- Use snapped configurations and shared integer lookup tables for rotations and periodic obstacles. Avoid runtime transcendental functions in authoritative state.
- Cap all arithmetic and interactions so operations remain within the chosen safe integer range. Overflow tests are mandatory.
- Stable entity IDs and collision ordering; deterministic handling of simultaneous contacts, signals, splits, and wins.
- Kinematic state machines implement dominoes, seesaws, gates, and other gadgets; do not introduce a general rigid-body solver unless the slice proves it is necessary.
- Seed only generation and canonical level setup. Visual randomness and audio variation use separate state.
- `step(tickCount)` advances simulation. Rendering interpolates snapshots; slow motion and fast-forward alter playback, not simulation rules.
- Reset level clocks and obstacle phases to zero on each launch. Device time and time spent editing cannot alter a run.
- Default maximum run length is 30 simulation seconds. No more than four live marbles, 16 placed gadgets, two portal pairs, and the level schema's entity limits.
- A failure from inactivity must account for pending timed releases and moving devices. A valid delayed machine must not fail merely because its marble is temporarily stationary.

The physics feel and level authoring depend on this contract. Freeze version 1 before producing most of the campaign. Changing step size later requires an engine version and replay/content compatibility work; it is not a harmless performance adjustment.

### Commands and outputs

Before launch: place, move, rotate, configure, remove, undo, redo. These create a canonical blueprint. The simulation receives a level revision, blueprint, seed, and engine version. It emits contact, spark, signal, marble-lost, objective, win, and fail events.

Separate application state (`boot`, `home`, `loadingRoom`, `playing`, `results`) from simulation state (`editing`, `running`, `complete`, `failed`). Pausing, app backgrounding, network loss, and purchase overlays are application concerns.

### Replays

Persist the canonical launch blueprint, engine version, level revision, seed, actual result, and verification status. Optional simulation checkpoints support scrubbing. Do not store video or every rendered frame for every attempt.

Server verification reruns the entire canonical setup under strict CPU and entity limits. It validates inventory, coordinates, object configurations, and objectives before considering the score. A client checksum detects mismatch but never proves honesty by itself.

Maintain versioned verifiers and compatible playback for supported published replays. When an engine is retired, keep historical result summaries and label unavailable interactive playback honestly; preserve rendered media for featured replays if needed.

## 12. Save, account, and history design

### Player-facing guarantee

Every attempt is recorded locally and every successful result is committed before the next room starts. Account-linked progress synchronizes across web, Android, and iOS. A guest can play offline, but uninstalling the app or clearing browser storage can remove an unlinked save; the backup prompt explains this clearly.

Use IndexedDB on web and a vetted SQLite adapter on native. Small settings may use platform preferences. Authentication credentials use a separate security-appropriate adapter: native secure storage; web server-managed secure cookies where practical. Game saves are not token storage.

### Records

| Record | Identity and content |
|---|---|
| Player / identity | Stable player ID; multiple provider identities mapped after proven account ownership |
| Device | Installation ID, platform, last sync cursor, app version |
| Campaign progress | Prerequisite completions, best successful attempts, restoration milestones |
| Attempt summary | UUID, player/device, level revision, mode, engine version, completion, stars, sparks, ticks, gadget count, assistance, timestamps |
| Blueprint / replay | Canonical placements, parameters, seed, checksum, object reference |
| Achievement / cosmetic | Append-only eligible grant with deduplication key and source |
| Sandbox draft | Stable draft ID, base revision, saved machine, edit sequence |
| Settings | Per-setting revision and optional device-specific overrides |
| Sync outbox | Typed operation, UUID, dependencies, retry metadata, acknowledgment state |
| Purchase | Provider transaction ID, verification state, entitlement, refund/revocation state |

History offers room/world/mode/date filters, successful and failed attempts, personal-best replays, and a Continue shortcut. Rank verification and campaign completion are visibly separate.

### Sync protocol

1. In one local transaction, commit the attempt, update local progress, and enqueue a sync operation.
2. Sync on connectivity recovery, application foregrounding, and after meaningful progress, with bounded batching, exponential backoff, and jitter.
3. API authenticates the player, validates the operation, and deduplicates by `(playerId, operationId)`; a reused key with a different payload is rejected.
4. Persist operations and pending attempt state with a transactional outbox. Competitive outcomes and trusted grants wait for verification.
5. Return server revisions and acknowledgments. The client advances its cursor only after persisting the response locally.
6. Pull missing server changes using cursor pagination. Handle deleted records/tombstones and expired cursors with a safe full resync.

There is no blind “upload my entire save and replace the server” endpoint.

### Conflict rules

- Attempts append and deduplicate; never overwrite another device's history.
- Best stars reference an actual attempt; merge with `max`, and retain the winning attempt as a whole.
- Completion sets union; derive unlocked rooms from the prerequisite graph, not a client-supplied highest level.
- Best speed and best gadget count can reference different attempts; label them separately and never synthesize a nonexistent combined best.
- Cosmetic grants deduplicate by milestone or provider transaction. Purchases cannot be fabricated by an offline save.
- Settings use server revisions, not untrusted device clock timestamps, and merge per field.
- Conflicting sandbox drafts produce recoverable copies. Do not silently discard a machine edited on another device.
- Linking a guest to an existing account merges proven guest operations once, transactionally; ambiguous identity ownership requires reauthentication, not an automatic account takeover.

### Retention and migrations

Keep cloud attempt summaries for the life of the account, with older periods moved to lower-cost archival storage and still queryable. Retain pinned/best/featured blueprints while supported; keep ordinary failed-run blueprint payloads for an initial 90-day retention window. The history screen distinguishes summary-only records from playable replays. This policy controls size without silently deleting progress.

Local history caches a bounded recent window plus unsynced operations and pinned machines. Never evict unsynced progress. Schema migrations are versioned, transactional, and tested against old and corrupted saves; preserve a recoverable pre-migration copy where supported. Browser storage eviction remains possible, so cloud backup is the recovery path.

Account deletion removes active records and expires backups under a documented retention policy, with legally required transaction records handled separately. Account-creation apps must let users initiate deletion in-app under Apple's published guidance. [Apple account deletion](https://developer.apple.com/support/offering-account-deletion-in-your-app).

## 13. Backend data model and API boundary

### PostgreSQL modules

Core tables: `players`, `identities`, `devices`, `campaigns`, `level_revisions`, `daily_challenges`, `attempts`, `player_level_progress`, `blueprints`, `draft_revisions`, `achievement_grants`, `entitlements`, `purchase_transactions`, `challenge_links`, `sync_operations`, `outbox_jobs`, `leaderboard_results`, `reports`, and `admin_audit_log`.

Enforce unique operation IDs, unique external purchase IDs, one grant per eligible source, and immutable published level revisions. Use ownership checks on every private read/write. Index player history by `(player_id, completed_at, id)` for cursor pagination and leaderboard results by challenge/version/ranking fields.

Use PostgreSQL transactions for attempt acceptance and its outbox record, and for verified result plus progress/grants. Redis is a rebuildable projection; it never holds the only copy of progress or rankings.

### API sketch

| Endpoint family | Responsibility |
|---|---|
| `POST /v1/guests`, `/v1/identity/link` | Create guest identity online; securely link providers |
| `GET /v1/bootstrap` | Session, server time, supported versions, public configuration and content manifest pointer |
| `POST /v1/sync/batches` | Bounded idempotent operation batches |
| `GET /v1/sync/changes?cursor=...` | Incremental changes and tombstones |
| `GET /v1/history?cursor=...` | Owner-scoped, paginated attempt summaries |
| `POST /v1/attempts`, `GET /v1/attempts/:id` | Submit canonical attempt and read verification outcome |
| `GET /v1/dailies/current`, `POST /v1/dailies/:id/entries` | Daily schedule and competitive entry ticket |
| `GET /v1/leaderboards/:id` | Bounded top/near-player ranking pages |
| `POST /v1/challenges`, `GET /c/:code` | Create share link and serve public landing metadata |
| `POST /v1/purchases/verify`, `/v1/purchases/restore` | Server-mediated entitlement verification/restoration |
| `POST /v1/reports`, `/v1/support` | Abuse or reliability reports |
| `POST /v1/account/export`, `DELETE /v1/account` | Data export and account removal |

The attempts endpoint and sync batches must call the same application use case so retries through different transports cannot double-award progress. OpenAPI contracts, bounded payloads, structured errors, and compatible API evolution are required.

### Daily fairness

The server publishes a daily ID, immutable room revision, ruleset, UTC window, and ranking order. Launch ranking compares stars descending, gadget count ascending, then completion ticks ascending. Exact ties share a rank. Display these priorities before play.

Competitive entry requires an online server ticket issued during the daily window, bound to player/challenge/version. Allow a documented 24-hour submission grace period after the window for interrupted connectivity. Standings remain provisional until grace and verification processing finish. Tickets and upload deadlines limit eligibility but cannot prove the exact offline wall-clock moment of play.

Offline players can use cached daily rooms for practice and campaign-style history. Unticketed attempts cannot become competitive retroactively. Assistance-marked runs stay in personal history and separate practice views. Friends can still share them without implying a verified daily rank.

## 14. Content pipeline and internal tools

Levels are validated data, not executable remote code. Every published revision has stable IDs, engine/rules compatibility, a content hash, placement bounds, inventory, objectives, par, seed/setup, localized copy keys, three hint stages, and an internal proven solution.

The internal solution is restricted tooling data; it is not bundled into the public room JSON. If a player requests the full solution, serve an explicit assistance asset. Do not assume that withholding it prevents determined players from discovering solutions.

### Publishing flow

Designer draft → schema and budget validation → reference clear and Perfect replay → content review → player testing → scheduled staging build → approval by content owner → immutable production manifest.

The studio supports drag-and-drop room editing, property inspection, collision overlays, gadget inventories, prerequisites, hint authoring, alternative solutions, run-time preview, playtest notes, and scheduled releases. Administrative accounts require separate roles and auditable publication actions.

Daily rooms use curated authored templates with bounded transformations. A seeded generator alone cannot guarantee solvability. Every scheduled variant needs a verified solution and difficulty review. Disable invalid rooms through configuration, replace them with a versioned substitute, and invalidate affected competitive standings explicitly.

Assets and manifests have content-addressed URLs, checksums, cache rules, and minimum client versions. Cache a starter pack and the current/next world. Let players download the complete campaign. On native, bundle the starter experience so first play works without a content API round trip. On web, first-ever offline play is unavailable until installation/assets have been cached.

Updates activate between rooms. A manifest pins an entire compatible content set; never mix old physics with a new level halfway through an attempt. Game-code changes follow the platform release process; remote updates cover validated level/assets/config data.

## 15. Platform requirements

| Area | Web | Android | iOS |
|---|---|---|---|
| Delivery | HTTPS static build, PWA manifest, tested service worker | Signed Capacitor application | Signed Capacitor application |
| Save storage | IndexedDB; quota/eviction handling | Transactional SQLite adapter | Transactional SQLite adapter |
| Sharing | Web share when supported; copy/download fallback | Native share sheet and App Links | Native share sheet and Universal Links |
| Lifecycle | Hidden-tab pause, resume, context loss | Background, process death, back button, interruption | Background, process death, interruption, safe areas |
| Purchases | Earned collection at launch; no checkout | Native billing + server verification | Store purchase + server verification |
| Authentication | Browser-appropriate provider flow | Native/browser provider flow tested end-to-end | Apple/provider flow tested end-to-end |
| Notifications | Optional where supported; gameplay never depends on them | Opt-in native notifications | Opt-in native notifications |

Use dependency-injected feature detection rather than user-agent assumptions. A missing share, haptic, or notification API degrades gracefully. Test real devices in addition to emulators.

Pin minimum OS/browser support after measuring the vertical slice and confirming Capacitor/plugin requirements. Record the exact tested matrix and review it before each release. Include iOS Safari and common in-app browsers because they are likely challenge entry points.

## 16. Capacity planning for a million players

Treat registered users, monthly active users (MAU), daily active users (DAU), and simultaneous players as separate measures. These numbers are planning scenarios, not measured capacity claims.

| Assumption | Scenario A | Scenario B |
|---|---:|---:|
| Audience | 1M MAU | 1M DAU |
| DAU for calculation | 200,000, assumed 20% of MAU | 1,000,000 |
| Sessions per active player/day | 2 | 2 |
| Average session duration | 10 minutes | 10 minutes |
| Average concurrent sessions | ~2,778 | ~13,889 |
| 10× peak concurrency assumption | ~27,778 | ~138,889 |
| Attempt summaries per player/day | 12 | 12 |
| Attempt write rate, average / 10× peak | ~28 / 278 per second | ~139 / 1,389 per second |
| API requests, 20 per session, average / peak | ~93 / 926 per second | ~463 / 4,630 per second |

Formulas: concurrency = `DAU × sessions × sessionSeconds / 86400`; attempt rate = `DAU × attempts / 86400`; request rate = `DAU × sessions × requestsPerSession / 86400`. Rates exclude CDN asset fetches. Measure real demand and daily-reset spikes; the 10× peak is only an assumption.

Most physics happens locally. No server tick stream, WebSocket presence connection, or API call per frame is necessary. Client caching and operation batches further reduce overhead, but the load test must include retries and bursts.

### Verification and storage budget

If 20% of attempts need full server replay for rankings, challenges, or trusted rewards, Scenario A needs about 5.6 verifications/second on average and 56 at the assumed peak. Scenario B needs about 27.8 and 278. This is a sizing assumption: verification policies may require a higher percentage. Benchmark CPU time per verified run; also test the worst case where every submission requires verification.

At 1 KB per attempt summary, Scenario A creates roughly 2.4 GB/day or 72 GB/30 days of raw history before indexes, replicas, and backups. Scenario B is five times that. Replay payloads and analytics are additional. This is why partitioning/archival policies and bounded replay retention are part of the design.

### Scale stages and triggers

| Stage | Deployment | Advance when measurements show |
|---|---|---|
| Development/beta | One region, managed PostgreSQL, API and worker containers, CDN/object storage | Sufficient real telemetry and completed durability tests |
| Launch | Redundant API instances, connection pooling, managed database backups/failover, durable jobs | Peak API/DB latency or queue-age limits approached |
| Growing demand | Autoscale APIs and workers independently; Redis ranking cache; optimize hot queries | Read load, worker CPU, or outbox backlog justifies separation |
| Large history | Time-partition/archival strategy and tested historical query path | Size/maintenance windows or query plans require it |
| Regional growth | Regional static edges first; additional API/database strategy only with measured latency needs | Regional latency/residency or failure isolation needs justify complexity |

Autoscaling must respect database connection capacity and worker concurrency. Apply rate limits, request-size caps, retry budgets, backpressure, and per-player verification limits. Leaderboard or analytics outages must not prevent local gameplay or saving.

A launch architecture can grow toward these scenarios, but only representative load tests can establish supported traffic. One million simultaneous real-time players would require a separate design review.

### Cost control

Build a cost model from measured asset bytes delivered, database storage/IO, peak API CPU, verification CPU, queue operations, replay storage, observability volume, and notification/email usage. Obtain current provider pricing when selecting deployment services. Do not infer a monthly bill solely from a user count.

Track cost per 1,000 DAU and per 1,000 verified attempts. Use per-player quotas, capped logs, compressed asset packs, and bounded share generation. Avoid hosting large video payloads until the growth experiment justifies the cost.

## 17. Analytics, reliability, and support

Typed analytics events include `first_play`, `tutorial_step`, `room_started`, `attempt_finished`, `hint_opened`, `daily_entered`, `challenge_created`, `challenge_opened`, `challenge_completed`, `account_linked`, `sync_completed`, `purchase_completed`, and `content_error`.

Every event has an event ID, schema version, app/content/engine version, platform, and relevant room/experiment identifiers. Minimize personal data and never log credentials or raw purchase secrets. Separate durable gameplay history from best-effort analytics. Analytics should not block play or duplicate rewards.

Use crash reporting, trace/request IDs, redacted structured logs, API latency/error metrics, DB pool saturation, job age, verification mismatches, sync conflicts, and content-download failures. Client reports distinguish crashes, normal backgrounding, and storage/network failures.

Operations need feature flags with safe defaults, a daily-room kill switch, purchase disable switch, rollbackable manifests, staged releases, and a player support view for progress and entitlements with access auditing.

Backups require restore drills. Initial recovery objectives: recover critical service within four hours and target no more than 15 minutes of database data loss in a declared disaster, subject to chosen provider capabilities. Ordinary acknowledged save writes must survive individual API/worker failures; stronger disaster recovery requirements need separate infrastructure costs.

## 18. Quality and release gates

The following are engineering targets to measure on a named reference device/network matrix, not current prototype results.

| Area | Gate |
|---|---|
| Game feel | New players understand first-room placement without spoken coaching; all 12 gadgets have distinct readable behavior |
| Campaign | All 120 rooms have a verified clear and Perfect replay, hint stages, difficulty review, and no progression dead end |
| Cross-platform simulation | Golden corpus yields identical authoritative outcome/state hashes across supported runtimes and refresh rates |
| Performance | On the agreed midrange device, 95% of active gameplay frames within 16.7 ms; supported budget devices meet an explicit 30-FPS floor without changing results |
| Responsiveness | Placement feedback within a 100-ms target; input still usable at minimum supported viewport |
| Startup | Target web first interactive room within 5 seconds on the reference mobile network; report compressed transfer and CPU separately |
| Download budget | Initial compressed playable payload target ≤3 MB; later world packs loaded separately; revise only from benchmark evidence |
| Memory/thermal | No steadily growing memory across 30 room transitions; no sustained unacceptable frame degradation during a 20-minute device session |
| Saves | Crash/restart, airplane mode, migration, and two-device tests preserve committed progress; no open known save-loss defect |
| Service | Initial monthly API availability objective 99.9%; p95 common API latency <300 ms under approved regional test load |
| Verification | Normal-load verified result target p95 <10 seconds; queued submissions remain visible during spikes |
| Sync | Healthy-network convergence target <10 seconds after foreground/reconnect; duplicate submissions award exactly once |
| Stability | Soft-launch crash-free sessions target ≥99.8%, with sample size and platform breakdown |
| Purchases | Buy, cancel, pending, restore, duplicate callback, refund, and account-switch flows tested in store sandboxes |
| Release | Signed packages, support path, store materials, account controls, backup restoration, and staged rollback exercised |

### Test layers

Unit tests cover meaningful rules: collision outcomes, scoring, unlock graph, sync merges, idempotency, and numeric bounds. Property tests cover invariants such as inventory conservation, no invalid coordinates, and bounded simulation work.

Golden replays run headlessly and on supported browser/native runtimes. End-to-end tests cover guest entry, clear and retry, background/resume, offline continuation, link import, account merge, cross-device restore, and purchase restoration.

Content CI validates every room revision and internal solution, asset references, budgets, hints, and compatibility. A stable solution must still work after serialization and rendering-independent replay. Device testing covers low-memory interruptions, storage-full failures, touch cancellation, and viewport changes.

Load tests use realistic history sizes, hot daily leaderboards, cold caches, replay workloads, duplicate/retried writes, and database failover. Store the measured capacity report with the release rather than publishing untested “million-user ready” claims.

## 19. Delivery schedule and people

Planning estimate: 30–32 weeks for three engineers (game/core, client/platform, backend/tools), one game/level designer, one artist/UI designer, and part-time audio and QA/release support. Content authoring, engineering, and playtesting overlap; the milestone gates still apply. Availability of this team is an assumption, not a known fact about the current project.

| Milestone | Indicative weeks | Deliverable and decision |
|---|---|---|
| M0 — Definition and feasibility | 1–2 | Art direction, one benchmark room, platform/physics decision, contracts and scope locked |
| M1 — Polished vertical slice | 3–6 | First five rooms at near-final quality, ramps/springs, guest save, replay, early native builds |
| M2 — Systems foundation | 7–10 | Remaining gadget prototypes, deterministic harness, content studio, progression/data format frozen |
| M3 — Account and content alpha | 11–14 | 40 polished rooms, cloud history/sync, recovery flows, identity linking, downloadable worlds |
| M4 — Closed beta | 15–18 | 60 rooms, daily mode, challenge links, leaderboards, native lifecycle and performance QA |
| M5 — Feature/content complete | 19–22 | All 120 rooms and 30 daily rooms validated, full visual/audio kit, collection and purchase flows |
| M6 — Soft launch | 23–26 | Staged regional/audience test, mature early retention cohorts, tuning and measured load limits |
| M7 — Launch readiness | 27–30 | Remaining fixes, store review, operations rehearsals, launch content buffer and support readiness |
| Contingency | 31–32 | Device-specific, store-review, content-tuning, and release contingencies |

With one engineer doing engineering, design, content, and release work, budget approximately 12–18 months for this scope or reduce the initial campaign and feature set. Automation helps implementation but does not replace real-player playtesting or store review.

Keep 120 as the full launch target. If scope must reduce, ship a clearly labelled smaller beta first; cut video exports, public creation, and cosmetic variety before cutting save durability, fair puzzles, or platform quality.

## 20. Release and ongoing operation

During beta, recruit players unfamiliar with the prototype. Observe silent first-play sessions, then collect explanations of confusing mechanics. Tune one friction point at a time and keep content versions for comparisons.

Prepare store accounts, signing, domain, identity-provider configuration, push credentials, and testing groups early. Google Play currently requires eligible newly created personal accounts to complete a closed test with at least 12 opted-in testers for 14 continuous days before applying for production access; applicability depends on the account. Include this in release scheduling and recheck at submission. [Google Play testing requirements](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en).

Soft launch measures retention, saves, fairness, performance, and support volume before significant paid acquisition. Do not gate launch solely on an arbitrary retention percentage: review qualitative playtests, stable cohorts, economics, and failure rates together.

Initial live operation cadence: inspect reliability and support daily, review puzzle difficulty and daily content weekly, review mature retention cohorts and costs monthly, and release new content only at the rate the team can validate. Schedule new worlds based on measured production throughput.

Public level creation is a later release requiring sandbox restrictions, solution verification, upload limits, reporting, takedowns, curation, creator identity, and operational staffing. The launch's private workshop provides a useful foundation without depending on that service.

## 21. Risks and decisions to resolve during implementation

| Risk/uncertainty | Action and decision gate |
|---|---|
| The core loop is technically sound but not compelling | Test five polished rooms before producing 120; change rules or pacing based on observation |
| Cross-device physics diverges | Resolve numeric contract and ordering in M0–M2; block ranked features until golden tests pass |
| Content takes longer than expected | Track finished rooms per designer-week from M1; adjust schedule or beta scope before promising launch dates |
| Too many mechanics overwhelm players | Two introductions per world, visible forecasts, optional mastery branches, and input usability tests |
| Web startup hurts challenge conversion | Starter payload budget, CDN caching, lazy content, and cold-start tests on mobile networks |
| Saves or account merges lose progress | Transactional local operations, immutable attempt ledger, idempotency, fault tests, and support recovery tooling |
| A viral spike overloads verification | Durable queue, admission limits, autoscaled workers, explicit pending state, cached public views |
| Monetization damages replay flow | Cosmetic-only baseline; compare retention and complaints before expanding monetization |
| Native integration/plugin maintenance fails | Validate plugins in slice, isolate adapters, pin versions, and retain a replacement path |
| Brand conflicts or art inconsistency | Confirm final title, asset rights, art bible, and store materials before public campaign |

Product decisions can evolve through playtesting. Any change to campaign size, mandatory modes, physics contract, data retention, monetization, or target platforms should update this plan and its backlog together.

The immediate next implementation milestone is M0, followed by five rooms built to the final quality bar. Its acceptance criteria are in the companion backlog; production implementation has not been performed by this planning document.
