# Why Are Solar Systems Flat?

A p5.js particle simulation that demonstrates why solar systems flatten into disks. Built as a scaffolded learning project for advanced middle school students.

## The Physics

Gravity alone collapses a cloud symmetrically — it has no preferred direction. So what makes solar systems flat? **Collisions** destroy vertical kinetic energy while **angular momentum conservation** preserves horizontal rotation, forcing the system into a disk. This simulation lets students discover that insight by toggling physics on and off.

## How to Use

No build tools, no dependencies, no install step. Just open `index.html` in a browser.

p5.js loads from CDN, so you need an internet connection on first load.

## How It Works

The simulation renders a 3D particle cloud as two side-by-side 2D projections:

- **Left panel (Side View):** projects x, z — shows the cloud flattening into a disk
- **Right panel (Top View):** projects x, y — shows orbital motion

Students explore three stages using the UI controls:

1. **Gravity only** (collisions off, spin 0) — cloud collapses symmetrically
2. **Gravity + rotation** (collisions off, spin > 0) — cloud spins but stays spherical
3. **Gravity + rotation + collisions** (collisions on) — disk forms

## Project Structure

```
index.html      <- loads p5.js CDN + all scripts
particle.js     <- Particle class (position, velocity, mass, trail, color)
physics.js      <- STUDENT FILE: 4 physics functions with TODO comments
ui.js           <- p5 DOM controls (sliders, buttons, readouts)
renderer.js     <- split-screen rendering: side view + top view
sketch.js       <- p5 setup()/draw() loop, global state, simulation logic
docs/
  student-implementation-guide.md
  teacher-guide.md
```

## For Students

The file `physics.js` contains four functions for you to implement:

1. **`calculateGravity(particle, star)`** — Newton's law of gravitation with softening
2. **`initializeCloud(count, radius, spinStrength, starMass)`** — create a spherical particle cloud with rotation
3. **`measureFlatness(particles)`** — quantify how spherical or disk-like the cloud is
4. **`applyCollision(p1, p2)`** — inelastic collision that merges two particles

Each function has detailed TODO comments explaining the math and approach. See `docs/student-implementation-guide.md` for a step-by-step walkthrough.

## For Teachers

See `docs/teacher-guide.md` for lesson structure, discussion prompts, and what to expect at each stage of the simulation.

## License

This project is licensed under the [Mozilla Public License 2.0](LICENSE).
