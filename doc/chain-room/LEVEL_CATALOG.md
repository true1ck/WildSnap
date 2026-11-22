# Chain Room — gadget rules and 120-room campaign

Design baseline · 19 September 2026

Companions: [production plan](PRODUCTION_PLAN.md), [implementation backlog](IMPLEMENTATION_BACKLOG.md).

These are room design briefs, not implemented or mathematically proven layouts. Positions, inventories, par values, timing, and difficulty become final only after reference solutions and player testing. Every published room must be clearable and Perfect-clearable under its exact published engine revision.

## 1. The 12-gadget language

Shared placement rules: gadgets snap to a fine logical grid; configuration choices are discrete; preview shows the effective collider/field. Inventory is per room, all supplied tools are free to use, and only placed gadgets count toward par. A portal pair and a domino strip each count as one gadget. Incomplete portal pairs and unconnected required circuit devices block Play with a specific explanation.

| ID | Gadget | Player configuration | Authoritative behavior | Readability and limits |
|---|---|---|---|---|
| G01 | Ramp | Position; snapped orientation; mirror | Guides/reflects a marble with a fixed material rule | Highlight collision face; orientation values use a shared integer table |
| G02 | Spring | Position; discrete aim | Applies a fixed launch impulse on valid contact, then resets after a fixed cooldown | Show launch direction; no paid strength upgrades |
| G03 | Fan | Position; cardinal direction | Applies bounded force within a visible directional field | Show reach before play; overlapping forces have a tested cap |
| G04 | Conveyor | Position; left/right | Carries contacting marbles at a fixed surface speed | Animated arrows show direction; an elevated belt still needs a reachable entry |
| G05 | Seesaw | Position; mirrored starting pose | A valid strike moves a pivoted arm through a fixed response curve, transferring a bounded impulse | Kinematic mechanism with tested contact ordering; no arbitrary rigid-body pile |
| G06 | Domino strip | Start position; direction; 2–5 tiles | First impact triggers a fixed ordered toppling sequence; the final tile delivers a bounded contact impulse | One gadget with a bounded span; no unbounded tile spawning |
| G07 | Magnet | Position | Pulls marbles within a fixed bounded radius using the same integer force profile | Visible field; minimum-distance clamp; no uncontrolled infinite acceleration |
| G08 | Portal pair | Entry/exit positions; snapped exit direction | Transfers the marble, preserves speed under specified rounding, and redirects at the exit | Linked visual pair; per-marble cooldown and transfer budget prevent loops |
| G09 | Balloon cradle | Position; release delay of 1, 2, or 3 simulation seconds | Catches one marble, rises along a fixed path, then releases it; one use per run | Show rise path and release marker; no live tapping required |
| G10 | Splitter | Position; one of the authored fork orientations | Converts one entering marble into two daughter marbles at bounded velocities; one use | Four-live-marble cap; sparks and objectives cannot award twice |
| G11 | Switch | Position; channel/link; delay of 0, 0.5, 1, or 2 simulation seconds | First valid contact schedules a latched signal to its linked gate(s) | Draw wires and delayed pulse preview; bounded fan-out |
| G12 | Gate | Position; snapped orientation; source switch link | Acts as a solid panel until its linked signal opens it permanently for the run | Explicit closed/open collider states; deterministic handling if contacted on opening tick |

Simple default configurations are selected automatically. Reveal timing or orientation controls only when relevant to the current room. Gizmos must remain usable without knowing engineering vocabulary.

### Environmental elements

- Static shelves/walls: collision-readable borders and decorative interiors.
- Soft bumpers: predictable rebound with contact sound.
- Collection sparks: nonphysical, uniquely identified, shared across all marbles in an attempt.
- Lost-marble zones: clearly patterned chutes; fail only when required objectives become impossible or the run reaches its time limit.
- Moving platforms: tick-driven authored tracks that reset at every launch.
- Pendulums/pistons: introduced only after static placement is understood; phases come from level data.
- Fixed demonstration gadgets: visually marked as locked, excluded from placed-gadget par, and governed by exactly the same rules as editable gadgets.
- Multiple bells: one main goal plus explicitly listed required auxiliary bells in advanced rooms. Optional sparks never masquerade as required goals.

Each room must declare limits and objective semantics explicitly. A later multi-bell room may require different marbles to reach different targets; the UI must communicate that before launch.

## 2. Progression and content conventions

Every world has 20 rooms. Slots 01–16 unlock sequentially. Clearing slot 16 opens optional slots 17–19 and finale slot 20. Clearing slot 20 opens the following world. The three mastery rooms never block the main route.

Types: **Teach** introduces one new idea; **Practice** reinforces it; **Combine** combines known ideas; **Challenge** asks for a new use; **Mastery** is optional; **Finale** is a larger, readable celebration.

Every campaign room has three sparks and a published par. Par and route placement are tuning outputs. The table's “designer proof” is one intended solution concept; other valid solutions must be accepted.

### World-level production targets

| World | Main-route target | Optional mastery target | Initial placed-gadget budget | Design guardrail |
|---|---|---|---|---|
| Pocket Workshop | 1–3 minutes per room | 3–5 minutes | 1–4 | Wide placement tolerances; only ramps and springs |
| Rooftop Breeze | 2–4 minutes | 4–6 minutes | 2–5 | Fields and surfaces remain distinguishable |
| Clockwork Carnival | 2–5 minutes | 4–7 minutes | 2–6 | Every chain can be visually followed |
| Moonlight Observatory | 3–5 minutes | 5–8 minutes | 2–6 | Portal exits and magnet influence are predictable |
| Cloud Post Office | 3–6 minutes | 5–8 minutes | 3–7 | Branches have clear individual roles |
| Grand Orchestra | 3–6 minutes | 5–8 minutes | 3–8 | Signals never become a wire puzzle hidden under objects |

These are targets for new players after prior lessons, not promises of total game duration. Use telemetry and observed play to tune each room.

## 3. World 1 — The Pocket Workshop

New tools: Ramp and Spring. Restore a desk clock, lamp, winding key, and tiny workbench automaton. Warm wood and brass; visible simple physics.

| ID | Room | Type | Puzzle idea and designer proof |
|---|---|---|---|
| W1-01 | A Little Nudge | Teach | A falling marble misses the bell; one broad ramp redirects it. Sparks lie on the natural successful path. |
| W1-02 | Turn the Corner | Practice | The same ramp must face the opposite direction to guide the marble around a small shelf. |
| W1-03 | Spring Awakening | Teach | A low launch cannot reach a raised bell; the new spring visibly lifts it to the landing shelf. |
| W1-04 | Catch and Return | Practice | Catch the spring's arc with a ramp so the marble returns toward the bell without falling into a chute. |
| W1-05 | Over the Books | Combine | A stack divides the room; spring over it, then use a ramp to descend into the goal. |
| W1-06 | The Side Door | Challenge | The direct route is blocked; use a side opening with a clearly visible entry angle. |
| W1-07 | Two Gentle Turns | Combine | Two ramps create a zigzag through separated shelves; sparks reward a slightly wider route. |
| W1-08 | Take the High Road | Challenge | A safe low route clears, while a spring-assisted upper route collects every spark. |
| W1-09 | Across the Drawer | Practice | Launch across a drawer gap and catch a generous landing ramp. |
| W1-10 | Clock Hands | Combine | Deflect off two fixed clock-hand surfaces; only one player ramp is needed for the elegant path. |
| W1-11 | The Narrow Shelf | Challenge | Place a spring early enough to land on a short shelf; offer a generous valid aim range. |
| W1-12 | Down, Then Up | Combine | Let the marble descend below an obstacle before a spring sends it up the other side. |
| W1-13 | Brass Staircase | Combine | Alternating fixed steps and player ramps form a readable descending machine. |
| W1-14 | Around the Lamp | Challenge | A curved-looking lamp silhouette hides simple collision faces; route around its base and return. |
| W1-15 | One Piece Less | Challenge | Several tools are offered; a deliberate wall rebound reduces the number needed for par. |
| W1-16 | The Winding Key | Challenge | Carry the marble through a low entry, then spring toward the key-shaped goal platform. |
| W1-17 | One-Ramp Wonder | Mastery | Find a single-ramp angle that clears and collects sparks using fixed environmental rebounds. |
| W1-18 | Spring Ballet | Mastery | Two springs create a controlled high arc; a clean landing earns the final spark. |
| W1-19 | The Elegant Detour | Mastery | The apparent straight route wastes tools; an outer path reaches every spark under par. |
| W1-20 | Wake the Workshop | Finale | A short ramp–spring–ramp chain rings the desk-clock bell and wakes the workshop diorama. |

## 4. World 2 — Rooftop Breeze

New tools: Fan and Conveyor. Restore a rooftop garden and turn its windmill. Introduce sustained forces through short, visual demonstrations.

| ID | Room | Type | Puzzle idea and designer proof |
|---|---|---|---|
| W2-01 | First Breeze | Teach | An upward fan catches a falling marble and lifts it onto a shelf holding the bell. |
| W2-02 | Air Mail | Practice | Aim the fan sideways to push a slow marble across a safe rooftop gap. |
| W2-03 | Moving Day | Teach | A conveyor carries a landed marble horizontally into the bell; arrows make direction obvious. |
| W2-04 | Wrong-Way Delivery | Practice | Reverse the conveyor to send the marble back beneath its launcher. |
| W2-05 | Rooftop Relay | Combine | A ramp lands the marble on a conveyor, which delivers it to a final spring. |
| W2-06 | Umbrella Lift | Combine | A fan raises the marble past a wide awning; a ramp catches it above the field. |
| W2-07 | A Gap in the Clouds | Challenge | The fan covers only part of the gap; use a spring for entry momentum. |
| W2-08 | Follow the Arrows | Practice | Fixed belt segments alternate direction; insert the missing segment to finish the path. |
| W2-09 | Crosswind | Challenge | A fixed breeze changes the arc; the player's fan counteracts it over a readable region. |
| W2-10 | Catch the Breeze | Combine | Launch into the fan rather than directly at the bell to collect the upper sparks. |
| W2-11 | Express Delivery | Challenge | A conveyor sets up a stable launch location, removing an awkward direct bounce. |
| W2-12 | The Sleeping Windmill | Combine | Route the marble around fixed windmill supports using airflow and a landing belt. |
| W2-13 | Under the Awning | Challenge | Stay below a roof until a belt clears its edge; lift only after the overhang. |
| W2-14 | Two Rooftops | Combine | Use a spring crossing for the first gap and airflow for the second. |
| W2-15 | The Scenic Route | Challenge | A belt can collect a row of sparks before a fan returns the marble to the main route. |
| W2-16 | Long Way Home | Challenge | Deliver the marble left first, then use a rising route back across the room. |
| W2-17 | Breeze in One | Mastery | A single fan placed at the right height uses existing slopes to reach all sparks. |
| W2-18 | Conveyor Carousel | Mastery | Belt direction choices create a compact path around fixed supports. |
| W2-19 | Airborne Economy | Mastery | Share one fan's field between ascent and descent to reduce gadget count. |
| W2-20 | Turn the Windmill | Finale | A fan–belt–spring chain completes a rooftop delivery and powers the restored windmill. |

## 5. World 3 — Clockwork Carnival

New tools: Seesaw and Domino strip. Restore a carousel, ticket booth, and miniature lights. Introduce mechanical sequencing before electronic signals.

| ID | Room | Type | Puzzle idea and designer proof |
|---|---|---|---|
| W3-01 | A Fair Trade | Teach | One falling marble strikes the seesaw, launching a waiting marble toward the bell. |
| W3-02 | Tip the Balance | Practice | Mirror the seesaw to launch toward the other side of the room. |
| W3-03 | First Domino | Teach | The launch marble starts a short domino strip whose final tile nudges a waiting marble. |
| W3-04 | Last in Line | Practice | Configure strip direction and length so the final impulse lands at the right contact point. |
| W3-05 | Ticket to Ride | Combine | A conveyor moves a marble to a domino trigger; a second marble rides toward the bell. |
| W3-06 | High Striker | Combine | A spring feeds a seesaw impact, which launches the goal marble up a tower. |
| W3-07 | Round the Booth | Challenge | Bend the route around a ticket booth before striking the useful end of a seesaw. |
| W3-08 | Domino Corner | Combine | Two bounded strips and a connecting marble form a right-angle relay. |
| W3-09 | The Gentle Push | Challenge | Contact location matters more than speed; a ramp sends the marble to a stable trigger point. |
| W3-10 | Carousel Crossing | Challenge | Introduce one tick-driven moving platform with visible phase preview and wide timing tolerance. |
| W3-11 | Double Act | Combine | The first seesaw launches a marble into a second mechanism; sparks explain the route. |
| W3-12 | Wait for the Parade | Challenge | A longer domino strip creates enough delay for the moving platform to arrive. |
| W3-13 | Under the Big Top | Combine | Use a low domino relay to move a waiting marble out from beneath a roof. |
| W3-14 | Catch the Applause | Challenge | A fan catches the launched goal marble so a seesaw's strong impulse remains controllable. |
| W3-15 | The Shortest Show | Challenge | Bypass an unnecessary relay using a correctly mirrored seesaw. |
| W3-16 | The Ringmaster's Route | Combine | Align a domino finish, seesaw launch, and ramp catch through three separated zones. |
| W3-17 | Domino Minimalist | Mastery | One strip and fixed surfaces can replace the obvious multi-tool path. |
| W3-18 | Two Marbles, One Bell | Mastery | Preserve the useful marble while another supplies the trigger; only the goal marble needs to survive. |
| W3-19 | Perfect Timing | Mastery | A short versus long strip changes timing; neither approach requires last-second player input. |
| W3-20 | Light the Carnival | Finale | A compact mechanical relay lights the fairground in sequence and rings its main bell. |

## 6. World 4 — Moonlight Observatory

New tools: Magnet and Portal pair. Restore the telescope and star clock. Emphasize legible fields and momentum transfer.

| ID | Room | Type | Puzzle idea and designer proof |
|---|---|---|---|
| W4-01 | A Little Attraction | Teach | A magnet bends a passing marble gently onto an otherwise unreachable shelf. |
| W4-02 | Around the Moon | Practice | Place the field to curve around a round-looking but precisely defined obstacle. |
| W4-03 | A Door in Space | Teach | Place portal entry on the route and exit beside the bell; show the pair before Play. |
| W4-04 | Mind the Exit | Practice | Rotate the exit so preserved speed sends the marble along the target shelf. |
| W4-05 | Curved Delivery | Combine | Magnet-assisted entry feeds a portal from a launch that initially misses it. |
| W4-06 | Beneath the Telescope | Challenge | Use a low portal entrance and high exit to bypass a long central support. |
| W4-07 | Gentle Orbit | Challenge | Use a tangential field placement; centering the magnet too close traps the marble. |
| W4-08 | Through the Keyhole | Combine | A spring supplies speed to a portal; the exit shoots through a generous opening. |
| W4-09 | Star Collector | Challenge | Curve through three sparks on the way to a lower return portal. |
| W4-10 | The Long Fall | Combine | A high portal exit converts travel into a controlled fall onto a spring. |
| W4-11 | The Copper Arc | Combine | A ramp establishes a repeatable entry velocity for the magnet's curved path. |
| W4-12 | Two Windows | Challenge | Choose a portal exit region that avoids a moving shutter's canonical phase. |
| W4-13 | Passing Attraction | Challenge | A conveyor feeds the edge of a field; the marble must leave it with enough momentum. |
| W4-14 | Out and Back | Combine | One portal pair crosses a wall while environmental geometry handles the return path. |
| W4-15 | The Missing Bridge | Challenge | A magnet curves around a gap with fewer pieces than the apparent bridge solution. |
| W4-16 | Align the Observatory | Combine | Combine an aimed exit, a gentle magnetic bend, and a ramp catch near the telescope. |
| W4-17 | Portal Economy | Mastery | A single pair reaches all sparks using the initial launch energy. |
| W4-18 | One Perfect Curve | Mastery | One magnet's field must both clear an obstacle and line up the bell. |
| W4-19 | The Quiet Shortcut | Mastery | A low-speed route avoids a complicated chain; collect sparks through field placement. |
| W4-20 | Ring the Star Clock | Finale | A clearly staged spring, portal, and magnetic arc restores the observatory's star clock. |

## 7. World 5 — Cloud Post Office

New tools: Balloon cradle and Splitter. Restore a mail-sorting tower and airship. Branching objectives begin here; counters show what each branch must achieve.

| ID | Room | Type | Puzzle idea and designer proof |
|---|---|---|
| W5-01 | Lift a Parcel | Teach | A balloon catches the marble, rises, and releases above the bell with the default delay. |
| W5-02 | Release on Time | Practice | Choose the middle release marker so a marble drops onto the correct shelf. |
| W5-03 | Two Deliveries | Teach | A splitter sends two marbles along open branches, each toward a required bell. |
| W5-04 | Choose the Fork | Practice | Rotate the splitter to match the two visible routes. |
| W5-05 | Up and Away | Combine | A balloon lifts one branch while the other follows a simple downward route. |
| W5-06 | The Floating Shelf | Challenge | Release above a moving shelf; all timing follows canonical ticks and a visible preview. |
| W5-07 | Special Delivery | Combine | A portal carries one split branch across the room without disturbing the other. |
| W5-08 | One for the Sparks | Challenge | Only one bell is required; the second marble collects a difficult optional spark route. |
| W5-09 | Delayed Post | Challenge | A longer balloon ride lets a fixed obstacle pass before release. |
| W5-10 | Sorting Office | Combine | Two branches use distinct ramp orientations to enter clearly labelled destinations. |
| W5-11 | Catch the Parcel | Combine | A fan softens a balloon release and guides the marble toward a small landing belt. |
| W5-12 | Wrong Address | Challenge | A tempting branch leads to an irrelevant shelf; align the splitter so both required bells remain reachable. |
| W5-13 | Priority Route | Challenge | One branch nudges a waiting trigger marble while the other follows a longer route. |
| W5-14 | Return to Sender | Combine | A balloon release drops into a portal that sends the marble back across the room. |
| W5-15 | Shared Airspace | Challenge | One fan helps both split branches at different heights, reducing gadget count. |
| W5-16 | The Last Collection | Combine | Assign spark collection and bell completion to separate branches without exceeding the marble cap. |
| W5-17 | Twin Perfection | Mastery | Both daughter marbles collect distinct sparks and ring separate bells under a tight par. |
| W5-18 | Balloon Minimalist | Mastery | One timed cradle and existing geometry replace a longer climb. |
| W5-19 | Four-Marbled Mail | Mastery | Two staged splits reach the four-live-marble cap; objectives remain individually readable. |
| W5-20 | Launch the Airship | Finale | Two delivery branches complete the sorting mechanism and launch the restored airship. |

## 8. World 6 — The Grand Orchestra

New tools: Switch and Gate. Restore the instrument sections and finish a mechanical concert. Signals are drawn clearly and all timing is selected before Play.

| ID | Room | Type | Puzzle idea and designer proof |
|---|---|---|---|
| W6-01 | Sound Check | Teach | Place a switch on the marble route; it opens a fixed demonstration gate ahead. |
| W6-02 | Follow the Wire | Practice | Link the switch to the correct fixed gate using visually distinct endpoints. |
| W6-03 | Place the Door | Teach | Position an editable gate over a gap and connect a fixed switch; opening releases a waiting marble. |
| W6-04 | After the Beat | Practice | A switch delay keeps a gate closed as a temporary platform, then releases the marble. |
| W6-05 | Opening Movement | Combine | The first branch hits a switch while the second approaches the gate it opens. |
| W6-06 | The Quiet Passage | Challenge | Route through a newly opened gap instead of taking the obvious high jump. |
| W6-07 | Two Instruments | Combine | Two switches release two waiting marbles toward separate required bells. |
| W6-08 | Hold the Note | Challenge | Use a delayed gate opening to allow a moving support to reach its catching position. |
| W6-09 | Domino Overture | Combine | A mechanical relay supplies the marble that triggers a switch; a different marble finishes. |
| W6-10 | Wind Section | Combine | One fan carries a marble past a switch and then through its now-open gate. |
| W6-11 | Across the Stage | Combine | A portal crosses scenery while a switch controls the final descent. |
| W6-12 | Crescendo | Challenge | A short chain of visibly linked gates opens in order through successive marble contacts. |
| W6-13 | Intermission | Challenge | A balloon delays one branch until another opens the necessary gate. |
| W6-14 | Conduct the Marbles | Combine | Split branches have distinct roles: opening the route, collecting sparks, and finishing. |
| W6-15 | The Silent Shortcut | Challenge | A carefully placed ramp can bypass an unnecessary signal chain while satisfying all objectives. |
| W6-16 | Dress Rehearsal | Challenge | A reduced finale layout combines lift, branch, signal, and landing in one readable machine. |
| W6-17 | One Switch Symphony | Mastery | One switch's permitted fan-out opens two gates; shared timing reaches both bells. |
| W6-18 | No Spare Parts | Mastery | Reuse a gadget's influence at different moments to solve the room exactly at par. |
| W6-19 | The Impossible Encore | Mastery | An apparent dead end becomes a valid route through a portal and a delayed falling platform. |
| W6-20 | The Little Machine Orchestra | Finale | An eight-or-fewer-gadget chain wakes the full concert hall, rings its bells, and celebrates the completed campaign. |

## 9. Detailed opening-room briefs

### W1-01: A Little Nudge

The launcher drops one marble on the left. The bell sits down and right, separated by a wide, safe surface. Inventory: one ramp. A broad placement zone and a temporary ghost show the first successful orientation. The player still places the tool and presses Play.

All three sparks lie on the intended path; one gadget is par. The first success can therefore show a Perfect without asking a new player to optimize. Fade guidance after successful placement, and let experienced players dismiss it.

Hint progression: highlight the landing zone → show the useful angle → demonstrate the complete placement. Acceptance: a wide band of positions works, not a single hidden coordinate; a first-time touch user understands the next action; reset retains the ramp.

### W1-02: Turn the Corner

Mirror the broad geometry and place the bell to the left of the natural fall. Inventory: one ramp. The default orientation visibly points the wrong way. The rotate/mirror control appears with a short motion cue after selection.

Place sparks on a slightly longer but still forgiving route. Require the same basic collider rule as room 1. Acceptance: both drag and tap-place users can rotate; mobile controls do not cover the target; a readable outcome follows an incorrect angle.

### W1-03: Spring Awakening

The bell is on a ledge above the marble's natural path. Inventory: one spring. Show a tiny looping contact demonstration on the gadget card; display the launch direction while selected. A large catch surface protects the player from a precision landing requirement.

Acceptance: the successful layout proves that height can be gained, the impulse remains consistent across repeat attempts, and collection sparks reinforce the arc. No timing gesture is necessary.

### W1-04: Catch and Return

Inventory: one spring and one ramp. The spring creates a high arc but misses the bell. The ramp catches and redirects it. Provide generous distance between contacts so the player can identify each contribution.

Acceptance: undoing only the latest placement preserves the spring; failure explains the missed catch; the ghost of the previous attempt is visually secondary and can be disabled.

### W1-05: Over the Books

Inventory: one spring and two ramps; provisional par two. A broad stack blocks the direct route. A spring clears it and one landing ramp finishes, while the extra ramp supports a more forgiving clear. Sparks encourage discovering the efficient route.

Acceptance: both a forgiving clear and an under-par Perfect exist; a challenge link reproduces the same revision; no star requires a one-pixel placement. This is the vertical slice's first sharing candidate.

## 10. Daily-room system

Ship 30 individually reviewed daily rooms, drawing from at least ten structural templates: vertical lift, low corridor, bank shot, moving shelf, mechanical relay, field curve, portal delivery, split branches, timed release, and signal opening.

Each template permits only bounded variants that keep its proven solution meaningful. A variant has its own revision, seed, reference replay, par, and difficulty label. Mirroring geometry must also mirror gadget orientation, portal output, and circuit placement correctly.

Suggested weekly rhythm: two accessible rooms, three medium rooms, one trickier room, and one spectacle-oriented room. Daily inventory is supplied to everyone. A first-time invitee receives brief tool demonstrations and an explicit assistance indicator where relevant.

The daily scheduler publishes by server UTC, provides an offline practice cache, and preserves the archived revision. Repeating the same seed is not sufficient if the generator or physics changes; the resolved level revision is the authority.

## 11. Level authoring record

Each level record includes:

- Stable `levelId`, immutable `revision`, `schemaVersion`, `engineVersion`, `rulesVersion`, and content checksum.
- World, slot, mode, prerequisite IDs, localized title and hint keys.
- Logical bounds, launcher states, fixed entities, editable inventory, and allowed configurations.
- Required objectives, three unique sparks, gadget par, and maximum simulation ticks.
- Allowed placements, marble/entity caps, collision categories, signals, and scheduled phases.
- Asset-pack references, download size, minimum client version, and accessibility notes.
- Internal designer intent, reference clear and Perfect inputs, alternative solutions, tolerance notes, and test status.

Public runtime data excludes internal full solutions and playtester personal data. Publish only validated data; no user-authored scripts.

## 12. Content definition of done

1. Schema, links, assets, IDs, numeric bounds, and engine compatibility validate in CI.
2. A clear and a single-attempt three-star solution pass the canonical headless verifier.
3. Reference solutions pass cross-runtime golden tests and repeated play with different display frame rates.
4. Multiple nearby placements around the intended path are tested. Deliberate tight mastery rooms still have visible explanations and workable controls.
5. Three hint stages exist: conceptual cue, useful region/configuration, explicit solution.
6. Objectives are readable before Play; loss conditions and gate/splitter behavior are understandable afterward.
7. A second person completes the room without hearing the designer's explanation. Record attempts, confusion, and total solving time.
8. Designer and QA review difficulty within its sequence, not only as an isolated puzzle.
9. The room runs within entity, CPU, memory, and visual-clutter budgets on the minimum supported device.
10. The immutable revision, reference results, approval, and rollback replacement are recorded.

Publishing progress tracks “designed,” “playable,” “verified,” “playtested,” and “approved” separately. The 120 entries above are currently at the designed-brief stage.

## 13. Achievements and cosmetic collection

Achievements grant once per account. Local unlocks can appear immediately as pending sync; cloud grants derive from eligible recorded results or verified server events. Hints do not disqualify campaign achievements. A Perfect always means three stars on one actual attempt.

| ID | Achievement | Exact launch trigger |
|---|---|---|
| A01 | First Spark | Clear one campaign room |
| A02 | Getting the Hang of It | Clear five distinct campaign rooms |
| A03 | Working Wonders | Clear 25 distinct campaign rooms |
| A04 | Master Tinkerer | Clear 60 distinct campaign rooms |
| A05 | Every Little Machine | Clear all 120 campaign rooms |
| A06 | Perfect Beginning | Perfect-clear one campaign room |
| A07 | Ten Bright Ideas | Perfect-clear ten distinct campaign rooms |
| A08 | Polished Collection | Perfect-clear 30 distinct campaign rooms |
| A09 | Brilliant Workshop | Perfect-clear 60 distinct campaign rooms |
| A10 | Every Star | Perfect-clear all 120 campaign rooms |
| A11 | Workshop Awake | Clear W1-20 |
| A12 | Rooftops Turning | Clear W2-20 |
| A13 | Carnival Lights | Clear W3-20 |
| A14 | Stars Aligned | Clear W4-20 |
| A15 | Airship Away | Clear W5-20 |
| A16 | Standing Ovation | Clear W6-20 |
| A17 | Extra Curiosity | Clear any optional mastery room |
| A18 | Mastery Collection | Clear all 18 optional mastery rooms |
| A19 | No Spare Parts | Clear ten distinct campaign rooms at or below their gadget par |
| A20 | Today Is a Good Day | Finish one verified eligible daily room |
| A21 | A Week of Machines | Finish verified daily rooms on seven distinct UTC dates; consecutive dates not required |
| A22 | Daily Regular | Finish verified daily rooms on 30 distinct UTC dates |
| A23 | Friendly Engineer | Complete one eligible friend challenge created by a different player |
| A24 | Five Friendly Machines | Complete five distinct eligible room challenges from other players, deduplicated by room revision |

The 18 earned cosmetics are deliberately small and coherent:

| Slot | Six variants | Grant rule |
|---|---|---|
| Marble finish | Honey, Garden, Confetti, Moonstone, Cloud, Encore | One at each world's finale clear |
| Bell finish | Brass, Leaf, Carnival Stripe, Copper Star, Postal Blue, Concert Gold | One when all 20 rooms of that world are cleared |
| Profile emblem | Winding Key, Windmill, Ticket, Telescope, Airship, Baton | One when all 20 rooms of that world are Perfect-cleared |

Default cosmetics are available from the start and are excluded from the 18 earned variants. Cosmetic silhouettes, effect timings, and collision radii do not change. Highly decorative trails must have an accessibility setting and a spectator fallback that preserves readability.

The proposed optional launch purchase is one non-consumable **Founder's Finish** pack with two marble finishes, two bell finishes, and two workshop decorations. Use six finished, previewable assets, one clear localized store price, and a restore path. The price is a commercial decision made from market testing and current store economics; no placeholder price is a release promise.

The legacy prototype's Founding Tinkerer badge is separate from the paid pack and from earned progression. Neither confers ranking or gameplay advantages.
