// ui.js — p5 DOM controls and readout displays for the solar system simulation
// Loaded after particle.js, physics.js; before renderer.js, sketch.js.
// Defines two globals used by sketch.js: setupUI() and drawUI().

// Control element references
let sliderParticleCount;
let sliderStarMass;
let sliderSpin;
let sliderSpeed;
let checkboxCollisions;
let btnReset;

// Label references updated each frame
let labelParticleCount;
let labelStarMass;
let labelSpin;
let labelSpeed;

// Readout references
let spanFlatnessValue;
let divFlatnessFill;
let spanParticlesRemaining;
let spanElapsedTime;

// Collision group container (for styling glow)
let divCollisionGroup;

// Stage indicator element
let divStageIndicator;

// ── Helpers ──────────────────────────────────────────────────────────────────

function makeLabel(text) {
  let lbl = createSpan(text);
  lbl.style('color', '#aaa');
  lbl.style('font-family', "'Courier New', Courier, monospace");
  lbl.style('font-size', '12px');
  lbl.style('white-space', 'nowrap');
  return lbl;
}

function makeControlGroup(labelEl, inputEl) {
  let group = createDiv('');
  group.style('display', 'flex');
  group.style('align-items', 'center');
  group.style('gap', '6px');
  labelEl.parent(group);
  inputEl.parent(group);
  return group;
}

// ── setupUI ───────────────────────────────────────────────────────────────────

function setupUI() {
  // ── Outer wrapper ──────────────────────────────────────────────────────────
  let wrapper = createDiv('');
  wrapper.style('width', '1100px');
  wrapper.style('background', '#0d0d1f');
  wrapper.style('padding', '10px 14px 12px 14px');
  wrapper.style('box-sizing', 'border-box');

  // ── Stage indicator ────────────────────────────────────────────────────────
  divStageIndicator = createDiv('Stage 1: Pure Gravity — Watch particles fall inward');
  divStageIndicator.style('font-family', "'Courier New', Courier, monospace");
  divStageIndicator.style('font-size', '14px');
  divStageIndicator.style('color', '#e0e0ff');
  divStageIndicator.style('margin-bottom', '10px');
  divStageIndicator.style('letter-spacing', '0.03em');
  divStageIndicator.parent(wrapper);

  // ── Controls row ───────────────────────────────────────────────────────────
  let controlsRow = createDiv('');
  controlsRow.style('display', 'flex');
  controlsRow.style('flex-wrap', 'wrap');
  controlsRow.style('align-items', 'center');
  controlsRow.style('gap', '18px');
  controlsRow.parent(wrapper);

  // Particle Count
  labelParticleCount = makeLabel('Particles: 200');
  sliderParticleCount = createSlider(50, 400, 200, 1);
  sliderParticleCount.style('width', '110px');
  sliderParticleCount.style('cursor', 'pointer');
  makeControlGroup(labelParticleCount, sliderParticleCount).parent(controlsRow);

  // Star Mass
  labelStarMass = makeLabel('Star Mass: 2000');
  sliderStarMass = createSlider(500, 5000, 2000, 100);
  sliderStarMass.style('width', '110px');
  sliderStarMass.style('cursor', 'pointer');
  makeControlGroup(labelStarMass, sliderStarMass).parent(controlsRow);

  // Initial Spin
  labelSpin = makeLabel('Spin: 0.0');
  sliderSpin = createSlider(0, 2.0, 0, 0.1);
  sliderSpin.style('width', '100px');
  sliderSpin.style('cursor', 'pointer');
  makeControlGroup(labelSpin, sliderSpin).parent(controlsRow);

  // Speed
  labelSpeed = makeLabel('Speed: 1.0');
  sliderSpeed = createSlider(0.1, 3.0, 1.0, 0.1);
  sliderSpeed.style('width', '100px');
  sliderSpeed.style('cursor', 'pointer');
  makeControlGroup(labelSpeed, sliderSpeed).parent(controlsRow);

  // Collisions checkbox — grouped with label
  divCollisionGroup = createDiv('');
  divCollisionGroup.style('display', 'flex');
  divCollisionGroup.style('align-items', 'center');
  divCollisionGroup.style('gap', '6px');
  divCollisionGroup.style('padding', '4px 8px');
  divCollisionGroup.style('border-radius', '4px');
  divCollisionGroup.style('border', '1px solid #444');
  divCollisionGroup.style('cursor', 'pointer');

  checkboxCollisions = createCheckbox('', false);
  checkboxCollisions.style('cursor', 'pointer');
  checkboxCollisions.style('accent-color', '#44ff88');
  checkboxCollisions.parent(divCollisionGroup);

  let collisionLabel = makeLabel('Collisions');
  collisionLabel.style('cursor', 'pointer');
  collisionLabel.parent(divCollisionGroup);

  divCollisionGroup.parent(controlsRow);

  // Start / Reset button
  btnReset = createButton('Start');
  btnReset.style('font-family', "'Courier New', Courier, monospace");
  btnReset.style('font-size', '12px');
  btnReset.style('padding', '5px 14px');
  btnReset.style('background', '#1e1e3a');
  btnReset.style('color', '#ccc');
  btnReset.style('border', '1px solid #555');
  btnReset.style('border-radius', '4px');
  btnReset.style('cursor', 'pointer');
  btnReset.mouseOver(() => btnReset.style('background', '#2e2e5a'));
  btnReset.mouseOut(() => btnReset.style('background', '#1e1e3a'));
  btnReset.mousePressed(() => {
    resetSimulation();
    isPaused = false;
    simulationStarted = true;
    btnReset.html('Reset');
  });
  btnReset.parent(controlsRow);

  // ── Readout row ────────────────────────────────────────────────────────────
  let readoutRow = createDiv('');
  readoutRow.style('display', 'flex');
  readoutRow.style('flex-wrap', 'wrap');
  readoutRow.style('align-items', 'center');
  readoutRow.style('gap', '18px');
  readoutRow.style('margin-top', '10px');
  readoutRow.parent(wrapper);

  // Flatness bar
  let flatnessGroup = createDiv('');
  flatnessGroup.style('display', 'flex');
  flatnessGroup.style('align-items', 'center');
  flatnessGroup.style('gap', '8px');
  flatnessGroup.parent(readoutRow);

  spanFlatnessValue = makeLabel('Flatness: —');
  spanFlatnessValue.parent(flatnessGroup);

  // Bar track
  let divFlatnessBg = createDiv('');
  divFlatnessBg.style('width', '160px');
  divFlatnessBg.style('height', '10px');
  divFlatnessBg.style('background', '#333');
  divFlatnessBg.style('border-radius', '3px');
  divFlatnessBg.style('overflow', 'hidden');
  divFlatnessBg.style('position', 'relative');
  divFlatnessBg.parent(flatnessGroup);

  // Bar fill
  divFlatnessFill = createDiv('');
  divFlatnessFill.style('height', '100%');
  divFlatnessFill.style('width', '0%');
  divFlatnessFill.style('background', '#ff4444');
  divFlatnessFill.style('border-radius', '3px');
  divFlatnessFill.style('transition', 'width 0.1s, background-color 0.3s');
  divFlatnessFill.parent(divFlatnessBg);

  // Particles remaining readout
  spanParticlesRemaining = makeLabel('Particles: 0');
  spanParticlesRemaining.parent(readoutRow);

  // Elapsed time readout
  spanElapsedTime = makeLabel('Time: 0');
  spanElapsedTime.parent(readoutRow);
}

// ── Pending indicator helper ──────────────────────────────────────────────────
// Returns a styled HTML suffix when the slider value differs from the active
// (running) value. Otherwise returns an empty string.

function pendingHint(sliderVal, activeVal) {
  if (sliderVal !== activeVal) {
    return ' <span style="color:#ffcc44;font-size:10px">→ pending</span>';
  }
  return '';
}

// ── drawUI ────────────────────────────────────────────────────────────────────

function drawUI() {
  // ── Read sliders — values are NOT applied until Reset ────────────────────

  // Particle count — pending until reset
  let countVal = sliderParticleCount.value();
  labelParticleCount.html('Particles: ' + countVal + pendingHint(countVal, activeParticleCount));

  // Star mass — pending until reset
  let massVal = sliderStarMass.value();
  labelStarMass.html('Star Mass: ' + massVal + pendingHint(massVal, activeStarMass));

  // Spin — pending until reset
  let spinVal = parseFloat(sliderSpin.value());
  labelSpin.html('Spin: ' + spinVal.toFixed(1) + pendingHint(parseFloat(spinVal.toFixed(1)), parseFloat(activeSpinStrength.toFixed(1))));

  // Speed — pending until reset
  let speedVal = parseFloat(sliderSpeed.value());
  labelSpeed.html('Speed: ' + speedVal.toFixed(1) + pendingHint(parseFloat(speedVal.toFixed(1)), parseFloat(activeSimulationSpeed.toFixed(1))));

  // Collisions checkbox — live update (not a slider, stays immediate)
  let collisionsOn = checkboxCollisions.checked();
  collisionsEnabled = collisionsOn;

  // Style the collision group to give green glow when active
  if (collisionsOn) {
    divCollisionGroup.style('border-color', '#44ff88');
    divCollisionGroup.style('box-shadow', '0 0 8px #44ff8866');
  } else {
    divCollisionGroup.style('border-color', '#444');
    divCollisionGroup.style('box-shadow', 'none');
  }

  // ── Stage indicator (based on active/running values) ───────────────────────
  if (collisionsEnabled) {
    divStageIndicator.html('Stage 3: Add Collisions — Now watch what happens!');
    divStageIndicator.style('color', '#88ffbb');
  } else if (activeSpinStrength > 0) {
    divStageIndicator.html('Stage 2: Gravity + Rotation — Does the cloud flatten?');
    divStageIndicator.style('color', '#aaddff');
  } else {
    divStageIndicator.html('Stage 1: Pure Gravity — Watch particles fall inward');
    divStageIndicator.style('color', '#e0e0ff');
  }

  // ── Flatness readout ───────────────────────────────────────────────────────
  if (typeof particles !== 'undefined' && particles.length >= 20) {
    let f = typeof currentFlatness !== 'undefined' ? currentFlatness : 0;
    // Clamp to [0, 1] for display
    let fClamped = Math.max(0, Math.min(1, f));
    let pct = (fClamped * 100).toFixed(0);

    spanFlatnessValue.html('Flatness: ' + fClamped.toFixed(2));
    divFlatnessFill.style('width', pct + '%');

    // Color: green < 0.2, yellow 0.2-0.5, red > 0.5
    let fillColor;
    if (fClamped < 0.2) {
      fillColor = '#44cc66';
    } else if (fClamped < 0.5) {
      fillColor = '#ddbb22';
    } else {
      fillColor = '#ff4444';
    }
    divFlatnessFill.style('background-color', fillColor);
  } else {
    spanFlatnessValue.html('Flatness: —');
    divFlatnessFill.style('width', '0%');
  }

  // ── Particles remaining readout ────────────────────────────────────────────
  let pLen = (typeof particles !== 'undefined') ? particles.length : 0;
  spanParticlesRemaining.html('Particles: ' + pLen);

  // ── Elapsed time readout ───────────────────────────────────────────────────
  let t = (typeof elapsedTime !== 'undefined') ? elapsedTime : 0;
  spanElapsedTime.html('Time: ' + t);
}
