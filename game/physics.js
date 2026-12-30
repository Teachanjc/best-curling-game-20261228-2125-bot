import { SHEET, STONE_R } from './state.js';

export const BASE_FRICTION = 95;
export const SWEEP_FRICTION = 52;
export const CURL_ACCEL = 7;
export const SWEEP_CURL_FACTOR = 0.3;

export function launchStone(stone, angle, speed, curl) {
  stone.vx = Math.cos(angle) * speed;
  stone.vy = Math.sin(angle) * speed;
  stone.curl = curl;
  stone.moving = true;
  stone.swept = 0;
}

export function simulatePath(x, y, angle, speed, curl, steps) {
  const pts = [];
  let px = x;
  let py = y;
  let vx = Math.cos(angle) * speed;
  let vy = Math.sin(angle) * speed;
  const dt = 1 / 60;
  for (let i = 0; i < steps; i++) {
    const sp = Math.hypot(vx, vy);
    if (sp < 1) break;
    const nx = -vy / sp;
    const ny = vx / sp;
    vx += nx * CURL_ACCEL * curl * dt;
    vy += ny * CURL_ACCEL * curl * dt;
    const sp2 = Math.hypot(vx, vy);
    const dec = BASE_FRICTION * dt;
    const ns = Math.max(0, sp2 - dec);
    vx = (vx / sp2) * ns;
    vy = (vy / sp2) * ns;
    px += vx * dt;
    py += vy * dt;
    pts.push({ x: px, y: py });
  }
  return pts;
}

export function stepStones(state, dt) {
  const stones = state.stones;
  let anyMoving = false;
  for (const s of stones) {
    if (!s.moving) continue;
    const sp = Math.hypot(s.vx, s.vy);
    if (sp < 2) {
      s.vx = 0;
      s.vy = 0;
      s.moving = false;
      continue;
    }
    anyMoving = true;
    const nx = -s.vy / sp;
    const ny = s.vx / sp;
    const curlFactor = state.sweeping ? SWEEP_CURL_FACTOR : 1;
    s.vx += nx * CURL_ACCEL * s.curl * curlFactor * dt;
    s.vy += ny * CURL_ACCEL * s.curl * curlFactor * dt;
    const sp2 = Math.hypot(s.vx, s.vy);
    const friction = state.sweeping ? SWEEP_FRICTION : BASE_FRICTION;
    const ns = Math.max(0, sp2 - friction * dt);
    s.vx = (s.vx / sp2) * ns;
    s.vy = (s.vy / sp2) * ns;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.trail.push({ x: s.x, y: s.y });
    if (s.trail.length > 220) s.trail.shift();
    if (state.sweeping) {
      s.swept += sp * dt;
      state.brush.push({ x: s.x, y: s.y, t: 0 });
      if (state.brush.length > 500) state.brush.splice(0, state.brush.length - 500);
    }
  }
  for (const b of state.brush) b.t += dt;
  state.brush = state.brush.filter((b) => b.t < 6);
  resolveCollisions(state);
  removeDead(state);
  return anyMoving;
}

export function resolveCollisions(state) {
  const stones = state.stones;
  for (let i = 0; i < stones.length; i++) {
    for (let j = i + 1; j < stones.length; j++) {
      const a = stones[i];
      const b = stones[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      const min = STONE_R * 2;
      if (dist >= min || dist === 0) continue;
      const nx = dx / dist;
      const ny = dy / dist;
      const overlap = (min - dist) / 2;
      a.x -= nx * overlap;
      a.y -= ny * overlap;
      b.x += nx * overlap;
      b.y += ny * overlap;
      const rvx = b.vx - a.vx;
      const rvy = b.vy - a.vy;
      const rel = rvx * nx + rvy * ny;
      if (rel >= 0) continue;
      const impulse = -rel;
      a.vx -= impulse * nx;
      a.vy -= impulse * ny;
      b.vx += impulse * nx;
      b.vy += impulse * ny;
      a.moving = Math.hypot(a.vx, a.vy) > 2;
      b.moving = Math.hypot(b.vx, b.vy) > 2;
      const impact = Math.abs(rel);
      if (impact > 40) {
        state.lastImpact = impact;
        state.impactAt = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      }
    }
  }
}

export function removeDead(state) {
  const kept = [];
  for (const s of state.stones) {
    let dead = false;
    let reason = '';
    if (s.x - STONE_R < SHEET.x0 || s.x + STONE_R > SHEET.x1) {
      dead = true;
      reason = 'out the side';
    }
    if (s.y - STONE_R < SHEET.backY - 14) {
      dead = true;
      reason = 'over the back line';
    }
    if (!s.moving && s.y > SHEET.hogY && !s.counted) {
      dead = true;
      reason = 'hogged';
    }
    if (dead) {
      state.shotLog.push(`${s.team} stone removed: ${reason}`);
    } else {
      kept.push(s);
    }
  }
  state.stones = kept;
}

export function allStopped(state) {
  return !state.stones.some((s) => s.moving);
}

export function speedForDistance(dist) {
  return Math.sqrt(2 * BASE_FRICTION * dist) + 12;
}
