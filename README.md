# MAS v3.4 · Starship Tower Jets

[**Film · UA · 10:58**](https://romanko.github.io/starship-tower-jets/film.html) · [Mission timeline](https://romanko.github.io/starship-tower-jets/#timeline) · [Engineering files](docs/engineering/) · [Reproduce the study](study/v3.4/) · [Mars-2027](https://romanko.github.io/mars2027/)

An independent concept for keeping Starship’s hull clear of the catch arms until the load transfers to its supports. Four tower-mounted air modules provide a short lateral impulse. The simulation uses synthetic sensor data and does not represent SpaceX flight telemetry.

| Mode | Contacts / 1,080 | Holdout / 1,080 | Mean air per approach, primary |
|---|---:|---:|---:|
| No tower jets | 204 | 98 | 0 kg |
| MAS v3.3 | 50 | 15 | 219.32 kg |
| MAS v3.4 without engine command | 43 | 12 | 83.40 kg |
| MAS v3.4 synchronized | 35 | 9 | 82.69 kg |

## Інженерна документація

[Резюме PDF](docs/engineering/Brief-uk.pdf) · [Проєкт PDF](docs/engineering/Project-uk.pdf) · [Методика](docs/engineering/Method-uk.md) · [Парні заходи](https://romanko.github.io/starship-tower-jets/engineering/MAS-v3.4.html) · [Код і дані ZIP](docs/engineering/Audit.zip)

Вибірку для налаштування та окрему перевірку наведено роздільно. У контрольному заході мінімальний зазор становив 64,13 мм, пік бокової сили 53,35 кН, пік місцевого тиску на обшивку 7,62 кПа. Перевірка на стенді залишається наступним етапом.

## Archive · v2.0


**Could Starship’s autopilot use air jets on the catch arms to keep the hull clear during the last seconds of descent?**

This independent study models a second control channel on the tower. Onboard controls continue to steer the ship. The tower can add a short lateral push without installing new thrusters on the vehicle.

[**Launch the interactive demo · EN / UA**](https://romanko.github.io/starship-tower-jets/v2.0/)

Switch between video and live 3D at the same point in the 45-second presentation. Select a scenario to compare the same approach with tower jets off and on. The 3D view requires WebGL.

[45-second video · English](https://github.com/romanko/starship-tower-jets/releases/download/v2.0/Starship-v2.0-EN.mp4)** · [Відео українською](https://github.com/romanko/starship-tower-jets/releases/download/v2.0/Starship-v2.0-UA.mp4) · [Engineering note · 3 pages](study/Starship-Tower-Jets-EN.pdf) · [Reproduce the results](study/README.md)

[![Modeled late gust at 22 m/s. With tower jets off the hull contacts the arm. With jets on the minimum clearance is 7.7 cm.](assets/late-gust.jpg)](https://github.com/romanko/starship-tower-jets/releases/tag/v2.0)

*One selected simulation. Eight active jets deliver a modeled peak horizontal force of 50 kN. The estimated local pressure peak is 7.5 kPa. Both depend on unverified assumptions.*

## Related mission

[**Mars-2027 · Explore the Mars mission →**](https://romanko.github.io/mars2027/)
Could an orbital refueling test send a scout ahead of the Mars fleet? [Source and flight data](https://github.com/romanko/mars2027)

## What makes the difference?

In 160 paired approaches, each pair uses the same initial conditions, disturbances and onboard controller. A contact means the modeled hull touches the side of a catch arm before support transfer. The largest uncertainty is how much of each jet’s normal momentum reaches the hull.

| Assumed normal momentum transfer | Contacts with jets off | Contacts with jets on | Contacts avoided |
|---:|---:|---:|---:|
| 25% | 83 | 81 | 2 |
| 37.5% | 83 | 65 | 18 |
| **50%** | **83** | **46** | **37** |
| 62.5% | 83 | 40 | 43 |
| 75% | 83 | 40 | 43 |

The controller also **reduced clearance in 32 of 77 approaches** that stayed clear in both modes at 50% transfer. The next control study should examine when to withhold a correction.

These counts describe a fixed test grid. They cannot establish flight probabilities, damage thresholds or weather limits. The model uses assumed vehicle and actuator parameters and no flight telemetry. This project is independent of SpaceX and Tesla.

## The experiment that matters

Measure delivered impulse and pressure distribution together on a curved target representing the hull. The three examples span 5.7–11.4 m of jet travel. In the example above, halving or doubling the assumed footprint width moves the pressure estimate from 7.45 kPa to 29.41 or 1.87 kPa, respectively. Measuring force alone would leave this uncertainty unresolved.

## Inspect the model

- [Dynamics and control](study/model/physics.mjs) · [Example inputs](study/model/scenes.mjs) · [Peak-force geometry](study/geometry.json)
- [Paired approaches](study/model/sweep.csv) · [Transfer and geometry sensitivity](study/review.csv) · [Time-step and pressure checks](study/model/audit.json)
- [Release v2.0](https://github.com/romanko/starship-tower-jets/releases/tag/v2.0) includes both videos, the PDF and a standalone study archive.

Questions about the model or experimental design are welcome in [Issues](https://github.com/romanko/starship-tower-jets/issues).
