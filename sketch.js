// sketch.js — p5.js main loop for solar system disk formation simulation

// Global state
let particles = [];
let star = { x: 0, y: 0, z: 0, mass: 2000 };
let simulationSpeed = 1.0;
let collisionsEnabled = false;
let isPaused = true;
let simulationStarted = false;
let elapsedTime = 0;
let currentFlatness = 0.75;

// UI-controlled parameters with sensible defaults
let particleCount = 200;
let spinStrength = 0;

function setup() {
  createCanvas(1100, 550);

  star = { x: 0, y: 0, z: 0, mass: 2000 };

  particles = initializeCloud(particleCount, 200, spinStrength, star.mass);

  setupUI();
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
    if (collisionsEnabled) {
      for (let i = particles.length - 1; i >= 0; i--) {
        for (let j = i - 1; j >= 0; j--) {
          let p1 = particles[i];
          let p2 = particles[j];

          let dx = p1.x - p2.x;
          let dy = p1.y - p2.y;
          let dz = p1.z - p2.z;
          let dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

          if (dist < 15) {
            applyCollision(p1, p2);
            // Remove p2 (the lower index particle); p1 survives with merged state
            particles.splice(j, 1);
            // Adjust i since the array shifted
            i--;
            break;
          }
        }
      }
    }

    // Update flatness metric
    currentFlatness = measureFlatness(particles);

    elapsedTime++;
  }

  // Render
  drawSimulation();
  drawUI();
}

function resetSimulation() {
  star = { x: 0, y: 0, z: 0, mass: star.mass };
  particles = initializeCloud(particleCount, 200, spinStrength, star.mass);
  elapsedTime = 0;
}
