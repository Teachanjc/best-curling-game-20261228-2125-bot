import { SHEET, STONE_R, ENDS_TOTAL, STONES_PER_END, freshState, nextThrower, scoreEnd } from './state.js';
import { launchStone, stepStones, allStopped, simulatePath, speedForDistance } from './physics.js';
import { chooseShot, aiAimError } from './ai.js';
import { drawScene, BUTTONS } from './render.js';
import { ensureAudio, playClick, playThud, playCheer, startSlide, setSlideLevel, stopSlide, startSweepNoise, stopSweepNoise } from './audio.js';

const canvas = document.getElementById('game');
const g = canvas.getContext('2d');
const state = freshState();
const view = { aim: null, soundOn: true };
let drag = null;
let sweepNodes = null;
let lastImpact = 0;
let lastTime = performance.now();

function toGame(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - r.left) * (1280 / r.width),
    y: (e.clientY - r.top) * (720 / r.height),
  };
}

function inside(p, b) {
  return p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
}

function setMessage(text, ms) {
  state.message = text;
  state.messageUntil = Date.now() + (ms || 2600);
}

function newStone(team) {
  return {
    team,
    x: SHEET.cx,
    y: SHEET.hackY,
    vx: 0,
    vy: 0,
    curl: 1,
    moving: false,
    trail: [],
    swept: 0,
  };
}

function startEnd() {
  state.stones = [];
  state.brush = [];
  state.trails = [];
  state.throwsLeft = { red: STONES_PER_END, yellow: STONES_PER_END };
  state.turn = nextThrower(state) || 'red';
  state.phase = 'play';
  state.moving = null;
  state.aiTimer = 0;
  if (state.turn === 'yellow') scheduleAi();
}

function startMatch() {
  const keepScores = { red: 0, yellow: 0 };
  Object.assign(state, freshState());
  state.scores = keepScores;
  state.hammer = 'red';
  state.phase = 'play';
  state.turn = 'yellow';
  state.aiTimer = 1.2;
}

function finishEnd() {
  const result = scoreEnd(state);
  state.lastScore = result;
  if (result.team) {
    state.scores[result.team] += result.points;
    const loser = result.team === 'red' ? 'yellow' : 'red';
    state.hammer = loser;
    setMessage(`${result.team.toUpperCase()} scores ${result.points}`, 4000);
  } else {
    setMessage('Blank end', 4000);
  }
  if (state.end >= ENDS_TOTAL) {
    state.phase = 'endScore';
  } else {
    state.phase = 'endScore';
  }
  if (view.soundOn) playCheer();
}

function nextEnd() {
  if (state.end >= ENDS_TOTAL) {
    state.winner = state.scores.red > state.scores.yellow ? 'red' : state.scores.yellow > state.scores.red ? 'yellow' : null;
    state.phase = 'over';
    return;
  }
  state.end += 1;
  startEnd();
}

function throwStone(team, angle, speed, curl) {
  const stone = newStone(team);
  state.stones.push(stone);
  state.moving = stone;
  state.phase = 'sliding';
  state.throwsLeft[team] -= 1;
  state.throwCount += 1;
  launchStone(stone, angle, speed, curl);
  if (view.soundOn) {
    ensureAudio();
    startSlide();
  }
}

function scheduleAi() {
  state.aiTimer = 0.9 + Math.random() * 0.7;
}

function aiThrow() {
  const shot = chooseShot(state);
  const angle = shot.angle + aiAimError();
  throwStone('yellow', angle, shot.speed, shot.curl);
  setMessage(`AI plays a ${shot.kind}`, 2200);
}

function afterStoneStops() {
  stopSlide();
  if (sweepNodes) {
    stopSweepNoise(sweepNodes);
    sweepNodes = null;
  }
  state.sweeping = false;
  state.moving = null;
  state.phase = 'play';
  const next = nextThrower(state);
  if (!next) {
    finishEnd();
    return;
  }
  state.turn = next;
  if (next === 'yellow') scheduleAi();
}

function aimFromDrag() {
  const dx = SHEET.cx - drag.x;
  const dy = SHEET.hackY - drag.y;
  const pull = Math.hypot(dx, dy);
  if (pull < 12) return null;
  const angle = Math.atan2(dy, dx);
  const power = Math.min(1, pull / 100);
  const kind = power < 0.45 ? 'draw' : power < 0.75 ? 'guard weight' : 'takeout weight';
  const dist = 560;
  const speed = 60 + power * 430;
  const path = simulatePath(SHEET.cx, SHEET.hackY, angle, speed, state.curl, 400);
  return { angle, speed, power, kind, path };
}

function onPointerDown(e) {
  ensureAudio();
  const p = toGame(e);
  if (state.phase === 'title' && inside(p, BUTTONS.start)) {
    startMatch();
    return;
  }
  if (state.phase === 'endScore' && inside(p, BUTTONS.nextEnd)) {
    nextEnd();
    return;
  }
  if (state.phase === 'over' && inside(p, BUTTONS.again)) {
    startMatch();
    return;
  }
  if (inside(p, BUTTONS.curlLeft)) { state.curl = -1; return; }
  if (inside(p, BUTTONS.curlRight)) { state.curl = 1; return; }
  if (inside(p, BUTTONS.pause)) { state.paused = !state.paused; return; }
  if (inside(p, BUTTONS.restart)) { startMatch(); return; }
  if (inside(p, BUTTONS.sound)) { view.soundOn = !view.soundOn; return; }
  if (state.phase === 'sliding' && state.moving) {
    state.sweeping = true;
    if (view.soundOn && !sweepNodes) sweepNodes = startSweepNoise();
    return;
  }
  if (state.phase === 'play' && state.turn === 'red' && !state.paused) {
    const d = Math.hypot(p.x - SHEET.cx, p.y - SHEET.hackY);
    if (d < 60) {
      drag = { x: p.x, y: p.y };
    }
  }
}

function onPointerMove(e) {
  const p = toGame(e);
  if (drag) {
    drag.x = p.x;
    drag.y = p.y;
    view.aim = aimFromDrag();
  }
}

function onPointerUp(e) {
  if (state.sweeping) {
    state.sweeping = false;
    if (sweepNodes) {
      stopSweepNoise(sweepNodes);
      sweepNodes = null;
    }
  }
  if (drag) {
    const aim = aimFromDrag();
    drag = null;
    view.aim = null;
    if (aim && state.phase === 'play' && state.turn === 'red') {
      throwStone('red', aim.angle, aim.speed, state.curl);
    }
  }
}

function onKey(e) {
  if (e.code === 'Space') {
    e.preventDefault();
    if (state.phase === 'sliding' && state.moving) {
      state.sweeping = true;
      if (view.soundOn && !sweepNodes) sweepNodes = startSweepNoise();
    }
  }
  if (e.code === 'KeyQ') state.curl = -1;
  if (e.code === 'KeyE') state.curl = 1;
  if (e.code === 'KeyR') startMatch();
  if (e.code === 'KeyP') state.paused = !state.paused;
}

function onKeyUp(e) {
  if (e.code === 'Space') {
    state.sweeping = false;
    if (sweepNodes) {
      stopSweepNoise(sweepNodes);
      sweepNodes = null;
    }
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (!state.paused) {
    if (state.phase === 'sliding' && state.moving) {
      const wasMoving = state.moving.moving;
      stepStones(state, dt);
      const s = state.moving;
      if (s && !state.stones.includes(s)) {
        if (view.soundOn) playThud();
        afterStoneStops();
      } else if (s) {
        const sp = Math.hypot(s.vx, s.vy);
        setSlideLevel(Math.min(1, sp / 300));
        if (state.lastImpact && state.lastImpact !== lastImpact) {
          lastImpact = state.lastImpact;
          if (view.soundOn) playClick(state.lastImpact);
        }
        if (!s.moving && wasMoving) {
          if (view.soundOn) playThud();
          afterStoneStops();
        }
      }
    }
    if (state.phase === 'play' && state.turn === 'yellow' && state.aiTimer > 0) {
      state.aiTimer -= dt;
      if (state.aiTimer <= 0) aiThrow();
    }
    if (state.phase === 'sliding' && state.stones.length === 0) {
      afterStoneStops();
    }
  }
  drawScene(g, state, view);
  requestAnimationFrame(frame);
}

canvas.addEventListener('pointerdown', onPointerDown);
window.addEventListener('pointermove', onPointerMove);
window.addEventListener('pointerup', onPointerUp);
window.addEventListener('keydown', onKey);
window.addEventListener('keyup', onKeyUp);

window.__curling = {
  state,
  view,
  startMatch,
  startEnd,
  nextEnd,
  finishEnd,
  throwStone,
  placeStone(team, x, y) {
    const s = newStone(team);
    s.x = x;
    s.y = y;
    state.stones.push(s);
    return s;
  },
  setPhase(p) { state.phase = p; },
};

requestAnimationFrame(frame);
