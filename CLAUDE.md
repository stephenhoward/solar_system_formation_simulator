# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Educational p5.js particle simulation demonstrating why solar systems flatten into disks (protoplanetary disk formation). Built as a scaffolded learning project — the student (an advanced 8th grader) implements four physics functions in `physics.js`; all other files are complete scaffolding.

The key physics insight: gravity alone collapses a cloud symmetrically (no preferred direction), so it doesn't flatten. Collisions destroy vertical kinetic energy while angular momentum conservation preserves horizontal rotation, forcing the system into a flat disk.

## Running the Project

No build tools, no npm, no frameworks. Open `index.html` in a browser. p5.js loads from CDN.

## Architecture

```
index.html      ← loads p5.js CDN + scripts in order below
particle.js     ← Particle class (position, velocity, mass, trail, color)
physics.js      ← STUDENT FILE: 4 physics functions with TODO comments
ui.js           ← p5 DOM controls (sliders, buttons, readouts) below canvas
renderer.js     ← split-screen: left=side view (x,z), right=top view (x,y)
sketch.js       ← p5 setup()/draw() loop, global state, simulation logic
```

**Script load order matters** — `index.html` loads them in the sequence above since they depend on each other via globals.

### Global State (sketch.js)

- `particles[]` — array of Particle objects
- `star` — `{ x: 0, y: 0, z: 0, mass }` (mass from slider)
- `simulationSpeed`, `collisionsEnabled`, `isPaused`

### Student Functions (physics.js)

These return dummy values by default so the sim runs before student implementation:

1. `calculateGravity(particle, star)` → `{ fx, fy, fz }` — Newton's law with softening (ε=5)
2. `initializeCloud(count, radius, spinStrength, starMass)` → `Particle[]` — spherical cloud with Keplerian z-axis rotation
3. `measureFlatness(particles)` → ratio 0 (disk) to ~0.75 (sphere) — quantitative tool before the payoff
4. `applyCollision(p1, p2)` — inelastic merge, modifies p1 in place, updates radius

### Rendering

- Canvas: 1100×550, split into two 550×550 panels
- Left: side view projecting (x, z) — shows flattening
- Right: top view projecting (x, y) — shows orbital motion
- Additive blending (`blendMode(ADD)`) for particles, `BLEND` for UI
- Particles color-coded by speed: blue→white→orange

### Simulation Stages

Driven by UI state, not code phases:
- Stage 1: Collisions OFF, spin=0 → pure gravity
- Stage 2: Collisions OFF, spin>0 → gravity + rotation
- Stage 3: Collisions ON → disk flattening occurs

### Physics Constants

- G = 1.0 (simplified units)
- Softening ε = 5
- Base dt = 0.5 × simulationSpeed (cap dt×speed ≤ 1.5)
- Collision threshold ≈ 15 units
- Remove particles: <10 units from star (absorbed) or >800 units (escaped)
- Euler integration

## Design Specification

Full specification including exact physics.js content, UI layout, visual polish requirements, and testing checklist: `docs/solar_system_program_spec.md`

## Validating with Playwright MCP

After making changes, use a **background subagent** with the Playwright MCP tools to validate the simulation in a real browser. This is the primary way to test since there are no unit tests or build steps.

### How to validate

1. Launch a subagent (via the Agent tool) with `run_in_background: true`.
2. In the subagent prompt, instruct it to:
   - Navigate to the local file: `file:///Users/stephen/dev/solar_system_sim/index.html`
   - Use `mcp__playwright__browser_navigate` to open the page.
   - Use `mcp__playwright__browser_console_messages` to check for JavaScript errors.
   - Use `mcp__playwright__browser_take_screenshot` to visually verify the canvas renders (two panels, particles visible, star glow, UI controls below).
   - Use `mcp__playwright__browser_snapshot` to verify DOM structure (canvas element, sliders, buttons, readouts).
   - Use `mcp__playwright__browser_evaluate` to inspect simulation state, e.g.:
     - `particles.length` — confirms particles were created
     - `star.mass` — confirms star object exists
     - `typeof calculateGravity` — confirms physics.js loaded
     - `measureFlatness(particles)` — confirms flatness function runs
   - Interact with UI controls using `mcp__playwright__browser_click` to test the Reset button and Collisions checkbox.
   - After enabling collisions and waiting a few seconds, take another screenshot to confirm visual change.
3. The subagent should report back: any console errors, whether the canvas rendered, whether globals are accessible, and whether UI controls respond.

### Validation checklist for the subagent prompt

Include these checks in your subagent prompt:
- No console errors on page load
- Canvas element exists and is 1100×550
- `particles` array is populated (length > 0)
- All four physics functions are defined (`calculateGravity`, `initializeCloud`, `applyCollision`, `measureFlatness`)
- UI controls are present (sliders, Reset button, Collisions checkbox)
- Screenshot shows two-panel split view with particles and a central star
- Clicking Reset repopulates particles
- Toggling Collisions ON doesn't cause errors

### Example subagent prompt

```
Open the simulation at file:///Users/stephen/dev/solar_system_sim/index.html using
Playwright MCP. Check for console errors, take a screenshot, and verify that:
1. The canvas renders with two side-by-side panels showing particles around a star
2. No JavaScript errors in the console
3. Run in the browser console: particles.length, star.mass, typeof calculateGravity,
   typeof initializeCloud, typeof applyCollision, typeof measureFlatness
4. Click the Reset button and confirm particles repopulate
5. Toggle the Collisions checkbox and confirm no errors
6. Take a final screenshot after a few seconds with collisions enabled
Report all findings.
```

## Important Conventions

- p5.js global mode (no instance mode)
- All coordinates are 3D internally (x, y, z), rendered as two 2D projections
- Simulation space: roughly -300 to +300 per axis
- O(N²) collision detection is acceptable (≤400 particles)
- Keep `physics.js` TODO comments educational and detailed — this is a teaching tool
