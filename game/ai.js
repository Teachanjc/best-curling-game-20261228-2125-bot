import { SHEET, STONE_R } from './state.js';
import { speedForDistance } from './physics.js';

export function chooseShot(state) {
  const cx = SHEET.cx;
  const hy = SHEET.houseY;
  const rand = (n) => (Math.random() * 2 - 1) * n;
  const inHouse = state.stones.filter((s) => {
    return Math.hypot(s.x - cx, s.y - hy) <= SHEET.outerR + STONE_R;
  });
  const opp = inHouse.filter((s) => s.team === 'red');
  const mine = inHouse.filter((s) => s.team === 'yellow');
  const oppBest = opp.slice().sort((a, b) => {
    return Math.hypot(a.x - cx, a.y - hy) - Math.hypot(b.x - cx, b.y - hy);
  })[0];
  const myBest = mine.slice().sort((a, b) => {
    return Math.hypot(a.x - cx, a.y - hy) - Math.hypot(b.x - cx, b.y - hy);
  })[0];
  const myBestDist = myBest ? Math.hypot(myBest.x - cx, myBest.y - hy) : Infinity;
  const oppBestDist = oppBest ? Math.hypot(oppBest.x - cx, oppBest.y - hy) : Infinity;
  const throwsLeft = state.throwsLeft.yellow + state.throwsLeft.red;
  let targetX = cx + rand(10);
  let targetY = hy + rand(10);
  let power = 1;
  let kind = 'draw';
  if (oppBest && oppBestDist < myBestDist && throwsLeft <= 6) {
    targetX = oppBest.x + rand(8);
    targetY = oppBest.y + rand(8);
    power = 1.35;
    kind = 'takeout';
  } else if (oppBest && myBestDist < oppBestDist && mine.length >= 2) {
    targetX = cx + rand(26);
    targetY = hy - 14 + rand(16);
    power = 1;
    kind = 'guard';
  } else if (state.throwsLeft.yellow <= 2 && oppBest) {
    targetX = oppBest.x + rand(8);
    targetY = oppBest.y + rand(8);
    power = 1.3;
    kind = 'takeout';
  }
  const startX = SHEET.cx;
  const startY = SHEET.hackY;
  const dx = targetX - startX;
  const dy = targetY - startY;
  const dist = Math.hypot(dx, dy);
  const angle = Math.atan2(dy, dx);
  const base = speedForDistance(dist);
  const speed = base * power;
  const curl = Math.random() < 0.5 ? -1 : 1;
  return { angle, speed, curl, kind, targetX, targetY };
}

export function aiAimError() {
  return (Math.random() * 2 - 1) * 0.02;
}
