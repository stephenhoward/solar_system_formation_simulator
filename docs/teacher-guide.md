# Teacher Guide: Why Is Every Solar System Flat?

## Lesson Overview

This lesson uses a computer simulation to answer a deceptively simple question: **why are solar systems flat?** Students build the physics of a protoplanetary disk piece by piece, and at each stage they run the simulation to see what their physics produces. The answer emerges through observation and experiment — not lecture.

The programming is the vehicle, not the destination. The student is doing science: adding one physical ingredient at a time, observing what changes, and building toward a complete explanation.

**Grade level:** 8th grade (advanced)
**Subject connections:** Physics (gravity, momentum, energy), Astronomy (solar system formation), Scientific method
**Time estimate:** 60–90 minutes depending on coding experience

---

## What This Lesson Teaches

The lesson builds three physics concepts and then shows how they combine:

1. **Gravity** — the attractive force between objects with mass
2. **Angular momentum** — rotational motion that is conserved (cannot be created or destroyed)
3. **Energy dissipation** — the loss of kinetic energy through collisions

No single ingredient explains why solar systems are flat. The lesson's structure lets students discover this by adding one ingredient at a time and watching what happens. The final stage — turning on collisions — produces a dramatic visible flattening that ties all three concepts together.

---

## The Question

> Why are solar systems flat?

All eight planets orbit in nearly the same plane. Saturn's rings are flat. Spiral galaxies are flat. But gas clouds in space start out as shapeless blobs. What turns a round cloud into a flat disk?

---

## Stages of Discovery

### Stage 1: Pure Gravity

**What the student does:** Implements Newton's law of gravitation (the first coding function).

**What they see:** Particles fall toward the star. Many are absorbed. Some swing back on elongated orbits. The cloud shrinks but stays **round**.

**What this teaches:** Gravity pulls equally in all directions. There is nothing special about any particular plane — gravity gives no reason for a cloud to become flat rather than simply collapsing into a ball. This establishes that gravity is necessary (it pulls things together) but not sufficient to explain flatness.

**Questions to ask:**
- "Describe the shape of the cloud. Is it changing shape or just changing size?"
- "Does gravity have a preferred direction — does it pull harder in one direction than another?"
- "If gravity can't explain flatness, what else might matter?"

---

### Stage 2: Gravity + Rotation

**What the student does:** Implements the cloud initialization with orbital velocities (the second function), sets the spin slider above zero, and resets.

**What they see:** Particles orbit the star. In the top view (right panel), they swirl around beautifully. In the side view (left panel), the cloud is still **round** — a ball of orbiting particles, not a disk.

**What this teaches:** Every gas cloud in space has some rotation (angular momentum), and angular momentum is conserved — it cannot disappear. This gives the cloud a spin axis. But rotation alone doesn't force everything into one plane. Each particle orbits on its own tilted path, and those paths don't spontaneously line up.

This is the crucial surprise of the lesson. Rotation gives the system an axis, but not a plane.

**Questions to ask:**
- "The particles are orbiting now. Look at the side view — is the cloud any flatter?"
- "Each particle is orbiting on its own tilted path. What would it take to get them all into the same plane?"
- "We have gravity pulling things together, and we have rotation. What's still missing?"

**A useful analogy:** If you spin a basketball on your finger, it spins — but it doesn't flatten. Spinning alone doesn't change shape. Something else has to happen.

---

### Stage 3: Measuring Flatness

**What the student does:** Implements a flatness measurement (the third function). A "Roundness" graph appears showing how spherical or disk-like the cloud is over time.

**What they see:** The roundness reading stays around 0.6–0.65 (meaning roughly spherical) and doesn't drop.

**What this teaches:** Before running the key experiment, the student builds a measurement tool. This is how real science works — you need a way to **quantify** your observations before you can draw conclusions. "It looks kinda flatter" isn't science; a number that changes from 0.64 to 0.05 is.

**Questions to ask:**
- "The roundness graph shows a number near 0.64. A flat disk would read close to 0. What does 0.64 tell us?"
- "Make a prediction: what do you think will happen to this number in the next step?"

---

### Stage 4: Collisions — The Answer

**What the student does:** Implements inelastic collision merging (the fourth function), then toggles the "Collisions" checkbox ON.

**What they see:** The cloud **visibly compresses** in the side view. The roundness graph drops from ~0.64 toward zero. A disk forms.

**What this teaches:** This is the core of the lesson. When particles on differently tilted orbits crash into each other:

- Their **vertical** velocities cancel out — one was moving up, the other down, and the collision averages them
- Their **horizontal** velocities reinforce — they were both orbiting in the same direction

Each collision removes a little vertical motion while preserving horizontal rotation. After many collisions, all the up-and-down motion has been destroyed, but the orbital motion remains. The result is a flat disk where everything moves in the same plane.

The physics term for this is **dissipation** — the system loses energy (through collisions) while conserving angular momentum (the total rotation). The flat disk is the lowest-energy arrangement that still has the original rotation.

**Questions to ask:**
- "Watch the side view carefully. What direction is the cloud shrinking in?"
- "The horizontal motion survives but the vertical motion disappears. Why?"
- "Try turning collisions off and resetting. Does it flatten? Now turn them back on. What's different?"
- "Try setting spin to zero with collisions on. Does it flatten? Why not?"

---

### Putting It Together

After Stage 4, the student has seen four experiments:

| Gravity | Rotation | Collisions | Result |
|---------|----------|------------|--------|
| Yes | No | No | Spherical collapse |
| Yes | Yes | No | Round orbiting cloud |
| Yes | No | Yes | Collapse to center (no preferred plane) |
| Yes | Yes | Yes | **Flat disk** |

All three ingredients are required. This is the complete answer to "why are solar systems flat?"

- **Gravity** pulls material together
- **Angular momentum** defines a rotation axis that cannot change
- **Collisions** (energy dissipation) destroy random motion while the conserved rotation survives

---

## Teacher Background: The Real Physics

### What the simulation gets right

The principle is correct: **a system that loses energy while conserving angular momentum will settle into a flat disk.** This is called dissipative collapse, and it is the accepted explanation for protoplanetary disk formation, Saturn's rings, spiral galaxy disks, and accretion disks around black holes.

### How the simulation simplifies

The simulation separates the three ingredients into stages so students can observe each one's effect independently. In a real collapsing gas cloud, all three act together from the start:

- Gas is always collisional — molecules constantly collide with each other and radiate heat away. There is no "collisions off" switch in nature.
- A real cloud collapses faster along the rotation axis (where there's no centrifugal resistance to infall) while centrifugal force supports it in the equatorial plane. Gas piling up at the midplane dissipates energy through shocks and thermal radiation.
- The simulation's staged approach is a valid decomposition of the physics — each ingredient really does play the role shown — but in nature these processes happen simultaneously, not sequentially.

The student guide includes a "note on collisions vs. reality" explaining that the fundamental mechanism is **energy dissipation** broadly, not particle collisions specifically. In a real gas cloud, energy is lost through molecular collisions that produce heat, which is then radiated away as light.

### Where else this physics appears

- **Saturn's rings:** Ring particles collide, lose energy, and settle into a thin plane
- **Spiral galaxies:** Gas dissipates and flattens into a disk; old stars that formed before the gas settled remain in a round "bulge" (stars almost never collide with each other, so they can't dissipate and don't flatten)
- **Accretion disks around black holes:** Infalling material flattens for the same reason
- **The asteroid belt and Kuiper belt:** Remnants of the original flat protoplanetary disk

---

## Bonus Experiments

These are listed in the student guide. Here's what each one teaches:

**Zero spin + collisions on:** Everything collapses to the center. Without angular momentum there's no preferred plane — collisions destroy ALL motion, not just vertical motion. This shows that rotation is a necessary ingredient.

**High spin + collisions off:** Particles orbit indefinitely without flattening. Tilted orbits stay tilted forever. This shows that dissipation is a necessary ingredient.

**Few particles (50) vs. many (400):** More particles means more collisions, so flattening happens faster. In real astrophysics, denser clouds form disks more quickly.

**High star mass:** Particles orbit faster, collide more often, and the disk forms faster.

**Spin above ~1.4:** Outer particles exceed escape velocity and fly away. If a cloud spins too fast, material is flung outward instead of forming a disk.

**"Why doesn't Earth flatten into a disk?"** Solid objects resist rearrangement — atoms locked in a crystal lattice don't dissipate energy the way gas and dust do. Disk formation requires a medium where material can freely move, collide, and lose energy.

---

## Vocabulary

| Term | Definition |
|------|-----------|
| **Protoplanetary disk** | The flat disk of gas and dust around a young star that eventually forms planets |
| **Angular momentum** | A measure of rotational motion; conserved (cannot be created or destroyed) unless an external force acts |
| **Dissipation** | The process of losing kinetic energy, usually converted to heat or radiation |
| **Inelastic collision** | A collision where kinetic energy is lost (the objects don't bounce back perfectly) |
| **Conservation of momentum** | Total momentum before a collision equals total momentum after |

---

## Standards Connections

**NGSS:**
- MS-ESS1-2: Earth's place in the universe — the solar system formed from a collapsing cloud of gas and dust
- MS-PS2-2: Plan an investigation to provide evidence that the change in an object's motion depends on the sum of the forces acting on the object and the mass of the object
- MS-PS3-5: Construct, use, and present arguments to support the claim that when the kinetic energy of an object changes, energy is transferred to or from the object

**Crosscutting Concepts:**
- Systems and system models (the simulation as a model of a real physical process)
- Cause and effect (isolating variables to determine which ingredients cause flattening)
- Energy and matter (energy dissipation drives the structural change)
