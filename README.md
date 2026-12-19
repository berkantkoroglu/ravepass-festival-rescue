<div align="center">

# RavePass · Festival Rescue

**8,000 fans. One broken gate. Which warning did the test team miss?**

[**Play the live game**](https://berkantkoroglu.github.io/ravepass-festival-rescue/) · [Türkçe rehber](docs/TR.md) · [Development & deployment](docs/DEVELOPMENT.md)

![An overhead view of eight festival venues surrounding DJ Nova and a dancing crowd](docs/images/plaza.jpg)

**English** · Single player · Classroom or full case · Keyboard, mouse or touch

</div>

The scanners have stopped. Fans have waited 75 minutes, and some wristbands have been charged twice. As the festival's test assessor, you work backwards through a trail of emails, reports and interviews. Your job is to decide what the evidence supports and which changes would make the next opening safer.

RavePass is an educational browser game for **SENG 440 · CO6 · G12**. It uses TMMi to identify testing goals and practices, then introduces TAMAR through evidence checks, rating decisions and aggregation. The case is fictional. The results describe a classroom exercise and cannot establish an organization's maturity level.

## Choose your session

**Enter Festival** starts a classroom run with 14 decisions across all eight venues. Allow about five minutes for a presenter-led walkthrough. Use **Full case** at the top of the gate for the longer exercise. Progress and scores are saved separately. All responses use buttons or checkboxes.

| Activity | Classroom | Full case |
| --- | ---: | ---: |
| Pulse / Encore | 3 questions each | 8 questions each |
| Lotus | 3 records | 8 records |
| Solar | 3 matches | 8 matches + 14 follow-ups |
| Ember | 2 ratings | 7 ratings |
| Canopy | 1 decision | 3 decisions |
| Investigation score | 120 points | 290 points |

Both modes include the Glacier interview, Orbit's two-action decision and the gate rehearsal. Use the full case for pilot measurements. The screenshots show the full case.

## Your first minute

1. Select **Enter Festival**. Find the yellow player marker and head to the green headphones in the upper left.
2. When **E · Enter Pulse** appears, press **E**. Inside, walk up to **DJ Pulse** and press **E** again to start the pre-test.
3. On touch screens, tap the building, then the DJ. The same destinations are available as buttons.
4. Ask **DJ Nova** in the plaza for a tutorial. For a presentation, try the unscored **Quick demo**. For a measured session, take the pre-test before trying the demo.

| Approach a venue | Meet DJ Pulse |
| :---: | :---: |
| ![Entry prompt at Pulse](docs/images/door.jpg) | ![DJ prompt for the pre-test](docs/images/dj.jpg) |

## The eight venues

Finish Pulse and Lotus first. Explore the five investigations in any order, then return to Encore.

| Venue | Assignment | What to look for |
| --- | --- | --- |
| 01 · Pulse | Baseline questions | Record your starting judgment. |
| 02 · Lotus | Briefing and case records | Separate a planned activity from one that happened. |
| 03 · Solar | Match records to goals | Link each decision to a goal. |
| 04 · Glacier | Check an interview | Compare a person's claim with independent records. |
| 05 · Ember | Rate goals | Request evidence and compare your selection with the expert answer. |
| 06 · Canopy | Combine ratings | Check completeness before applying the rating rules. |
| 07 · Orbit | Choose two improvements | Run a crowd surge and change one safeguard at a time. |
| 08 · Encore | Post-test and debrief | Compare outcomes, review feedback and export your summary. |

![DJ Orbit performing under the stage lights](docs/images/orbit.jpg)

> Try Orbit twice. First enable the peak-load test alone. Then assign an owner and verify closure. Watch the queue and explain what changed.

### Controls

| Input | Action |
| --- | --- |
| **W A S D** or arrow keys | Walk in the plaza and inside a venue |
| **Shift** while moving | Run |
| **E** | Use the nearby entrance, stage DJ, crew member or exit |
| **1–8** in the plaza | Walk to a venue |
| **?** in the plaza | Visit DJ Nova |
| **Esc** | Close a dialog, return to the room or leave the venue |
| **Map** | Return directly to the plaza |
| Tap or click | Walk to a destination and interact |

Stage lights and effects are on as soon as you enter. Reduced motion keeps the lighting still. The menu includes reduced motion, volume, fullscreen and a stage directory. The case timer starts at the Lotus briefing and allows overtime. Pre-test and post-test results are tracked separately from points.

## Run locally

Open [index.html](index.html) from a downloaded copy with the `assets/` and `src/` folders beside it. The game uses plain JavaScript, Canvas 2D, the Web Audio API and local fonts. No package installation is needed to play.

To produce a standalone file or run the browser checks, use Node.js 20+ and Chrome.

```sh
npm run build
npm ci
npm test
```

The build produces `RavePass.html` for offline sharing and `dist/` for static hosting. The [developer guide](docs/DEVELOPMENT.md) explains the source layout, tests, and GitHub Pages workflow.

## Privacy and attribution

Progress and choices stay in browser storage when available. Changing the site, file location or browser can start a new save. The summary contains scores, choices and timing. Save it before using **Start over** on a shared device.

The app has no account system, remote score database or analytics code. Static hosting may log ordinary web requests. The answer key travels with the client, so use the game for learning and self-assessment.

Built for **K1, K2 and K5** with evidence sorting as the main activity. Model editions, development credits, font licenses and reuse information are listed in [Credits](docs/CREDITS.md).
