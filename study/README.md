# Tower jets for Starship | Independent engineering note 2.0

Read Starship-Tower-Jets-EN.pdf first. All data are simulated. This archive contains no flight telemetry. No third-party endorsement is implied.

## Reproduce

Use Node.js 22 or later with no package dependencies. Run in a copy of this directory. Scripts replace generated data files.

    (cd model && node sweep.mjs && node audit.mjs)
    node review.mjs
    node geometry.mjs

The video model is frozen in model/physics.mjs with geometry in r10.json, prescribed motion in motion.json and three examples in scenes.mjs. The force trace in r10.json is legacy data and is not used by the v2.0 solver. Time step is 10 ms. The model prescribes vertical travel and integrates two horizontal coordinates and one tilt. It assumes perfect state and wind information, an extrapolation horizon of 240 ms, ideal adiabatic blowdown and ideal expansion. No facility obstructions, thermal response, structural loads, multiphase effects or dynamic plume interaction are resolved.

## Read the data

- model/sweep.csv contains seven configurations of the same 160 paired approaches. The first 160 use the video defaults. A hit means the edge clearance reaches zero or below, before any modeled support transfer. Negative gap is clipped to zero in CSV. A hit does not predict damage.
- Profiles 1, 4, 7 and 8 represent crosswind, late gust, variable wind and variable wind with sway and tilt. Each uses eight signed wind settings (±10, ±14, ±18, ±22 m/s) and five lateral speeds (0, ±15, ±30 cm/s). Both modes share disturbances, initial conditions and onboard control law. The selected examples are illustrative. The third lies outside the grid.
- model/summary.json contains the three video examples and grid totals. model/audit.json lists minimum gap (cm), peak force (kN), pressure estimate (kPa) and air consumed (kg) for nominal, 5 ms, half-width and double-width runs. Width does not feed back into the controller.
- review.csv contains 10 configurations × 160 paired runs. These reuse the same grid, including three settings from the original sweep. Do not add the counts as independent trials. cutoff_m = 0 removes only the 9.5 m radial eligibility check. This is a diagnostic, not a proposed hardware layout. Other ray intersection and tank checks remain. η is applied to the normal component of the ideal momentum rate. Changing it changes jet selection as well as load.
- review.json records grid outcomes and jet path lengths for the three selected scenarios. geometry.json gives the eight active rays at the first example’s peak force. Coordinates are in metres relative to the ship, force in kN, mass flow in kg/s and pressure in kPa. The PDF diagram projects two rows onto the horizontal plane.
- To regenerate the PDF on macOS with Arial, use Python 3 and ReportLab, then run python3 note.py. Editorial numbers in the note refer to the frozen model. Recheck them if changing inputs.
