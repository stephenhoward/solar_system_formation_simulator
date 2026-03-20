# Task 05: Create ui.js (Controls and Readouts)

## Goal

Create `ui.js` — all p5 DOM controls (sliders, buttons, checkbox) and readout displays below the canvas.

## File to Create

### ui.js

#### setupUI()

Called once from `setup()` in sketch.js. Creates all p5 DOM elements below the canvas.

#### Controls — Single Row, Compact Layout

Use p5 DOM elements (`createSlider`, `createButton`, `createCheckbox`, `createDiv`, `createSpan`). Place them below the canvas.

1. **Particle Count** — slider
   - Range: 50–400, default 200
   - Label showing current value
   - Only takes effect on reset

2. **Star Mass** — slider
   - Range: 500–5000, default 2000
   - Label showing value
   - Updates `star.mass` in real-time

3. **Initial Spin** — slider
   - Range: 0–2.0 (step 0.1), default 0.8
   - Label showing value
   - Only takes effect on reset

4. **Collisions** — checkbox/toggle
   - Default OFF
   - This is the key experimental variable — make it visually prominent
   - When toggled ON, highlight it (green glow, bold label, or colored border)
   - Updates `collisionsEnabled` global in real-time

5. **Speed** — slider
   - Range: 0.1–3.0 (step 0.1), default 1.0
   - Controls `simulationSpeed` global
   - Label showing value

6. **Reset** — button
   - Calls `resetSimulation()` (defined in sketch.js)
   - Regenerates cloud with current slider values

#### Readout Panel

Below or beside controls:

1. **Flatness** — horizontal bar + numeric value
   - Shows the height-to-width ratio from `measureFlatness()`
   - Starts near 0.6–0.65 (sphere), drops toward 0 (disk)
   - Color-coded: red when >0.5, yellow 0.2–0.5, green <0.2
   - Show numeric value next to bar
   - Dim or show "—" when particle count < 20

2. **Particles remaining** — simple count display
   - Shows `particles.length`

3. **Elapsed time** — frame counter or time units

#### Stage Indicator

Prominent text, displayed above or at the top of the controls area:

- If collisions OFF and spin slider is 0: `"Stage 1: Pure Gravity — Watch particles fall inward"`
- If collisions OFF and spin slider > 0: `"Stage 2: Gravity + Rotation — Does the cloud flatten?"`
- If collisions ON: `"Stage 3: Add Collisions — Now watch what happens!"`

#### drawUI()

Called every frame from `draw()` in sketch.js. Updates:
- All readout values (flatness, particle count, elapsed time)
- Star mass from slider (real-time)
- Simulation speed from slider
- Stage indicator text
- Collisions enabled state

## Styling Notes

- Use dark theme styling to match the dark canvas background
- Controls should be compact — single row if possible, two rows max
- Use p5 DOM `.style()` method for styling
- Font: monospace or sans-serif, small size
- Readouts can be drawn on-canvas (below the simulation panels) or as DOM elements

## Global Variables Used

These globals are defined in sketch.js and must be accessible:
- `star.mass` — updated by Star Mass slider
- `simulationSpeed` — updated by Speed slider
- `collisionsEnabled` — updated by Collisions checkbox
- `particles` — read for count display
- `isPaused` — could add a pause button, but not required

## Acceptance Criteria

- All 6 controls render below the canvas
- Slider labels show current values
- Collisions checkbox is visually prominent
- Reset button triggers `resetSimulation()`
- Flatness bar updates with color coding
- Particle count and elapsed time display
- Stage indicator text changes based on slider/toggle state
- No console errors
