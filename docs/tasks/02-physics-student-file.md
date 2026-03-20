# Task 02: Create physics.js (Student File)

## Goal

Create `physics.js` — the only file the student edits. It contains exactly four functions with rich TODO comments explaining the physics and giving implementation hints.

## File to Create

### physics.js

Copy the exact content from the spec (section "physics.js — THE STUDENT FILE"). The file contains:

1. **`calculateGravity(particle, star)`** — returns `{ fx: 0, fy: 0, fz: 0 }` (dummy)
2. **`initializeCloud(count, radius, spinStrength, starMass)`** — returns a placeholder cloud via `_placeholderCloud()` when `USE_PLACEHOLDER = true`
3. **`_placeholderCloud(count, radius)`** — helper that creates a random spherical cloud with no velocity (don't edit fallback)
4. **`measureFlatness(particles)`** — returns `0.64` (dummy)
5. **`applyCollision(p1, p2)`** — does nothing (dummy)

## Critical Requirements

- The TODO comments describe physics and math operations but do NOT provide copy-paste-ready code
- Functions return dummy/zero values so the simulation runs before the student implements anything
- `initializeCloud` uses a `USE_PLACEHOLDER = true` boolean that the student flips to `false`
- Function ordering is pedagogically intentional (gravity → cloud → flatness → collision)
- The exact content is provided verbatim in the spec under the "physics.js" section — use it exactly

## Acceptance Criteria

- `physics.js` contains all four functions plus the `_placeholderCloud` helper
- All functions are callable and return valid dummy values
- TODO comments are educational and detailed
- No syntax errors when loaded in browser
