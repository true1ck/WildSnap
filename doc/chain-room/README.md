# Chain Room — production implementation plan

Status: proposed product and implementation baseline, 19 September 2026. This is a plan for a new production application; the existing prototype is reference material.

**Product:** a tactile, playful machine-building puzzle game. Arrange a few gadgets, release a marble, and make a wonderful chain reaction ring the room's bell. Players restore six miniature worlds, discover different solutions, and challenge friends through instantly playable links.

**Platforms:** web, Android, and iOS, sharing a TypeScript game core and a Phaser client, with Capacitor providing the mobile containers and native integrations. Framework and plugin versions will be pinned after the initial device benchmark.

Read these documents in order:

1. [Production plan](PRODUCTION_PLAN.md) — product, experience, scope, architecture, persistence, growth, operations, commercial model, schedule, and release criteria.
2. [Level and gadget design](LEVEL_CATALOG.md) — the 12-gadget ruleset, six worlds, all 120 proposed campaign rooms, detailed opening levels, and content validation rules.
3. [Implementation backlog](IMPLEMENTATION_BACKLOG.md) — dependency-ordered engineering and design work, milestone ownership, acceptance criteria, and the first implementation sprint.

## Baseline decisions

| Decision | Baseline |
|---|---|
| Working title | Chain Room: Little Machines; final name and branding subject to availability checks |
| Primary experience | Short, satisfying solo puzzles with asynchronous friend challenges |
| New-player entry | Play immediately as a guest; introduce account backup after an early success |
| Launch campaign | 120 rooms, six worlds, 12 gadgets, 360 possible stars |
| Beta campaign | First 60 rooms; later mechanics developed and tested behind release flags |
| Campaign accessibility | All launch campaign rooms earnable through play; no lives or energy system |
| Saving | Offline local saves plus account-linked cloud progress and attempt history |
| Social hook | Same-room challenge links and watchable solutions, with web fallback |
| Launch business model | Optional, non-consumable cosmetic packs; no paid gameplay advantage |
| Architecture | Modular TypeScript application, shared simulation, stateless API, PostgreSQL, CDN, durable workers |
| Scale planning | Model 1M monthly active players and 1M daily active players separately; demonstrate capacity with load tests |
| Delivery estimate | 30–32 weeks for the team described in the plan; estimate, not a fixed commitment |

The plan deliberately distinguishes designed levels from tested levels, targeted performance from measured performance, and growth hypotheses from demonstrated retention. A campaign entry is not complete until it has a verified solution and real-player testing.
