# Task 06: Integration, Polish, and Bug Fixes

## Goal

Wire all files together, remove any stub/guard code, fix integration issues, and apply visual polish. Validate the complete simulation works end-to-end.

## Pre-Requisites

All five source files must exist: `index.html`, `particle.js`, `physics.js`, `sketch.js`, `renderer.js`, `ui.js`.

## Integration Checklist

### 1. Remove Stub Guards

In sketch.js, remove any `typeof` checks for `setupUI`, `drawSimulation`, or `drawUI` — all functions now exist.

### 2. Verify Function Call Chain

Confirm these calls work end-to-end:
- `setup()` → `setupUI()` → DOM elements created
- `setup()` → `initializeCloud()` → particles array populated
- `draw()` → `calculateGravity()` → returns `{fx, fy, fz}`
- `draw()` → `applyCollision()` → modifies p1
- `draw()` → `measureFlatness()` → returns number
- `draw()` → `drawSimulation()` → renders both panels
- `draw()` → `drawUI()` → updates readouts
- Reset button → `resetSimulation()` → fresh particles

### 3. Verify Slider ↔ Global Bindings

- Star Mass slider → `star.mass` (real-time)
- Speed slider → `simulationSpeed` (real-time)
- Collisions checkbox → `collisionsEnabled` (real-time)
- Particle Count slider → used on reset only
- Initial Spin slider → used on reset only

### 4. Visual Polish

Check and fix:
- Background is `#0a0a14` (dark navy, not pure black)
- `blendMode(ADD)` for particles, `blendMode(BLEND)` for UI/text
- Star glow renders in both panels (concentric translucent circles)
- Particle colors map correctly: blue (slow) → white (medium) → orange (fast)
- Panel labels ("SIDE VIEW", "TOP VIEW") are dim and readable
- Divider line between panels is subtle
- Flatness bar color-codes correctly (red/yellow/green)
- Collisions checkbox highlights when ON

### 5. Physics Verification

With the dummy physics (all defaults):
- Particles should appear in a spherical cloud (from `_placeholderCloud`)
- They don't move (gravity returns zero)
- Flatness shows ~0.64
- No console errors
- Collision toggle doesn't crash anything
- Reset creates a new cloud

### 6. Performance Check

- 200 particles should run smoothly (≥30 fps)
- 400 particles should still be usable
- If performance is an issue, optimize the collision loop (e.g., skip distance calc if dx alone > threshold)

### 7. Edge Cases

- Reset with 50 particles works
- Reset with 400 particles works
- Flatness displays "—" when < 20 particles remain
- Particles absorbed by star (< 10 units) are removed
- Particles escaping (> 800 units) are removed
- Collision merging reduces particle count correctly

## Validation

Use the Playwright MCP validation approach from CLAUDE.md:
1. Open `file:///Users/stephen/dev/solar_system_sim/index.html`
2. Check for console errors
3. Verify canvas is 1100×550
4. Verify `particles.length > 0`
5. Verify all four physics functions are defined
6. Take a screenshot — should show two-panel split with particles and star
7. Click Reset — particles repopulate
8. Toggle Collisions — no errors
9. Take another screenshot

## Acceptance Criteria

- Simulation loads and runs without console errors
- Two-panel view renders with star and particles
- All UI controls are functional
- Stage indicator updates correctly
- Flatness readout works
- Reset regenerates the cloud
- Collisions toggle works without errors
- Visual polish matches spec (glow, blending, colors, labels)
