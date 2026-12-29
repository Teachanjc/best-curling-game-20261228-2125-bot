[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/Teachanjc/best-curling-game-20261228-2125-bot/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/Teachanjc/best-curling-game-20261228-2125-bot/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

# House of Stones — a top-down curling game

You are RED. The AI is YELLOW. Four ends, eight stones each, one sheet seen
from above: the house, the hog line, the hack, and the hammer.

Drag from the stone at the hack, pull back and release to throw. Longer pull
means a harder throw: a soft draw to the button, a guard in front of the
house, or a full-weight takeout that blasts the other team's stone away.
Stones curl as they slide, and while a stone is sliding you can hold the
mouse or SPACE to sweep — sweeping carries the stone further and straighter,
and leaves a visible brush trail on the ice.

Every end is scored the standard way: only the team with the stone closest
to the button scores, one point for each of its stones closer than the
opponent's best. The team that loses an end takes the hammer for the next
one, so the last stone is always worth fighting for.

## Controls

- Mouse drag from the stone: aim and set the weight, release to throw
- Hold mouse / SPACE while sliding: sweep
- Q / E or the on-screen buttons: set the curl left or right
- R: restart the match, P: pause

## Files

- `game/index.html` — the page, loads the modules below, nothing else
- `game/main.js` — game loop, input, turns, ends and scoring flow
- `game/state.js` — sheet geometry, teams, state and standard scoring
- `game/physics.js` — sliding friction, curl, elastic collisions, hog and out rules
- `game/ai.js` — the AI: draws, guards and takeouts by the lie of the house
- `game/render.js` — the sheet, the house, stones, trails and scoreboard
- `game/audio.js` — synthesised sounds: slide, sweep, clicks and cheers
- `game/style.css` — page layout

No network requests: every file the game loads lives under `game/`.
