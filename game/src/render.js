// Gobble & Go — everything the player sees.
// One job: draw the world, Tom, the farmer, the HUD and every screen
// on the canvas. All art is drawn in code; there are no image files.

import {
  VIEW_WIDTH,
  VIEW_HEIGHT,
  GROUND_Y,
  HORIZON_Y,
  STAGES,
  ESCAPE_METERS,
  CONTROLS_TEXT,
  TURKEY_X,
} from './config.js';
import { farmerScreenX, farmerIsVisible } from './farmer.js';
import { stageNameForMeters } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCloud(ctx, x, y, scale) {
  ctx.fillStyle = 'rgba(255, 250, 235, 0.85)';
  ctx.beginPath();
  ctx.ellipse(x, y, 52 * scale, 22 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 34 * scale, y + 8 * scale, 34 * scale, 16 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 36 * scale, y + 8 * scale, 36 * scale, 17 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawTree(ctx, x, baseY, size, variant) {
  const trunkH = 52 * size;
  ctx.fillStyle = '#7a4a26';
  ctx.fillRect(x - 6 * size, baseY - trunkH, 12 * size, trunkH);
  const colors = ['#c96a2e', '#d98a2b', '#a85f2a'];
  ctx.fillStyle = colors[variant % 3];
  ctx.beginPath();
  ctx.arc(x, baseY - trunkH - 30 * size, 36 * size, 0, Math.PI * 2);
  ctx.arc(x - 32 * size, baseY - trunkH - 8 * size, 24 * size, 0, Math.PI * 2);
  ctx.arc(x + 32 * size, baseY - trunkH - 8 * size, 24 * size, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 220, 150, 0.35)';
  ctx.beginPath();
  ctx.arc(x - 10 * size, baseY - trunkH - 38 * size, 12 * size, 0, Math.PI * 2);
  ctx.fill();
}

function drawBush(ctx, x, baseY, size) {
  ctx.fillStyle = '#6d8a33';
  ctx.beginPath();
  ctx.arc(x, baseY - 14 * size, 26 * size, 0, Math.PI * 2);
  ctx.arc(x + 22 * size, baseY - 8 * size, 18 * size, 0, Math.PI * 2);
  ctx.arc(x - 22 * size, baseY - 8 * size, 18 * size, 0, Math.PI * 2);
  ctx.fill();
}

function drawBackground(ctx, game) {
  const stage = STAGES[game.stageIndex];
  const grad = ctx.createLinearGradient(0, 0, 0, HORIZON_Y + 120);
  grad.addColorStop(0, stage.skyTop);
  grad.addColorStop(1, stage.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_WIDTH, HORIZON_Y + 120);

  // Sun.
  ctx.fillStyle = '#ffe066';
  ctx.beginPath();
  ctx.arc(1080, 110, 50, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 224, 102, 0.30)';
  ctx.beginPath();
  ctx.arc(1080, 110, 76, 0, Math.PI * 2);
  ctx.fill();

  for (const c of game.world.clouds) drawCloud(ctx, c.x, c.y, c.scale);

  // Rolling hills.
  ctx.fillStyle = stage.grass;
  ctx.beginPath();
  ctx.moveTo(0, HORIZON_Y + 60);
  for (let x = 0; x <= VIEW_WIDTH; x += 40) {
    const y = HORIZON_Y + 34 + Math.sin((x + game.world.scrolledPx * 0.12) * 0.006) * 22;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW_WIDTH, HORIZON_Y + 120);
  ctx.lineTo(0, HORIZON_Y + 120);
  ctx.closePath();
  ctx.fill();

  // Distant barn silhouette in the barn stage, kitchen roof in the kitchen stage.
  if (game.stageIndex === 1) {
    ctx.fillStyle = '#8a3d24';
    ctx.fillRect(880, HORIZON_Y - 58, 220, 118);
    ctx.beginPath();
    ctx.moveTo(860, HORIZON_Y - 58);
    ctx.lineTo(990, HORIZON_Y - 128);
    ctx.lineTo(1120, HORIZON_Y - 58);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f6cf8e';
    ctx.fillRect(962, HORIZON_Y + 8, 56, 52);
  } else if (game.stageIndex === 2) {
    ctx.fillStyle = '#6d3a24';
    ctx.fillRect(820, HORIZON_Y - 40, 300, 100);
    ctx.fillStyle = '#f2b880';
    for (let i = 0; i < 4; i++) ctx.fillRect(850 + i * 70, HORIZON_Y - 18, 34, 44);
    ctx.fillStyle = '#8f8f8f';
    ctx.fillRect(900, HORIZON_Y - 92, 26, 56);
    ctx.fillRect(1060, HORIZON_Y - 92, 26, 56);
  }

  // Scenery.
  for (const s of game.world.scenery) {
    if (s.kind === 'tree') drawTree(ctx, s.x, GROUND_Y + 4, s.size, s.variant);
    else if (s.kind === 'bush') drawBush(ctx, s.x, GROUND_Y + 4, s.size);
    else if (s.kind === 'fencepost') {
      // A short stretch of farm fence: two posts, two rails.
      ctx.fillStyle = '#8a5a2e';
      ctx.fillRect(s.x - 34, GROUND_Y - 46, 9, 46);
      ctx.fillRect(s.x + 25, GROUND_Y - 46, 9, 46);
      ctx.fillStyle = '#a06a34';
      ctx.fillRect(s.x - 40, GROUND_Y - 42, 80, 7);
      ctx.fillRect(s.x - 40, GROUND_Y - 22, 80, 7);
    } else {
      ctx.fillStyle = '#e07840';
      ctx.beginPath();
      ctx.arc(s.x, GROUND_Y - 8, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd94d';
      ctx.beginPath();
      ctx.arc(s.x, GROUND_Y - 8, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, VIEW_HEIGHT - GROUND_Y);
  ctx.fillStyle = stage.groundDark;
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, 10);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, GROUND_Y - 8, VIEW_WIDTH, 10);
  // Subtle pebbles and dirt speckles on the ground.
  ctx.fillStyle = 'rgba(60, 35, 10, 0.16)';
  for (let x = 0; x < VIEW_WIDTH; x += 110) {
    const off = (x - (game.world.scrolledPx % 110) + 110) % 110;
    ctx.beginPath();
    ctx.ellipse(off + 30, GROUND_Y + 46, 14, 4, 0, 0, Math.PI * 2);
    ctx.ellipse(off + 70, GROUND_Y + 108, 18, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255, 220, 150, 0.10)';
  for (let x = 0; x < VIEW_WIDTH; x += 170) {
    const off = (x - (game.world.scrolledPx % 170) + 170) % 170;
    ctx.beginPath();
    ctx.ellipse(off + 90, GROUND_Y + 76, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFence(ctx, o) {
  ctx.fillStyle = '#8a5a2e';
  ctx.fillRect(o.x, o.y + 8, 8, o.height - 8);
  ctx.fillRect(o.x + o.width - 8, o.y + 8, 8, o.height - 8);
  ctx.fillRect(o.x - 8, o.y + 18, o.width + 16, 10);
  ctx.fillRect(o.x - 8, o.y + 52, o.width + 16, 10);
  ctx.fillStyle = '#a06a34';
  ctx.fillRect(o.x - 8, o.y, o.width + 16, 8);
}

function drawHaybale(ctx, o) {
  ctx.fillStyle = '#d9a83c';
  ctx.beginPath();
  ctx.ellipse(o.x + o.width / 2, o.y + o.height / 2, o.width / 2, o.height / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b5852a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(o.x + o.width / 2, o.y + o.height / 2, o.width / 2 - 12, o.height / 2 - 12, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(181,133,42,0.7)';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(o.x + o.width / 2 + i * 14, o.y + 10);
    ctx.lineTo(o.x + o.width / 2 + i * 18, o.y + o.height - 10);
    ctx.stroke();
  }
}

function drawPumpkin(ctx, o) {
  ctx.fillStyle = '#e07820';
  ctx.beginPath();
  ctx.ellipse(o.x + o.width / 2, o.y + o.height / 2 + 6, o.width / 2, o.height / 2 - 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c05f14';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.ellipse(o.x + o.width / 2 + i * 14, o.y + o.height / 2 + 6, 12, o.height / 2 - 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#5d7a2e';
  ctx.fillRect(o.x + o.width / 2 - 4, o.y - 4, 8, 14);
  ctx.fillStyle = '#2e2e2e';
  ctx.beginPath();
  ctx.moveTo(o.x + 20, o.y + 26);
  ctx.lineTo(o.x + 30, o.y + 36);
  ctx.lineTo(o.x + 18, o.y + 38);
  ctx.closePath();
  ctx.moveTo(o.x + 54, o.y + 26);
  ctx.lineTo(o.x + 44, o.y + 36);
  ctx.lineTo(o.x + 56, o.y + 38);
  ctx.closePath();
  ctx.fill();
}

function drawMud(ctx, o) {
  ctx.fillStyle = '#6b4a2a';
  ctx.beginPath();
  ctx.ellipse(o.x + o.width / 2, o.y + o.height / 2 + 4, o.width / 2, o.height / 2 + 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6238';
  ctx.beginPath();
  ctx.ellipse(o.x + o.width / 2 - 20, o.y + 10, 18, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(o.x + o.width / 2 + 30, o.y + 16, 12, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MUD!', o.x + o.width / 2, o.y - 8);
}

function drawOven(ctx, o, time) {
  ctx.fillStyle = '#3d3d3d';
  roundRect(ctx, o.x, o.y, o.width, o.height, 10);
  ctx.fill();
  ctx.fillStyle = '#565656';
  ctx.fillRect(o.x + 10, o.y + 10, o.width - 20, 26);
  ctx.fillStyle = '#ff9a3c';
  const flicker = 0.7 + Math.sin(time * 9 + o.x) * 0.3;
  ctx.globalAlpha = flicker;
  ctx.beginPath();
  ctx.moveTo(o.x + 22, o.y + o.height - 16);
  ctx.lineTo(o.x + o.width / 2, o.y + 52);
  ctx.lineTo(o.x + o.width - 22, o.y + o.height - 16);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(o.x + o.width / 2, o.y + o.height - 34, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('OVEN', o.x + o.width / 2, o.y + 26);
}

function drawKnife(ctx, o) {
  ctx.save();
  ctx.translate(o.x + o.width / 2, o.y + o.height / 2);
  ctx.rotate(o.spin);
  ctx.fillStyle = '#c8c8c8';
  ctx.beginPath();
  ctx.moveTo(-44, -7);
  ctx.lineTo(18, -7);
  ctx.lineTo(44, 0);
  ctx.lineTo(18, 7);
  ctx.lineTo(-44, 7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(-44, -6, 26, 12);
  ctx.restore();
}

function drawHaystack(ctx, h) {
  ctx.fillStyle = '#e0aa3e';
  ctx.beginPath();
  ctx.moveTo(h.x, h.y + h.height);
  ctx.quadraticCurveTo(h.x + h.width / 2, h.y - 26, h.x + h.width, h.y + h.height);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b5852a';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(h.x + 14 + i * 24, h.y + h.height - 6);
    ctx.quadraticCurveTo(h.x + 20 + i * 24, h.y + 34, h.x + 26 + i * 24, h.y + 6);
    ctx.stroke();
  }
}

function drawCorn(ctx, x, y) {
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.ellipse(x, y, 9, 15, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e0a92e';
  ctx.lineWidth = 1.5;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * 5, y - 12);
    ctx.lineTo(x + i * 5, y + 12);
    ctx.stroke();
  }
  ctx.fillStyle = '#7da23c';
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 12);
  ctx.lineTo(x + 6, y + 12);
  ctx.lineTo(x, y + 24);
  ctx.closePath();
  ctx.fill();
}

function drawPie(ctx, x, y) {
  // A slice of apple pie: golden crust, red filling, a cherry on top.
  ctx.fillStyle = '#e0a92e';
  ctx.beginPath();
  ctx.moveTo(x - 20, y + 8);
  ctx.lineTo(x + 20, y + 8);
  ctx.lineTo(x, y - 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d43d2a';
  ctx.beginPath();
  ctx.moveTo(x - 14, y + 4);
  ctx.lineTo(x + 14, y + 4);
  ctx.lineTo(x, y - 13);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a2a1e';
  ctx.beginPath();
  ctx.arc(x, y - 20, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawFeather(ctx, x, y, time) {
  const sway = Math.sin(time * 3 + x * 0.01) * 6;
  ctx.save();
  ctx.translate(x + sway, y);
  ctx.rotate(Math.sin(time * 2) * 0.25);
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.ellipse(0, 0, 10, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.ellipse(-3, -4, 4, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9962e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.lineTo(0, 26);
  ctx.stroke();
  ctx.restore();
}

function drawTurkey(ctx, game, time) {
  const tom = game.tom;
  const hiding = tom.hiding;
  const sliding = tom.sliding || hiding;
  const bodyH = sliding ? 46 : 84;
  const feetY = GROUND_Y;
  const topY = feetY - bodyH;
  const cx = tom.x + 33;
  const squash = tom.squash || 0;
  const airborne = !tom.onGround && !hiding;
  const legSwing = Math.sin(tom.runCycle * 2.2) * (tom.onGround ? 14 : 6);

  ctx.save();
  ctx.translate(cx, feetY);
  ctx.scale(1 - squash * 0.5, 1 + squash);
  ctx.translate(-cx, -feetY);

  if (game.invulnerable > 0 && Math.floor(time * 12) % 2 === 0 && game.state === 'playing') {
    ctx.globalAlpha = 0.45;
  }

  // Tail fan, spread wide so the turkey reads at a glance.
  const fanSpread = airborne ? 1.0 : 0.72;
  for (let i = -2; i <= 2; i++) {
    const angle = i * fanSpread * 0.5 - 0.5;
    const sway = Math.sin(time * 4 + i) * 0.05;
    ctx.save();
    ctx.translate(cx - 24, topY + 32);
    ctx.rotate(angle + sway - 0.4);
    ctx.fillStyle = i % 2 === 0 ? '#a06a34' : '#b07a3e';
    ctx.beginPath();
    ctx.ellipse(-16, 0, 26, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a3a22';
    ctx.beginPath();
    ctx.ellipse(-34, 0, 8, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 220, 150, 0.5)';
    ctx.beginPath();
    ctx.ellipse(-10, -3, 12, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Legs.
  ctx.strokeStyle = '#e07820';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  if (airborne) {
    ctx.beginPath();
    ctx.moveTo(cx - 8, topY + bodyH - 8);
    ctx.lineTo(cx - 16, feetY + 2);
    ctx.moveTo(cx + 8, topY + bodyH - 8);
    ctx.lineTo(cx + 16, feetY + 2);
    ctx.stroke();
  } else if (!sliding) {
    ctx.beginPath();
    ctx.moveTo(cx - 8, topY + bodyH - 10);
    ctx.lineTo(cx - 8 + legSwing, feetY);
    ctx.moveTo(cx + 8, topY + bodyH - 10);
    ctx.lineTo(cx + 8 - legSwing, feetY);
    ctx.stroke();
  }

  // Body, a touch slimmer so the head and tail read clearly.
  ctx.fillStyle = '#8a5a2e';
  ctx.beginPath();
  ctx.ellipse(cx, topY + bodyH * 0.62, 31, bodyH * 0.42, -0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a06a34';
  ctx.beginPath();
  ctx.ellipse(cx + 6, topY + bodyH * 0.66, 22, bodyH * 0.3, -0.12, 0, Math.PI * 2);
  ctx.fill();

  // Wing.
  const flap = airborne ? Math.sin(time * 16) * 0.7 : Math.sin(tom.runCycle * 2.2) * 0.15;
  ctx.save();
  ctx.translate(cx - 4, topY + bodyH * 0.5);
  ctx.rotate(-0.5 - flap);
  ctx.fillStyle = '#6d4522';
  ctx.beginPath();
  ctx.ellipse(-12, 0, 20, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (!sliding) {
    // Neck + head, bigger so the face reads at a glance.
    ctx.fillStyle = '#8a5a2e';
    ctx.beginPath();
    ctx.ellipse(cx + 26, topY + 22, 9, 18, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9c9a8';
    ctx.beginPath();
    ctx.arc(cx + 34, topY + 8, 17, 0, Math.PI * 2);
    ctx.fill();
    // Beak.
    ctx.fillStyle = '#e07820';
    ctx.beginPath();
    ctx.moveTo(cx + 46, topY + 4);
    ctx.lineTo(cx + 64, topY + 10);
    ctx.lineTo(cx + 46, topY + 16);
    ctx.closePath();
    ctx.fill();
    // Wattle.
    ctx.fillStyle = '#d43d2a';
    ctx.beginPath();
    ctx.ellipse(cx + 44, topY + 22, 5, 9, 0.2, 0, Math.PI * 2);
    ctx.fill();
    // Eye.
    ctx.fillStyle = '#1d1d1d';
    ctx.beginPath();
    ctx.arc(cx + 39, topY + 3, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(cx + 40, topY + 2, 1.4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Crouched: head low, eyes peeking.
    ctx.fillStyle = '#d9c9a8';
    ctx.beginPath();
    ctx.arc(cx + 26, topY + 12, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e07820';
    ctx.beginPath();
    ctx.moveTo(cx + 34, topY + 10);
    ctx.lineTo(cx + 46, topY + 14);
    ctx.lineTo(cx + 34, topY + 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1d1d1d';
    ctx.beginPath();
    ctx.arc(cx + 29, topY + 8, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
  ctx.globalAlpha = 1;

  // Stumble stars.
  if (tom.stumbleTimer > 0) {
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('★ ★ ★', cx, topY - 14);
  }
}

function drawFarmer(ctx, game, time) {
  const farmer = game.farmer;
  if (!farmerIsVisible(farmer)) return;
  const x = farmerScreenX(farmer);
  const feetY = GROUND_Y;
  const legSwing = Math.sin(farmer.runCycle * 2.2) * 16;
  const lunge = farmer.state === 'lunge';

  ctx.save();
  ctx.translate(x + 46, feetY);
  if (lunge) ctx.rotate(-0.12);
  ctx.translate(-(x + 46), -feetY);

  // Legs (blue overalls).
  ctx.strokeStyle = '#2e4a7a';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 36, feetY - 62);
  ctx.lineTo(x + 36 + legSwing, feetY - 2);
  ctx.moveTo(x + 56, feetY - 62);
  ctx.lineTo(x + 56 - legSwing, feetY - 2);
  ctx.stroke();
  // Boots.
  ctx.fillStyle = '#4a2e1a';
  ctx.fillRect(x + 26 + legSwing, feetY - 12, 20, 12);
  ctx.fillRect(x + 50 - legSwing, feetY - 12, 20, 12);

  // Body: red shirt + overalls.
  ctx.fillStyle = '#c0392b';
  roundRect(ctx, x + 18, feetY - 118, 56, 60, 12);
  ctx.fill();
  ctx.fillStyle = '#2e4a7a';
  ctx.fillRect(x + 26, feetY - 100, 40, 44);
  ctx.fillStyle = '#ffd94d';
  ctx.fillRect(x + 30, feetY - 96, 8, 8);
  ctx.fillRect(x + 54, feetY - 96, 8, 8);

  // Arms + pitchfork.
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x + 66, feetY - 104);
  ctx.lineTo(x + 92, feetY - 78);
  ctx.stroke();
  ctx.strokeStyle = '#8a5a2e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 92, feetY - 150);
  ctx.lineTo(x + 92, feetY - 40);
  ctx.stroke();
  ctx.strokeStyle = '#c8c8c8';
  ctx.lineWidth = 4;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 92 + i * 8, feetY - 150);
    ctx.lineTo(x + 92 + i * 8, feetY - 172);
    ctx.stroke();
  }

  // Head + straw hat.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(x + 46, feetY - 132, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e0aa3e';
  ctx.beginPath();
  ctx.ellipse(x + 46, feetY - 144, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x + 30, feetY - 164, 32, 20);
  // Angry eyes + moustache.
  ctx.fillStyle = '#1d1d1d';
  ctx.fillRect(x + 38, feetY - 140, 7, 3);
  ctx.fillRect(x + 50, feetY - 140, 7, 3);
  ctx.fillStyle = '#7a4a26';
  ctx.fillRect(x + 40, feetY - 126, 14, 4);

  ctx.restore();

  // Speech bubble.
  const bubbleY = feetY - 196;
  let bubble = null;
  if (farmer.state === 'search') bubble = 'Hmm... where\'d he go?';
  else if (farmer.state === 'lunge') bubble = 'GOTCHA!';
  else if (farmer.gap <= 8) bubble = '!';
  if (bubble) {
    ctx.font = 'bold 20px sans-serif';
    const w = ctx.measureText(bubble).width + 24;
    ctx.fillStyle = '#fff';
    roundRect(ctx, x + 10, bubbleY, w, 36, 10);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 30, bubbleY + 36);
    ctx.lineTo(x + 22, bubbleY + 50);
    ctx.lineTo(x + 46, bubbleY + 36);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(bubble, x + 22, bubbleY + 19);
    ctx.textBaseline = 'alphabetic';
  }
}

function drawHeart(ctx, x, y, size, filled) {
  ctx.fillStyle = filled ? '#d43d2a' : 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.moveTo(x, y + size * 0.32);
  ctx.bezierCurveTo(x - size * 0.55, y - size * 0.2, x - size * 0.28, y - size * 0.62, x, y - size * 0.18);
  ctx.bezierCurveTo(x + size * 0.28, y - size * 0.62, x + size * 0.55, y - size * 0.2, x, y + size * 0.32);
  ctx.fill();
}

function drawHUD(ctx, game, time) {
  // Top bar.
  ctx.fillStyle = 'rgba(40, 20, 8, 0.55)';
  roundRect(ctx, 16, 14, 560, 92, 14);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'left';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillStyle = '#ffd94d';
  ctx.fillText('SCORE', 34, 38);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(String(Math.floor(game.score)).padStart(6, '0'), 32, 74);
  ctx.font = 'bold 15px sans-serif';
  ctx.fillStyle = '#ffd94d';
  ctx.fillText(`🌽 ${game.corn}   🪶 ${game.feathers}`, 220, 38);
  for (let i = 0; i < 3; i++) drawHeart(ctx, 240 + i * 34, 62, 26, i < game.hearts);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(`JUMPS ${game.jumps}  HIDES ${game.hides}`, 220, 94);

  // Stage + progress, top centre.
  const progress = Math.min(1, game.world.meters / ESCAPE_METERS);
  ctx.fillStyle = 'rgba(40, 20, 8, 0.55)';
  roundRect(ctx, 600, 14, 340, 92, 14);
  ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(stageNameForMeters(game.world.meters), 770, 40);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`${Math.floor(game.world.meters)} m  →  THE FOREST`, 770, 68);
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  roundRect(ctx, 624, 82, 292, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#7da23c';
  roundRect(ctx, 624, 82, 292 * progress, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(624 + 292 * progress, 87, 7, 0, Math.PI * 2);
  ctx.fill();

  // Farmer gap meter, top right.
  const gap = game.farmer.gap;
  const danger = gap <= 8;
  ctx.fillStyle = danger && Math.floor(time * 4) % 2 === 0 ? 'rgba(180, 30, 20, 0.75)' : 'rgba(40, 20, 8, 0.55)';
  roundRect(ctx, 964, 14, 300, 92, 14);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('FARMER', 982, 38);
  ctx.font = 'bold 30px sans-serif';
  ctx.fillStyle = danger ? '#ff6b5e' : '#fff';
  ctx.fillText(gap <= 0.5 ? 'ON YOU!' : `${Math.floor(gap)} m BEHIND`, 980, 74);
  ctx.font = 'bold 13px sans-serif';
  ctx.fillStyle = '#ffd94d';
  ctx.fillText(danger ? 'DASH!  SHIFT / X' : 'keep running...', 982, 94);

  // Controls hint, bottom left.
  ctx.fillStyle = 'rgba(40, 20, 8, 0.45)';
  roundRect(ctx, 16, 748, 420, 36, 10);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SPACE jump (x2 flap)   DOWN slide / hide   SHIFT dash   P pause   M mute', 30, 771);

  // Hide prompt.
  if (game.state === 'playing' && !game.tom.hiding) {
    const haystack = game.world.haystacks.find((h) => Math.abs(h.x + h.width / 2 - (TURKEY_X + 30)) < 130);
    if (haystack) {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 22px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HOLD DOWN TO HIDE IN THE HAY!', 640, 190);
    }
  }

  // Stage announcement.
  if (game.stageAnnounce > 0) {
    const alpha = Math.min(1, game.stageAnnounce);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 64px sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(40,20,8,0.6)';
    ctx.lineWidth = 8;
    ctx.strokeText(game.stageAnnounceText, 640, 300);
    ctx.fillText(game.stageAnnounceText, 640, 300);
    ctx.globalAlpha = 1;
  }

  // Floating messages.
  ctx.textAlign = 'center';
  for (const m of game.messages) {
    ctx.globalAlpha = Math.min(1, m.ttl);
    ctx.font = 'bold 24px sans-serif';
    ctx.fillStyle = m.color;
    ctx.strokeStyle = 'rgba(40,20,8,0.7)';
    ctx.lineWidth = 5;
    ctx.strokeText(m.text, m.x, m.y);
    ctx.fillText(m.text, m.x, m.y);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

function drawTitle(ctx, game, time) {
  ctx.fillStyle = 'rgba(40, 20, 8, 0.30)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 96px sans-serif';
  ctx.strokeStyle = 'rgba(60, 25, 5, 0.8)';
  ctx.lineWidth = 10;
  ctx.strokeText('GOBBLE & GO', 640, 210);
  ctx.fillText('GOBBLE & GO', 640, 210);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText("Tom the turkey's great Thanksgiving escape", 640, 262);
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#ffe9b8';
  ctx.fillText('Outrun the farmer. Dodge the oven and the carving knives.', 640, 300);
  ctx.fillText('Reach the forest at 1,800 m — or become dinner.', 640, 330);

  const pulse = 0.75 + Math.sin(time * 4) * 0.25;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 32px sans-serif';
  ctx.fillText('PRESS ENTER OR CLICK TO RUN', 640, 430);
  ctx.globalAlpha = 1;

  ctx.font = '18px sans-serif';
  ctx.fillStyle = '#fff';
  CONTROLS_TEXT.forEach((line, i) => ctx.fillText(line, 640, 500 + i * 30));
  if (game.bestScore > 0) {
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`BEST SCORE: ${game.bestScore}`, 640, 650);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '15px sans-serif';
  ctx.fillText('An original game — drawn and composed in code, no borrowed art or music.', 640, 760);
  ctx.textAlign = 'left';
}

function drawEnd(ctx, game, escaped) {
  ctx.fillStyle = escaped ? 'rgba(20, 60, 20, 0.55)' : 'rgba(40, 10, 5, 0.6)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = escaped ? '#b8f28a' : '#ff6b5e';
  ctx.font = 'bold 92px sans-serif';
  ctx.strokeStyle = 'rgba(30, 10, 5, 0.7)';
  ctx.lineWidth = 10;
  const title = escaped ? 'ESCAPED!' : 'CAUGHT!';
  ctx.strokeText(title, 640, 220);
  ctx.fillText(title, 640, 220);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(
    escaped
      ? 'Tom burst through the trees — no Thanksgiving dinner this year!'
      : game.endReason || 'The farmer caught Tom!',
    640,
    280,
  );
  ctx.font = 'bold 40px sans-serif';
  ctx.fillStyle = '#ffd94d';
  ctx.fillText(`SCORE  ${Math.floor(game.score)}`, 640, 360);
  ctx.font = '22px sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText(
    `${Math.floor(game.world.meters)} m run   •   ${game.corn} corn   •   ${game.feathers} golden feathers   •   ${game.perfectJumps} clean jumps   •   ${game.hides} hides`,
    640,
    410,
  );
  if (game.bestScore > 0) {
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`BEST SCORE: ${game.bestScore}`, 640, 452);
  }
  const pulse = 0.75 + Math.sin(Date.now() / 280) * 0.25;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('PRESS R OR ENTER TO RUN AGAIN', 640, 540);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(40, 20, 8, 0.55)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 72px sans-serif';
  ctx.fillText('PAUSED', 640, 360);
  ctx.font = '24px sans-serif';
  ctx.fillText('Press P to keep running', 640, 410);
  ctx.textAlign = 'left';
}

export function render(ctx, game, time) {
  ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  drawBackground(ctx, game);

  // Pickups.
  for (const p of game.world.pickups) {
    const bobY = p.y + Math.sin(p.bob) * 5;
    if (p.kind === 'corn') drawCorn(ctx, p.x, bobY);
    else if (p.kind === 'pie') drawPie(ctx, p.x, bobY);
    else drawFeather(ctx, p.x, bobY, time);
  }

  // Obstacles.
  for (const o of game.world.obstacles) {
    if (o.type === 'fence') drawFence(ctx, o);
    else if (o.type === 'haybale') drawHaybale(ctx, o);
    else if (o.type === 'pumpkin') drawPumpkin(ctx, o);
    else if (o.type === 'mud') drawMud(ctx, o);
    else if (o.type === 'oven') drawOven(ctx, o, time);
    else if (o.type === 'knife') drawKnife(ctx, o);
  }

  drawTurkey(ctx, game, time);

  // Haystacks draw over a hiding turkey.
  for (const h of game.world.haystacks) drawHaystack(ctx, h);

  drawFarmer(ctx, game, time);

  if (game.state !== 'title') drawHUD(ctx, game, time);
  if (game.state === 'title') drawTitle(ctx, game, time);
  else if (game.state === 'paused') drawPaused(ctx);
  else if (game.state === 'caught') drawEnd(ctx, game, false);
  else if (game.state === 'escaped') drawEnd(ctx, game, true);
}
