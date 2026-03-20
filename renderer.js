// renderer.js
// Handles all visual rendering for the solar system simulation.
// Loaded after particle.js, physics.js, ui.js — before sketch.js.
// Relies on p5.js global mode and globals from sketch.js:
//   particles[], star, elapsedTime

// ---------------------------------------------------------------------------
// Helper: map a simulation coordinate pair to a screen pixel position
// within a given panel, using the panel's center as the origin.
// Simulation space is roughly -300..+300; panel is 550x550 px.
// ---------------------------------------------------------------------------
function simToScreen(simX, simY, panelCenterX, panelCenterY) {
  const scale = 550 / 600; // ~0.917 px per sim unit
  return {
    x: panelCenterX + simX * scale,
    y: panelCenterY + simY * scale,
  };
}

// ---------------------------------------------------------------------------
// drawSimulation()
// Called every frame from sketch.js draw(). Renders the full split-screen.
// ---------------------------------------------------------------------------
function drawSimulation() {
  // Panel centre positions (screen pixels)
  const LEFT_CX  = 275;  // left panel centre x
  const LEFT_CY  = 275;  // left panel centre y
  const RIGHT_CX = 825;  // right panel centre x (550 + 275)
  const RIGHT_CY = 275;  // right panel centre y

  // Colour constants for particle speed mapping
  const slowColor = color(68,  136, 255); // blue   #4488ff
  const midColor  = color(221, 238, 255); // white  #ddeeff
  const fastColor = color(255, 136,  68); // orange #ff8844

  // ------------------------------------------------------------------
  // 1. Subtle crosshairs at each panel centre
  // ------------------------------------------------------------------
  stroke(255, 255, 255, 12); // ~5% opaque white
  strokeWeight(1);

  // Left panel crosshair
  line(0,   LEFT_CY,  550, LEFT_CY);   // horizontal
  line(LEFT_CX,  0,   LEFT_CX,  550);  // vertical

  // Right panel crosshair
  line(550, RIGHT_CY, 1100, RIGHT_CY); // horizontal
  line(RIGHT_CX, 0,  RIGHT_CX,  550); // vertical

  // ------------------------------------------------------------------
  // 2. Fading cloud boundary circle (sim radius 200)
  // ------------------------------------------------------------------
  const boundaryScale = 550 / 600;
  const boundaryR = 200 * boundaryScale; // screen radius
  const boundaryAlpha = max(0, 15 - elapsedTime * 0.075);

  if (boundaryAlpha > 0) {
    noFill();
    stroke(255, 255, 255, boundaryAlpha);
    strokeWeight(1);

    // Left panel
    ellipse(LEFT_CX,  LEFT_CY,  boundaryR * 2, boundaryR * 2);
    // Right panel
    ellipse(RIGHT_CX, RIGHT_CY, boundaryR * 2, boundaryR * 2);
  }

  // ------------------------------------------------------------------
  // 3. Star — glow layers then core, in both panels
  // ------------------------------------------------------------------
  noStroke();

  _drawStar(LEFT_CX,  LEFT_CY);
  _drawStar(RIGHT_CX, RIGHT_CY);

  // ------------------------------------------------------------------
  // 4–6. Particles and trails with additive blending
  // ------------------------------------------------------------------
  blendMode(ADD);

  for (let p of particles) {
    // Compute colour from speed
    let t = constrain(map(p.speed(), 0, 20, 0, 1), 0, 1);
    let pColor;
    if (t < 0.5) {
      pColor = lerpColor(slowColor, midColor, t * 2);
    } else {
      pColor = lerpColor(midColor, fastColor, (t - 0.5) * 2);
    }

    // Collision flash: blend toward red, fading out over 12 frames
    if (p.flashTimer > 0) {
      let flashT = p.flashTimer / 12;
      pColor = lerpColor(pColor, color(255, 60, 40), flashT);
      p.flashTimer--;
    }

    // --- Trails (both panels) ---
    const trailLen = p.trail.length;
    for (let i = 0; i < trailLen; i++) {
      // Most recent entries are at the end of the array.
      // Age: 0 = newest (end), trailLen-1 = oldest (start)
      const age = trailLen - 1 - i; // 0 for last element
      const maxAge = trailLen - 1;
      // Alpha: newest ~100, oldest ~25
      const trailAlpha = maxAge > 0
        ? map(age, 0, maxAge, 100, 25)
        : 100;

      let tc = color(red(pColor), green(pColor), blue(pColor), trailAlpha);
      noStroke();
      fill(tc);

      const tp = p.trail[i];

      // Left panel: (x, z) with z negated
      const tLeft  = simToScreen(tp.x, -tp.z, LEFT_CX,  LEFT_CY);
      ellipse(tLeft.x,  tLeft.y,  p.radius, p.radius);

      // Right panel: (x, y)
      const tRight = simToScreen(tp.x,  tp.y, RIGHT_CX, RIGHT_CY);
      ellipse(tRight.x, tRight.y, p.radius, p.radius);
    }

    // --- Particle core (both panels) ---
    fill(red(pColor), green(pColor), blue(pColor), 220);
    noStroke();

    // Left panel: side view — project (x, z), negate z so +z is up
    const scrLeft  = simToScreen(p.x, -p.z, LEFT_CX,  LEFT_CY);
    ellipse(scrLeft.x,  scrLeft.y,  p.radius * 2, p.radius * 2);

    // Right panel: top view — project (x, y)
    const scrRight = simToScreen(p.x,  p.y, RIGHT_CX, RIGHT_CY);
    ellipse(scrRight.x, scrRight.y, p.radius * 2, p.radius * 2);
  }

  blendMode(BLEND);

  // ------------------------------------------------------------------
  // 7. Divider line between the two panels
  // ------------------------------------------------------------------
  stroke(255, 255, 255, 51); // ~20% opaque white
  strokeWeight(1);
  line(550, 0, 550, 550);

  // ------------------------------------------------------------------
  // 8. Panel labels
  // ------------------------------------------------------------------
  noStroke();
  fill(255, 255, 255, 80); // dim white
  textSize(11);
  textAlign(CENTER, TOP);

  text('SIDE VIEW (edge-on)', LEFT_CX,  20);
  text('TOP VIEW (face-on)',  RIGHT_CX, 20);

  // ------------------------------------------------------------------
  // 9. Flatness line graph overlay (bottom-left)
  // ------------------------------------------------------------------
  if (showFlatnessGraph) drawFlatnessGraph();
}

// ---------------------------------------------------------------------------
// Internal helper: draw the star glow + core centred at (cx, cy)
// ---------------------------------------------------------------------------
// ---------------------------------------------------------------------------
// drawFlatnessGraph()
// Renders a rolling line graph of flatness samples in the bottom-left corner.
// Y-axis: 0 (flat disk) at bottom → 0.70 (sphere) at top. Labeled "Roundness".
// ---------------------------------------------------------------------------
function drawFlatnessGraph() {
  const GX = 50;          // graph left edge x (room for axis labels)
  const GY = 475;         // graph top edge y
  const GW = 440;         // graph width
  const GH = 60;          // graph height
  const Y_MAX = 0.70;     // max flatness value on y-axis

  // Semi-transparent background
  noStroke();
  fill(10, 10, 20, 180);
  rect(GX - 44, GY - 16, GW + 48, GH + 24, 4);

  // Title
  fill(180, 180, 200);
  noStroke();
  textSize(10);
  textAlign(LEFT, BOTTOM);
  let fLabel = (typeof currentFlatness !== 'undefined' && typeof particles !== 'undefined' && particles.length >= 20)
    ? currentFlatness.toFixed(2)
    : '—';
  text('Roundness: ' + fLabel, GX - 40, GY - 3);

  // Y-axis reference lines and labels
  textSize(9);
  textAlign(RIGHT, CENTER);
  fill(140, 140, 160);

  // 0.70 line (top)
  stroke(60, 60, 80);
  strokeWeight(0.5);
  line(GX, GY, GX + GW, GY);
  noStroke();
  text('Sphere', GX - 5, GY);

  // 0 line (bottom)
  stroke(60, 60, 80);
  strokeWeight(0.5);
  line(GX, GY + GH, GX + GW, GY + GH);
  noStroke();
  text('Disk', GX - 5, GY + GH);

  // Mid line (0.375) — subtle
  let midY = GY + GH * 0.5;
  stroke(40, 40, 60);
  strokeWeight(0.5);
  line(GX, midY, GX + GW, midY);
  noStroke();

  // Draw the line graph as individual segments for per-segment color
  if (flatnessSamples.length < 2) return;

  noFill();
  strokeWeight(1.5);

  for (let i = 1; i < flatnessSamples.length; i++) {
    let x0 = GX + ((i - 1) / (flatnessSampleMax - 1)) * GW;
    let x1 = GX + (i / (flatnessSampleMax - 1)) * GW;
    let v0 = Math.min(flatnessSamples[i - 1], Y_MAX);
    let v1 = Math.min(flatnessSamples[i], Y_MAX);
    let y0 = GY + GH - (v0 / Y_MAX) * GH;
    let y1 = GY + GH - (v1 / Y_MAX) * GH;

    // Color based on the endpoint value
    let t = v1 / Y_MAX;
    let r, g, b;
    if (t < 0.33) {
      r = lerp(68, 220, t * 3);
      g = lerp(200, 187, t * 3);
      b = lerp(100, 34, t * 3);
    } else if (t < 0.67) {
      let u = (t - 0.33) * 3;
      r = lerp(220, 255, u);
      g = lerp(187, 68, u);
      b = lerp(34, 68, u);
    } else {
      r = 255;
      g = lerp(68, 40, (t - 0.67) * 3);
      b = lerp(68, 40, (t - 0.67) * 3);
    }

    stroke(r, g, b, 200);
    line(x0, y0, x1, y1);
  }

  // Draw a dot at the most recent value
  if (flatnessSamples.length > 0) {
    let lastVal = Math.min(flatnessSamples[flatnessSamples.length - 1], Y_MAX);
    let lastX = GX + ((flatnessSamples.length - 1) / (flatnessSampleMax - 1)) * GW;
    let lastY = GY + GH - (lastVal / Y_MAX) * GH;
    noStroke();
    fill(255, 255, 255, 200);
    ellipse(lastX, lastY, 5, 5);
  }
}

function _drawStar(cx, cy) {
  noStroke();

  // Glow layer 1 — outermost, very transparent orange/yellow
  fill(255, 200, 80, 20);
  ellipse(cx, cy, 80, 80); // radius 40

  // Glow layer 2
  fill(255, 220, 100, 30);
  ellipse(cx, cy, 60, 60); // radius 30

  // Glow layer 3 — closest to core
  fill(255, 240, 140, 50);
  ellipse(cx, cy, 40, 40); // radius 20

  // Core — bright yellow-white
  fill(255, 255, 220, 255);
  ellipse(cx, cy, 24, 24); // radius 12
}
