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
// But force is a VECTOR — it has a direction. The force on a
// particle points straight toward the star. You need:
//   1. The direction from particle to star (dx, dy, dz)
//   2. The distance squared between them
//   3. To combine magnitude and direction in one shot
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

  // TODO (Step 1): Find the direction from particle to star.
  // Subtract the particle's position from the star's position
  // to get dx, dy, dz — the direction toward the star.

  // TODO (Step 2): Find the distance squared.
  // distSq = dx*dx + dy*dy + dz*dz
  // (No need for sqrt here — you'll use distSq directly.)

  // TODO (Step 3): Combine magnitude and direction in one shot.
  // First compute the softened denominator:
  //   denom = (distSq + softening²) raised to the 3/2 power.
  // Then each force component is:
  //   fx = G × star.mass × particle.mass × dx / denom
  // (same pattern for fy with dy, and fz with dz)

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
    // For each: += (Math.random() - 0.5) * 1.5
    // This gives a random nudge between -0.75 and +0.75.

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
