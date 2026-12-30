export const SHEET = {
  x0: 470,
  x1: 810,
  y0: 24,
  y1: 696,
  cx: 640,
  houseY: 140,
  hogY: 500,
  backY: 76,
  hackY: 655,
  outerR: 74,
  midR: 50,
  innerR: 26,
  buttonR: 11,
};

export const STONE_R = 15;
export const ENDS_TOTAL = 4;
export const STONES_PER_END = 8;

export const TEAM = {
  red: { name: 'RED', color: '#d6262e', dark: '#8f141b', handle: '#ff5a5a', label: 'YOU' },
  yellow: { name: 'YELLOW', color: '#f2b705', dark: '#a67c00', handle: '#ffd94d', label: 'AI' },
};

export function freshState() {
  return {
    phase: 'title',
    end: 1,
    scores: { red: 0, yellow: 0 },
    hammer: 'red',
    stones: [],
    turn: 'red',
    throwsLeft: { red: STONES_PER_END, yellow: STONES_PER_END },
    moving: null,
    aim: null,
    sweeping: false,
    curl: 1,
    brush: [],
    trails: [],
    message: '',
    messageUntil: 0,
    lastScore: null,
    winner: null,
    paused: false,
    throwCount: 0,
    aiTimer: 0,
    shotLog: [],
  };
}

export function nextThrower(state) {
  const redLeft = state.throwsLeft.red;
  const yellowLeft = state.throwsLeft.yellow;
  if (redLeft === 0 && yellowLeft === 0) return null;
  if (state.hammer === 'red') {
    if (redLeft === yellowLeft) return 'yellow';
    return redLeft > yellowLeft ? 'red' : 'yellow';
  }
  if (redLeft === yellowLeft) return 'red';
  return yellowLeft > redLeft ? 'yellow' : 'red';
}

export function stonesInHouse(state) {
  return state.stones.filter((s) => {
    const dx = s.x - SHEET.cx;
    const dy = s.y - SHEET.houseY;
    return Math.hypot(dx, dy) <= SHEET.outerR + STONE_R;
  });
}

export function scoreEnd(state) {
  const inHouse = stonesInHouse(state).map((s) => {
    const dx = s.x - SHEET.cx;
    const dy = s.y - SHEET.houseY;
    return { team: s.team, dist: Math.hypot(dx, dy) };
  }).sort((a, b) => a.dist - b.dist);
  if (inHouse.length === 0) return { team: null, points: 0, detail: [] };
  const winTeam = inHouse[0].team;
  const oppBest = inHouse.find((s) => s.team !== winTeam);
  const limit = oppBest ? oppBest.dist : Infinity;
  const winners = inHouse.filter((s) => s.team === winTeam && s.dist < limit);
  return { team: winTeam, points: winners.length, detail: inHouse };
}

export function teamOf(stone) {
  return stone.team;
}
