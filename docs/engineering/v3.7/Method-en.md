# MAS v3.7 · Mechazilla Air-jet System

Team Korolev

[HTML](en.html) · [PDF](Project-en.pdf) · [Word](Project-en.docx) · [Brief](Brief-en.pdf) · [ZIP](Audit.zip)

MAS v3.7   /   Starship catch clearance   /   Proposal for SpaceX

We propose using short air pulses from the catch arms to keep Starship’s heat shield clear of the tower beams. Each arm carries two 21 m manifolds. Tower cameras track the gap. A controller uses engine commands to select jets on the closing side. The ship’s catch points land on the rails.

![View from below. Orange marks the manifolds. Cyan lines show nozzle axes.](assets/system-en.svg)

View from below. Orange marks the manifolds. Cyan lines show nozzle axes.

### Same gust, two approaches

A 7 m/s gust lasts 0.65 s. Flight control remains active on both approaches. At 0.900 s the hull touches the beam with the jets off. With the jets on, clearance at that instant is 78.95 mm. Minimum clearance occurs earlier, at 0.528 s, and measures 58.36 mm.

Table 1. Simulation results for the 60 ms flow averaging window

| Model v3.6 · 60 ms | Jets off | Jets on |
| --- | --- | --- |
| Early hull contacts · primary set | 202 | 51 |
| Early hull contacts · holdout set | 99 | 12 |
| Rail travel exceeded · primary set | 152 | 173 |
| Settled captures · primary set | 662 | 780 |

1,080 simulated pairs per set. Early hull contacts are counted through 1.10 s.

### Proposed first test

Fire two adjacent jets separately and together at a curved, tiled panel. Measure force and map pressure across joints. Full-array model peaks are 47.88 kN lateral force and 7.56 kPa local pressure. The four manifolds, nozzles and shutters total 9.17 t before supply hardware, mounts and shielding.

Team Korolev   /   Independent concept study   ·   Model v3.6

## 02 · Capture geometry

The tower arms caught Super Heavy on Flight 5 [2]. For the upper stage, we use an independent geometry model. The catch fittings are meant to land on the rails. A separate clearance calculation detects any contact between the hull and a beam.

![Figure 1. Cross section through both arms. All transverse dimensions use the same scale.](assets/geometry-en.svg)

Figure 1. Cross section through both arms. All transverse dimensions use the same scale.

Table 2. Model dimensions

| Value | Description |
| --- | --- |
| ±4.650 m | Inboard faces of the fixed beams |
| ±5.327 m | Rail centerlines, each rail 1.305 m wide |
| ±5.012 m | Fitting centers, each bearing pad 0.316 m wide |
| 12.48 m | Fitting height above the vehicle center of mass |
| 220 mm | Unloaded rail height above the beam and modeled travel limit |

### Reconciling the two height estimates

At a tilt angle θ, the height difference between the two fittings depends on their spacing b. The previous illustration used the booster spacing of 10.70 m. At 1.161°, that gives 216.8 mm. At the same angle, the modeled Starship spacing of 10.024 m gives 203.1 mm.

$$
\Delta h = b |\sin \theta | \tag{1}
$$

At 1.10 s in v3.6, the angle magnitude is 1.116° and the vertical offset is 195.2 mm. We compute each rail’s compression independently from its height and overlap with the pad.

### How clearance is measured

Above 9.88 m relative to the center of mass, the hull radius decreases by 135 mm over 2.60 m. On both sides, we compute the clearance to the upper and lower edges of the 350 mm beam face. We also sample the cylinder-to-cone transition if it lies between those edges. The smallest distance governs.

## 03 · Four tower-mounted modules

Each arm carries two 21 m rectangular manifolds. Ten recessed nozzles discharge from each manifold. The tanks and valves sit behind protective surfaces. The arrows below show the projected jet axes.

![Figure 2. Plan view of rows 12 and 11 on arm 1. Color denotes the angle in the transverse plane.](assets/array-en.svg)

Figure 2. Plan view of rows 12 and 11 on arm 1. Color denotes the angle in the transverse plane.

Table 3. Nozzle positions in each row, numbered 1 through 10

| Value | Description |
| --- | --- |
| 40° | Center positions 4–7 |
| 25° | Intermediate positions 3 and 8 |
| 15° | Outboard positions 1, 2, 9 and 10 |

### Three-dimensional orientation

Longitudinal cant changes the actual depression below horizontal to 4.73°–39.89°. The model uses all 40 unit vectors [1]. For example, 412 identifies station 4, arm 1, row 2. The transverse component reverses sign on the opposite arm.

The closest truss member lies 2.032σ from the jet axis in the baseline geometry. That leaves 1.6% beyond the assumed 2σ contour. Jet spread and mounting tolerances deserve an early check.

### Checking nozzle 412

In arm coordinates, x runs across the arms, y points up and z runs along the beam. Nozzle 412 is at z = 22.941 m. Its unit vector (0.7255, −0.6088, −0.3209) gives 40° in cross section, 23.86° toward the tower in plan and 37.50° below horizontal.

### Roadster concept

The idea of adapting four Tesla Roadster pneumatic packages motivates the modular layout. Team Korolev set the pressures, air inventory, nozzle dimensions and timing for this study.

## 04 · Mass flow, force and tile pressure

The four modules start with 285.25 kg of air each, or 1,141 kg in total. Initial storage pressure is 300 bar. The regulator supplies the manifold at 30 bar gauge, equivalent to 31.01325 bar absolute at the assumed ambient pressure.

### Nozzle capacity

Air is modeled with γ = 1.4, R = 287 J/(kg·K), total temperature 293.15 K and a discharge coefficient of 0.95. Throat area and upstream stagnation conditions set the choked mass flow [3].

$$
{\dot m}_{\mathrm{max}} = {C}_{d} {A}_{t} {p}_{0} \sqrt{\frac{\gamma }{R {T}_{0}}} {\left(\frac{2}{\gamma  + 1}\right)}^{\frac{\gamma  + 1}{2(\gamma  - 1)}} \tag{2}
$$

Table 4. Operating point for an 81.5 mm throat and a 94 mm exit

| Value | Description |
| --- | --- |
| 36.28 kg/s | Choked flow. Initial demand per nozzle is 32.5 kg/s |
| 1.692 | Supersonic solution for the exit Mach number |
| 6.358 bar | Exit static pressure, absolute |
| 463.1 m/s | Exit velocity |
| 565.32 m/s | Effective exhaust velocity including pressure thrust |

$$
{F}_{\mathrm{jet}} = {\dot m}_{\mathrm{max}} {u}_{e} + \left({p}_{e} - {p}_{a}\right) {A}_{e} \tag{3}
$$

The full-flow thrust includes the exit pressure term [4]. At partial opening, both terms scale with the mass-flow fraction. The assumed momentum transfer coefficient of 0.50 is a key quantity to measure on the rig.

### Distributing the load

A uniform pressure of 10 kPa over a flat plate would require at least 4.80 m² to deliver 48.01 kN. Stretching the footprint along the ship’s axis preserves the local force direction on a cylinder. The assumed width is σ = 0.10 + 0.08L, with σ and range L in meters. Pressures add where footprints overlap.

Table 5. Sensitivity to momentum transfer efficiency η in the reference case

| η | Min. gap, mm | Force, kN | Pressure, kPa | Air, kg |
| --- | --- | --- | --- | --- |
| 0.35 | 48.67 | 33.61 | 5.29 | 177.09 |
| 0.45 | 55.96 | 43.21 | 6.80 | 158.13 |
| 0.50 | 58.90 | 48.01 | 7.55 | 146.40 |
| 0.55 | 61.44 | 52.81 | 8.31 | 146.40 |
| 0.65 | 65.60 | 62.41 | 9.82 | 135.03 |

## 05 · Coordinating the ship and tower

A 200 metric ton ship moving sideways at 0.20 m/s carries 40 kN·s of lateral momentum. The engines act below the center of mass. Tower jets act above it. The separation lets the controller adjust both lateral translation and rotation.

A 52 m equivalent cylinder with a radius of 4.5 m gives an inertia I of 46,079 t·m². Before throttle-down, vertical thrust balances weight. The lateral thrust lever arm is 23 m. The model resolves three translations and one tilt angle.

$$
I \alpha  = {M}_{\mathrm{jet}} + {M}_{\mathrm{engine}} + \sum  \left({h}_{i} {T}_{y,i} - {\ell }_{i} {R}_{i}\right) \tag{4}
$$

Here α is angular acceleration about the center of mass. Y runs across the arms. Positive h points up from the center of mass. The lateral balance includes wind, thrust, air jets and friction at the pads. The vertical rail reaction acts at a signed lever arm ℓ to the midpoint of the bearing overlap.

Table 6. Sensing and actuation timing

| Value | Description |
| --- | --- |
| 2 ms | Vehicle and rail integration step |
| 10 ms | Update of jet geometry and module states |
| 20 ms | Synthetic frame period and independent observation latency |
| 40 ms | Nozzle selection based on predicted clearance |
| 20 ms | Delay from command to the start of opening |
| 50 ms | Baseline flow averaging window. Pulse centroid shifts by 25 ms |

### Jet allocation

If predicted clearance falls below 60 mm, the allocator can command up to eight nozzles, with a maximum of four per manifold. It scores force, moment and air use and checks the combined pressure against a 7.72 kPa prediction threshold. It inhibits a module below 60 bar storage pressure.

The engine command informs the motion estimate and the lateral force request [1]. The allocator leaves the engine moment uncompensated. At 0.42 s the engine contribution is +93.33 kN and the tower contribution is −38.57 kN. At 0.70 s both point toward −Y.

## 06 · One gust, two approaches

The ship starts 100 mm off center, drifting at +0.20 m/s and descending at 1.00 m/s. A +7 m/s gust acts from 0.15 to 0.80 s. Time starts at the first simulation sample. The vehicle controller runs in both cases.

$$
{F}_{\mathrm{wind}} = K W |W| \tag{5}
$$

The R7 model [1] uses K = 0.22756 kN·s²/m². At a wind speed W of +7 m/s, the gust applies +11.15 kN of lateral force and delivers an impulse of +7.25 kN·s over 0.65 s.

![Figure 3. Minimum hull-to-beam distance. The dashed trace ends at first contact.](assets/gap-en.svg)

Figure 3. Minimum hull-to-beam distance. The dashed trace ends at first contact.

Table 7. Reference events

| Value | Description |
| --- | --- |
| 0.060 s | Valves begin to open after the first command |
| 0.110 s | Jet force and hull pressure peak at 48.01 kN and 7.55 kPa |
| 0.526 s | Minimum gap with jets, 58.90 mm |
| 0.790 s | Flow stops. Integrated lateral jet impulse is −26.32 kN·s |
| 0.900 s | Hull contact with jets off. With jets on, 79.58 mm remain |
| 1.100 s | Clearance is 84.47 mm. One fitting carries load |

### Comparison with the earlier simulation

In v3.4 the gap at 0.90 s was 88.33 mm [1]. Version 3.6 adds regulated inlet pressure, a finite nozzle exit area, valve dynamics and rail reactions. In the corrected approach the first fitting is still clear at 0.90 s. The rails affect the motion later.

## 07 · How rail contact affects clearance

In the baseline run, airflow stops 116 ms before the first fitting touches down. Once the fitting makes contact, rail reaction produces a moment that affects tilt and clearance. With 60 ms averaging, airflow stops 106 ms before contact.

After first contact, thrust ramps down over 80 ms unless the scheduled cutoff comes first. Each rail has its own spring and damper. A compliant pad transfers load at the midpoint of the overlap between the fitting and the rail.

$$
R = \max \left(0,  k\delta  + c v \min \left(1, \frac{\delta }{0.015}\right)\right) \tag{6}
$$

For compression δ > 0, stiffness k is 10 MN/m and damping c is 2 MN·s/m. Positive v denotes closing speed. Damping reaches its full value after 15 mm of travel. The reaction is zero if there is no overlap or compression.

![Figure 4. Rail loads through 5 s. The dashed line marks vehicle weight.](assets/loads-en.svg)

Figure 4. Rail loads through 5 s. The dashed line marks vehicle weight.

Table 8. Load transfer sequence

| Quantity | −Y | +Y |
| --- | --- | --- |
| First contact | 0.906 s | 1.218 s |
| Closing speed | 1.111 m/s | 0.490 m/s |
| Peak travel | 179.23 mm | 144.48 mm |
| Peak reaction | 2,256.5 kN | 1,514.5 kN |
| Reaction at 5 s | 940.1 kN | 1,021.9 kN |

The fittings make contact 312 ms apart. Individual reactions peak at 1.100 and 2.004 s. The combined load peaks at 2.920 MN at 1.250 s, or 1.49 times the vehicle weight.

## 08 · Paired approach results

FULL replays the two R7 sets of 480 and 600 cases [1]. HOLD uses 1,080 additional combinations. Each pair shares the same initial offset, velocity, gust, engine cutoff schedule and measurement noise sequence.

HOLD samples wind speeds of 7–25 m/s, offsets up to ±8 cm and lateral speeds up to ±16 cm/s. Gusts start at 0–350 ms and end at 800–1,100 ms. The scheduled unpowered interval before the 1.10 s mark ranges from 0 to 300 ms.

Table 9. Mutually exclusive outcomes, 1,080 cases per row

| Series | Early | >220 mm | Late | Moving | Settled |
| --- | --- | --- | --- | --- | --- |
| FULL · Jets off | 202 | 152 | 46 | 18 | 662 |
| FULL · Jets on | 50 | 175 | 38 | 36 | 781 |
| HOLD · Jets off | 99 | 175 | 27 | 29 | 750 |
| HOLD · Jets on | 12 | 165 | 12 | 26 | 865 |

Early hull contact includes the 1.10 s sample. Thereafter, the first of two events determines the outcome, either travel beyond 220 mm or late hull contact. The remaining cases are classified at 5 s by the settling criterion.

Table 10. Paired changes when air jets are enabled

| Change | FULL | HOLD |
| --- | --- | --- |
| Early contact avoided | 152 | 87 |
| Early contact introduced | 0 | 0 |
| Newly settled | 127 | 120 |
| Previously settled, now unsuccessful | 8 | 5 |

### What happened after the approach

Of the 152 FULL cases in which the jets prevented early contact, 38 settled, 32 made contact later, 55 exceeded rail travel and 27 were still moving. Clearance and settling measure different parts of the catch.

## 09 · From first contact to settling

### Settling criterion

Thrust must be zero. Each rail carries over 20% of vehicle weight. The sum is within 5% of weight and the difference is below 20%. Both horizontal velocity components at the center of mass, both closing speeds and both lateral slip speeds are below 0.05 m/s in magnitude. Angular speed is below 0.005 rad/s.

All conditions must hold continuously for 0.20 s and remain satisfied through 5 s. In the reference case, the final speed condition is met at 4.424 s. The vehicle qualifies as settled at 4.624 s.

### Lateral restraint

$$
T = -\mu  R \frac{u}{\max \left(\Vert u\Vert , 0.03\right)} \tag{7}
$$

The baseline uses μ = 0.20. Tangential force follows slip velocity u and tapers toward zero below 0.03 m/s. At μ = 0.10, the hull reaches the beam at 1.402 s. At μ = 0.125 the minimum gap after 1.10 s is 41.86 mm. The actual bearing pair needs a measured friction law.

Table 11. Sensitivity to a 100 ms cap on planned coast time

| Series | Early | >220 mm | Late | Moving | Settled |
| --- | --- | --- | --- | --- | --- |
| FULL · Jets off | 202 | 0 | 64 | 48 | 766 |
| FULL · Jets on | 50 | 0 | 60 | 69 | 901 |
| HOLD · Jets off | 93 | 0 | 46 | 69 | 872 |
| HOLD · Jets on | 12 | 0 | 18 | 64 | 986 |

We adjusted the initial height with the coast time to preserve the nominal arrival time. No case in these runs exceeded the travel limit. In HOLD with jets, 127 more cases settled while six previously settled cases lost that status.

## 10 · Effect of sharing engine commands

The onboard controller remains active in every run. In the camera case the tower estimates motion from four synthetic views without access to engine commands. In the synchronized case the state estimator and jet allocator also receive the thrust command. All other inputs remain the same.

Table 12. Effect of sharing thrust commands with 50 ms averaging

| Mode | Series | Early | Settled | Air, kg |
| --- | --- | --- | --- | --- |
| Jets off | FULL | 202 | 662 | 0.00 |
| Cameras | FULL | 57 | 756 | 87.11 |
| Synchronized | FULL | 50 | 781 | 87.00 |
| Jets off | HOLD | 99 | 750 | 0.00 |
| Cameras | HOLD | 20 | 845 | 73.82 |
| Synchronized | HOLD | 12 | 865 | 75.22 |

Air use is the mean through 1.10 s or until earlier hull contact.

Every observation cycle provides four synthetic position samples with a 3 mm standard deviation. Two pairs of points are separated vertically by 12 m. The estimator compensates for latency by propagating the observed pose to the control instant.

### Which cases improved

Sharing the thrust command prevented seven early contacts in FULL and eight in HOLD. All seven in FULL became late contacts. Seven in HOLD became late contacts and one exceeded rail travel. The settling gains came from other pairs. FULL gained 28 and lost three. HOLD gained 22 and lost two.

### Pressure where jets overlap

A new command selects up to eight nozzles. Some previously selected valves are still closing. With 50 ms averaging we find up to 16 flowing nozzles at sample boundaries and 20 within a step. The reference approach reaches nine and ten, respectively.

Three runs in each series exceeded the prediction threshold of 7.72 kPa. Peaks reached 7.748 and 7.742 kPa. The separate 10 kPa test target is an experimental reference. Establishing allowable tile loads requires tests.

With 60 ms averaging, the camera-only runs had 58 / 20 early contacts in FULL / HOLD. Sharing thrust commands reduced these counts to 51 / 12. Section 12 explains the valve timing.

## 11 · Pressure waves in the manifolds

Two 105 × 150 mm passages share each row’s demand equally. Feeds at 9.5, 20 and 30.5 m divide the manifold into two 10.5 m spans. A finite-volume solver with HLL flux [5] integrates the one-dimensional Euler equations for air. The Darcy friction factor is 0.018.

The model prescribes the feed stagnation pressure and prevents reverse flow. A compression wave reflects at a closed boundary, so local pressure can exceed the supply pressure as demand decreases.

![Figure 5. Upper and lower bounds of gauge pressure across active spans. The grid is 25 mm and samples are 1 ms apart.](assets/gas-en.svg)

Figure 5. Upper and lower bounds of gauge pressure across active spans. The grid is 25 mm and samples are 1 ms apart.

Table 13. Peak gauge pressure with 50 ms averaging, bar

| Grid | Reference | FULL 138 | HOLD 898 |
| --- | --- | --- | --- |
| 100 mm | 32.127 | 34.883 | 34.994 |
| 50 mm | 32.145 | 34.967 | 35.069 |
| 25 mm | 32.142 | 34.995 | 35.085 |
| 12.5 mm | 32.145 | 34.999 | 35.097 |

The 100 mm grid covers all 2,160 approaches plus the reference. Pressure exceeded 33 bar in 410 FULL and 450 HOLD cases. For 39 cases reaching 34 bar we reran the controlling span at 25 mm. HOLD 898 reached 35.10 bar at 12.5 mm resolution.

The gas model replays the flight controller’s demand. Available flow met that demand throughout the baseline runs. Pressure-dependent thrust changes were not fed back to the flight controller.

## 12 · Shaping the valve response

A pressure wave travels to the next feed 10.5 m away and back in about 61 ms. We therefore tested a 60 ms flow averaging window. Opening starts at the same time and the pulse centroid shifts by another 5 ms. Each trial recomputes the trajectory and valve commands.

$$
\tau  = \frac{2L}{\sqrt{\gamma  R {T}_{0}}}   \approx    0.0612 s \tag{8}
$$

![Figure 6. HOLD 898. Highest pressure along the passages for each valve response on the 25 mm grid.](assets/valves-en.svg)

Figure 6. HOLD 898. Highest pressure along the passages for each valve response on the 25 mm grid.

Table 14. Comparison at matched initial conditions

| Metric | 50 ms | 60 ms |
| --- | --- | --- |
| Reference minimum gap, mm | 58.90 | 58.36 |
| Gap at 0.90 s, mm | 79.58 | 78.95 |
| Reference peak force, kN | 48.01 | 47.88 |
| Reference peak hull pressure, kPa | 7.552 | 7.556 |
| HOLD 898 peak, bar | 35.10 | 31.95 |
| Early contacts, FULL / HOLD | 50 / 12 | 51 / 12 |
| Settled, FULL / HOLD | 781 / 865 | 780 / 866 |

With 60 ms averaging, none of the 2,160 runs exceeded 33 bar on the 100 mm grid. FULL had one additional early contact. Both options produced 1,646 settled cases in total. The first test should compare both valve responses.

## 13 · Manifold section and nozzle seats

We evaluated 10,000 combinations of wall thicknesses from 8 to 17 mm in 1 mm increments. The face, back, web and common cover thickness vary while both passages stay at 105 × 150 mm. The frame model loads both passages together and each one separately.

![Figure 7. Reinforced 14/23 option. Straight section at left and enlarged nozzle schematic at right. Dimensions in mm.](assets/section-en.svg)

Figure 7. Reinforced 14/23 option. Straight section at left and enlarged nozzle schematic at right. Dimensions in mm.

### Material and screening criterion

For Strenx P700 in grade P690QH the minimum yield strength at 100 °C is 645 MPa. The lower bound on tensile strength at 20 °C is 770 MPa [6]. We assume a weld factor of 0.90 and deduct 0.8 mm from nominal thickness in the frame calculation.

$$
{S}_{\mathrm{ref}} = 0.90 \min \left(\frac{645}{2}, \frac{770}{2.4}\right) = 288.75\,\mathrm{MPa} \tag{9}
$$

We rounded the screening stress down to 285 MPa. The two comparison loads are 33 and 36 bar. The nominal gauge pressure remains 30 bar in both options.

Table 15. Lightest straight section within the sweep

| Pressure | Passed | Minimum* | Selected | Stress |
| --- | --- | --- | --- | --- |
| 33 bar | 444 | 12.767 mm | 13 mm | 275.4 MPa |
| 36 bar | 272 | 13.367 mm | 14 mm | 261.3 MPa |

* Continuous minimum for equal thickness on all walls.

## 14 · Mass of the four manifolds

The four 21 m housings include a total of 11.5 m of nozzle stations. Each station retains a 15 mm face with 7 or 8 mm of local reinforcement. A 4 mm liner forms the recessed nozzle in both options. We use a steel density of 7,900 kg/m³.

$$
m = {m}_{0} + {m}_{\mathrm{end}} - {m}_{\mathrm{cut}} + {m}_{\mathrm{liner}} + {m}_{\mathrm{collar}} \tag{10}
$$

Table 16. Mass breakdown in kg. Labels give wall and seat thicknesses in mm

| Component | 13 / 22 | 14 / 23 |
| --- | --- | --- |
| Stock including cover lips | 8,412.79 | 9,081.20 |
| End closures | 31.28 | 31.28 |
| Material removed for seats | −61.80 | −61.80 |
| Forty liners | 9.88 | 9.88 |
| Local reinforcement | 64.61 | 73.83 |
| Four housings with nozzles | 8,456.76 | 9,134.40 |
| Flat shutters alone | 32.35 | 32.35 |
| Including flat shutters | 8,489.11 | 9,166.75 |

### Weight trade with valve timing

The lighter 13/22 option depends on limiting the peak to 33 bar. Compared with 14/23, it saves 677.64 kg across the four housings. With identical 22 mm seats, reducing the wall from 15 to 13 mm saves 1,342.13 kg.

We selected 14/23 for the 36 bar comparison. The net-section estimate for 14/22 at this load is 289.1 MPa. One extra millimeter of reinforcement lowers it to 266.7 MPa. Relative to 15 mm walls with the same 23 mm seats, the saving is 673.72 kg.

A system mass estimate must also include tanks, air, regulators, feed lines, actuators, mounts and shielding.

## 15 · Nozzle seat analysis

The structural model resolves all 40 inclined seats in each option. It uses eight-node solid elements, linear elasticity, a Young’s modulus of 205 GPa and a Poisson ratio of 0.30. The annular shoulder carries the closed shutter load.

### Mesh sensitivity

We added 120 analyses to the original 61. Five stations were rerun with refined meshes and alternative restraints. The table shows seat 111 with cover bending included. P99.9 is the von Mises stress below which 99.9% of the material volume lies.

Table 17. Seat 111 at nominal dimensions. Stresses in MPa

| Option | Elements | P99.9 | Peak | Defl., mm |
| --- | --- | --- | --- | --- |
| 13 / 22 | 3,328 | 116.4 | 152.1 | 0.161 |
| 13 / 22 | 5,850 | 122.3 | 177.7 | 0.174 |
| 13 / 22 | 10,080 | 125.8 | 197.0 | 0.183 |
| 14 / 23 | 3,328 | 116.6 | 156.3 | 0.157 |
| 14 / 23 | 5,850 | 121.2 | 182.4 | 0.169 |
| 14 / 23 | 10,080 | 124.3 | 202.7 | 0.179 |

The applied loads are 33 bar for 13/22 and 36 bar for 14/23. The local peak at the sharp edge increases under refinement. The fillet, the remaining ligament and weld stiffness require separate checks. The minimum geometric ligaments are 3.86 and 3.02 mm, respectively.

### Edge restraint

On the base mesh for 13/22 at seat 111, clamped edges give 116.8 MPa. Flexible restraints without an applied cover moment give 234.1 MPa. A hinged boundary exceeds 285 MPa. Both options depend on the joint’s ability to transfer bending moment.

Cross sections are compared for concept selection. The pressure rating, cyclic life and overpressure protection require review under the applicable equipment rules [7].

## 16 · Sensitivity to supply conditions

We replayed the 60 ms commands for the reference approach, FULL 19, FULL 138 and HOLD 898 under 11 supply conditions. The tests vary flow split, valve response, air temperature and pipe friction while retaining the original command sequence.

Table 18. HOLD 898. Line pressures on a 25 mm grid with a Darcy factor of 0.018

| Window, ms | Flow split, % | Air, K | Min., bar | Max., bar |
| --- | --- | --- | --- | --- |
| 60 | 50 / 50 | 293.15 | 28.11 | 31.94 |
| 60 | 60 / 40 | 293.15 | 27.68 | 32.34 |
| 60 | 75 / 25 | 293.15 | 27.01 | 32.97 |
| 60 | 100 / 0 | 293.15 | 25.83 | 34.15 |
| 55 | 50 / 50 | 293.15 | 27.20 | 33.52 |
| 65 | 50 / 50 | 293.15 | 27.96 | 31.74 |
| 60 | 50 / 50 | 273.15 | 27.95 | 32.35 |
| 60 | 50 / 50 | 313.15 | 28.04 | 31.59 |

A 75/25 split leaves just 0.03 bar below the 33 bar screening load. A single passage carrying the full demand reaches 34.15 bar. These are supply-path sensitivities at fixed demand.

### Combined variation

For HOLD 898, 50/50 and 60/40 splits and air temperatures of 273.15–313.15 K give refined peaks of 36.39 and 32.83 bar for nominal windows of 50 and 60 ms, respectively. With the response time varied by ±5 ms, the highest values in this set rise to 38.20 and 34.51 bar.

### Selection rule

With air at 273.15 K, a 60/40 split and a 55 ms response, 34.51 bar exceeds the frame model’s 34.15 bar threshold for 13 mm walls. We select a nominal 60 ms window and the 14/23 option screened at 36 bar for rig testing. Measured loads will inform a new wall, seat and shutter analysis.

## 17 · Reproducibility and model verification

The archive retains initial conditions, commands, air demand and first events for each series. Independent geometry and force checks cover every time step of the reference case. We tested sensitivity to time step and grid spacing separately [8].

Table 19. Reference approach with MAS. Baseline 50 ms window

| Step, ms | Gap at 0.90 s, mm | At 1.10 s, mm | Second load, s |
| --- | --- | --- | --- |
| 2.00 | 79.585 | 84.473 | 1.21800 |
| 1.00 | 79.585 | 84.450 | 1.21800 |
| 0.50 | 79.585 | 84.461 | 1.21750 |
| 0.25 | 79.585 | 84.467 | 1.21725 |

For HOLD 898, changing the mesh from 25 to 12.5 mm shifted the peak by 0.012 bar at 50 ms and 0.006 bar at 60 ms. These differences describe numerical resolution. Establishing physical accuracy requires measurements.

### Rig measurements

Use a common clock for the command, both channel flows, nozzle inlet pressure, tile pressure map, force and moment. On a moving fixture, measure stiffness, damping, friction and stroke for each rail. After calibration, rerun both series with the same initial conditions.

### Sources and baseline data

1. Team Korolev · [MAS v3.4 · R7 · a8a7625](https://github.com/romanko/starship-tower-jets/tree/a8a76259b6ba8248e898c8eaa9c14bbfad967047/study/v3.4)
2. SpaceX · [Starship Flight 5 · Super Heavy](https://www.spacex.com/launches/starship-flight-5)
3. NASA Glenn · [Mass Flow Rate Equations](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/mass-flow-rate-equations/)
4. NASA Glenn · [Thrust Equations Summary](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/thrust-equations-summary/)
5. Clawpack · [Approximate solvers for the Euler equations](https://www.clawpack.org/riemann_book/html/Euler_approximate.html)
6. SSAB · [Strenx® P700 · P690QH · EN 10028-6](https://www.ssab.com/en/brands-and-products/strenx/product-offer/700/p700)
7. ASME · [BPVC Section VIII, Division 1](https://www.asme.org/codes-standards/find-codes-standards/bpvc-viii-1-bpvc-section-viii-rules-construction-pressure-vessels-division-1)
8. NASA · [NASA-STD-7009B · Standard for Models and Simulations](https://standards.nasa.gov/standard/NASA/NASA-STD-7009)
## 18 · Test rig configuration

MAS v3.7   /   Hardware selection and test sequence

We selected a 60 ms flow averaging window for the first rig test. At nominal conditions it cuts peak pressure in HOLD 898 from 35.10 to 31.95 bar. Sections 6–10 describe the 50 ms baseline. Section 12 compares both settings.

Table 20. Hardware and control settings for the proposed test

| Item | Selected configuration |
| --- | --- |
| Manifolds | 4 × 21 m. Section 252 × 178 mm with two 105 × 150 mm passages. |
| Wall and seat | 14 mm straight wall, 23 mm at the nozzle seat. |
| Nozzles | 40 total. Throat diameter 81.5 mm, exit diameter 94 mm. |
| Orientation | 15°, 25° and 40° in cross section. Each nozzle has its own 3D axis. |
| Air supply | Initial tank pressure 300 bar. Manifold inlet pressure 30 bar gauge. |
| Control | 50 measurements per second. Commands every 40 ms select up to eight jets, at most four per manifold. |
| Reference case | 146.72 kg of air. Flow ends at 0.800 s, 106 ms before first rail contact. |

### 01   Tiles and joints

Record valve commands, passage pressures, mass flow and surface pressure on a common clock. Map pressure peaks relative to tile joints. Inspect tile edges and attachments after repeated pulses. Agree on allowable loads with the thermal protection team before testing.

### 02   Manifold and shutters

On a full-length manifold, measure command-to-force delay and pressure transients during switching. Compare 50 and 60 ms windows. Separately expose the closed shutters to representative direct and reflected launch plumes.

### 03   Moving section

Replay the same gust with jets on and off. Measure minimum clearance on both sides and track both rails until the system settles. Isolate cases where the jets prevent early contact but a rail reaches its travel limit.

Reference values come from model v3.6. The tower and hull segment are schematic. Check mounting interfaces against SpaceX drawings before integration.

## 19 · Operating point comparison

Reference approach and two sets of matched simulations

Table 21. Reference approach at two flow averaging windows

| Metric | Baseline · 50 ms | Option · 60 ms |
| --- | --- | --- |
| Minimum hull clearance | 58.90 mm | 58.36 mm |
| Gap at the jets-off contact time | 79.58 mm | 78.95 mm |
| Peak lateral jet force on the ship | 48.01 kN | 47.88 kN |
| Peak jet pressure on the hull | 7.55 kPa | 7.56 kPa |
| Total air used across the four modules | 146.40 kg | 146.72 kg |
| End of airflow | 0.790 s | 0.800 s |
| First fitting contact | 0.906 s | 0.906 s |

### Reading the clearance trace

With the jets off, the first hull contact occurs at 0.900 s. Compare the two jet settings at that instant. Find minimum clearance separately over the full trajectory of each approach.

Table 22. Outcomes for the 60 ms window. Each row covers 1,080 approaches.

| Case | Early contact | Travel exceeded | Late contact | Unsettled | Settled |
| --- | --- | --- | --- | --- | --- |
| FULL jets off | 202 | 152 | 46 | 18 | 662 |
| FULL jets on | 51 | 173 | 38 | 38 | 780 |
| HOLD jets off | 99 | 175 | 27 | 29 | 750 |
| HOLD jets on | 12 | 164 | 11 | 27 | 866 |

### Why track the full maneuver

In the primary set, early contacts fell by 151 and settled captures rose by 118. Other outcomes changed as well. Exceeding rail travel marks the limit of the model. Aggregate counts alone cannot tell us how individual cases changed categories.

Data archive · tuning/motion-60.csv, tuning/camera60-summary.csv and dynamics/motion-off.csv. Sections 8 and 9 define the outcome categories.

