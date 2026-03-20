// sketch.js — p5.js main loop for solar system disk formation simulation

// Global state
let particles = [];
let star = { x: 0, y: 0, z: 0, mass: 2000 };
let simulationSpeed = 1.0;
let collisionsEnabled = false;
let isPaused = true;
let simulationStarted = false;
let elapsedTime = 0;
let currentFlatness = 0.64;

// Flatness graph — rolling sample buffer
let flatnessSamples = [];
let flatnessSampleCounter = 0;
let flatnessSampleInterval = 5;   // sample every N frames
let flatnessSampleMax = 200;      // keep last N samples

// Progressive reveal — which physics functions has the student implemented?
let implementedFunctions = { gravity: false, cloud: false, flatness: false, collision: false };
let showFlatnessGraph = false;

// UI-controlled parameters with sensible defaults
let particleCount = 200;
let spinStrength = 0;

// Active values — captured at reset, used during simulation.
// Sliders set the "pending" values; these hold the "running" values.
let activeParticleCount = 200;
let activeStarMass = 2000;
let activeSpinStrength = 0;

// ── Detection: probe each physics function to see if student implemented it ──

function _detectGravity() {
  let p = { x: 100, y: 0, z: 0, mass: 1 };
  let s = { x: 0, y: 0, z: 0, mass: 2000 };
  let f = calculateGravity(p, s);
  return (f.fx !== 0 || f.fy !== 0 || f.fz !== 0);
}

function _detectCloud() {
  let ps = initializeCloud(5, 200, 1.0, 2000);
  return ps.some(p => p.vx !== 0 || p.vy !== 0 || p.vz !== 0);
}

function _detectFlatness() {
  let flat = [], tall = [];
  for (let i = 0; i < 10; i++) {
    flat.push({ x: (i + 1) * 20, y: 0, z: 0, mass: 1 });
    tall.push({ x: 10, y: 0, z: (i - 5) * 40, mass: 1 });
  }
  return measureFlatness(flat) !== measureFlatness(tall);
}

function _detectCollision() {
  let p1 = new Particle(0, 0, 0, 10, 0, 0, 1);
  let p2 = new Particle(1, 0, 0, -10, 0, 0, 2);
  let origMass = p1.mass;
  applyCollision(p1, p2);
  return (p1.mass !== origMass);
}

function detectImplementations() {
  implementedFunctions.gravity = _detectGravity();
  implementedFunctions.cloud = _detectCloud();
  implementedFunctions.flatness = _detectFlatness();
  implementedFunctions.collision = _detectCollision();
  showFlatnessGraph = implementedFunctions.flatness;
}

function setup() {
  createCanvas(1100, 550);

  star = { x: 0, y: 0, z: 0, mass: activeStarMass };

  particles = initializeCloud(activeParticleCount, 200, activeSpinStrength, star.mass);

  setupUI();
  detectImplementations();
  updateUIVisibility();
}

function draw() {
  background('#0a0a14');

  if (!isPaused) {
    // Compute dt with cap so dt never exceeds 1.5
    let dt = 0.5 * simulationSpeed;
    if (dt > 1.5) dt = 1.5;

    // Apply gravity and integrate each particle
    for (let i = 0; i < particles.length; i++) {
      let p = particles[i];
      let force = calculateGravity(p, star);

      // Force cap: silent safety net, clamp each component to ±50
      force.fx = Math.max(-50, Math.min(50, force.fx));
      force.fy = Math.max(-50, Math.min(50, force.fy));
      force.fz = Math.max(-50, Math.min(50, force.fz));

      // Euler integration: v += a * dt
      p.vx += (force.fx / p.mass) * dt;
      p.vy += (force.fy / p.mass) * dt;
      p.vz += (force.fz / p.mass) * dt;

      // Update position: x += v * dt
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;

      p.updateTrail();
    }

    // Remove particles absorbed by the star (too close to origin)
    particles = particles.filter(p => {
      let dist = Math.sqrt(p.x * p.x + p.y * p.y + p.z * p.z);
      return dist >= 10;
    });

    // Remove particles that have escaped (too far from origin)
    particles = particles.filter(p => {
      let dist = Math.sqrt(p.x * p.x + p.y * p.y + p.z * p.z);
      return dist <= 800;
    });

    // Collision detection — O(N²), iterate backwards to safely splice
    //
    // Real dust grains in protoplanetary disks have three collision
    // regimes depending on relative speed (lab-confirmed):
    //   Low speed  → sticking (grains merge and grow)
    //   Mid speed  → bouncing (inelastic, energy lost, no growth)
    //   High speed → fragmentation (grains shatter — not modeled here)
    // Mass ratio also matters: a large grain sweeps up a small one
    // even at high speed ("sweep-up growth"), bypassing the bouncing
    // barrier. We model sticking, bouncing, and sweep-up:
    const COLLISION_DIST = 15;
    const MERGE_SPEED = 3.0;       // relative speed below this → merge (sticking)
    const SWEEP_UP_RATIO = 3.0;    // mass ratio above this → large absorbs small
    const RESTITUTION = 0.4;       // bounce keeps 40% of relative velocity

    if (collisionsEnabled) {
      for (let i = particles.length - 1; i >= 0; i--) {
        for (let j = i - 1; j >= 0; j--) {
          let p1 = particles[i];
          let p2 = particles[j];

          let dx = p1.x - p2.x;
          let dy = p1.y - p2.y;
          let dz = p1.z - p2.z;
          let dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

          if (dist < COLLISION_DIST) {
            // Relative velocity
            let rvx = p1.vx - p2.vx;
            let rvy = p1.vy - p2.vy;
            let rvz = p1.vz - p2.vz;
            let relSpeed = Math.sqrt(rvx * rvx + rvy * rvy + rvz * rvz);
            let massRatio = Math.max(p1.mass, p2.mass) / Math.min(p1.mass, p2.mass);

            if (relSpeed < MERGE_SPEED || massRatio > SWEEP_UP_RATIO) {
              // Slow approach or large particle sweeping up small one → merge
              applyCollision(p1, p2);
              p1.flashTimer = 12;
              particles.splice(j, 1);
              i--;
            } else {
              // Fast approach → damped bounce along collision normal
              let nx = dx / dist;
              let ny = dy / dist;
              let nz = dz / dist;

              // Relative velocity along collision normal
              let vnRel = rvx * nx + rvy * ny + rvz * nz;

              // Only bounce if particles are approaching (vnRel < 0 means closing)
              if (vnRel < 0) {
                let totalMass = p1.mass + p2.mass;
                let impulse = -(1 + RESTITUTION) * vnRel / totalMass;

                p1.vx += impulse * p2.mass * nx;
                p1.vy += impulse * p2.mass * ny;
                p1.vz += impulse * p2.mass * nz;
                p2.vx -= impulse * p1.mass * nx;
                p2.vy -= impulse * p1.mass * ny;
                p2.vz -= impulse * p1.mass * nz;

                // Nudge apart so they don't re-collide next frame
                let overlap = COLLISION_DIST - dist;
                p1.x += nx * overlap * 0.5;
                p1.y += ny * overlap * 0.5;
                p1.z += nz * overlap * 0.5;
                p2.x -= nx * overlap * 0.5;
                p2.y -= ny * overlap * 0.5;
                p2.z -= nz * overlap * 0.5;

                p1.flashTimer = 8;
                p2.flashTimer = 8;
              }
            }
            break;
          }
        }
      }
    }

    // Update flatness metric
    currentFlatness = measureFlatness(particles);

    // Sample flatness for the graph
    flatnessSampleCounter++;
    if (flatnessSampleCounter >= flatnessSampleInterval) {
      flatnessSampleCounter = 0;
      flatnessSamples.push(currentFlatness);
      if (flatnessSamples.length > flatnessSampleMax) {
        flatnessSamples.shift();
      }
    }

    elapsedTime++;
  }

  // Render
  drawSimulation();
  drawUI();
}

function resetSimulation() {
  // Re-detect which physics functions are implemented
  detectImplementations();
  updateUIVisibility();

  // Capture current slider values as the active values for this run
  activeParticleCount = sliderParticleCount.value();
  activeStarMass = sliderStarMass.value();
  activeSpinStrength = parseFloat(sliderSpin.value());

  star = { x: 0, y: 0, z: 0, mass: activeStarMass };
  particles = initializeCloud(activeParticleCount, 200, activeSpinStrength, star.mass);
  elapsedTime = 0;
  flatnessSamples = [];
  flatnessSampleCounter = 0;
}
