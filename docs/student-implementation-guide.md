# Why Is Every Solar System Flat?
### A Guided Physics Coding Lab

---

## The Mystery

Look at our solar system from the side. All eight planets orbit in almost exactly the same flat plane. Saturn's rings are flat. The asteroid belt is flat. Spiral galaxies like the Milky Way are flat. Accretion disks around black holes are flat.

But gas clouds in space start out as **spheres** — big puffy blobs with no preferred direction. So how does a round cloud turn into a flat disk?

That's what you're going to discover by building the physics yourself.

---

## How This Works

You have a simulation with a star surrounded by a cloud of particles. Everything is already built except the physics engine — that's your job. You'll write four functions in `physics.js`, and after each one, you'll run the simulation and **observe what happens**.

The answer to "why are solar systems flat?" will reveal itself through your experiments.

Open `physics.js` in your editor. You'll see four functions with TODO comments. Work through them in order.

---

## Function 1: `calculateGravity` — Making Things Fall

### The Science

Gravity is the simplest force in the universe. Every object with mass pulls on every other object with mass. Newton figured out the formula in 1687:

```
F = G × M × m / r²
```

- **G** is a constant (we'll use 1.0 since we're not using real units)
- **M** is the star's mass
- **m** is the particle's mass
- **r** is the distance between them
- **r²** means the force gets weaker with the *square* of distance — twice as far means one-quarter the pull

But here's the thing people forget: **force is a vector**. It has a direction. The force on a particle points straight toward the star.

### The Math You Need

**Step 1: Find the direction.**
Subtract the particle's position from the star's position:

```
dx = star.x - particle.x
dy = star.y - particle.y
dz = star.z - particle.z
```

This gives you a vector pointing from the particle toward the star.

**Step 2: Find the distance squared.**
You need to know how far apart they are:

```
distSq = dx*dx + dy*dy + dz*dz
```

Notice you don't need `Math.sqrt` here — you'll use the squared distance directly.

**Step 3: Combine magnitude and direction in one shot.**

Normally you'd calculate force magnitude `F = G*M*m / r²` and then multiply by a unit vector `(dx/r, dy/r, dz/r)`. But that means dividing by `r` — and when particles are very close, `r` is tiny, which blows things up.

The trick (used in real astrophysics simulations!) is to add a small "softening" value and combine everything:

```
denom = (distSq + softening²) ^ (3/2)
```

Then each force component is just:

```
fx = G × star.mass × particle.mass × dx / denom
```

(and same pattern for fy and fz)

Why does `(3/2)` appear? Because `F/r² × dx/r = F × dx / r³`, and `r³ = (r²)^(3/2)`. We just replaced `r²` with `r² + softening²` to keep it safe. The softening constant of 5 is already defined for you at the top of the function.

In JavaScript: `Math.pow(base, exponent)` raises a number to a power.

Return `{ fx, fy, fz }`.

### Run It

Save and refresh the browser. The placeholder cloud has no spin, so particles should fall straight toward the star. Many will get absorbed (they vanish when they get too close). Some will overshoot and swing back — that's correct! They're on elliptical orbits (even Kepler knew this in 1609).

**Notice:** The cloud collapses, but does it flatten? Keep watching. It shouldn't — not yet. Gravity pulls equally in all directions. There's nothing to make one direction special. This is your first key observation: **gravity alone doesn't flatten anything.**

Hit Reset to get a fresh cloud whenever you want.

---

## Function 2: `initializeCloud` — Spinning Things Up

### The Science

Here's a fact about the universe: **nothing is perfectly still**. Every gas cloud in space has at least a tiny amount of rotation. It might be caused by a nearby supernova shockwave, by gravitational tugs from passing stars, or just by random chance. But it's always there.

And here's the crucial physics: **angular momentum is conserved**. If a cloud is spinning — even slightly — it will keep spinning. You can't destroy the spin without applying an outside force.

When we say the cloud is "spinning around the z-axis," we mean that if you look straight down the z-axis (the top view in the simulation), particles are generally orbiting in circles or spirals.

### The Math You Need

**Creating random points in a sphere:**

You need random points spread evenly through a ball shape. There are three tricks to get this right:

```
theta = random from 0 to 2π           (longitude — angle around equator)
phi   = Math.acos(1 - 2*Math.random()) (latitude — angle from top to bottom)
r     = radius × Math.cbrt(Math.random()) (distance from center)
```

Why `Math.acos` for phi? A naive `random * PI` would clump particles near the north and south poles. The acos formula distributes them evenly over the sphere's surface.

Why `Math.cbrt` (cube root) for r? Without it, particles clump at the center. The cube root compensates for the fact that there's more volume near the outside of a sphere than near the center.

Convert to x, y, z:
```
x = r × sin(phi) × cos(theta)
y = r × sin(phi) × sin(theta)
z = r × cos(phi)
```

In p5.js, you can use `Math.sin`, `Math.cos`, and the constants `TWO_PI` and `PI`.

**Adding orbital rotation around the z-axis:**

A particle at position (x, y) needs a velocity perpendicular to its position to orbit the star. The speed of a circular orbit depends on how far the particle is from the star — this follows from Newton's law of gravity:

```
distFromStar = √(x² + y² + z²) + 0.01
orbitalSpeed = spinStrength × (distFromAxis / distFromStar) × √(starMass / distFromStar)
```

The `+ 0.01` prevents dividing by zero. `starMass` is passed into the function as the 4th parameter.

The `√(starMass / distFromStar)` part is Newton's gravity in action: inner particles orbit *faster* than outer ones — just like Mercury zips around the Sun faster than Neptune. The `(distFromAxis / distFromStar)` factor corrects for particles above or below the midplane — a particle high above the disk only needs enough speed to orbit at its horizontal distance, not its full 3D distance from the star. The `spinStrength` parameter (from the slider) scales the overall spin. At `spinStrength = 1.0`, particles are on roughly circular orbits. Below 1.0, they'll fall inward on elliptical paths. Above ~1.4, outer particles will escape entirely.

We use the full 3D distance from the star for the **speed**, but we apply that speed in the x-y plane using the cylindrical distance from the z-axis for the **direction**:

```
distFromAxis = √(x² + y²) + 0.01
vx = -y / distFromAxis × orbitalSpeed
vy =  x / distFromAxis × orbitalSpeed
vz =  0
```

Why negative y for vx? Draw it on paper — if a particle is above the x-axis (positive y), it needs to move leftward (negative x direction) to orbit counter-clockwise. The `-y/distFromAxis` and `x/distFromAxis` parts create a unit vector perpendicular to the position in the x-y plane.

**Adding random noise:**

Real clouds aren't perfectly organized. Add small random velocities so particles aren't all in perfect circles:

```
vx += (Math.random() - 0.5) × 1.5
vy += (Math.random() - 0.5) × 1.5
vz += (Math.random() - 0.5) × 1.5
```

This gives each velocity component a random nudge between -0.75 and +0.75 — enough to make the cloud look turbulent and natural without overpowering the orbital motion.

**Don't forget** to change `USE_PLACEHOLDER` to `false` near the top of the function! That flag bypasses all your code by returning a pre-made cloud. Set it to `false` and your implementation takes over.

### Run It

Now you should see a cloud of particles orbiting the star. In the top view (right panel), they should be swirling around. In the side view (left panel), the cloud should still look roughly **spherical** — it's a ball of orbiting particles.

**The critical observation:** Even with gravity AND rotation, the cloud doesn't flatten. It's still a round blob. Rotation alone does not explain why solar systems are flat.

So what's missing?

**Note:** Over time, particles will be absorbed by the star or escape the simulation. The particle count will drop — that's normal. Hit Reset whenever you want a fresh cloud.

---

## Function 3: `measureFlatness` — Building Your Instrument

### The Science

Before we discover what flattens the cloud, let's build a tool to **measure** flatness. Eyeballing "it looks flatter" isn't science — we need a number.

A sphere has equal spread in all directions. A disk has lots of horizontal spread but almost no vertical spread. So a good flatness measure is:

```
flatness ratio = mass-weighted average vertical spread / mass-weighted average horizontal spread
```

where:
- Vertical spread = |z| for each particle (absolute value, because particles above and below should both count as "spread out")
- Horizontal spread = √(x² + y²) for each particle (distance from the z-axis)

Why weight by mass? Because the structure of a solar system is defined by where the **mass** is, not where every tiny speck is. A few lightweight particles flying around in wild orbits don't make the disk less flat — what matters is whether the heavy stuff has settled into a plane. This is how real astrophysicists measure disk structure too.

If the ratio is around 0.6–0.65, the cloud is roughly spherical (it's not exactly 1.0 because of how sphere geometry works — the average |z| is naturally a bit smaller than the average horizontal distance; the exact value for a perfect sphere is 2/π ≈ 0.64). If the ratio is near 0, it's a flat disk.

### The Math You Need

Loop through all particles and accumulate three running totals, weighting each particle's contribution by its mass:

```
totalZ = 0
totalH = 0
totalMass = 0

for each particle:
    totalZ    += particle.mass × |particle.z|
    totalH    += particle.mass × √(particle.x² + particle.y²)
    totalMass += particle.mass

averageZ = totalZ / totalMass
averageH = totalH / totalMass

ratio = averageZ / (averageH + 0.01)
```

The `+ 0.01` prevents dividing by zero in the edge case where all particles are at the origin.

In JavaScript, `Math.abs()` gives absolute value and `Math.sqrt()` gives square root. Each particle has a `.mass` property you can use.

### Run It

The roundness graph in the readouts should now show a real value. Make sure the spin slider is set above zero (try 1.0) so the cloud is orbiting, then hit Reset to get a fresh cloud. Right after the cloud appears, check the roundness number — it should start around 0.5–0.7 (the theoretical value for a perfect sphere is 2/π ≈ 0.64, but with only 200 particles there's some randomness). You'll notice the value drifts downward as the simulation runs — that's because gravity is pulling particles inward and some get absorbed by the star, which changes the shape. The important thing is that it stays well above zero. The cloud isn't becoming a disk — it's just getting stirred up by gravity.

**This is your baseline.** The cloud is roughly spherical, not flat. In the next function, you'll watch the roundness drop *dramatically* — down to around 0.1 or below.

---

## Function 4: `applyCollision` — The Secret Ingredient

### The Science

**This is the most important function. This is the answer.**

When two particles on differently tilted orbits crash into each other, something beautiful happens:

**Momentum is conserved.** If particle A is going right and particle B is going left, the combined particle barely moves horizontally — the sideways momenta cancel. But if both particles are going clockwise around the star, the combined particle is STILL going clockwise. Horizontal orbital motion survives.

**Kinetic energy is destroyed.** The collision is "inelastic" — energy turns into heat (or in a real gas cloud, radiation). The particles lose speed.

Now imagine this happening over thousands of collisions in our cloud:

- Particle A orbits in a plane tilted 30° from horizontal.
- Particle B orbits in a plane tilted -20° from horizontal.
- They crash. Their **vertical** velocities (z-direction) partially cancel each other out. Their **horizontal** velocities (x-y plane) mostly reinforce because they're both rotating the same way.

After the collision, the combined particle is moving more horizontally and less vertically than either original. Multiply this by thousands of collisions, and all the vertical motion gets destroyed while the horizontal rotation persists.

**The only stable configuration is a flat disk perpendicular to the spin axis.** In a disk, everything orbits in the same plane, so nothing crashes anymore. The collisions stop. Equilibrium.

This is called **dissipative collapse** — the system dissipates (loses) energy through collisions until it reaches its lowest-energy state, which is a flat disk.

### The Math You Need

For a perfectly inelastic collision (the particles merge into one):

```
totalMass = p1.mass + p2.mass

new vx = (p1.mass × p1.vx + p2.mass × p2.vx) / totalMass
new vy = (p1.mass × p1.vy + p2.mass × p2.vy) / totalMass
new vz = (p1.mass × p1.vz + p2.mass × p2.vz) / totalMass
```

This is just a weighted average — heavier particles contribute more to the final velocity.

Update `p1` to become the merged particle: set its velocity and mass to the new values. Also update its visual radius so merged particles look bigger: `p1.radius = map(p1.mass, 0.5, 5, 1.5, 4)` (p5's `map()` function scales a value from one range to another). The scaffolding will remove `p2`.

### What About Fast Collisions?

You might notice that not every collision makes a particle disappear. Some particles flash and bounce off each other instead of merging. That's not a bug — it's real physics.

Laboratory experiments with dust grains show that collision speed determines the outcome:

- **Slow collisions → sticking.** The grains gently merge together. This is the function you just wrote.
- **Fast collisions → bouncing.** The grains hit too hard to stick, so they bounce apart. They still lose energy (the bounce is inelastic), which still helps flatten the disk — but they don't grow.
- **Very fast collisions → fragmentation.** The grains shatter into smaller pieces. (The simulation doesn't model this one.)

There's one more rule: **mass matters.** If a large grain hits a small grain, the big one absorbs the small one regardless of speed — like throwing a pebble at a boulder. This is called **"sweep-up growth"** and you can see it in the simulation: once a particle has merged a few times and grown larger, it starts absorbing everything it touches.

This leads to an unsolved problem in astrophysics called the **"bouncing barrier."** Equal-sized dust grains eventually start bouncing instead of sticking, so how do they ever get big enough to become planets? One leading theory is that a few lucky grains grow just large enough to start sweeping up smaller ones, and then they grow rapidly from there. That's an active area of research right now — you're looking at a real open question in science.

The simulation handles sticking, bouncing, and sweep-up: your `applyCollision` function runs for mergers, and the scaffolding handles the bounces automatically.

### Run It

Implement the function, then **toggle collisions ON** in the controls.

Watch the side view AND the roundness meter. This is the money shot.

The spherical cloud should visibly flatten over time. You'll see it compress in the z-direction while staying spread out in the x-y plane. The roundness number should drop from its starting value down to around 0.1 — a dramatic change from the spherical baseline.

**Experiment:** Hit Reset, then try it with collisions OFF first — the roundness stays around 0.6 (spherical). Now toggle collisions ON and watch the side view. The cloud compresses. The roundness drops. The cause-and-effect is unmistakable.

**Experiment:** What happens with zero initial spin (set the slider to 0) but with collisions on? Does it still flatten? Why or why not? (Think about what happens if there's no net angular momentum to preserve.)

---

## The Full Answer

So why is every solar system flat? Three ingredients:

1. **Gravity** pulls everything toward the center — but gravity alone makes things spherical, not flat. It has no preferred direction.

2. **Angular momentum** gives the cloud a spin axis. It's conserved, so the spin can never go away. But spin alone doesn't flatten the cloud either.

3. **Collisions** destroy kinetic energy. Vertical motion gets cancelled out when particles on tilted orbits crash together, but horizontal rotation survives because everything was spinning the same direction. Over time, the only motion left is circular orbits in a flat plane.

No collisions → stays round.
No spin → collapses to the center.
Collisions + spin → **flat disk**.

### A note on "collisions" vs. reality

In our simulation, particles lose energy by crashing into each other. In a real gas cloud, the same thing happens at the molecular level — gas molecules collide, convert kinetic energy into heat, and then **radiate that heat away** as infrared light. The key isn't "collisions" specifically — it's that the system can **lose energy** while conserving angular momentum. Any mechanism that removes kinetic energy will cause flattening. Physicists call this **dissipation**. Our simulation models this by using particle collisions as a stand-in for all forms of energy dissipation.

This is the same physics that creates Saturn's rings, the Milky Way's disk, and the accretion disks around black holes. You just simulated it.

---

## Bonus Experiments (if you have extra time)

**1. Zero spin, collisions on.** What shape forms? (Hint: with no net angular momentum, there's no preferred plane. Everything just collapses inward.)

**2. Maximum spin, collisions off.** Particles orbit forever without flattening. Why? (No energy dissipation means tilted orbits stay tilted.)

**3. Very few particles (50) vs. many (400).** More particles = more collisions = faster flattening. Can you observe the difference in how quickly the roundness drops?

**4. Huge star mass.** Particles orbit faster. Does the disk form faster or slower?

**5. Spin above ~1.4.** Outer particles escape — they're moving faster than escape velocity. What happens to the cloud shape?

**6. Think about it:** Why doesn't Earth collapse into a flat disk? (The atoms in a solid push back. Collisions in a rock don't dissipate the same way — the atoms are locked in a crystal lattice. Disk formation only works with gas and dust where particles can freely merge or bounce.)
