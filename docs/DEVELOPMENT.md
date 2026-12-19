# Development and deployment

[Project overview](../README.md) · [Published game](https://berkantkoroglu.github.io/ravepass-festival-rescue/)

## Runtime

The root HTML file loads classic scripts in a fixed order. This keeps the downloaded game usable over `file://`. Do not convert the scripts to fetch local JSON without checking offline play. All media and font requests use relative paths.

| Path | Responsibility |
| --- | --- |
| `index.html` | Landmark elements, canvas layers, controls and initialization |
| `src/case.js` | Case records, rating key, test items, outcomes and references |
| `src/core.js` | Save data, scoring, goal ratings, actions and report export |
| `src/activities.js` | Tests, record handling, evidence sorting and queue rehearsal |
| `src/game.js` | Stage prerequisites, state transitions, dialogs and DJ tutorial |
| `src/plaza.js` | Input dispatch, routes, collision checks, sprites and animation loop |
| `src/venues.js` | Stage interiors, contextual prompts and DJ interactions |
| `src/audio.js` | Original synthesized soundtrack and feedback cues |
| `src/*.css` | Shared styles, festival layout and venue controls |
| `assets/` | Original game backgrounds, icon, local fonts and licenses |
| `scripts/release.mjs` | Content checks, dependency-free bundling and static export |
| `tests/journey.cjs` | End-to-end browser checks |

### Interaction model

The game moves through four modes. The gate opens the plaza (`map`). An unlocked entrance opens a venue (`room`). Only its stage DJ can start the corresponding activity (`task`). The debrief is a separate destination after Encore. A locked venue explains its prerequisite.

The plaza and rooms share a 1672 × 941 coordinate system. The two venue sheets each contain four backgrounds in reading order. Controls are HTML buttons above the canvas so they support focus and direct touch. A keyboard interaction checks the current position again at the moment E is pressed. The controller ignores movement keys in dialogs and text fields.

To adjust a room, edit its entry in `venues` and the corresponding entry in `stages`. Keep the spawn point outside the DJ and exit zones. Check the distances with both keyboard and pointer controls. Avoid revealing answers through pre-test tips.

### Checks

Install Node.js 20+ and Google Chrome. In a clean checkout run

```sh
npm ci
npm test
npm run build
```

The browser journeys exercise the default classroom session on desktop (100/120) and mobile (120/120), and the full case on desktop (270/290). They cover all eight rooms, locks, the follow-up, restoring a selection after reload, rating without typing, the gate rehearsal and summary export. The simulated clipboard leaves the system clipboard untouched.

The shortened route uses the original evidence and rating IDs. The mode selector uses `?mode=full` for the complete case. The two routes use separate storage keys. The full case can resume earlier version 3 saves.

Set `GAME_URL` to test a local HTTP build or another standalone file. `BROWSER_CHANNEL` defaults to `chrome`. Automated checks use isolated browser contexts and do not represent learner results.

The build requires only Node.js. It checks the number of goals, records and tests, then produces two ignored outputs.

- `dist/` contains the game, scripts, styles, assets and font licenses.
- `RavePass.html` embeds the same content in a single file.

## GitHub Pages

1. Push the repository to the `main` branch of a GitHub repository with Pages available.
2. In **Settings → Pages → Build and deployment**, choose **GitHub Actions** as the source.
3. In **Actions**, select **Publish RavePass** and run it on `main` if the first push preceded setup. Subsequent pushes to `main` trigger it automatically.
4. Use the URL from the `github-pages` environment. Verify the entrance, DJ and audio controls on the deployed page.

The [workflow](../.github/workflows/pages.yml) builds and uploads only `dist/`. GitHub describes the supported actions and permissions in [Using custom workflows with GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

The game stores progress locally for each browser origin. Players moving from a different host can export their summary there before starting a new run on GitHub Pages.

## Release checklist

- Test a fresh run and a resumed run. Check that E outside a hotspot cannot start an activity.
- Compare scoring changes with the case rationale, confirm all paired items and review expert feedback manually.
- Test the standalone HTML with the network disconnected.
- Keep signed declarations, pilot observations, personal details, tokens and deployment credentials out of the public tree.
- For a new release, update the version, screenshots and changelog together.
