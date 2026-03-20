# Claude Code Prompt: Solar System Flattening Simulation

## Overview

Build a p5.js particle simulation that demonstrates why solar systems flatten into disks. This is an educational project for a strong 8th-grade programmer. The simulation must be **fully functional with all scaffolding complete** — the student's only task is implementing four physics functions in `physics.js`, guided by detailed TODO comments.

The simulation shows particles forming a protoplanetary disk around a central star. The key insight: gravity alone collapses a cloud symmetrically (no preferred direction), so it doesn't flatten. It's **collisions** that destroy vertical energy while **angular momentum conservation** preserves horizontal rotation, forcing the system into a flat disk.

## Tech Stack

- **p5.js** in global mode (loaded from CDN: https://cdnjs.cloudflare.com/ajax/libs/p5.js/1.9.0/p5.min.js)
- No build tools, no npm, no frameworks
- Just open `index.html` in a browser
- All coordinates are 3D internally (x, y, z) but rendered as two 2D projections

## File Structure

```
solar-system-sim/
├── index.html          ← loads p5.js + all scripts, minimal HTML
├── sketch.js           ← p5 setup() and draw() loop
├── particle.js         ← Particle class
├── physics.js          ← STUDENT FILE: 4 functions with TODO comments
├── ui.js               ← sliders, buttons, readouts
└── renderer.js         ← split-screen drawing (side view + top view)
```

## Detailed Specifications

### index.html
- Loads p5.js from CDN
- Loads scripts in order: particle.js, physics.js, ui.js, renderer.js, sketch.js
- Dark background page (`#111`) with a centered canvas
- Include a brief title above the canvas: "Why Are Solar Systems Flat?"

### sketch.js — Main Loop

```
Global state:
- particles[]          — array of Particle objects
- star                 — { x: 0, y: 0, z: 0, mass: <from slider> }
- simulationSpeed      — timestep multiplier
- collisionsEnabled    — boolean toggle (starts OFF)
- isPaused             — boolean

setup():
- createCanvas(1100, 550) — left half is side view, right half is top view
- Initialize UI (call setupUI())
- Generate initial cloud (call student's initializeCloud())

draw():
- Clear background to near-black (#0a0a14)
- If not paused:
  - For each particle:
    - Calculate gravity toward star (call student's calculateGravity())
    - Apply force to velocity (F/m * dt)
    - Update position (pos += vel * dt)
  - If collisionsEnabled:
    - Check all particle pairs for collisions
    - When distance < collision threshold (15 units — fixed constant, not based on visual radii):
      - Call student's applyCollision()
      - Remove one particle (merge), keep the other with combined mass
  - Compute flatness (call student's measureFlatness())
- Draw everything via renderer
- Draw UI overlay
```

**Important physics details for the main loop:**
- **Softening**: The student's `calculateGravity()` handles softening internally. The scaffolding should NOT add its own softening — just pass the particle and star through and use the returned force vector directly.
- **Force cap**: Clamp each force component to ±50 to prevent particles from flying off due to numerical instability. This is a scaffolding safety net, not something the student worries about. Apply the cap silently in the draw loop — do not mention it in physics.js.
- Use a simple Euler integration (good enough for educational purposes)
- Timestep (dt) should be ~0.5, multiplied by simulationSpeed. Cap dt × simulationSpeed ≤ 1.5.
- Remove particles that get too close to the star (within ~10 units) — they "fell in"
- Remove particles that escape too far (beyond ~800 units)
- **initializeCloud call**: Pass star mass as the 4th argument so the student can compute Keplerian velocities: `initializeCloud(count, 200, spinStrength, star.mass)`

### particle.js — Particle Class

```javascript
class Particle {
  constructor(x, y, z, vx, vy, vz, mass) {
    this.x = x;      // 3D position
    this.y = y;
    this.z = z;
    this.vx = vx;    // 3D velocity
    this.vy = vy;
    this.vz = vz;
    this.mass = mass || 1;

    // Visual properties (color is updated every frame in renderer based on current speed)
    this.radius = map(mass, 0.5, 5, 1.5, 4);  // visual radius scales with mass
    this.trail = [];  // last N positions for faint trail effect
    this.maxTrail = 8;
  }

  updateTrail() {
    this.trail.push({ x: this.x, y: this.y, z: this.z });
    if (this.trail.length > this.maxTrail) this.trail.shift();
  }

  speed() {
    return Math.sqrt(this.vx*this.vx + this.vy*this.vy + this.vz*this.vz);
  }
}
```

**Color scheme**: Particle color is computed per-frame by the renderer based on current speed, mapped to a gradient from cool blue (#4488ff) through white (#ddeeff) to warm orange (#ff8844). This lets the student see particles speed up as they fall inward and slow down as they move outward. The Particle class provides a `speed()` method; the renderer calls it each frame to determine color.

**Radius**: Set once in the constructor. The student's `applyCollision` function updates `p1.radius` after a merge using `map(newMass, 0.5, 5, 1.5, 4)`, so merged particles visually grow.

### renderer.js — Split-Screen Drawing

The canvas is split into two halves with a thin divider line:

**Left half (550x550): Side View (edge-on)**
- Projects 3D → 2D by using (x, z) as screen coordinates
- This is the KEY view — you watch the sphere flatten into a disk
- Label: "SIDE VIEW" in small text at top
- The vertical axis is z (up/down), horizontal is x (left/right)
- y-axis is the depth (ignored in this projection)
- Center the star in the middle of this panel

**Right half (550x550): Top View (face-on)**
- Projects 3D → 2D by using (x, y) as screen coordinates
- Shows the orbital motion — particles circling the star
- Label: "TOP VIEW" in small text at top
- z-axis is the depth (ignored in this projection)
- Center the star in the middle of this panel

**Drawing details:**
- Star: bright yellow-white circle with subtle glow (use multiple translucent circles for glow effect), radius ~12px
- Particles: small dots with a very short faint trail (3-4 previous positions with decreasing alpha)
- Use additive blending for particle rendering if possible (blendMode(ADD) during particle drawing, then back to BLEND)
- Translucent circle showing the initial cloud boundary (very faint, disappears after a few seconds)
- Include a subtle grid or axis crosshair at center for reference (very faint)

### ui.js — Controls and Readouts

Place controls **below the canvas** using p5 DOM elements (createSlider, createButton, createCheckbox, etc).

**Layout: single row of controls, compact**

Controls (left to right):
1. **Particle Count** — slider, range 50-400, default 200, label showing current value
   - Only takes effect on reset
2. **Star Mass** — slider, range 500-5000, default 2000, label showing value
   - Can change in real-time
3. **Initial Spin** — slider, range 0-2.0, default 0.8, label showing value
   - Only takes effect on reset
4. **Collisions** — checkbox/toggle, default OFF
   - Big, obvious toggle. This is the key experimental variable.
   - When toggled ON, visually highlight it (green glow or bold label)
5. **Speed** — slider, range 0.1-3.0, default 1.0, controls simulationSpeed
6. **Reset** — button, regenerates cloud with current slider values

**Readout panel** (below or beside controls):
- **Roundness**: a horizontal bar that shows the height-to-width ratio
  - Starts near 0.6–0.65 (sphere) and drops toward 0 (disk)
  - Color-code: red when spherical (>0.5), yellow (0.2-0.5), green when flat (<0.2)
  - Show numeric value next to bar
- **Particles remaining**: simple count (particles get absorbed by star or escape)
- **Elapsed time**: simple frame counter or time units

**Stage indicator** (prominent, above or beside the canvas):
Display a text hint based on the current state:
- If collisions OFF and spin slider is 0: "Stage 1: Pure Gravity — Watch particles fall inward"
- If collisions OFF and spin slider > 0: "Stage 2: Gravity + Rotation — Does the cloud flatten?"
- If collisions ON: "Stage 3: Add Collisions — Now watch what happens!"

### physics.js — THE STUDENT FILE

This is the only file the student edits. It must contain exactly four functions with rich TODO comments explaining the physics and giving implementation hints. **The TODO comments should describe the physics and the mathematical operations needed, but should NOT provide copy-paste-ready code.** The student must translate the physics into JavaScript themselves; the separate student implementation guide serves as a more detailed fallback if they get stuck.

**The functions should be called from the scaffolding but initially return dummy/zero values so the simulation "runs" (doing nothing useful) even before the student writes any code.**

**Function ordering is pedagogically intentional:**
1. `calculateGravity` — gets particles moving
2. `initializeCloud` — adds rotation, sets up the experiment
3. `measureFlatness` — gives the student a quantitative tool BEFORE the dramatic event
4. `applyCollision` — the payoff; student watches flatness drop in real-time

Here is the exact content of this file:

```javascript
// ============================================================
// PHYSICS.JS — Your mission: bring this simulation to life!
// ============================================================
//
// This file contains four functions that control the physics
// of a protoplanetary disk — the cloud of gas and dust that
// eventually becomes a solar system.
//
// The big question: Why do solar systems end up FLAT?
//
// You'll discover the answer by building the physics yourself.
// Work through the functions in order (1 → 2 → 3 → 4).
// After each one, run the simulation and observe what happens.
// ============================================================


// ============================================================
// FUNCTION 1: calculateGravity
// ============================================================
//
// THE PHYSICS:
// Every object with mass attracts every other object. Newton's
// Law of Universal Gravitation:
//
//     F = G * M * m / r²
//
// where G = gravitational constant (we use 1.0), M = star mass,
// m = particle mass, r = distance between them.
//
// But force is a VECTOR — it points toward the star. You need:
//   1. The direction vector from particle to star
//   2. The distance between them
//   3. The force magnitude applied in that direction
//
// SOFTENING TRICK (used in real astrophysics simulations!):
// When particles get very close, r approaches 0 and force
// explodes. To prevent this, replace r³ in the denominator
// with (r² + ε²)^(3/2), where ε (epsilon) = 5.
//
// Why r³? To get a force VECTOR, you compute F × (dx/r) for
// each component. That gives G*M*m*dx / r³. Softening just
// replaces r³ with (r² + ε²)^(3/2) to keep things safe.
//
// JAVASCRIPT YOU'LL NEED:
//   Math.pow(base, exponent) — raises a number to a power
//
// YOUR TASK: Return { fx, fy, fz } — the gravitational force
// vector pulling this particle toward the star.
// ============================================================

function calculateGravity(particle, star) {
  const G = 1.0;
  const softening = 5;

  // TODO: Find the vector pointing from this particle toward
  // the star. For each axis, how far away is the star?

  // TODO: Calculate distance squared — the sum of each
  // component times itself. (No need for sqrt here.)

  // TODO: Compute the softened denominator:
  // (distanceSq + softening²) raised to the 3/2 power.

  // TODO: Compute each force component:
  // G × star mass × particle mass × direction / denominator
  // (one for each axis)

  // TODO: Return an object with properties fx, fy, fz.
  return { fx: 0, fy: 0, fz: 0 };  // ← Replace this!
}


// ============================================================
// FUNCTION 2: initializeCloud
// ============================================================
//
// THE PHYSICS:
// A protoplanetary cloud starts as a roughly spherical blob
// of gas and dust. But it always has some net ROTATION (angular
// momentum). Even a tiny spin matters because angular momentum
// is CONSERVED — it never disappears.
//
// You need to create particles that:
//   a) Are randomly scattered inside a sphere
//   b) Have orbital velocity around the z-axis
//   c) Have some random noise so the cloud isn't too perfect
//
// RANDOM POINTS IN A SPHERE (three tricks):
//   theta = random from 0 to 2π (longitude)
//   phi   = Math.acos(1 - 2*Math.random()) (latitude — the acos
//           trick prevents points from clumping at the poles)
//   r     = radius × Math.cbrt(Math.random()) (the cube root
//           prevents points from clumping at the center)
//
//   Then convert to x, y, z:
//     x = r × sin(phi) × cos(theta)
//     y = r × sin(phi) × sin(theta)
//     z = r × cos(phi)
//
// ADDING ORBITAL ROTATION:
// For a particle at position (x, y), the velocity for a circular
// orbit around the z-axis is perpendicular to its position.
// The orbital speed depends on distance from the star:
//
//   distFromStar = √(x² + y² + z²) + 0.01
//   orbitalSpeed = spinStrength × (distFromAxis / distFromStar) × √(starMass / distFromStar)
//
// This follows from Newton's law of gravity — inner particles
// orbit FASTER than outer ones, just like Mercury vs Neptune.
// The (distFromAxis / distFromStar) factor adjusts the speed
// for particles far above/below the midplane so they orbit
// stably rather than flying outward.
// spinStrength scales it: 0 = no spin, 1 ≈ circular orbits,
// >1.4 = particles escape.
//
// Apply it perpendicular to position in the x-y plane:
//   distFromAxis = √(x² + y²) + 0.01
//   vx = (-y / distFromAxis) × orbitalSpeed
//   vy = ( x / distFromAxis) × orbitalSpeed
//   vz = 0
//
// (Dividing by distFromAxis makes it a unit direction vector.
// The negative y for vx gives counter-clockwise rotation.)
//
// distFromAxis is used for the velocity DIRECTION (perpendicular
// to position in the x-y plane), while distFromStar is used for
// the orbital SPEED (which depends on how far you are from the
// star's gravity).
//
// Also add small random noise (±1.5) to all velocity components
// so the cloud has realistic turbulence.
//
// p5.js CONSTANTS: TWO_PI, PI, Math.sin(), Math.cos()
//
// YOUR TASK: Return an array of Particle objects.
// new Particle(x, y, z, vx, vy, vz, mass) — use mass = 1.
// ============================================================

function initializeCloud(count, radius, spinStrength, starMass) {
  let particles = [];

  // -------------------------------------------------------
  // Change USE_PLACEHOLDER to false once you implement the
  // real version below! It's just here so the simulation
  // has something to show before you write this function.
  // -------------------------------------------------------
  const USE_PLACEHOLDER = true;  // ← Change to false!
  if (USE_PLACEHOLDER) return _placeholderCloud(count, radius);

  for (let i = 0; i < count; i++) {
    // TODO: Generate a random point inside a sphere.
    // Use the three tricks: random theta, acos trick for phi,
    // cube root trick for radius. Then convert to x, y, z.

    // TODO: Calculate this particle's distance from the star
    // (the full 3D distance: √(x² + y² + z²) + 0.01).
    // Also calculate distance from the z-axis (√(x² + y²) + 0.01)
    // — you'll need this for the velocity direction.

    // TODO: Calculate the orbital speed using distFromStar,
    // then apply it perpendicular to the particle's x-y position
    // using distFromAxis for the direction.

    // TODO: Add small random noise to vx, vy, and vz.

    // TODO: Create a new Particle and add it to the array.
  }

  return particles;
}

// Placeholder — creates a random spherical cloud with no velocity.
// Don't edit this function — it exists only as a fallback before
// you implement initializeCloud above.
function _placeholderCloud(count, radius) {
  let particles = [];
  for (let i = 0; i < count; i++) {
    let theta = Math.random() * 2 * Math.PI;
    let phi = Math.acos(1 - 2 * Math.random());
    let r = radius * Math.cbrt(Math.random());
    let x = r * Math.sin(phi) * Math.cos(theta);
    let y = r * Math.sin(phi) * Math.sin(theta);
    let z = r * Math.cos(phi);
    particles.push(new Particle(x, y, z, 0, 0, 0, 1));
  }
  return particles;
}


// ============================================================
// FUNCTION 3: measureFlatness
// ============================================================
//
// THE PHYSICS:
// We need a number that tells us how "flat" the cloud is.
// A sphere has equal spread in all directions. A disk has lots
// of spread horizontally but almost none vertically.
//
// A good measure (mass-weighted):
//   ratio = (mass-weighted avg |z|) / (mass-weighted avg horizontal dist)
//
// where horizontal distance = √(x² + y²).
//
// Why weight by mass? Because the structure of a solar system is
// defined by where the MASS is, not where every tiny speck is.
// A few lightweight particles in wild orbits don't make the disk
// less flat — what matters is whether the heavy stuff has settled
// into a plane. (This is how real astrophysicists measure it too.)
//
// For each particle, multiply its contribution by particle.mass:
//   totalZ += particle.mass × |particle.z|
//   totalH += particle.mass × √(particle.x² + particle.y²)
//   totalMass += particle.mass
//
// Then divide by totalMass (not particle count) to get the averages.
//
// Use ABSOLUTE VALUE of z — particles above AND below should
// both count as vertical spread. Without absolute value,
// positive and negative z would cancel to zero even in a sphere.
//
// Results:
//   Sphere → ratio ≈ 0.6–0.65
//   Flat disk → ratio → 0
//
// (A sphere gives ~0.64, not 1.0, because of how sphere
// geometry distributes points — average |z| is naturally
// smaller than average √(x²+y²). The exact value is 2/π.)
//
// JAVASCRIPT YOU'LL NEED:
//   Math.abs(x) — absolute value
//   Math.sqrt(x) — square root
//
// YOUR TASK: Return a number. ~0.64 = sphere, ~0 = flat disk.
// Implement this BEFORE Function 4 so you can watch the
// flatness meter respond when you enable collisions!
// ============================================================

function measureFlatness(particles) {
  if (particles.length === 0) return 0;

  // TODO: Loop through all particles. For each one, accumulate
  // three running totals, weighting each by the particle's mass:
  //   - totalZ    += particle.mass × |particle.z|
  //   - totalH    += particle.mass × √(particle.x² + particle.y²)
  //   - totalMass += particle.mass

  // TODO: Divide totalZ and totalH by totalMass to get the
  // mass-weighted averages.

  // TODO: Return the ratio. Add a tiny number (like 0.01) to
  // the denominator to prevent division by zero.

  return 0.64;  // ← Replace this! (0.64 is roughly what a sphere gives)
}


// ============================================================
// FUNCTION 4: applyCollision
// ============================================================
//
// THIS IS THE KEY TO THE WHOLE SIMULATION.
// This function is why solar systems are flat!
//
// When two particles on differently tilted orbits crash:
//
//   HORIZONTAL momentum (x-y plane) REINFORCES — both particles
//   were orbiting in roughly the same direction.
//
//   VERTICAL momentum (z direction) CANCELS — one particle was
//   going up while the other was going down.
//
// After thousands of collisions, all vertical motion is
// destroyed while horizontal rotation survives. The only
// shape where nothing crashes anymore is a FLAT DISK.
//
// THE MATH (perfectly inelastic collision — particles merge):
//
//   Conservation of momentum says:
//     m₁v₁ + m₂v₂ = (m₁ + m₂) × v_final
//
//   So: v_final = (m₁v₁ + m₂v₂) / (m₁ + m₂)
//
//   That's a weighted average of velocities — heavier particles
//   contribute more to the result.
//
//   Apply this formula separately for vx, vy, and vz.
//
// YOUR TASK: Modify p1 to become the merged particle.
//   - Set p1's velocity to the momentum-conserving result
//   - Set p1's mass to the combined mass
//   - Update p1's visual radius: map(newMass, 0.5, 5, 1.5, 4)
//   (p5's map() function scales a value from one range to another)
//
// The scaffolding removes p2 after this function returns.
// p1 keeps its current position (close enough for our purposes).
// ============================================================

function applyCollision(p1, p2) {
  // TODO: Calculate the combined mass.

  // TODO: Calculate p1's new velocity for each axis using
  // conservation of momentum (weighted average formula above).

  // TODO: Set p1's mass to the combined mass.

  // TODO: Update p1's visual radius so merged particles
  // look bigger: p1.radius = map(p1.mass, 0.5, 5, 1.5, 4)
}
```

### Visual Polish

- **Background**: very dark navy (`#0a0a14`), not pure black — feels more like space
- **Particle blending**: use `blendMode(ADD)` when drawing particles for a glowing nebula effect, switch back to `BLEND` for UI
- **Star glow**: draw 3-4 concentric translucent circles (yellow → orange → transparent) behind the star
- **Panel labels**: "SIDE VIEW (edge-on)" and "TOP VIEW (face-on)" in small, dim text
- **Divider**: thin subtle vertical line between the two views
- **Faint orbit hint**: optionally draw a very faint circle on the top view showing where circular orbits would be at various radii
- **Particle color**: computed per-frame based on current speed (see particle.js section above). Cool blue for slow, white for medium, orange/red for fast.

### Important Implementation Notes

1. **Collision detection**: Use a spatial grid or just check all pairs for simplicity (N² is fine for ≤400 particles). Only check collisions if `collisionsEnabled` is true.

2. **Performance**: At 400 particles with O(N²) collision checks, we need the loop to be tight. Keep drawing simple. If frame rate drops below 30fps, the simulation speed should auto-reduce.

3. **The placeholder code in physics.js**: The functions return dummy values (zero forces, flatness of 0.64) so the simulation runs even before the student writes anything — particles just sit there. The `initializeCloud` function has a `USE_PLACEHOLDER` boolean the student flips to `false`; this is more explicit than a bare `return` statement that could confuse a student unfamiliar with early-return patterns.

4. **Scale**: The simulation space is roughly -300 to +300 in each axis. The star is at origin. Cloud radius is always 200, hardcoded in the `sketch.js` call to `initializeCloud` (not a slider — keeping the UI simple). The function receives it as the `radius` parameter.

5. **dt and stability**: With Euler integration, large timesteps cause instability. Keep dt * simulationSpeed ≤ 1.5. If particles start flying off, the timestep is too large.

6. **Collision threshold**: Particles "collide" when their centers are within 15 units of each other. This is larger than realistic but is necessary — with 200 particles in a radius-200 space, a small threshold would produce too few collisions to see flattening in a reasonable timeframe.

7. **Particle depletion**: Particles are steadily lost to star absorption and escape. With collisions on, merging also reduces the count. The student should expect the count to drop over time — this is normal. The flatness metric becomes unreliable below ~20 particles, so the readout should dim or show "—" when the count is very low.

8. **Collision position**: When two particles merge, p1 keeps its current position. This is a simplification — a center-of-mass position would be more physical — but for equal-or-similar mass particles the difference is negligible and it keeps the student's code simpler.

## Testing Checklist

Before considering the scaffolding complete:

- [ ] Simulation runs with the default placeholder physics (particles appear but don't move much)
- [ ] Replacing `return { fx: 0, fy: 0, fz: 0 }` with a correct gravity implementation makes particles fall toward the star
- [ ] Side view clearly shows vertical (z) spread; top view clearly shows orbital (x-y) motion
- [ ] Collisions toggle works and is visually obvious (highlighted when on)
- [ ] Reset button regenerates the cloud with current slider values
- [ ] Roundness readout updates in real-time
- [ ] Stage indicator text changes based on slider/toggle state
- [ ] Performance is smooth with 200 particles
- [ ] All four TODO functions in physics.js are called from the scaffolding
- [ ] No errors in console when physics.js returns dummy values
- [ ] With correct physics implemented, collisions ON produces visible flattening within ~30 seconds
- [ ] Merged particles visually grow (radius update works)
