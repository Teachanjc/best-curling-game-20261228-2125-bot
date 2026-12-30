import { SHEET, STONE_R, TEAM, ENDS_TOTAL } from './state.js';

export const BUTTONS = {
  start: { x: 490, y: 470, w: 300, h: 64 },
  again: { x: 490, y: 500, w: 300, h: 64 },
  nextEnd: { x: 490, y: 470, w: 300, h: 64 },
  curlLeft: { x: 880, y: 324, w: 130, h: 52 },
  curlRight: { x: 1030, y: 324, w: 130, h: 52 },
  pause: { x: 880, y: 388, w: 130, h: 52 },
  restart: { x: 1030, y: 388, w: 130, h: 52 },
  sound: { x: 880, y: 460, w: 280, h: 52 },
};

let speckle = null;

function makeSpeckle() {
  const c = document.createElement('canvas');
  c.width = 340;
  c.height = 672;
  const g = c.getContext('2d');
  for (let i = 0; i < 2600; i++) {
    const x = Math.random() * 340;
    const y = Math.random() * 672;
    const a = Math.random() * 0.05;
    g.fillStyle = Math.random() < 0.5 ? `rgba(255,255,255,${a})` : `rgba(120,170,200,${a})`;
    g.fillRect(x, y, 1.6, 1.6);
  }
  for (let i = 0; i < 40; i++) {
    const x = Math.random() * 340;
    const y = Math.random() * 672;
    g.strokeStyle = 'rgba(255,255,255,0.05)';
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + (Math.random() * 40 - 20), y + (Math.random() * 8 - 4));
    g.stroke();
  }
  return c;
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function drawPanel(g, x, y, w, h, title) {
  g.fillStyle = 'rgba(16, 34, 48, 0.92)';
  roundRect(g, x, y, w, h, 14);
  g.fill();
  g.strokeStyle = 'rgba(120, 190, 230, 0.25)';
  g.lineWidth = 1.5;
  g.stroke();
  if (title) {
    g.fillStyle = '#9fd4ef';
    g.font = 'bold 15px system-ui, sans-serif';
    g.textAlign = 'left';
    g.textBaseline = 'alphabetic';
    g.fillText(title, x + 18, y + 30);
    g.strokeStyle = 'rgba(120, 190, 230, 0.25)';
    g.beginPath();
    g.moveTo(x + 18, y + 40);
    g.lineTo(x + w - 18, y + 40);
    g.stroke();
  }
}

function drawStone(g, s) {
  const t = TEAM[s.team];
  g.save();
  g.translate(s.x, s.y);
  g.fillStyle = 'rgba(0,0,0,0.35)';
  g.beginPath();
  g.ellipse(2, 3, STONE_R, STONE_R * 0.92, 0, 0, Math.PI * 2);
  g.fill();
  const grad = g.createRadialGradient(-5, -6, 2, 0, 0, STONE_R);
  grad.addColorStop(0, '#8a929c');
  grad.addColorStop(0.55, '#5b636d');
  grad.addColorStop(1, '#33383f');
  g.fillStyle = grad;
  g.beginPath();
  g.arc(0, 0, STONE_R, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.35)';
  g.lineWidth = 1;
  g.beginPath();
  g.arc(0, 0, STONE_R - 3.5, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = t.color;
  g.lineWidth = 4.5;
  g.beginPath();
  g.arc(0, 0, STONE_R - 1.5, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = t.handle;
  g.lineWidth = 5;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-8, 0);
  g.lineTo(8, 0);
  g.stroke();
  g.fillStyle = t.dark;
  g.beginPath();
  g.arc(-8, 0, 3, 0, Math.PI * 2);
  g.arc(8, 0, 3, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

function drawSheet(g, state) {
  if (!speckle) speckle = makeSpeckle();
  const ice = g.createLinearGradient(SHEET.x0, 0, SHEET.x1, 0);
  ice.addColorStop(0, '#cfe8f2');
  ice.addColorStop(0.5, '#e8f5fb');
  ice.addColorStop(1, '#cfe8f2');
  g.fillStyle = ice;
  g.fillRect(SHEET.x0, SHEET.y0, SHEET.x1 - SHEET.x0, SHEET.y1 - SHEET.y0);
  g.drawImage(speckle, SHEET.x0, SHEET.y0);
  g.strokeStyle = '#1c4a6b';
  g.lineWidth = 3;
  g.strokeRect(SHEET.x0, SHEET.y0, SHEET.x1 - SHEET.x0, SHEET.y1 - SHEET.y0);
  g.strokeStyle = 'rgba(28,74,107,0.5)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(SHEET.x0 + 8, SHEET.y0);
  g.lineTo(SHEET.x0 + 8, SHEET.y1);
  g.moveTo(SHEET.x1 - 8, SHEET.y0);
  g.lineTo(SHEET.x1 - 8, SHEET.y1);
  g.stroke();
  g.strokeStyle = '#c22a2a';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(SHEET.x0, SHEET.backY);
  g.lineTo(SHEET.x1, SHEET.backY);
  g.moveTo(SHEET.x0, SHEET.houseY);
  g.lineTo(SHEET.x1, SHEET.houseY);
  g.stroke();
  g.strokeStyle = '#c22a2a';
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(SHEET.x0, SHEET.hogY);
  g.lineTo(SHEET.x1, SHEET.hogY);
  g.stroke();
  const rings = [
    { r: SHEET.outerR, c: '#d6262e' },
    { r: SHEET.midR, c: '#f4f7f9' },
    { r: SHEET.innerR, c: '#2456c8' },
    { r: SHEET.buttonR, c: '#f4f7f9' },
  ];
  for (const ring of rings) {
    g.fillStyle = ring.c;
    g.beginPath();
    g.arc(SHEET.cx, SHEET.houseY, ring.r, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(20,40,60,0.25)';
    g.lineWidth = 1;
    g.stroke();
  }
  g.fillStyle = '#1c1c1c';
  g.fillRect(SHEET.cx - 5, SHEET.hackY - 4, 10, 26);
  g.fillRect(SHEET.cx - 26, SHEET.hackY + 8, 12, 20);
  g.fillRect(SHEET.cx + 14, SHEET.hackY + 8, 12, 20);
  g.fillStyle = '#7a1d1d';
  g.font = 'bold 13px system-ui, sans-serif';
  g.textAlign = 'center';
  g.fillText('HOG LINE', SHEET.cx, SHEET.hogY - 10);
  g.fillText('BACK LINE', SHEET.cx, SHEET.backY - 8);
  for (const b of state.brush) {
    const alpha = Math.max(0, 0.35 * (1 - b.t / 6));
    g.strokeStyle = `rgba(255,255,255,${alpha})`;
    g.lineWidth = 9;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(b.x - 14, b.y);
    g.lineTo(b.x + 14, b.y);
    g.stroke();
    g.strokeStyle = `rgba(180,220,240,${alpha * 0.7})`;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(b.x - 10, b.y + 4);
    g.lineTo(b.x + 10, b.y + 4);
    g.stroke();
  }
}

function drawTrails(g, state) {
  for (const s of state.stones) {
    if (!s.moving || s.trail.length < 2) continue;
    g.strokeStyle = s.team === 'red' ? 'rgba(214,38,46,0.35)' : 'rgba(242,183,5,0.45)';
    g.lineWidth = 2;
    g.setLineDash([2, 7]);
    g.beginPath();
    g.moveTo(s.trail[0].x, s.trail[0].y);
    for (const p of s.trail) g.lineTo(p.x, p.y);
    g.stroke();
    g.setLineDash([]);
  }
}

function drawAim(g, state, view) {
  if (!view.aim || state.phase !== 'play') return;
  const a = view.aim;
  const pts = a.path;
  g.strokeStyle = 'rgba(20,60,90,0.55)';
  g.lineWidth = 2;
  g.setLineDash([6, 6]);
  g.beginPath();
  g.moveTo(SHEET.cx, SHEET.hackY);
  for (const p of pts) g.lineTo(p.x, p.y);
  g.stroke();
  g.setLineDash([]);
  if (pts.length > 0) {
    const last = pts[pts.length - 1];
    g.strokeStyle = 'rgba(20,60,90,0.8)';
    g.beginPath();
    g.arc(last.x, last.y, STONE_R, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = 'rgba(20,60,90,0.8)';
    g.font = 'bold 12px system-ui, sans-serif';
    g.textAlign = 'center';
    const labelX = Math.max(SHEET.x0 + 55, Math.min(SHEET.x1 - 55, last.x));
    g.fillText(a.kind, labelX, last.y - STONE_R - 6);
  }
  const px = 880;
  const py = 560;
  g.fillStyle = 'rgba(16,34,48,0.92)';
  roundRect(g, px, py, 280, 86, 12);
  g.fill();
  g.fillStyle = '#9fd4ef';
  g.font = 'bold 14px system-ui, sans-serif';
  g.textAlign = 'left';
  g.fillText('POWER', px + 16, py + 24);
  g.fillStyle = '#0a1824';
  roundRect(g, px + 16, py + 36, 248, 18, 9);
  g.fill();
  const pw = 248 * a.power;
  const pgrad = g.createLinearGradient(px + 16, 0, px + 264, 0);
  pgrad.addColorStop(0, '#37c978');
  pgrad.addColorStop(0.6, '#f2b705');
  pgrad.addColorStop(1, '#d6262e');
  g.fillStyle = pgrad;
  if (pw > 2) {
    roundRect(g, px + 16, py + 36, pw, 18, 9);
    g.fill();
  }
  g.fillStyle = '#eaf6fd';
  g.font = 'bold 13px system-ui, sans-serif';
  g.textAlign = 'right';
  g.fillText(`${Math.round(a.power * 100)}%  ${a.kind}`, px + 264, py + 24);
}

function drawStoneDots(g, x, y, count, team, size) {
  const t = TEAM[team];
  for (let i = 0; i < count; i++) {
    const cx = x + (i % 8) * (size * 2 + 6);
    const cy = y + Math.floor(i / 8) * (size * 2 + 6);
    g.fillStyle = '#5b636d';
    g.beginPath();
    g.arc(cx, cy, size, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = t.color;
    g.lineWidth = 3;
    g.stroke();
  }
}

function drawScoreboard(g, state) {
  drawPanel(g, 24, 24, 420, 360, 'SCOREBOARD');
  g.fillStyle = '#eaf6fd';
  g.font = 'bold 30px system-ui, sans-serif';
  g.textAlign = 'left';
  g.fillText('HOUSE OF STONES', 42, 92);
  g.font = '16px system-ui, sans-serif';
  g.fillStyle = '#9fd4ef';
  g.fillText('Top-down curling  ·  4 ends  ·  You are RED', 42, 116);
  g.fillStyle = '#eaf6fd';
  g.font = 'bold 20px system-ui, sans-serif';
  g.fillText(`END  ${state.end} / ${ENDS_TOTAL}`, 42, 158);
  const hammerTeam = TEAM[state.hammer];
  g.fillStyle = hammerTeam.color;
  g.beginPath();
  g.arc(330, 150, 9, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#eaf6fd';
  g.font = 'bold 16px system-ui, sans-serif';
  g.textAlign = 'left';
  g.fillText(`HAMMER: ${hammerTeam.name}`, 348, 156);
  g.textAlign = 'left';
  const rows = [
    { team: 'red', y: 196 },
    { team: 'yellow', y: 240 },
  ];
  for (const row of rows) {
    const t = TEAM[row.team];
    g.fillStyle = t.color;
    g.beginPath();
    g.arc(52, row.y - 6, 11, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#eaf6fd';
    g.font = 'bold 20px system-ui, sans-serif';
    g.fillText(t.name, 72, row.y);
    g.font = '13px system-ui, sans-serif';
    g.fillStyle = '#9fd4ef';
    g.fillText(t.label, 172, row.y);
    g.font = 'bold 34px system-ui, sans-serif';
    g.fillStyle = '#ffffff';
    g.textAlign = 'right';
    g.fillText(String(state.scores[row.team]), 420, row.y + 2);
    g.textAlign = 'left';
  }
  g.fillStyle = '#9fd4ef';
  g.font = '15px system-ui, sans-serif';
  g.fillText('Stones left this end', 42, 286);
  drawStoneDots(g, 220, 268, state.throwsLeft.red, 'red', 8);
  drawStoneDots(g, 220, 294, state.throwsLeft.yellow, 'yellow', 8);
  g.fillStyle = '#eaf6fd';
  g.font = 'bold 16px system-ui, sans-serif';
  let turnText = '';
  if (state.phase === 'play') {
    turnText = state.turn === 'red' ? 'YOUR THROW — drag from the stone' : 'AI is thinking…';
  } else if (state.phase === 'sliding') {
    turnText = state.sweeping ? 'SWEEPING! Keep holding!' : 'Stone sliding — hold mouse / SPACE to sweep';
  } else if (state.phase === 'endScore') {
    turnText = 'End over — see the sheet';
  } else if (state.phase === 'over') {
    turnText = state.winner === 'red' ? 'You win the match!' : state.winner === 'yellow' ? 'AI wins the match.' : 'A tied match!';
  }
  g.fillText(turnText, 42, 330);
  if (state.message && Date.now() < state.messageUntil) {
    g.fillStyle = '#ffd94d';
    g.font = 'bold 15px system-ui, sans-serif';
    g.fillText(state.message, 42, 358);
  }
}

function drawControls(g, state, view) {
  drawPanel(g, 856, 24, 400, 240, 'HOW TO PLAY');
  const lines = [
    'Drag from the stone at the hack,',
    'pull back and release to throw.',
    'Longer pull = harder throw.',
    'Hold mouse or SPACE while the',
    'stone slides to sweep: it goes',
    'further and straighter.',
    'Q / E or the buttons set the curl.',
    'R restarts, P pauses.',
  ];
  g.fillStyle = '#d7ecf7';
  g.font = '15px system-ui, sans-serif';
  g.textAlign = 'left';
  lines.forEach((line, i) => g.fillText(line, 874, 78 + i * 20));
  drawPanel(g, 856, 280, 400, 176, 'CURL & GAME');
  const btn = (b, label, active) => {
    g.fillStyle = active ? '#f2b705' : '#1d4258';
    roundRect(g, b.x, b.y, b.w, b.h, 10);
    g.fill();
    g.strokeStyle = 'rgba(120,190,230,0.4)';
    g.stroke();
    g.fillStyle = active ? '#101c26' : '#eaf6fd';
    g.font = 'bold 15px system-ui, sans-serif';
    g.textAlign = 'center';
    g.fillText(label, b.x + b.w / 2, b.y + 33);
  };
  btn(BUTTONS.curlLeft, 'CURL ◀ LEFT', state.curl === -1);
  btn(BUTTONS.curlRight, 'CURL RIGHT ▶', state.curl === 1);
  btn(BUTTONS.pause, state.paused ? 'RESUME (P)' : 'PAUSE (P)', false);
  btn(BUTTONS.restart, 'RESTART (R)', false);
  btn(BUTTONS.sound, view.soundOn ? 'SOUND: ON' : 'SOUND: OFF', false);
  if (state.sweeping) {
    g.fillStyle = '#ffd94d';
    g.font = 'bold 22px system-ui, sans-serif';
    g.textAlign = 'center';
    g.fillText('SWEEPING!', 1056, 540);
  }
  if (state.phase === 'sliding') {
    g.fillStyle = '#9fd4ef';
    g.font = '15px system-ui, sans-serif';
    g.textAlign = 'center';
    g.fillText('Hold mouse or SPACE to sweep', 1056, 566);
  }
}

function drawOverlay(g, state) {
  g.fillStyle = 'rgba(8, 18, 28, 0.72)';
  g.fillRect(0, 0, 1280, 720);
  if (state.phase === 'title') {
    g.fillStyle = '#ffffff';
    g.font = 'bold 64px system-ui, sans-serif';
    g.textAlign = 'center';
    g.fillText('HOUSE OF STONES', 640, 190);
    g.fillStyle = '#f2b705';
    g.font = 'bold 30px system-ui, sans-serif';
    g.fillText('A TOP-DOWN CURLING GAME', 640, 240);
    g.fillStyle = '#d7ecf7';
    g.font = '19px system-ui, sans-serif';
    g.fillText('You are RED. The AI is YELLOW. Four ends, eight stones each.', 640, 300);
    g.fillText('Draw to the button, guard your stones, or blast theirs out.', 640, 332);
    g.fillText('Drag from the stone to throw. Hold mouse or SPACE to sweep.', 640, 364);
    g.fillText('Sweeping makes the stone run further and straighter.', 640, 396);
    const b = BUTTONS.start;
    g.fillStyle = '#d6262e';
    roundRect(g, b.x, b.y, b.w, b.h, 12);
    g.fill();
    g.fillStyle = '#ffffff';
    g.font = 'bold 26px system-ui, sans-serif';
    g.fillText('START MATCH', 640, b.y + 42);
    g.fillStyle = '#9fd4ef';
    g.font = '15px system-ui, sans-serif';
    g.fillText('R restarts any time  ·  P pauses  ·  Q / E set the curl', 640, 580);
  } else if (state.phase === 'endScore') {
    const s = state.lastScore;
    g.fillStyle = '#ffffff';
    g.font = 'bold 52px system-ui, sans-serif';
    g.textAlign = 'center';
    g.fillText(`END ${state.end} COMPLETE`, 640, 180);
    if (s && s.team) {
      g.fillStyle = TEAM[s.team].color;
      g.font = 'bold 34px system-ui, sans-serif';
      g.fillText(`${TEAM[s.team].name} takes ${s.points} point${s.points > 1 ? 's' : ''}`, 640, 250);
    } else {
      g.fillStyle = '#d7ecf7';
      g.font = 'bold 34px system-ui, sans-serif';
      g.fillText('Blank end — nobody scores', 640, 250);
    }
    g.fillStyle = '#eaf6fd';
    g.font = 'bold 26px system-ui, sans-serif';
    g.fillText(`RED ${state.scores.red}  —  ${state.scores.yellow} YELLOW`, 640, 320);
    if (s && s.team) {
      g.fillStyle = '#9fd4ef';
      g.font = '18px system-ui, sans-serif';
      const loser = s.team === 'red' ? 'yellow' : 'red';
      g.fillText(`${TEAM[loser].name} takes the hammer next end`, 640, 360);
    }
    const b = BUTTONS.nextEnd;
    g.fillStyle = '#d6262e';
    roundRect(g, b.x, b.y, b.w, b.h, 12);
    g.fill();
    g.fillStyle = '#ffffff';
    g.font = 'bold 24px system-ui, sans-serif';
    g.fillText(state.end >= ENDS_TOTAL ? 'SEE FINAL RESULT' : 'START NEXT END', 640, b.y + 40);
  } else if (state.phase === 'over') {
    g.fillStyle = '#ffffff';
    g.font = 'bold 56px system-ui, sans-serif';
    g.textAlign = 'center';
    if (state.winner === 'red') g.fillText('YOU WIN!', 640, 190);
    else if (state.winner === 'yellow') g.fillText('AI WINS', 640, 190);
    else g.fillText('A TIE!', 640, 190);
    g.fillStyle = '#eaf6fd';
    g.font = 'bold 34px system-ui, sans-serif';
    g.fillText(`FINAL SCORE   RED ${state.scores.red}  —  ${state.scores.yellow} YELLOW`, 640, 270);
    g.fillStyle = '#9fd4ef';
    g.font = '18px system-ui, sans-serif';
    g.fillText('Four ends of draws, guards and takeouts. Thanks for playing!', 640, 320);
    const b = BUTTONS.again;
    g.fillStyle = '#d6262e';
    roundRect(g, b.x, b.y, b.w, b.h, 12);
    g.fill();
    g.fillStyle = '#ffffff';
    g.font = 'bold 24px system-ui, sans-serif';
    g.fillText('PLAY AGAIN', 640, b.y + 41);
  }
}

function drawPaused(g) {
  g.fillStyle = 'rgba(8, 18, 28, 0.6)';
  g.fillRect(0, 0, 1280, 720);
  g.fillStyle = '#ffffff';
  g.font = 'bold 48px system-ui, sans-serif';
  g.textAlign = 'center';
  g.fillText('PAUSED', 640, 350);
  g.fillStyle = '#9fd4ef';
  g.font = '18px system-ui, sans-serif';
  g.fillText('Press P to resume', 640, 390);
}

export function drawScene(g, state, view) {
  g.clearRect(0, 0, 1280, 720);
  const bg = g.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#16242f');
  bg.addColorStop(1, '#0d1822');
  g.fillStyle = bg;
  g.fillRect(0, 0, 1280, 720);
  g.fillStyle = '#233845';
  g.fillRect(SHEET.x0 - 16, SHEET.y0 - 12, SHEET.x1 - SHEET.x0 + 32, SHEET.y1 - SHEET.y0 + 24);
  drawSheet(g, state);
  drawTrails(g, state);
  for (const s of state.stones) drawStone(g, s);
  if (state.phase === 'play' && state.turn === 'red' && !state.moving) {
    g.strokeStyle = 'rgba(255,255,255,0.7)';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(SHEET.cx, SHEET.hackY, STONE_R + 8, 0, Math.PI * 2);
    g.stroke();
  }
  drawAim(g, state, view);
  drawScoreboard(g, state);
  drawControls(g, state, view);
  if (state.phase === 'title' || state.phase === 'endScore' || state.phase === 'over') {
    drawOverlay(g, state);
  }
  if (state.paused && state.phase !== 'title') drawPaused(g);
}
