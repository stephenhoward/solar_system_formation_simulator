class Particle {
  constructor(x, y, z, vx, vy, vz, mass) {
    this.x = x;      // 3D position
    this.y = y;
    this.z = z;
    this.vx = vx;    // 3D velocity
    this.vy = vy;
    this.vz = vz;
    this.mass = mass || 1;

    // Visual properties
    this.radius = map(mass, 0.5, 5, 1.5, 4);  // visual radius scales with mass
    this.trail = [];  // last N positions for faint trail effect
    this.maxTrail = 8;
    this.flashTimer = 0;  // counts down from N after a collision (red flash)
  }

  updateTrail() {
    this.trail.push({ x: this.x, y: this.y, z: this.z });
    if (this.trail.length > this.maxTrail) this.trail.shift();
  }

  speed() {
    return Math.sqrt(this.vx*this.vx + this.vy*this.vy + this.vz*this.vz);
  }
}
