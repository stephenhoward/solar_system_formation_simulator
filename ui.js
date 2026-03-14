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

// Pending indicator spans (positioned below each control group)
let pendingParticleCount;
let pendingStarMass;
let pendingSpin;
let pendingSpeed;

// Readout references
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
  let outer = createDiv('');
  outer.style('display', 'flex');
  outer.style('flex-direction', 'column');

  let row = createDiv('');
  row.style('display', 'flex');
  row.style('align-items', 'center');
  row.style('gap', '6px');
  labelEl.parent(row);
  inputEl.parent(row);
  row.parent(outer);

  let pending = createSpan('');
  pending.style('color', '#ffcc44');
  pending.style('font-family', "'Courier New', Courier, monospace");
  pending.style('font-size', '10px');
  pending.style('height', '14px');
  pending.style('line-height', '14px');
  pending.parent(outer);

  return { group: outer, pending: pending };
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
  let pcGroup = makeControlGroup(labelParticleCount, sliderParticleCount);
  pendingParticleCount = pcGroup.pending;
  pcGroup.group.parent(controlsRow);

  // Star Mass
  labelStarMass = makeLabel('Star Mass: 2000');
  sliderStarMass = createSlider(500, 5000, 2000, 100);
  sliderStarMass.style('width', '110px');
  sliderStarMass.style('cursor', 'pointer');
  let smGroup = makeControlGroup(labelStarMass, sliderStarMass);
  pendingStarMass = smGroup.pending;
  smGroup.group.parent(controlsRow);

  // Initial Spin
  labelSpin = makeLabel('Spin: 0.0');
  sliderSpin = createSlider(0, 2.0, 0, 0.1);
  sliderSpin.style('width', '100px');
  sliderSpin.style('cursor', 'pointer');
  let spGroup = makeControlGroup(labelSpin, sliderSpin);
  pendingSpin = spGroup.pending;
  spGroup.group.parent(controlsRow);

  // Speed
  labelSpeed = makeLabel('Speed: 1.0');
  sliderSpeed = createSlider(0.1, 3.0, 1.0, 0.1);
  sliderSpeed.style('width', '100px');
  sliderSpeed.style('cursor', 'pointer');
  let sdGroup = makeControlGroup(labelSpeed, sliderSpeed);
  pendingSpeed = sdGroup.pending;
  sdGroup.group.parent(controlsRow);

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

  // Particles remaining readout
  spanParticlesRemaining = makeLabel('Particles: 0');
  spanParticlesRemaining.parent(readoutRow);

  // Elapsed time readout
  spanElapsedTime = makeLabel('Time: 0');
  spanElapsedTime.parent(readoutRow);
}

// ── drawUI ────────────────────────────────────────────────────────────────────

function drawUI() {
  // ── Read sliders — values are NOT applied until Reset ────────────────────

  // Particle count — pending until reset
  let countVal = sliderParticleCount.value();
  labelParticleCount.html('Particles: ' + countVal);
  pendingParticleCount.html(countVal !== activeParticleCount ? '→ pending' : '');

  // Star mass — pending until reset
  let massVal = sliderStarMass.value();
  labelStarMass.html('Star Mass: ' + massVal);
  pendingStarMass.html(massVal !== activeStarMass ? '→ pending' : '');

  // Spin — pending until reset
  let spinVal = parseFloat(sliderSpin.value());
  labelSpin.html('Spin: ' + spinVal.toFixed(1));
  pendingSpin.html(parseFloat(spinVal.toFixed(1)) !== parseFloat(activeSpinStrength.toFixed(1)) ? '→ pending' : '');

  // Speed — pending until reset
  let speedVal = parseFloat(sliderSpeed.value());
  labelSpeed.html('Speed: ' + speedVal.toFixed(1));
  pendingSpeed.html(parseFloat(speedVal.toFixed(1)) !== parseFloat(activeSimulationSpeed.toFixed(1)) ? '→ pending' : '');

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

  // ── Particles remaining readout ────────────────────────────────────────────
  let pLen = (typeof particles !== 'undefined') ? particles.length : 0;
  spanParticlesRemaining.html('Particles: ' + pLen);

  // ── Elapsed time readout ───────────────────────────────────────────────────
  let t = (typeof elapsedTime !== 'undefined') ? elapsedTime : 0;
  spanElapsedTime.html('Time: ' + t);
}
