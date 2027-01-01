
// --- 103. SKYDDA TOAD (TOAD.JFIF, KAMEK.JFIF, BOWSER.PNG + LÅSANDE SIKTEN MOT TOAD!) ---
const PROTECT_TOAD_IMGS = {
  toad: 'toad.jfif',
  kamek: 'kamek.jfif',
  bowser: 'bowser.png',
  bowserJr: 'bowserjr.jfif',
  boo: 'boo.png',
  drybones: 'drybones.png',
  bobomb: 'bobomb.png'
};

const ptSprites = {};
for (const [key, src] of Object.entries(PROTECT_TOAD_IMGS)) {
  const img = new Image();
  img.src = src;
  ptSprites[key] = img;
}

const gameProtectToad = {
  id: 'protectToad',
  noTimer: true,
  command: 'SKYDDA TOAD! (SKJUT SIKTEN & FIENDER — INTE TOAD!)',
  baseTime: 99,
  defaultCursor: 'none',
  timeLeft: 65.0,
  maxTime: 65.0,
  toad: { x: W / 2, y: H - 155, r: 44, hp: 100, maxHp: 100, hurtT: 0, vx: 70 },
  enemies: [],
  reticles: [], // Låsande sikten som fiender spawnar på Toad!
  spawnT: 0.6,
  popups: [],
  mx: W / 2,
  my: H / 2,
  onTarget: false,
  onToad: false,
  flashTimer: 0,
  score: 0,

  start() {
    canvas.style.cursor = 'none';
    const diff = SETTINGS.difficulty || 'medium';
    const dda = Math.max(0, Math.min(1, (speedMult - 0.85) / 1.55));

    // Dynamisk tid: 45–60s (Lätt), 65–85s (Mellan), 90–120s (Svår)
    let minSec = 65, maxSec = 85;
    if (diff === 'easy') { minSec = 45; maxSec = 60; }
    else if (diff === 'hard') { minSec = 90; maxSec = 120; }

    this.maxTime = Math.round(minSec + (maxSec - minSec) * dda);
    this.timeLeft = this.maxTime;
    this.score = 0;

    this.toad = {
      x: W / 2,
      y: H - 155,
      r: 44,
      hp: 100,
      maxHp: 100,
      hurtT: 0,
      vx: (diff === 'hard' ? 115 : 75) * (Math.random() < 0.5 ? 1 : -1)
    };

    this.enemies = [];
    this.reticles = [];
    this.popups = [];
    this.spawnT = 0.5;
    this.onTarget = false;
    this.onToad = false;
    this.flashTimer = 0;

    if (typeof jukeboxAudio !== 'undefined' && jukeboxAudio) jukeboxAudio.pause();
    playMicroLoop('bowser_theme.mp3', 0.78);
    playMicroOnce('bowser_roar.mp3', 0.75);

    this.spawnEnemy();
    this.spawnEnemy();
  },

  cleanup() {
    canvas.style.cursor = 'default';
    if (typeof stopMicroAudio === 'function') stopMicroAudio();
    if (typeof startJukebox === 'function') startJukebox();
  },

  drawSpriteOrEmoji(ctx, key, x, y, size, fallbackEmoji) {
    const img = ptSprites[key];
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, x - size / 2, y - size / 2, size, size);
    } else {
      ctx.font = `${Math.round(size * 0.8)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(fallbackEmoji, x, y + 2);
    }
  },

  spawnEnemy() {
    const diff = SETTINGS.difficulty || 'medium';
    const dda = Math.max(0, Math.min(1, (speedMult - 0.85) / 1.55));
    const speedScale = (diff === 'hard' ? 1.28 : (diff === 'easy' ? 0.78 : 1.0)) + dda * 0.28;

    const r = Math.random();
    let type = 'boo', hp = 1, maxHp = 1, rad = 34, spd = 115, dmg = 14, icon = '👻', canSnipe = false;

    if (r < 0.15) {
      type = 'bowser';   hp = 4; maxHp = 4; rad = 58; spd = 72;  dmg = 28; icon = '🦖'; canSnipe = false;
    } else if (r < 0.32) {
      type = 'bowserJr'; hp = 3; maxHp = 3; rad = 46; spd = 100; dmg = 22; icon = '🤡'; canSnipe = true;
    } else if (r < 0.50) {
      type = 'kamek';    hp = 2; maxHp = 2; rad = 40; spd = 120; dmg = 18; icon = '🧙‍♂️'; canSnipe = true;
    } else if (r < 0.70) {
      type = 'drybones'; hp = 2; maxHp = 2; rad = 36; spd = 92;  dmg = 16; icon = '💀'; canSnipe = true;
    } else if (r < 0.86) {
      type = 'boo';      hp = 1; maxHp = 1; rad = 34; spd = 125; dmg = 14; icon = '👻'; canSnipe = false;
    } else {
      type = 'bobomb';   hp = 1; maxHp = 1; rad = 32; spd = 145; dmg = 20; icon = '💣'; canSnipe = false;
    }

    const side = Math.floor(Math.random() * 3);
    let x = 80 + Math.random() * (W - 160), y = 95;
    if (side === 1) { x = 40; y = 120 + Math.random() * 320; }
    else if (side === 2) { x = W - 40; y = 120 + Math.random() * 320; }

    this.enemies.push({
      type, hp, maxHp, r: rad,
      spd: spd * speedScale,
      dmg, icon, x, y,
      canSnipe,
      snipeT: canSnipe ? (1.8 + Math.random() * 1.4) : 999,
      hitFlash: 0,
      wobble: Math.random() * Math.PI * 2
    });
  },

  spawnReticle(fromEnemy) {
    if (this.reticles.length >= 3) return;
    const diff = SETTINGS.difficulty || 'medium';
    const lockTime = diff === 'hard' ? 1.5 : (diff === 'easy' ? 2.4 : 1.9);
    this.reticles.push({
      x: this.toad.x,
      y: this.toad.y,
      r: 36,
      shooter: fromEnemy.type,
      dmg: fromEnemy.type === 'bowserJr' ? 24 : 18,
      timeLeft: lockTime,
      maxTime: lockTime
    });
    tone(980, 'square', 0.08, 0.08 * SETTINGS.volume, 1320);
  },

  hurtToad(dmg, msg) {
    if (this.toad.hp <= 0) return;
    this.toad.hp = Math.max(0, this.toad.hp - dmg);
    this.toad.hurtT = 0.45;
    if (typeof FX !== 'undefined') FX.shake(12, 0.28);

    this.popups.push({
      x: this.toad.x,
      y: this.toad.y - 55,
      text: msg || `-${dmg} HP!`,
      color: '#ff1744',
      t: 0.9
    });

    if (this.toad.hp <= 0) {
      if (typeof stopMicroAudio === 'function') stopMicroAudio();
      playMicroOnce('toad-screaming.mp3', 0.95);
      setTimeout(() => playMicroOnce('sad_trombone.mp3', 0.9), 260);
      resolveMicrogame(false, 'TOAD DOG! 😭 Du lyckades inte skydda Toad!');
    } else {
      playMicroOnce('toad-screaming.mp3', 0.72);
    }
  },

  update(dt) {
    if (this.toad.hp <= 0) return;
    if (this.flashTimer > 0) this.flashTimer = Math.max(0, this.flashTimer - dt);
    if (this.toad.hurtT > 0) this.toad.hurtT = Math.max(0, this.toad.hurtT - dt);

    // 1. Överlevnadsklocka (45–120 sek)
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      if (typeof stopMicroAudio === 'function') stopMicroAudio();
      playMicroOnce('yay.mp3', 0.95);
      resolveMicrogame(true, `TOAD RÄDDAD! (${this.maxTime}s klarade) 🍄🏆`);
      return;
    }

    // 2. Toad springer fram och tillbaka längs botten
    this.toad.x += this.toad.vx * dt;
    if (this.toad.x < 120 || this.toad.x > W - 120) this.toad.vx *= -1;

    // 3. Spawna nya fiender
    const diff = SETTINGS.difficulty || 'medium';
    const maxEnemies = diff === 'hard' ? 8 : (diff === 'easy' ? 5 : 6);
    this.spawnT -= dt;
    if (this.spawnT <= 0 && this.enemies.length < maxEnemies) {
      this.spawnEnemy();
      this.spawnT = diff === 'hard' ? 1.05 : (diff === 'easy' ? 1.95 : 1.45);
    }

    this.onTarget = false;
    this.onToad = Math.hypot(this.mx - this.toad.x, this.my - this.toad.y) <= this.toad.r + 12;

    // 4. Uppdatera fiender
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (!e) continue;
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
      e.wobble += dt * 4;

      const ang = Math.atan2(this.toad.y - e.y, this.toad.x - e.x);
      e.x += Math.cos(ang) * e.spd * dt;
      e.y += Math.sin(ang) * e.spd * dt;

      if (e.type === 'boo' || e.type === 'bowserJr') {
        e.x += Math.sin(e.wobble) * 45 * dt;
      }

      // Prickskytt-fiender spawnar ett låsande sikte på Toad!
      if (e.canSnipe && e.y > 110 && e.y < H - 230) {
        e.snipeT -= dt;
        if (e.snipeT <= 0) {
          e.snipeT = diff === 'hard' ? 3.2 : 4.5;
          this.spawnReticle(e);
        }
      }

      if (Math.hypot(this.mx - e.x, this.my - e.y) <= e.r + 12) {
        this.onTarget = true;
      }

      if (Math.hypot(e.x - this.toad.x, e.y - this.toad.y) <= e.r + this.toad.r - 8) {
        this.enemies.splice(i, 1);
        this.hurtToad(e.dmg, `AJ! -${e.dmg} HP!`);
        if (this.toad.hp <= 0) return;
      }
    }

    // 5. Uppdatera låsande sikten som siktar på Toad
    for (let i = this.reticles.length - 1; i >= 0; i--) {
      const ret = this.reticles[i];
      if (!ret) continue;
      // Följer Toad lite så siktet sitter nära honom!
      ret.x += (this.toad.x - ret.x) * Math.min(1, dt * 5.0);
      ret.y += (this.toad.y - ret.y) * Math.min(1, dt * 5.0);
      ret.timeLeft -= dt;

      if (Math.hypot(this.mx - ret.x, this.my - ret.y) <= ret.r + 14) {
        this.onTarget = true;
      }

      if (ret.timeLeft <= 0) {
        this.reticles.splice(i, 1);
        playMicroOnce('laser.mp3', 0.85);
        this.hurtToad(ret.dmg, 'SIKTET SKÖT TOAD!');
        if (this.toad.hp <= 0) return;
      }
    }

    // 6. Uppdatera popups
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const p = this.popups[i];
      p.y -= 50 * dt;
      p.t -= dt;
      if (p.t <= 0) this.popups.splice(i, 1);
    }
  },

  drawEnemy(ctx, e) {
    ctx.save();
    if (e.hitFlash > 0) ctx.filter = 'brightness(2.2)';

    if (e.type === 'bowser') {
      this.drawSpriteOrEmoji(ctx, 'bowser', e.x, e.y, e.r * 2.1, '🦖');
    } else if (e.type === 'kamek') {
      this.drawSpriteOrEmoji(ctx, 'kamek', e.x, e.y, e.r * 2.0, '🧙‍♂️');
    } else if (e.type === 'bowserJr') {
      // Koopa Clown Car
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(e.x, e.y + 12, 34, 0, Math.PI, false);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2ecc71';
      ctx.fillRect(e.x - 32, e.y + 4, 64, 10);
      ctx.fillStyle = '#ffeb3b';
      const propW = 14 + Math.abs(Math.sin(performance.now() / 40)) * 26;
      ctx.fillRect(e.x - propW / 2, e.y + 44, propW, 8);
      this.drawSpriteOrEmoji(ctx, 'bowserJr', e.x, e.y - 12, 54, '🦖');
    } else {
      this.drawSpriteOrEmoji(ctx, e.type, e.x, e.y, e.r * 1.9, e.icon);
    }

    if (e.maxHp > 1) {
      const bw = 54;
      ctx.fillStyle = '#000';
      ctx.fillRect(e.x - bw / 2, e.y - e.r - 16, bw, 8);
      ctx.fillStyle = '#ff1744';
      ctx.fillRect(e.x - bw / 2 + 1, e.y - e.r - 15, (bw - 2) * (e.hp / e.maxHp), 6);
    }
    ctx.restore();
  },

  draw(ctx) {
    if (typeof drawBgImage === 'function') {
      drawBgImage(ctx, 'bowsercastle', '#240b0b', 0.42);
    } else {
      ctx.fillStyle = '#240b0b';
      ctx.fillRect(0, 0, W, H);
    }

    if (typeof lightgunMode !== 'undefined' && lightgunMode && this.flashTimer > 0) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);
      return;
    }

    // Rita fiender
    this.enemies.forEach(e => this.drawEnemy(ctx, e));

    // Rita Toad (toad.jfif)
    ctx.save();
    if (this.toad.hurtT > 0 && Math.floor(performance.now() / 60) % 2 === 0) {
      ctx.filter = 'brightness(2.0) hue-rotate(-30deg)';
    }
    this.drawSpriteOrEmoji(ctx, 'toad', this.toad.x, this.toad.y, 92, '🍄');
    ctx.restore();

    ctx.fillStyle = '#ffeb3b';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SKJUT EJ!', this.toad.x, this.toad.y + 56);

    // Rita fiendernas låsande sikten (måste skjutas bort innan tiden går ut!)
    for (const ret of this.reticles) {
      const pct = Math.max(0, ret.timeLeft / ret.maxTime);
      ctx.save();
      ctx.strokeStyle = Math.floor(performance.now() / 70) % 2 === 0 ? '#ff1744' : '#ffea00';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(ret.x, ret.y, ret.r, 0, Math.PI * 2);
      ctx.stroke();

      // Nedräkningsring runt siktet
      ctx.strokeStyle = '#ff1744';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(ret.x, ret.y, ret.r + 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
      ctx.stroke();

      ctx.fillStyle = '#ff1744';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SKJUT SIKTE!', ret.x, ret.y - ret.r - 12);
      ctx.restore();
    }

    // Popups
    ctx.font = 'bold 22px sans-serif';
    for (const p of this.popups) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.t * 1.6);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    }

    // === HUD ===
    ctx.fillStyle = 'rgba(0,0,0,0.82)';
    ctx.fillRect(0, 0, W, 64);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(`🍄 TOAD HP: ${this.toad.hp} / ${this.toad.maxHp}`, 24, 24);
    ctx.fillStyle = '#222';
    ctx.fillRect(24, 38, 280, 14);
    ctx.fillStyle = this.toad.hp > 40 ? '#2ecc71' : '#ff1744';
    ctx.fillRect(24, 38, 280 * (this.toad.hp / this.toad.maxHp), 14);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff5252';
    ctx.font = 'bold 19px sans-serif';
    ctx.fillText('⚠️ SKJUT FIENDER & RÖDA SIKTEN — INTE TOAD!', W / 2, 34);

    ctx.textAlign = 'right';
    ctx.fillStyle = this.timeLeft <= 10 ? '#ff1744' : '#ffeb3b';
    ctx.font = 'bold 24px monospace';
    ctx.fillText(`${Math.ceil(this.timeLeft)}s`, W - 28, 36);

    // Spelarens sikte (Rött på fiende/sikte, Gult på Toad, Grönt annars)
    if (typeof lightgunMode === 'undefined' || !lightgunMode) {
      const col = this.onTarget ? '#ff1744' : (this.onToad ? '#ffea00' : '#39ff14');
      const rad = this.onTarget ? 26 : 20;
      ctx.save();
      ctx.strokeStyle = col;
      ctx.lineWidth = this.onTarget ? 5 : 3.5;
      ctx.beginPath();
      ctx.arc(this.mx, this.my, rad, 0, Math.PI * 2);
      ctx.moveTo(this.mx - rad - 10, this.my); ctx.lineTo(this.mx + rad + 10, this.my);
      ctx.moveTo(this.mx, this.my - rad - 10); ctx.lineTo(this.mx, this.my + rad + 10);
      ctx.stroke();
      ctx.restore();
    }
  },

  onMouseMove(x, y) {
    this.mx = x;
    this.my = y;
  },

  onKeyDown(e) {
    if (e.key.toUpperCase() === 'L' && typeof toggleLightgun === 'function') toggleLightgun();
  },

  onMouseDown(x, y) {
    if (this.toad.hp <= 0) return;
    this.mx = x;
    this.my = y;
    playMicroOnce('pang.mp3', 0.8);
    if (typeof lightgunMode !== 'undefined' && lightgunMode) this.flashTimer = 0.08;

    // 1. PRIORITET: Skjuta sönder fiendens låsande sikte på Toad!
    for (let i = this.reticles.length - 1; i >= 0; i--) {
      const ret = this.reticles[i];
      if (!ret) continue;
      if (Math.hypot(x - ret.x, y - ret.y) <= ret.r + 16) {
        this.reticles.splice(i, 1);
        this.score += 150;
        playMicroOnce('hit.mp3', 0.85);
        this.popups.push({ x: ret.x, y: ret.y - 20, text: 'SIKTE BRUTET! 🛡️', color: '#00e5ff', t: 0.7 });
        return;
      }
    }

    // 2. Skjuta en fiende
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (!e) continue;
      if (Math.hypot(x - e.x, y - e.y) <= e.r + 14) {
        e.hp--;
        e.hitFlash = 0.14;
        if (e.hp <= 0) {
          this.enemies.splice(i, 1);
          this.score += 100;
          playMicroOnce('hit.mp3', 0.8);
          this.popups.push({ x: e.x, y: e.y, text: 'KO!', color: '#39ff14', t: 0.65 });
        } else {
          playMicroOnce('hit.mp3', 0.65);
        }
        return;
      }
    }

    // 3. Råkade skjuta Toad direkt (när inget sikte låg över honom)
    if (Math.hypot(x - this.toad.x, y - this.toad.y) <= this.toad.r + 12) {
      this.hurtToad(35, 'DU SKÖT TOAD! (-35 HP)');
    }
  }
};


// --- 24. SKJUT MÅLTAVLOR ELLER KOSSOR (TIDLÖS + MAGASIN + LJUSPISTOL) ---
const gameTargetOrCow = {
  id: 'targetOrCow',
  noTimer: true,
  command: 'SKJUT ALLA MÅL!',
  baseTime: 6.0,
  isCowMode: false,
  targets: [],
  ammo: 0,
  maxAmmo: 0,
  mx: W / 2,
  my: H / 2,
  flashTimer: 0,

  start() {
    canvas.style.cursor = 'none';
    this.isCowMode = Math.random() < 0.5;
    this.command = this.isCowMode ? 'SKJUT KOSSORNA! 🐄' : 'SKJUT MÅLTAVLORNA! 🎯';
    this.flashTimer = 0;
    this.targets = [];

    if (this.isCowMode) {
      playMicroOnce('moo.mp3', 0.75);
    }

    const count = 4 + Math.min(3, Math.floor(round / 5));
    for (let i = 0; i < count; i++) {
      this.targets.push({
        x: 160 + Math.random() * (W - 320),
        y: 160 + Math.random() * (H - 320),
        vx: (Math.random() < 0.5 ? 1 : -1) * (85 + Math.random() * 70) * speedMult,
        vy: (Math.random() < 0.5 ? 1 : -1) * (65 + Math.random() * 60) * speedMult,
        r: 60
      });
    }
    this.maxAmmo = this.targets.length + getDiff().extraAmmo;
    this.ammo = this.maxAmmo;
  },

  cleanup() {
    canvas.style.cursor = 'default';
  },

  update(dt) {
    if (this.flashTimer > 0) this.flashTimer = Math.max(0, this.flashTimer - dt);
    for (const t of this.targets) {
      t.x += t.vx * dt;
      t.y += t.vy * dt;
      if (t.x < 90 || t.x > W - 90) t.vx *= -1;
      if (t.y < 130 || t.y > H - 140) t.vy *= -1;
    }
  },

  draw(ctx) {
    ctx.fillStyle = this.isCowMode ? '#2e7d32' : '#1c2833';
    ctx.fillRect(0, 0, W, H);

    if (lightgunMode && this.flashTimer > 0) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);
      return;
    }

    let hoveringTarget = false;
    for (const t of this.targets) {
      if (Math.hypot(this.mx - t.x, this.my - t.y) <= t.r + 12) {
        hoveringTarget = true;
      }

      if (this.isCowMode) {
        ctx.font = '96px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🐄', t.x, t.y);
      } else {
        ctx.fillStyle = '#e74c3c'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(t.x, t.y, t.r * 0.55, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e74c3c'; ctx.beginPath(); ctx.arc(t.x, t.y, t.r * 0.25, 0, Math.PI * 2); ctx.fill();
      }
    }

    if (!lightgunMode) {
      const col = hoveringTarget ? '#ff1e1e' : '#39ff14';
      const rad = hoveringTarget ? 26 : 20;
      ctx.strokeStyle = '#000'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(this.mx, this.my, rad, 0, Math.PI * 2); ctx.stroke();

      ctx.strokeStyle = col; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(this.mx, this.my, rad, 0, Math.PI * 2);
      ctx.moveTo(this.mx - rad - 10, this.my); ctx.lineTo(this.mx + rad + 10, this.my);
      ctx.moveTo(this.mx, this.my - rad - 10); ctx.lineTo(this.mx, this.my + rad + 10);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(20, H - 52, 310, 34);
    ctx.fillStyle = '#ffeb3b'; ctx.font = '18px sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(lightgunMode ? '🔫 LJUSPISTOL-LÄGE (Tryck L för mus)' : '🖱️ MUS-LÄGE (Tryck L för ljuspistol)', 32, H - 35);

    drawAmmoBar(ctx, this.ammo, this.maxAmmo);
  },

  onMouseMove(x, y) {
    this.mx = x;
    this.my = y;
  },

  onKeyDown(e) {
    if (e.key.toUpperCase() === 'L') toggleLightgun();
  },

  onMouseDown(x, y) {
    this.mx = x; this.my = y;
    if (this.ammo <= 0) {
      playMicroOnce('click.mp3', 0.85);
      return;
    }
    this.ammo--;
    playMicroOnce('pang.mp3', 0.85);
    if (lightgunMode) this.flashTimer = 0.08;

    for (let i = this.targets.length - 1; i >= 0; i--) {
      const t = this.targets[i];
      if (Math.hypot(x - t.x, y - t.y) <= t.r + 14) {
        this.targets.splice(i, 1);
        if (this.isCowMode) {
          playMicroOnce('moo.mp3', 0.9);
        }
        if (this.targets.length === 0) {
          resolveMicrogame(true, this.isCowMode ? 'MUUU! ALLA TRÄFFADE!' : 'MITT I PRICK!');
          return;
        }
        break;
      }
    }

    if (this.targets.length > 0 && this.ammo <= 0) {
      playMicroOnce('click.mp3', 0.9);
      resolveMicrogame(false, 'SLUT PÅ SKOTT!');
    }
  }
};

// --- 102. ARKAD-SKYTTE: NÅ 10 000 POÄNG INNAN TIDEN TAR SLUT! (COURIER NEW + RÖTT SIKTE) ---
const gameArcadeScore10k = {
  id: 'arcadeScore10k',
  noTimer: true, // Egen klassisk arkad-timer som skalar med svårighetsgrad!
  command: 'ARKAD-SKYTTE: Nå 10 000 poäng!',
  baseTime: 99,
  defaultCursor: 'none',
  score: 0,
  targetScore: 10000,
  timeLeft: 32.0,
  maxTime: 32.0,
  combo: 1,
  targets: [],
  popups: [],
  spawnT: 0,
  mx: W / 2,
  my: H / 2,
  onTarget: false,
  flashTimer: 0,

  start() {
    canvas.style.cursor = 'none';
    const diff = SETTINGS.difficulty || 'medium';
    this.score = 0;
    this.targetScore = 10000;
    this.combo = 1;
    this.maxTime = diff === 'hard' ? 24.0 : (diff === 'easy' ? 42.0 : 32.0);
    this.timeLeft = this.maxTime;
    this.targets = [];
    this.popups = [];
    this.spawnT = 0.15;
    this.onTarget = false;
    this.flashTimer = 0;

    // Starta energisk arkadmusik (med Stream-Safe-stöd via playMicroLoop)
    if (typeof jukeboxAudio !== 'undefined' && jukeboxAudio) jukeboxAudio.pause();
    playMicroLoop('frogger_music.mp3', 0.68); // Byt gärna till t.ex. 'arcade_shooter.mp3' om du lägger in en!

    // Spawna 3 startmål direkt
    this.spawnTarget();
    this.spawnTarget();
    this.spawnTarget();
  },

  cleanup() {
    canvas.style.cursor = 'default';
    if (typeof stopMicroAudio === 'function') stopMicroAudio();
    if (typeof startJukebox === 'function') startJukebox();
  },

  spawnTarget() {
    const diffMult = SETTINGS.difficulty === 'hard' ? 1.28 : (SETTINGS.difficulty === 'easy' ? 0.82 : 1.0);
    const r = Math.random();
    let type = 'normal', pts = 500, rad = 40, icon = '🎯', color = '#00e676', life = 3.2;

    if (r < 0.18) {
      type = 'bomb';   pts = -1000; rad = 36; icon = '💣'; color = '#ff1744'; life = 2.8;
    } else if (r < 0.34) {
      type = 'bonus';  pts = 2500;  rad = 28; icon = '💎'; color = '#00e5ff'; life = 2.1;
    } else if (r < 0.62) {
      type = 'fast';   pts = 1000;  rad = 32; icon = '🛸'; color = '#ffea00'; life = 2.5;
    }

    const fromLeft = Math.random() < 0.5;
    const baseSpd = (type === 'fast' || type === 'bonus' ? 210 : 125) * diffMult;

    this.targets.push({
      type,
      pts,
      r: rad,
      icon,
      color,
      life,
      maxLife: life,
      x: 110 + Math.random() * (W - 220),
      y: 130 + Math.random() * (H - 250),
      vx: (fromLeft ? 1 : -1) * baseSpd,
      vy: (Math.random() - 0.5) * 140 * diffMult
    });
  },

  update(dt) {
    if (this.score >= this.targetScore) return;
    if (this.flashTimer > 0) this.flashTimer = Math.max(0, this.flashTimer - dt);

    // 1. Egen nedräkning
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      if (typeof stopMicroAudio === 'function') stopMicroAudio();
      playMicroOnce('fail_arcade.mp3', 0.92);
      resolveMicrogame(false, `TIDEN TOG SLUT! Du fick ${this.score} / 10 000 poäng!`);
      return;
    }

    // 2. Spawna nya mål löpande
    this.spawnT -= dt;
    const maxTargets = SETTINGS.difficulty === 'hard' ? 7 : 6;
    if (this.spawnT <= 0 && this.targets.length < maxTargets) {
      this.spawnTarget();
      this.spawnT = Math.max(0.42, 0.72 / (SETTINGS.difficulty === 'hard' ? 1.25 : 1.0));
    }

    // 3. Uppdatera mål & kolla om siktet ligger över ett giltigt mål
    this.onTarget = false;
    for (let i = this.targets.length - 1; i >= 0; i--) {
      const t = this.targets[i];
      if (!t) continue;
      t.x += t.vx * dt;
      t.y += t.vy * dt;
      t.life -= dt;

      if (t.x < 70 || t.x > W - 70) t.vx *= -1;
      if (t.y < 105 || t.y > H - 105) t.vy *= -1;

      if (t.life <= 0) {
        this.targets.splice(i, 1);
        continue;
      }

      if (t.type !== 'bomb' && Math.hypot(this.mx - t.x, this.my - t.y) <= t.r + 12) {
        this.onTarget = true;
      }
    }

    // 4. Uppdatera poäng-popups
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const p = this.popups[i];
      p.y -= 55 * dt;
      p.t -= dt;
      if (p.t <= 0) this.popups.splice(i, 1);
    }
  },

  draw(ctx) {
    // Svart klassisk arkadbakgrund med diskret neon-rutnät
    ctx.fillStyle = '#05070e';
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(0, 229, 255, 0.08)';
    ctx.lineWidth = 2;
    for (let gx = 0; gx < W; gx += 64) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
    }
    for (let gy = 0; gy < H; gy += 64) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
    }

    // Vit CRT-blixt i ljuspistol-läge
    if (typeof lightgunMode !== 'undefined' && lightgunMode && this.flashTimer > 0) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);
      return;
    }

    // Rita alla aktiva mål
    for (const t of this.targets) {
      const alpha = Math.min(1, t.life * 2);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.strokeStyle = t.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.font = `${Math.round(t.r * 1.1)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(t.icon, t.x, t.y + 2);
      ctx.restore();
    }

    // Flytande poäng-popups (+500, +2500, -1000)
    ctx.font = 'bold 24px "Courier New", monospace';
    ctx.textAlign = 'center';
    for (const p of this.popups) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.t * 1.5);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    }

    // === HUD I COURIER NEW ===
    const pctScore = Math.min(1, this.score / this.targetScore);
    const pctTime = Math.max(0, this.timeLeft / this.maxTime);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
    ctx.fillRect(0, 0, W, 74);
    ctx.strokeStyle = '#00ff00';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 74); ctx.lineTo(W, 74); ctx.stroke();

    ctx.font = 'bold 24px "Courier New", monospace';
    ctx.textBaseline = 'middle';

    ctx.textAlign = 'left';
    ctx.fillStyle = '#00ff00';
    ctx.fillText(`SCORE: ${String(this.score).padStart(5, '0')} / 10000`, 28, 28);

    // Poängstapel mot 10 000
    ctx.fillStyle = '#222';
    ctx.fillRect(28, 48, 360, 14);
    ctx.fillStyle = '#00e676';
    ctx.fillRect(28, 48, 360 * pctScore, 14);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(28, 48, 360, 14);

    // Combo i mitten
    ctx.textAlign = 'center';
    ctx.fillStyle = this.combo >= 3 ? '#ffea00' : '#00e5ff';
    ctx.fillText(`COMBO: x${this.combo}`, W / 2, 37);

    // Tid uppe till höger
    ctx.textAlign = 'right';
    ctx.fillStyle = this.timeLeft <= 7 ? '#ff1744' : '#ffea00';
    ctx.fillText(`TIME: ${this.timeLeft.toFixed(1)}s`, W - 28, 28);

    ctx.fillStyle = '#222';
    ctx.fillRect(W - 288, 48, 260, 14);
    ctx.fillStyle = this.timeLeft <= 7 ? '#ff1744' : '#ffca28';
    ctx.fillRect(W - 288, 48, 260 * pctTime, 14);
    ctx.strokeStyle = '#fff';
    ctx.strokeRect(W - 288, 48, 260, 14);

    // Eget sikte (blir RÖTT när det ligger över ett giltigt mål!)
    if (typeof lightgunMode === 'undefined' || !lightgunMode) {
      const col = this.onTarget ? '#ff1744' : '#39ff14';
      const rad = this.onTarget ? 26 : 20;
      ctx.save();
      ctx.strokeStyle = col;
      ctx.lineWidth = this.onTarget ? 5 : 3.5;
      ctx.beginPath();
      ctx.arc(this.mx, this.my, rad, 0, Math.PI * 2);
      ctx.moveTo(this.mx - rad - 10, this.my); ctx.lineTo(this.mx + rad + 10, this.my);
      ctx.moveTo(this.mx, this.my - rad - 10); ctx.lineTo(this.mx, this.my + rad + 10);
      ctx.stroke();
      ctx.restore();
    }
  },

  onMouseMove(x, y) {
    this.mx = x;
    this.my = y;
  },

  onKeyDown(e) {
    if (e.key.toUpperCase() === 'L' && typeof toggleLightgun === 'function') toggleLightgun();
  },

  onMouseDown(x, y) {
    this.mx = x;
    this.my = y;
    playMicroOnce('pang.mp3', 0.78);
    if (typeof lightgunMode !== 'undefined' && lightgunMode) this.flashTimer = 0.08;

    let hitSomething = false;
    for (let i = this.targets.length - 1; i >= 0; i--) {
      const t = this.targets[i];
      if (!t) continue;
      if (Math.hypot(x - t.x, y - t.y) <= t.r + 14) {
        hitSomething = true;
        this.targets.splice(i, 1);

        if (t.type === 'bomb') {
          this.score = Math.max(0, this.score - 1000);
          this.combo = 1;
          playMicroOnce('explosion.mp3', 0.85);
          if (typeof FX !== 'undefined') FX.shake(12, 0.25);
          this.popups.push({ x: t.x, y: t.y, text: '-1000!', color: '#ff1744', t: 0.9 });
        } else {
          const gained = t.pts * this.combo;
          this.score += gained;
          this.combo = Math.min(5, this.combo + 1);
          playMicroOnce('hit.mp3', 0.8);
          this.popups.push({ x: t.x, y: t.y, text: `+${gained}`, color: t.color, t: 0.85 });

          if (this.score >= this.targetScore) {
            if (typeof stopMicroAudio === 'function') stopMicroAudio();
            playMicroOnce('ding-sound-effect_1.mp3', 0.95);
            resolveMicrogame(true, `10 000 POÄNG NÅTT! (${this.score}p) 🏆🎯`);
            return;
          }
        }
        break;
      }
    }

    // Bommar man skottet nollställs combon!
    if (!hitSomething) {
      this.combo = 1;
    }
  }
};


// --- 6. SKJUT NER SAKER! (TIDLÖS + MAGASIN + LJUSPISTOL) ---
const gameShoot = {
  id: 'shoot',
  noTimer: true,
  command: 'SKJUT NER ALLA!',
  baseTime: 5.0,
  targets: [],
  ammo: 0,
  maxAmmo: 0,
  mx: W / 2,
  my: H / 2,
  flashTimer: 0,

  start() {
    canvas.style.cursor = 'none';
    this.flashTimer = 0;
    this.targets = [];
    const count = 4 + Math.min(3, Math.floor(round / 5));
    for (let i = 0; i < count; i++) {
      this.targets.push({
        x: 180 + Math.random() * 920,
        y: 160 + Math.random() * 380,
        vx: (Math.random() < 0.5 ? 1 : -1) * (95 + Math.random() * 55) * speedMult,
        vy: (Math.random() < 0.5 ? 1 : -1) * (80 + Math.random() * 50) * speedMult,
        r: 58
      });
    }
    this.maxAmmo = this.targets.length + getDiff().extraAmmo;
    this.ammo = this.maxAmmo;
  },

  cleanup() {
    canvas.style.cursor = 'default';
  },

  update(dt) {
    if (this.flashTimer > 0) this.flashTimer = Math.max(0, this.flashTimer - dt);
    for (const t of this.targets) {
      t.x += t.vx * dt;
      t.y += t.vy * dt;
      if (t.x < 90 || t.x > W - 90) t.vx *= -1;
      if (t.y < 120 || t.y > H - 130) t.vy *= -1;
    }
  },

  draw(ctx) {
    ctx.fillStyle = '#4a235a';
    ctx.fillRect(0, 0, W, H);

    if (lightgunMode && this.flashTimer > 0) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);
      return;
    }

    let hovering = false;
    for (const t of this.targets) {
      if (Math.hypot(this.mx - t.x, this.my - t.y) <= t.r + 10) hovering = true;
      ctx.fillStyle = '#e74c3c'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(t.x, t.y, t.r * 0.45, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e74c3c'; ctx.beginPath(); ctx.arc(t.x, t.y, t.r * 0.2, 0, Math.PI * 2); ctx.fill();
    }

    if (!lightgunMode) {
      const col = hovering ? '#ff1e1e' : '#39ff14';
      ctx.strokeStyle = col; ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(this.mx, this.my, 24, 0, Math.PI * 2);
      ctx.moveTo(this.mx - 34, this.my); ctx.lineTo(this.mx + 34, this.my);
      ctx.moveTo(this.mx, this.my - 34); ctx.lineTo(this.mx, this.my + 34);
      ctx.stroke();
    }

    drawAmmoBar(ctx, this.ammo, this.maxAmmo);
  },

  onMouseMove(x, y) {
    this.mx = x;
    this.my = y;
  },

  onKeyDown(e) {
    if (e.key.toUpperCase() === 'L') toggleLightgun();
  },

  onMouseDown(x, y) {
    this.mx = x; this.my = y;
    if (this.ammo <= 0) {
      playMicroOnce('click.mp3', 0.85);
      return;
    }
    this.ammo--;
    playMicroOnce('pang.mp3', 0.8);
    if (lightgunMode) this.flashTimer = 0.08;

    for (let i = this.targets.length - 1; i >= 0; i--) {
      const t = this.targets[i];
      if (Math.hypot(x - t.x, y - t.y) <= t.r + 12) {
        this.targets.splice(i, 1);
        playMicroOnce('hit.mp3', 0.75);
        if (this.targets.length === 0) {
          resolveMicrogame(true, 'ALLA TRÄFFADE!');
          return;
        }
        break;
      }
    }

    if (this.targets.length > 0 && this.ammo <= 0) {
      playMicroOnce('tmp_7901-951678082.mp3', 0.9);
      resolveMicrogame(false, 'SLUT PÅ SKOTT!');
    }
  }
};


// --- 47. DUCK HUNT! (3 SKOTT, CRT-BLIXT & LOKALA MP3-LJUD) ---
const gameDuckHunt = {
  id: 'duckHunt',
  noTimer: true,
  command: 'DUCK HUNT! SKJUT ANKAN (3 SKOTT)!',
  baseTime: 9.0,
  ammo: 3,
  maxAmmo: 3,
  duck: null,
  phase: 'fly', // 'fly' | 'hitPause' | 'falling' | 'dogWin' | 'dogLaugh'
  phaseT: 0,
  escapeTimer: 7.5,
  quackTimer: 1.2,
  crtFlash: 0,
  mx: W / 2,
  my: H / 2,

  playQuack() {
    const v = 0.14 * (typeof SETTINGS !== 'undefined' ? SETTINGS.volume : 0.85);
    tone(420, 'sawtooth', 0.08, v, 280);
    setTimeout(() => tone(380, 'sawtooth', 0.09, v, 240), 85);
  },

  start() {
    canvas.style.cursor = 'none';
    this.ammo = 3;
    this.maxAmmo = 3;
    this.phase = 'fly';
    this.phaseT = 0;
    this.escapeTimer = Math.max(5.5, 8.0 / (0.85 + speedMult * 0.15));
    this.quackTimer = 0.9;
    this.crtFlash = 0;

    const dir = Math.random() < 0.5 ? 1 : -1;
    this.duck = {
      x: 260 + Math.random() * 760,
      y: 440,
      vx: dir * (230 + Math.random() * 90) * speedMult,
      vy: -(165 + Math.random() * 75) * speedMult,
      r: 46,
      wingT: 0
    };
    this.playQuack();
  },

  cleanup() {
    canvas.style.cursor = 'default';
  },

  update(dt) {
    if (this.crtFlash > 0) this.crtFlash = Math.max(0, this.crtFlash - dt);
    const d = this.duck;

    if (this.phase === 'fly') {
      d.wingT += dt * 14;
      d.x += d.vx * dt;
      d.y += d.vy * dt;

      if (d.x < 90 || d.x > W - 90) d.vx *= -1;
      if (d.y < 110 || d.y > 475) d.vy *= -1;

      this.quackTimer -= dt;
      if (this.quackTimer <= 0) {
        this.quackTimer = 1.6 + Math.random() * 1.4;
        this.playQuack();
      }

      this.escapeTimer -= dt;
      if (this.escapeTimer <= 0) {
        this.triggerDogLaugh('ANKAN FLÖG IVÄG!');
      }
    } else if (this.phase === 'hitPause') {
      this.phaseT -= dt;
      if (this.phaseT <= 0) {
        this.phase = 'falling';
      }
    } else if (this.phase === 'falling') {
      d.y += 520 * dt;
      d.wingT += dt * 25;
      if (d.y >= 540) {
        this.phase = 'dogWin';
        this.phaseT = 1.1;
        playMicroOnce('dog-win.mp3', 0.9);
      }
    } else if (this.phase === 'dogWin') {
      this.phaseT -= dt;
      if (this.phaseT <= 0) {
        resolveMicrogame(true, 'ANKAN SÄNKT!');
      }
    } else if (this.phase === 'dogLaugh') {
      this.phaseT -= dt;
      if (this.phaseT <= 0) {
        resolveMicrogame(false, 'HUNDEN SKRATTAR ÅT DIG!');
      }
    }
  },

  triggerDogLaugh(msg) {
    if (this.phase === 'dogLaugh') return;
    this.phase = 'dogLaugh';
    this.phaseT = 1.25;
    this.failMsg = msg;
    playMicroOnce('dog-laugh.mp3', 0.9);
  },

  draw(ctx) {
    const d = this.duck;

    // ÄKTA NES CRT-BLIXT (Svart skärm + vit målruta över ankan, sedan vit blixt)
    if (this.crtFlash > 0) {
      if (this.crtFlash > 0.055) {
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(d.x - 52, d.y - 44, 104, 88);
      } else {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, W, H);
      }
      return;
    }

    // NES-himmel (blir rosa vid FLY AWAY / skratt)
    ctx.fillStyle = this.phase === 'dogLaugh' ? '#f8a5c2' : '#64b0ff';
    ctx.fillRect(0, 0, W, H);

    // Klassiskt brunt träd till vänster
    ctx.fillStyle = '#6d4c41';
    ctx.fillRect(110, 260, 56, 260);
    ctx.fillStyle = '#2e7d32';
    ctx.beginPath(); ctx.arc(138, 225, 88, 0, Math.PI * 2); ctx.fill();

    // Rita ankan om den inte redan fallit ner i gräset
    if (this.phase === 'fly' || this.phase === 'hitPause' || this.phase === 'falling') {
      ctx.save();
      ctx.translate(d.x, d.y);
      if (d.vx < 0 && this.phase === 'fly') ctx.scale(-1, 1);
      if (this.phase === 'falling') ctx.rotate(d.wingT * 0.4);

      ctx.fillStyle = this.phase === 'hitPause' ? '#ffeb3b' : '#2c3e50';
      ctx.beginPath(); ctx.ellipse(0, 6, 36, 20, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1b5e20';
      ctx.beginPath(); ctx.arc(28, -10, 17, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff9800';
      ctx.fillRect(42, -14, 18, 9);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(32, -14, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#000';
      ctx.beginPath(); ctx.arc(34, -14, 2.5, 0, Math.PI * 2); ctx.fill();

      const wingY = Math.sin(d.wingT) * 18;
      ctx.fillStyle = '#d7ccc8';
      ctx.beginPath(); ctx.ellipse(-4, -4 + wingY * 0.5, 22, 10, wingY * 0.04, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Hunden poppar upp bakom gräset vid vinst eller fail
    if (this.phase === 'dogWin' || this.phase === 'dogLaugh') {
      const dogX = W / 2;
      const bounce = this.phase === 'dogLaugh' ? Math.sin(performance.now() / 45) * 10 : 0;
      const dogY = 475 + bounce;

      ctx.font = '115px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🐶', dogX, dogY);

      if (this.phase === 'dogWin') {
        ctx.font = '64px sans-serif';
        ctx.fillText('🦆', dogX + 78, dogY - 12);
      } else {
        ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
        ctx.fillRect(dogX - 150, 325, 300, 62); ctx.strokeRect(dogX - 150, 325, 300, 62);
        ctx.fillStyle = '#000'; ctx.font = '34px Bangers';
        ctx.fillText('HE-HE-HE-HE!! 😂', dogX, 358);
      }
    }

    // Grönt NES-gräs i förgrunden
    ctx.fillStyle = '#2ecc71';
    ctx.fillRect(0, 515, W, 205);
    ctx.fillStyle = '#1e8449';
    ctx.fillRect(0, 555, W, 165);

    // 3-skottsmagasin längst ner
    drawAmmoBar(ctx, this.ammo, this.maxAmmo);

    // Sikte (blir rött när man siktar på ankan i musläge)
    if (!lightgunMode && this.phase === 'fly') {
      const onDuck = Math.hypot(this.mx - d.x, this.my - d.y) <= d.r + 14;
      ctx.strokeStyle = onDuck ? '#ff1e1e' : '#39ff14';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(this.mx, this.my, 24, 0, Math.PI * 2);
      ctx.moveTo(this.mx - 34, this.my); ctx.lineTo(this.mx + 34, this.my);
      ctx.moveTo(this.mx, this.my - 34); ctx.lineTo(this.mx, this.my + 34);
      ctx.stroke();
    }
  },

  onMouseMove(x, y) { this.mx = x; this.my = y; },

  onKeyDown(e) { if (e.key.toUpperCase() === 'L') toggleLightgun(); },

  onMouseDown(x, y) {
    if (this.phase !== 'fly' || this.ammo <= 0) return;
    this.mx = x; this.my = y;
    this.ammo--;
    this.crtFlash = 0.11;
    playMicroOnce('dh-shoot.mp3', 0.9);

    const d = this.duck;
    if (Math.hypot(x - d.x, y - d.y) <= d.r + 18) {
      this.phase = 'hitPause';
      this.phaseT = 0.32;
      playMicroOnce('dh-fall.mp3', 0.9);
      return;
    }

    if (this.ammo <= 0) {
      this.triggerDogLaugh('SLUT PÅ SKOTT!');
    }
  }
};


// --- 26. SÄNK ALLA ATTACKERANDE FIENDER! (TIDLÖS + HÄLSA + MAGASIN) ---
const gameArenaFight = {
  id: 'arenaFight',
  noTimer: true,
  command: 'SÄNK ALLA FIENDER!',
  baseTime: 9.0,
  hp: 100,
  maxHp: 100,
  enemies: [],
  ammo: 0,
  maxAmmo: 0,
  mx: W / 2,
  my: H / 2,
  hurtFlash: 0,
  flashTimer: 0,

  start() {
    canvas.style.cursor = 'none';
    this.hp = 100;
    this.hurtFlash = 0;
    this.flashTimer = 0;
    this.enemies = [];

    const count = 5 + Math.min(3, Math.floor(round / 6));
    for (let i = 0; i < count; i++) {
      const strong = i === 0;
      this.enemies.push({
        x: 170 + Math.random() * (W - 340),
        y: 190 + Math.random() * 310,
        vx: (Math.random() < 0.5 ? 1 : -1) * (60 + Math.random() * 65) * speedMult,
        vy: (Math.random() < 0.5 ? 1 : -1) * (40 + Math.random() * 50) * speedMult,
        r: strong ? 54 : 46,
        hp: strong ? 2 : 1,
        charge: Math.random() * 1.2,
        chargeTime: Math.max(2.6, 3.8 / speedMult),
        icon: strong ? '👹' : '👾'
      });
    }
    this.maxAmmo = this.enemies.length + getDiff().extraAmmo;
    this.ammo = this.maxAmmo;
    playMicroOnce('go.mp3', 0.75);
  },

  cleanup() {
    canvas.style.cursor = 'default';
  },

  update(dt) {
    if (this.hurtFlash > 0) this.hurtFlash = Math.max(0, this.hurtFlash - dt);
    if (this.flashTimer > 0) this.flashTimer = Math.max(0, this.flashTimer - dt);

    for (const e of this.enemies) {
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      if (e.x < 100 || e.x > W - 100) e.vx *= -1;
      if (e.y < 160 || e.y > H - 150) e.vy *= -1;

      e.charge += dt;
      if (e.charge >= e.chargeTime) {
        e.charge = 0;
        this.hp = Math.max(0, this.hp - 15);
        this.hurtFlash = 0.25;
        if (this.hp <= 0) {
          playMicroOnce('mario_death_sound.mp3', 0.9);
          resolveMicrogame(false, 'HÄLSAN TOG SLUT!');
          return;
        } else {
          playMicroOnce('oof.mp3', 0.85);
          if (this.hp <= 30) playMicroOnce('alarm_low_health.mp3', 0.5);
        }
      }
    }
  },

  draw(ctx) {
    ctx.fillStyle = this.hurtFlash > 0 ? '#5c0000' : '#1b1b2f';
    ctx.fillRect(0, 0, W, H);

    if (lightgunMode && this.flashTimer > 0) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);
      return;
    }

    // Hälsomätare + antal fiender kvar
    ctx.fillStyle = '#000'; ctx.fillRect(W / 2 - 200, 80, 400, 28);
    ctx.fillStyle = this.hp > 50 ? '#2ecc71' : (this.hp > 30 ? '#f1c40f' : '#ff1e1e');
    ctx.fillRect(W / 2 - 196, 84, 392 * (this.hp / this.maxHp), 20);
    ctx.fillStyle = '#fff'; ctx.font = '20px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`HP ${this.hp}%  |  FIENDER KVAR: ${this.enemies.length}`, W / 2, 95);

    let onTarget = false;
    for (const e of this.enemies) {
      if (Math.hypot(this.mx - e.x, this.my - e.y) <= e.r + 12) onTarget = true;

      const ratio = e.charge / e.chargeTime;
      ctx.strokeStyle = ratio > 0.7 ? '#ff1e1e' : '#ffca28';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r + 10, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
      ctx.stroke();

      ctx.fillStyle = e.hp > 1 ? '#8e44ad' : '#c0392b';
      ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.font = `${Math.round(e.r * 1.15)}px sans-serif`;
      ctx.fillText(e.icon, e.x, e.y + 3);
    }

    if (!lightgunMode) {
      ctx.strokeStyle = onTarget ? '#ff1e1e' : '#39ff14';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(this.mx, this.my, 24, 0, Math.PI * 2);
      ctx.moveTo(this.mx - 34, this.my); ctx.lineTo(this.mx + 34, this.my);
      ctx.moveTo(this.mx, this.my - 34); ctx.lineTo(this.mx, this.my + 34);
      ctx.stroke();
    }

    drawAmmoBar(ctx, this.ammo, this.maxAmmo);
  },

  onMouseMove(x, y) {
    this.mx = x;
    this.my = y;
  },

  onKeyDown(e) {
    if (e.key.toUpperCase() === 'L') toggleLightgun();
  },

  onMouseDown(x, y) {
    this.mx = x; this.my = y;
    if (this.ammo <= 0) {
      playMicroOnce('click.mp3', 0.85);
      return;
    }
    this.ammo--;
    playMicroOnce('gunshot-sound.mp3', 0.75);
    if (lightgunMode) this.flashTimer = 0.08;

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (Math.hypot(x - e.x, y - e.y) <= e.r + 14) {
        e.hp--;
        if (e.hp <= 0) {
          this.enemies.splice(i, 1);
          playMicroOnce('explosion.mp3', 0.7);
          if (this.enemies.length === 0) {
            playMicroOnce('applause.mp3', 0.85);
            resolveMicrogame(true, 'ALLA FIENDER SÄNKTA!');
            return;
          }
        } else {
          playMicroOnce('hit.mp3', 0.8);
        }
        break;
      }
    }

    if (this.enemies.length > 0 && this.ammo <= 0) {
      playMicroOnce('click.mp3', 0.9);
      resolveMicrogame(false, 'SLUT PÅ SKOTT!');
    }
  }
};

// --- 53. REAKTION: VILDA VÄSTERN-DUELL MOT KAMEK! ---
const gameQuickDraw = {
  id: 'quickDraw',
  noTimer: true,
  command: 'VÄNTA PÅ SIGNALEN — SKJUT!',
  baseTime: 8.0,
  phase: 'wait', // 'wait' | 'draw' | 'done'
  waitT: 2.0,
  reactWindow: 0.65,

  start() {
    this.phase = 'wait';
    this.waitT = 1.4 + Math.random() * 2.4;
    this.reactWindow = Math.max(0.32, 0.72 / (0.65 + (Number(speedMult) || 1) * 0.35));
    playMicroOnce('reload.mp3', 0.85);
  },

  update(dt) {
    if (this.phase === 'wait') {
      this.waitT -= dt;
      if (this.waitT <= 0) {
        this.phase = 'draw';
        playMicroOnce('pling.mp3', 0.95);
      }
    } else if (this.phase === 'draw') {
      this.reactWindow -= dt;
      if (this.reactWindow <= 0) {
        this.phase = 'done';
        playMicroOnce('gunshot-sound.mp3', 0.9);
        playMicroOnce('death.wav', 0.85);
        resolveMicrogame(false, 'FÖR LÅNGSAM! KAMEK SKÖT FÖRST!');
      }
    }
  },

  fire() {
    if (this.phase === 'done') return;
    if (this.phase === 'wait') {
      this.phase = 'done';
      playMicroOnce('windows_error.wav', 0.85);
      playMicroOnce('kaos_laugh.mp3', 0.9);
      resolveMicrogame(false, 'TJUVSTART!! KAMEK SKRATTAR!');
    } else if (this.phase === 'draw') {
      this.phase = 'done';
      playMicroOnce('gunshot-sound.mp3', 0.9);
      playMicroOnce('08 - 000B - Ooph.wav', 0.9);
      resolveMicrogame(true, 'BLIXTSNABB! KAMEK TRÄFFAD!');
    }
  },

  draw(ctx) {
    ctx.fillStyle = this.phase === 'draw' ? '#b71c1c' : '#3e2723';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#5d4037'; ctx.fillRect(0, 500, W, 220);

    // Spelaren (vänster) vs Kamek (höger)
    ctx.font = '110px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🤠', 260, 440);
    drawKamek(ctx, W - 260, 430, 150);

    if (this.phase === 'wait') {
      ctx.fillStyle = '#ffeb3b'; ctx.font = '68px Bangers';
      ctx.fillText('VÄNTA... RÖR INTE KNAPPEN!', W / 2, 220);
    } else if (this.phase === 'draw') {
      ctx.fillStyle = '#39ff14'; ctx.font = '130px Luckiest Guy';
      ctx.fillText('SKJUT!!', W / 2, 235);
    }
  },

  onKeyDown(e) { if (e.code === 'Space') this.fire(); },
  onMouseDown() { this.fire(); }
};



const gameDestroySpeaker = {
  id: 'destroySpeaker',
  command: 'AKTA LAVAN, SKJUT FIENDER & PAJJA HÖGTALAREN!',
  noTimer: true,
  camX: 0,
  player: { x: 120, y: 490, vx: 0, vy: 0, grounded: true, facing: 1 },
  keys: {},
  _kd: null, _ku: null,
  lavaPits: [
    { x: 460, w: 130 },
    { x: 1040, w: 150 },
    { x: 1620, w: 140 }
  ],
  platforms: [
    { x: 440, y: 385, w: 160 },
    { x: 1020, y: 375, w: 180 },
    { x: 1590, y: 380, w: 180 }
  ],
  enemies: [],
  bullets: [],
  speaker: { x: 2050, y: 360, hp: 5, maxHp: 5, shakeT: 0 },
  pulseT: 0,

  start() {
    this.camX = 0;
    this.pulseT = 0;
    this.player = { x: 120, y: 490, vx: 0, vy: 0, grounded: true, facing: 1 };
    this.bullets = [];
    this.speaker = { x: 2050, y: 360, hp: 5, maxHp: 5, shakeT: 0 };

    this.enemies = [
      { x: 740,  y: 465, vx: -90,  hp: 2, alive: true, icon: '👾' },
      { x: 1340, y: 465, vx: -110, hp: 2, alive: true, icon: '🤖' },
      { x: 1860, y: 465, vx: -120, hp: 2, alive: true, icon: '🐢' }
    ];

    // Pausa Jukeboxen tillfälligt så den irriterande låten hörs tydligt!
    if (typeof jukeboxAudio !== 'undefined' && jukeboxAudio) {
      jukeboxAudio.pause();
    }
    playRandomChorus(0.78);

    this._kd = (e) => {
      this.keys[e.code] = true;
      // Hoppa med W eller Pil Upp
      if ((e.code === 'KeyW' || e.code === 'ArrowUp') && this.player.grounded) {
        this.player.vy = -650;
        this.player.grounded = false;
        playMicroOnce('cartoon-boing_7vRWDIc.mp3', 0.6);
      }
      // Skjut med SPACE eller F / Enter
      if (e.code === 'Space' || e.code === 'KeyF' || e.code === 'Enter') {
        this.shoot();
      }
    };
    this._ku = (e) => { this.keys[e.code] = false; };
    window.addEventListener('keydown', this._kd);
    window.addEventListener('keyup', this._ku);
  },

  cleanup() {
    stopMicroAudio();
    if (this._kd) window.removeEventListener('keydown', this._kd);
    if (this._ku) window.removeEventListener('keyup', this._ku);
    if (typeof startJukebox === 'function') startJukebox();
  },

  shoot() {
    if (this.bullets.length >= 6) return;
    playMicroOnce('laser.mp3', 0.55);
    this.bullets.push({
      x: this.player.x + this.player.facing * 28,
      y: this.player.y - 26,
      vx: this.player.facing * 780
    });
  },

  onMouseDown() {
    // Går även att skjuta med vänsterklick!
    this.shoot();
  },

  failLava() {
    stopMicroAudio();
    playMicroOnce('mario_death_sound.mp3', 0.9);
    resolveMicrogame(false, 'DU RAMLADE NER I LAVAN! 🔥');
  },

  update(dt) {
    this.pulseT += dt * 12;
    if (this.speaker.shakeT > 0) this.speaker.shakeT -= dt;

    const p = this.player;
    const prevY = p.y;

    // Rörelse (A/D eller Piltangenter)
    const left = this.keys['KeyA'] || this.keys['ArrowLeft'];
    const right = this.keys['KeyD'] || this.keys['ArrowRight'];
    if (left) { p.vx = -310; p.facing = -1; }
    else if (right) { p.vx = 310; p.facing = 1; }
    else { p.vx *= Math.pow(0.001, dt); }

    p.x = Math.max(40, Math.min(this.speaker.x - 45, p.x + p.vx * dt));
    p.vy += 1600 * dt;
    p.y += p.vy * dt;
    p.grounded = false;

    // Plattformar över lavan
    for (const plat of this.platforms) {
      if (p.x + 16 > plat.x && p.x - 16 < plat.x + plat.w && p.vy >= 0 && prevY <= plat.y + 10 && p.y >= plat.y) {
        p.y = plat.y;
        p.vy = 0;
        p.grounded = true;
      }
    }

    // Mark eller lava
    const inLava = this.lavaPits.some(l => p.x > l.x + 14 && p.x < l.x + l.w - 14);
    if (!inLava && p.y >= 510) {
      p.y = 510;
      p.vy = 0;
      p.grounded = true;
    }
    if (inLava && p.y >= 518) {
      this.failLava();
      return;
    }

    // Skott & träffar på fiender / högtalaren
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.x += b.vx * dt;
      if (Math.abs(b.x - p.x) > 950) {
        this.bullets.splice(i, 1);
        continue;
      }

      // Träff på fiende
      let hitSomething = false;
      for (const en of this.enemies) {
        if (!en.alive) continue;
        if (Math.abs(b.x - en.x) < 34 && Math.abs(b.y - en.y) < 36) {
          en.hp--;
          hitSomething = true;
          playMicroOnce('hit.mp3', 0.75);
          if (en.hp <= 0) {
            en.alive = false;
            playMicroOnce('explosion.mp3', 0.7);
          }
          break;
        }
      }
      if (hitSomething) {
        this.bullets.splice(i, 1);
        continue;
      }

      // Träff på jättehögtalaren längst fram!
      if (b.x >= this.speaker.x - 45 && b.y >= this.speaker.y - 30 && b.y <= 510) {
        this.bullets.splice(i, 1);
        this.speaker.hp--;
        this.speaker.shakeT = 0.18;
        playMicroOnce('hit.mp3', 0.85);

        if (this.speaker.hp <= 0) {
          stopMicroAudio();
          playMicroOnce('explosion_big.mp3', 0.95);
          playMicroOnce('08 - 0019 - Yippee.wav', 0.9);
          resolveMicrogame(true, 'HÖGTALAREN PAJJ! ÄNTLIGEN TYST! 🔇');
          return;
        }
      }
    }

    // Fiender patrullerar och skadar vid krock
    for (const en of this.enemies) {
      if (!en.alive) continue;
      en.x += en.vx * dt;
      if (en.x < 630 || en.x > 1940) en.vx *= -1;
      if (Math.abs(p.x - en.x) < 34 && Math.abs((p.y - 24) - en.y) < 36) {
        stopMicroAudio();
        playMicroOnce('08 - 000A - Lose Health.wav', 0.9);
        resolveMicrogame(false, 'EN FIENDE STOPPADE DIG!');
        return;
      }
    }

    this.camX = Math.max(0, Math.min(1120, p.x - 300));
  },

  draw(ctx) {
    // Bakgrund som pulserar i takt med den irriterande musiken
    const beat = Math.sin(this.pulseT) > 0;
    ctx.fillStyle = beat ? '#2c0735' : '#1b0424';
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(-this.camX, 0);

    // Marksegment & glödande lava i groparna
    ctx.fillStyle = '#37474f';
    ctx.fillRect(0, 510, 460, 210);
    ctx.fillRect(590, 510, 450, 210);
    ctx.fillRect(1190, 510, 430, 210);
    ctx.fillRect(1760, 510, 520, 210);

    for (const l of this.lavaPits) {
      ctx.fillStyle = beat ? '#ff3d00' : '#ff9100';
      ctx.fillRect(l.x, 522, l.w, 198);
      ctx.fillStyle = '#ffea00';
      ctx.fillRect(l.x, 522, l.w, 10);
    }

    // Svävande plattformar
    for (const plat of this.platforms) {
      ctx.fillStyle = '#90a4ae';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 4;
      ctx.fillRect(plat.x, plat.y, plat.w, 22);
      ctx.strokeRect(plat.x, plat.y, plat.w, 22);
    }

    // Fiender
    ctx.font = '50px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const en of this.enemies) {
      if (en.alive) ctx.fillText(en.icon, en.x, en.y);
    }

    // Skott
    ctx.fillStyle = '#39ff14';
    for (const b of this.bullets) {
      ctx.fillRect(b.x - 12, b.y - 5, 24, 10);
    }

    // Spelaren med laserpistol
    ctx.font = '52px sans-serif';
    ctx.fillText('🏃‍♂️', this.player.x, this.player.y - 24);
    ctx.fillStyle = '#ffeb3b';
    ctx.fillRect(this.player.x + (this.player.facing > 0 ? 12 : -30), this.player.y - 30, 18, 8);

    // JÄTTEHÖGTALAREN LÄNGST TILL HÖGER
    const sx = this.speaker.x + (this.speaker.shakeT > 0 ? (Math.random() - 0.5) * 18 : 0);
    ctx.fillStyle = '#111';
    ctx.strokeStyle = '#ff1744';
    ctx.lineWidth = 6;
    ctx.fillRect(sx - 45, this.speaker.y, 90, 150);
    ctx.strokeRect(sx - 45, this.speaker.y, 90, 150);

    // Pulserande högtalarkoner + noter
    const coneR = beat ? 26 : 20;
    ctx.fillStyle = '#424242';
    ctx.beginPath(); ctx.arc(sx, this.speaker.y + 45, coneR * 0.7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(sx, this.speaker.y + 108, coneR, 0, Math.PI * 2); ctx.fill();

    ctx.font = '38px sans-serif';
    ctx.fillText(beat ? '🔊🎶' : '📢🎵', sx - 55, this.speaker.y - 24);

    // HP-mätare ovanför högtalaren
    ctx.fillStyle = '#000';
    ctx.fillRect(sx - 45, this.speaker.y - 62, 90, 14);
    ctx.fillStyle = '#ff1744';
    ctx.fillRect(sx - 43, this.speaker.y - 60, 86 * (this.speaker.hp / this.speaker.maxHp), 10);

    ctx.restore();

    ctx.fillStyle = '#ffeb3b';
    ctx.font = '26px Bangers';
    ctx.textAlign = 'center';
    ctx.fillText('A/D = SPRING  |  W/UPP = HOPPA OVER LAVAN  |  SPACE / KLICK = SKJUT SÖNDER HÖGTALAREN!', W / 2, H - 28);
  }
};


// --- 75. HINDERBANA -> NYCKEL -> LÅS -> FÖRSTÖR BANDSPELAREN (BANDSPELARE.JFIF)! ---
const boomboxImg = new Image();
boomboxImg.src = 'bandspelare.jfif';

const ANNOYING_CHORUS_TRACKS = [
  // Klassiska svenska & nordiska öronmaskar
  { file: '../caramelldansen.mp3',             chorusAt: 28 },
  { file: '../rosa_helikopter.mp3',            chorusAt: 24 },
  { file: '../boten_anna.mp3',                 chorusAt: 34 },
  { file: '../sandstorm.mp3',                  chorusAt: 31 },
  { file: '../everytime_we_touch.mp3',         chorusAt: 38 },
  { file: '../barbie_girl.mp3',                chorusAt: 26 },
  { file: '../blue.mp3',                       chorusAt: 32 },
  { file: '../we_like_to_party.mp3',           chorusAt: 32 },
  { file: '../boom_boom_boom.mp3',             chorusAt: 28 },
  { file: '../cotton_eye_joe.mp3',             chorusAt: 25 },
  { file: '../dragostea_del_tei.mp3',          chorusAt: 44 },
  { file: '../no_limit.mp3',                   chorusAt: 30 },
  { file: '../what_is_love.mp3',               chorusAt: 30 },

  // Meme-låtar, spelmusik & saxofon-loopar
  { file: '../never_gonna_give_you_up.mp3',    chorusAt: 43 },
  { file: '../axel_f.mp3',                     chorusAt: 25 },
  { file: '../rasputin.mp3',                   chorusAt: 44 },
  { file: '../the_final_countdown.mp3',        chorusAt: 42 },
  { file: '../through_the_fire_and_flames.mp3',chorusAt: 54 }
];

const gameBoomboxAssault = {
  id: 'boomboxAssault',
  noTimer: true, // Ingen fast timer — låten som spelas är tidsgränsen!
  command: 'HÄMTA NYCKELN, LÅS UPP & FÖRSTÖR BANDSPELAREN!',
  baseTime: 99,
  phase: 'obstacle', // 'obstacle' | 'lock' | 'arena'
  player: { x: 110, y: 500, vx: 0, vy: 0, grounded: true, hp: 100, maxHp: 100, invuln: 0 },
  keys: {},
  _kd: null, _ku: null,
  // Fas 1: Hinderbana + nyckel
  spikes: [
    { x: 340, w: 75 },
    { x: 640, w: 85 },
    { x: 920, w: 75 }
  ],
  platforms: [
    { x: 310, y: 400, w: 135 },
    { x: 610, y: 385, w: 150 },
    { x: 895, y: 400, w: 135 }
  ],
  keyItem: { x: 1130, y: 455, taken: false, symbol: '⭐', colorName: 'GUL', colorHex: '#f1c40f' },
  // Fas 2: 3 lås
  locks: [],
  lockMsg: '',
  // Fas 3: Bandspelare, fiender, sikte, skott & bomber
  boombox: { x: 1060, y: 395, w: 220, h: 165, hp: 100, maxHp: 100, shakeT: 0 },
  ammo: 24,
  maxAmmo: 24,
  bombs: 4,
  thrownBombs: [],
  enemies: [],
  enemyShots: [],
  drops: [],
  spawnTimer: 1.5,
  aimX: W / 2,
  aimY: H / 2,
  aimOnTarget: false,
  songAudio: null,
  songProgress: 0,
  stutterT: 0,

  start() {
    if (typeof updateNowPlayingHUD === 'function') updateNowPlayingHUD();
    this.phase = 'obstacle';
    this.player = { x: 110, y: 500, vx: 0, vy: 0, grounded: true, hp: 100, maxHp: 100, invuln: 0 };
    this.keys = {};
    this.thrownBombs = [];
    this.enemies = [];
    this.enemyShots = [];
    this.drops = [];
    this.ammo = 24;
    this.maxAmmo = 24;
    this.bombs = 4;
    this.spawnTimer = 1.2;
    this.songProgress = 0;
    this.stutterT = 0;

    // Slumpa nyckelns symbol & rätt lås
    const lockTypes = [
      { symbol: '🔥', colorName: 'RÖD', colorHex: '#e74c3c' },
      { symbol: '💧', colorName: 'BLÅ', colorHex: '#3498db' },
      { symbol: '⚡', colorName: 'GUL', colorHex: '#f1c40f' }
    ];
    const chosen = lockTypes[Math.floor(Math.random() * lockTypes.length)];
    this.keyItem = { x: 1130, y: 455, taken: false, ...chosen };
    this.locks = lockTypes.sort(() => Math.random() - 0.5).map((lt, idx) => ({
      ...lt,
      x: 340 + idx * 300,
      y: 380,
      isMatch: lt.colorName === chosen.colorName
    }));
    this.lockMsg = `Nyckeln har symbolen ${chosen.symbol} — klicka på rätt lås!`;

    this.boombox = { x: 1060, y: 395, w: 220, h: 165, hp: 100, maxHp: 100, shakeT: 0 };

    // Starta låt direkt på refrängen (utan loop — låten från refrängen till slutet är tidsgränsen!)
    stopMicroAudio();
    const songMeta = playRandomChorusAsTimer(
  0.75,
  () => {
    if (state === 'playing' && currentGame === this) {
      this.failGame('LÅTEN TOG SLUT! BANDSPELAREN ÖVERLEVDE! 🎵');
    }
  },
  () => {
    this.fallbackEndAt = performance.now() + 45000;
  }
);
this.songAudio = songMeta.audio;
this.songStartAt = songMeta.startAt;

    this._kd = (e) => {
      this.keys[e.code] = true;
      if ((e.code === 'KeyW' || e.code === 'ArrowUp' || e.code === 'Space') && this.player.grounded && this.phase !== 'lock') {
        this.player.vy = -640;
        this.player.grounded = false;
        playMicroOnce('cartoon-boing_7vRWDIc.mp3', 0.6);
      }
      if (this.phase === 'lock') {
        const n = parseInt(e.key, 10);
        if (n >= 1 && n <= 3) this.tryUnlock(this.locks[n - 1]);
      }
      if (this.phase === 'arena' && (e.code === 'KeyB' || e.code === 'KeyE' || e.code === 'ShiftLeft')) {
        this.throwBomb();
      }
    };
    this._ku = (e) => { this.keys[e.code] = false; };
    window.addEventListener('keydown', this._kd);
    window.addEventListener('keyup', this._ku);
  },

  cleanup() {
    canvas.style.cursor = 'default';
    if (this.songAudio) {
      this.songAudio.onended = null;
      this.songAudio.pause();
      this.songAudio = null;
    }
    stopMicroAudio();
    if (this._kd) window.removeEventListener('keydown', this._kd);
    if (this._ku) window.removeEventListener('keyup', this._ku);
  },

  failGame(msg) {
    canvas.style.cursor = 'default';
    if (this.songAudio) {
      this.songAudio.onended = null;
      this.songAudio.pause();
    }
    stopMicroAudio();
    playMicroOnce('mario_death_sound.mp3', 0.9);
    resolveMicrogame(false, msg);
  },

  hurtPlayer(dmg, customDeathMsg = 'DU BLEV UTKASTAD! (0 HP)') {
    if (this.player.invuln > 0) return;
    this.player.hp = Math.max(0, this.player.hp - dmg);
    this.player.invuln = 0.65;
    playMicroOnce('08 - 000A - Lose Health.wav', 0.85);
    if (this.player.hp <= 0) {
      this.failGame(customDeathMsg);
    }
  },

  tryUnlock(lockObj) {
    if (!lockObj || this.phase !== 'lock') return;
    if (lockObj.isMatch) {
      playMicroOnce('ding-sound-effect_1.mp3', 0.9);
      this.phase = 'arena';
      this.player.x = 150;
      this.player.y = 500;
      canvas.style.cursor = 'none';
      // Spawna första vågen fiender i bandspelar-arenan
      this.spawnEnemy();
      this.spawnEnemy();
    } else {
      playMicroOnce('windows_error.wav', 0.9);
      this.lockMsg = `❌ FEL LÅS! Symbolen ${this.keyItem.symbol} passar INTE i ${lockObj.colorName}!`;
      this.hurtPlayer(25, 'ELSTÖT FRÅN FEL LÅS! (0 HP)');
    }
  },

  spawnEnemy() {
    if (this.enemies.length >= 4) return;
    this.enemies.push({
      x: 520 + Math.random() * 380,
      y: 210 + Math.random() * 250,
      vx: (Math.random() < 0.5 ? 1 : -1) * (135 + Math.random() * 80),
      vy: (Math.random() < 0.5 ? 1 : -1) * (95 + Math.random() * 60),
      r: 34,
      hp: 2,
      shootT: 1.4 + Math.random() * 1.2,
      icon: Math.random() < 0.5 ? '👾' : '🤖'
    });
  },

  throwBomb() {
    if (this.phase !== 'arena' || this.bombs <= 0) return;
    this.bombs--;
    playMicroOnce('cartoon-boing_7vRWDIc.mp3', 0.7);
    const dx = this.aimX - this.player.x;
    const dy = (this.aimY - (this.player.y - 30)) - 220;
    this.thrownBombs.push({
      x: this.player.x + 20,
      y: this.player.y - 35,
      vx: Math.max(260, Math.min(820, dx * 1.25)),
      vy: Math.max(-680, Math.min(-240, dy * 1.15)),
      rot: 0
    });
  },

  damageBoombox(amount) {
    const bb = this.boombox;
    bb.hp = Math.max(0, bb.hp - amount);
    bb.shakeT = 0.25;

    if (bb.hp <= 0) {
      canvas.style.cursor = 'default';
      if (this.songAudio) {
        this.songAudio.onended = null;
        this.songAudio.pause();
      }
      stopMicroAudio();
      playMicroOnce('explosion.mp3', 0.95);
      playMicroOnce('08 - 0019 - Yippee.wav', 0.9);
      resolveMicrogame(true, 'BANDSPELAREN TOTALFÖRSTÖRD! 💥🔇');
    }
  },

  update(dt) {
    if (this.songAudio && this.songAudio.duration && !isNaN(this.songAudio.duration)) {
      const startOffset = this.songStartAt || 0;
      const totalWindow = Math.max(1, this.songAudio.duration - startOffset);
      const elapsed = Math.max(0, this.songAudio.currentTime - startOffset);
      this.songProgress = Math.min(1, elapsed / totalWindow);
    } else if (this.fallbackEndAt) {
      const rem = this.fallbackEndAt - performance.now();
      this.songProgress = Math.min(1, 1 - rem / 45000);
      if (rem <= 0) {
        this.failGame('LÅTEN TOG SLUT! BANDSPELAREN ÖVERLEVDE! 🎵');
        return;
      }
    }

    // Sista stadiet (<= 25% HP): bandspelaren hackar och musiken Hackar/stutter!
    if (this.phase === 'arena' && this.boombox.hp <= 25 && this.boombox.hp > 0 && this.songAudio) {
      this.stutterT += dt;
      if (this.stutterT > 0.22) {
        this.stutterT = 0;
        if (!this.songAudio.paused) this.songAudio.pause();
        else this.songAudio.play().catch(() => {});
      }
    }

    const p = this.player;
    if (p.invuln > 0) p.invuln = Math.max(0, p.invuln - dt);

    // === FAS 1: HINDERBANA & NYCKEL ===
    if (this.phase === 'obstacle') {
      const prevY = p.y;
      const left = this.keys['KeyA'] || this.keys['ArrowLeft'];
      const right = this.keys['KeyD'] || this.keys['ArrowRight'];
      p.vx = left ? -310 : (right ? 310 : p.vx * Math.pow(0.001, dt));
      p.x = Math.max(45, Math.min(W - 60, p.x + p.vx * dt));

      p.vy += 1580 * dt;
      p.y += p.vy * dt;
      p.grounded = false;

      for (const plat of this.platforms) {
        if (p.x + 16 > plat.x && p.x - 16 < plat.x + plat.w && p.vy >= 0 && prevY <= plat.y + 10 && p.y >= plat.y) {
          p.y = plat.y;
          p.vy = 0;
          p.grounded = true;
        }
      }

      if (p.y >= 520) {
        p.y = 520;
        p.vy = 0;
        p.grounded = true;
      }

      // Taggfällor på marken
      for (const sp of this.spikes) {
        if (p.x + 14 > sp.x && p.x - 14 < sp.x + sp.w && p.y >= 506) {
          p.vy = -440;
          this.hurtPlayer(34, 'DU TRAMPADE PÅ TAGGFÄLLORNA! (0 HP)');
          if (p.hp <= 0) return;
        }
      }

      // Plocka upp nyckeln -> gå vidare till låspusslet!
      if (!this.keyItem.taken && Math.hypot(p.x - this.keyItem.x, (p.y - 25) - this.keyItem.y) < 55) {
        this.keyItem.taken = true;
        playMicroOnce('pling.mp3', 0.9);
        this.phase = 'lock';
      }
      return;
    }

    // === FAS 2: LÅSPUSSLET ===
    if (this.phase === 'lock') {
      return;
    }

    // === FAS 3: BANDSPELAR-ARENAN ===
    const bb = this.boombox;
    if (bb.shakeT > 0) bb.shakeT = Math.max(0, bb.shakeT - dt);

    // Spelaren kan röra sig fritt i vänstra delen av arenan (x: 60 -> 660)
    const left = this.keys['KeyA'] || this.keys['ArrowLeft'];
    const right = this.keys['KeyD'] || this.keys['ArrowRight'];
    p.vx = left ? -300 : (right ? 300 : p.vx * Math.pow(0.001, dt));
    p.x = Math.max(60, Math.min(680, p.x + p.vx * dt));
    p.vy += 1580 * dt;
    p.y += p.vy * dt;
    if (p.y >= 520) { p.y = 520; p.vy = 0; p.grounded = true; }

    // Sikte blir rött om det pekar på en fiende ELLER bandspelaren!
    const onEnemy = this.enemies.some(en => Math.hypot(this.aimX - en.x, this.aimY - en.y) <= en.r + 12);
    const onBox = this.aimX >= bb.x - bb.w / 2 && this.aimX <= bb.x + bb.w / 2 &&
                  this.aimY >= bb.y - bb.h / 2 && this.aimY <= bb.y + bb.h / 2;
    this.aimOnTarget = onEnemy || onBox;

    // Spawna nya fiender löpande
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = 2.6;
      this.spawnEnemy();
    }

    // Uppdatera fiender
    for (const en of this.enemies) {
      en.x += en.vx * dt;
      en.y += en.vy * dt;
      if (en.x < 450 || en.x > 910) en.vx *= -1;
      if (en.y < 165 || en.y > 475) en.vy *= -1;

      en.shootT -= dt;
      if (en.shootT <= 0) {
        en.shootT = 2.1;
        const ang = Math.atan2((p.y - 25) - en.y, p.x - en.x);
        this.enemyShots.push({
          x: en.x, y: en.y,
          vx: Math.cos(ang) * 330,
          vy: Math.sin(ang) * 330
        });
      }
    }

    // Fiendeskott mot spelaren
    for (let i = this.enemyShots.length - 1; i >= 0; i--) {
      const s = this.enemyShots[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.x < 0 || s.x > W || s.y < 0 || s.y > H) {
        this.enemyShots.splice(i, 1);
        continue;
      }
      if (Math.hypot(s.x - p.x, s.y - (p.y - 26)) < 28) {
        this.enemyShots.splice(i, 1);
        this.hurtPlayer(20, 'FIENDERNA SKÖT NER DIG! (0 HP)');
        if (p.hp <= 0) return;
      }
    }

    // Kastade bomber mot bandspelaren
    for (let i = this.thrownBombs.length - 1; i >= 0; i--) {
      const b = this.thrownBombs[i];
      b.vy += 980 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.rot += 9 * dt;

      const hitBox = b.x >= bb.x - bb.w / 2 && b.x <= bb.x + bb.w / 2 &&
                     b.y >= bb.y - bb.h / 2 && b.y <= bb.y + bb.h / 2;
      if (hitBox || b.y >= 520) {
        this.thrownBombs.splice(i, 1);
        playMicroOnce('explosion.mp3', 0.9);
        if (typeof FX !== 'undefined') FX.spawnExplosion(b.x, b.y, 24);
        if (hitBox) {
          this.damageBoombox(22); // En bomb gör 22% skada!
          if (bb.hp <= 0) return;
        }
      }
    }

    // Plocka upp ammolådor/bomber som fiender tappat
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const d = this.drops[i];
      d.y = Math.min(502, d.y + 220 * dt);
      if (Math.hypot(p.x - d.x, (p.y - 20) - d.y) < 48) {
        this.drops.splice(i, 1);
        playMicroOnce('pling.mp3', 0.8);
        this.ammo = Math.min(this.maxAmmo, this.ammo + 8);
        this.bombs = Math.min(5, this.bombs + 1);
      }
    }

    // Kontrollera om både skott och bomber är helt slut innan bandspelaren är förstörd
    if (this.ammo <= 0 && this.bombs <= 0 && this.thrownBombs.length === 0 && this.drops.length === 0 && bb.hp > 0) {
      this.failGame('SLUT PÅ SKOTT OCH BOMBER!');
    }
  },

  drawBoombox(ctx) {
    const bb = this.boombox;
    const stage = bb.hp > 75 ? 1 : (bb.hp > 50 ? 2 : (bb.hp > 25 ? 3 : 4));
    const jx = (bb.shakeT > 0 ? (Math.random() - 0.5) * 18 : 0) + (stage === 4 ? (Math.random() - 0.5) * 8 : 0);
    const jy = (bb.shakeT > 0 ? (Math.random() - 0.5) * 14 : 0) + (stage === 4 ? (Math.random() - 0.5) * 6 : 0);

    ctx.save();
    ctx.translate(bb.x + jx, bb.y + jy);
    if (stage >= 3) ctx.rotate(stage === 4 ? -0.09 : 0.04);

    // Rita bandspelare.jfif (eller vektorritad bergsprängare som fallback)
    if (boomboxImg.complete && boomboxImg.naturalWidth > 0) {
      ctx.drawImage(boomboxImg, -bb.w / 2, -bb.h / 2, bb.w, bb.h);
    } else {
      ctx.fillStyle = '#37474f';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 5;
      ctx.fillRect(-bb.w / 2, -bb.h / 2, bb.w, bb.h);
      ctx.strokeRect(-bb.w / 2, -bb.h / 2, bb.w, bb.h);
      ctx.fillStyle = '#111';
      ctx.beginPath(); ctx.arc(-62, 10, 42, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(62, 10, 42, 0, Math.PI * 2); ctx.fill();
    }

    // Ram & skadeeffekter per stadium!
    ctx.strokeStyle = stage === 4 ? '#ff1744' : (stage === 3 ? '#ff9100' : '#ffca28');
    ctx.lineWidth = 5;
    ctx.strokeRect(-bb.w / 2, -bb.h / 2, bb.w, bb.h);

    if (stage >= 2) {
      // Stadium 2+: Sprickor & blixtar
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-70, -60); ctx.lineTo(-30, -10); ctx.lineTo(-55, 35);
      ctx.moveTo(65, -50);  ctx.lineTo(35, 5);   ctx.lineTo(75, 50);
      ctx.stroke();
      ctx.font = '34px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚡', -55, -20);
    }

    if (stage >= 3) {
      // Stadium 3+: Svart rök & bucklor
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.fillRect(-bb.w / 2, -bb.h / 2, bb.w, bb.h);
      ctx.font = '48px sans-serif';
      ctx.fillText('💨🔥', 10, -78);
    }

    if (stage === 4) {
      // Stadium 4 (<=25%): Kritiskt brinnande!
      ctx.fillStyle = 'rgba(255, 23, 68, 0.32)';
      ctx.fillRect(-bb.w / 2, -bb.h / 2, bb.w, bb.h);
      ctx.font = '54px sans-serif';
      ctx.fillText('💥🔥💥', 0, 0);
    }

    // Hälsomätare (100% -> 0%) ovanför bandspelaren
    ctx.fillStyle = '#000';
    ctx.fillRect(-100, -bb.h / 2 - 36, 200, 22);
    ctx.fillStyle = stage === 4 ? '#ff1744' : (stage >= 2 ? '#ff9100' : '#39ff14');
    ctx.fillRect(-97, -bb.h / 2 - 33, 194 * (bb.hp / bb.maxHp), 16);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`BANDSPELARE ${bb.hp}%`, 0, -bb.h / 2 - 25);

    ctx.restore();
  },

  draw(ctx) {
    // Bakgrund
    drawBgImage(ctx, this.phase === 'arena' ? 'disco' : 'death_area', '#1c1033', 0.45);

    // Låtens förloppsmätare (visar hur mycket av låten som återstår som tidsgräns!)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(W / 2 - 230, 74, 460, 26);
    ctx.fillStyle = this.songProgress > 0.8 ? '#ff1744' : '#00e5ff';
    ctx.fillRect(W / 2 - 226, 78, 452 * (1 - this.songProgress), 18);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🎵 LÅTEN ÄR DIN TIDSGRÄNS!', W / 2, 87);

    // Spelarens HP uppe till vänster
    ctx.fillStyle = '#000';
    ctx.fillRect(28, 74, 240, 28);
    ctx.fillStyle = this.player.hp > 40 ? '#2ecc71' : '#ff1744';
    ctx.fillRect(32, 78, 232 * (this.player.hp / this.player.maxHp), 20);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(`DIN HP: ${this.player.hp}%`, 148, 89);

    // === RITNING FAS 1: HINDERBANAN ===
    if (this.phase === 'obstacle') {
      ctx.fillStyle = '#37474f';
      ctx.fillRect(0, 520, W, 200);

      for (const plat of this.platforms) {
        ctx.fillStyle = '#78909c';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 4;
        ctx.fillRect(plat.x, plat.y, plat.w, 22);
        ctx.strokeRect(plat.x, plat.y, plat.w, 22);
      }

      ctx.font = '38px sans-serif';
      for (const sp of this.spikes) {
        ctx.fillText('🔺🔺', sp.x + sp.w / 2, 508);
      }

      // Nyckeln längst till höger
      if (!this.keyItem.taken) {
        const bob = Math.sin(performance.now() / 160) * 8;
        ctx.font = '64px sans-serif';
        ctx.fillText('🔑', this.keyItem.x, this.keyItem.y + bob);
        ctx.font = '32px sans-serif';
        ctx.fillText(this.keyItem.symbol, this.keyItem.x, this.keyItem.y - 46 + bob);
      }

      ctx.font = '56px sans-serif';
      ctx.fillText('🏃‍♂️', this.player.x, this.player.y - 26);

      ctx.fillStyle = '#ffeb3b';
      ctx.font = '26px Russo One, sans-serif';
      ctx.fillText('STEG 1: HOPPA ÖVER HINDERNA & HÄMTA NYCKELN! (A/D + SPACE/W)', W / 2, 132);
      return;
    }

    // === RITNING FAS 2: LÅSPUSSLET ===
    if (this.phase === 'lock') {
      ctx.fillStyle = '#ffeb3b';
      ctx.font = '30px Russo One, sans-serif';
      ctx.fillText('STEG 2: VILKET LÅS PASSAR DIN NYCKEL?', W / 2, 145);

      // Visa nyckeln som hämtades
      ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
      ctx.strokeStyle = '#ffca28';
      ctx.lineWidth = 4;
      ctx.fillRect(W / 2 - 190, 180, 380, 74);
      ctx.strokeRect(W / 2 - 190, 180, 380, 74);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText(`🔑 DIN NYCKEL:  ${this.keyItem.symbol}  (${this.keyItem.colorName})`, W / 2, 218);

      // 3 lås-dörrar
      this.locks.forEach((lk, idx) => {
        ctx.fillStyle = lk.colorHex;
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 6;
        ctx.fillRect(lk.x - 105, lk.y - 90, 210, 190);
        ctx.strokeRect(lk.x - 105, lk.y - 90, 210, 190);

        ctx.font = '56px sans-serif';
        ctx.fillText('🔒', lk.x, lk.y - 24);
        ctx.fillText(lk.symbol, lk.x, lk.y + 42);
        ctx.fillStyle = '#000';
        ctx.font = 'bold 18px sans-serif';
        ctx.fillText(`[${idx + 1}] ${lk.colorName}`, lk.x, lk.y + 82);
      });

      ctx.fillStyle = '#ff8a80';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText(this.lockMsg, W / 2, 535);
      return;
    }

    // === RITNING FAS 3: BANDSPELAR-ARENAN ===
    ctx.fillStyle = '#263238';
    ctx.fillRect(0, 520, W, 200);

    // Rita bandspelaren i sitt aktuella skadestadium
    this.drawBoombox(ctx);

    // Fiender
    ctx.font = '54px sans-serif';
    for (const en of this.enemies) {
      ctx.fillText(en.icon, en.x, en.y);
    }

    // Fiendeskott
    ctx.fillStyle = '#ff1744';
    for (const s of this.enemyShots) {
      ctx.beginPath();
      ctx.arc(s.x, s.y, 10, 0, Math.PI * 2);
      ctx.fill();
    }

    // Kastade bomber
    ctx.font = '40px sans-serif';
    for (const b of this.thrownBombs) {
      ctx.fillText('💣', b.x, b.y);
    }

    // Tappad ammo/bomber
    ctx.font = '38px sans-serif';
    for (const d of this.drops) {
      ctx.fillText('📦', d.x, d.y);
    }

    // Spelaren (blinkar vid odödlighet)
    if (this.player.invuln <= 0 || Math.floor(this.player.invuln * 20) % 2 === 0) {
      ctx.font = '58px sans-serif';
      ctx.fillText('🤠', this.player.x, this.player.y - 28);
    }

    // HUD för skott & bomber längst ner
    ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
    ctx.fillRect(W / 2 - 340, H - 56, 680, 42);
    ctx.fillStyle = this.ammo <= 5 ? '#ff5252' : '#ffeb3b';
    ctx.font = 'bold 20px Russo One, sans-serif';
    ctx.fillText(
      `🔫 SKOTT: ${this.ammo}/${this.maxAmmo} (VÄNSTERKLICK)   |   💣 BOMBER: ${this.bombs} (B / HÖGERKLICK)`,
      W / 2, H - 35
    );

    // Sikte som blir KNALLRÖTT när man siktar på fiender eller bandspelaren!
    if (typeof lightgunMode === 'undefined' || !lightgunMode) {
      const aimColor = this.aimOnTarget ? '#ff1744' : '#39ff14';
      ctx.save();
      ctx.translate(this.aimX, this.aimY);
      ctx.strokeStyle = aimColor;
      ctx.lineWidth = this.aimOnTarget ? 5 : 3.5;

      ctx.beginPath();
      ctx.arc(0, 0, this.aimOnTarget ? 32 : 24, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-40, 0); ctx.lineTo(-12, 0);
      ctx.moveTo(12, 0);  ctx.lineTo(40, 0);
      ctx.moveTo(0, -40); ctx.lineTo(0, -12);
      ctx.moveTo(0, 12);  ctx.lineTo(0, 40);
      ctx.stroke();

      ctx.fillStyle = aimColor;
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (typeof SETTINGS !== 'undefined' && SETTINGS.streamSafe) {
    const btnX = W - 320, btnY = H - 118, btnW = 295, btnH = 44;
    ctx.save();
    ctx.fillStyle = musicMuted ? 'rgba(183, 28, 28, 0.92)' : 'rgba(27, 94, 32, 0.92)';
    ctx.strokeStyle = '#ffca28';
    ctx.lineWidth = 3;
    ctx.fillRect(btnX, btnY, btnW, btnH);
    ctx.strokeRect(btnX, btnY, btnW, btnH);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      musicMuted ? '🔇 STREAM-SAFE: MUTAD (M)' : '🔊 STREAM-SAFE: LJUD PÅ (M)',
      btnX + btnW / 2,
      btnY + btnH / 2 + 1
    );
    ctx.restore();
  }
  },

  onMouseMove(x, y) {
    this.aimX = x;
    this.aimY = y;
  },

  onMouseDown(x, y) {
    if (typeof SETTINGS !== 'undefined' && SETTINGS.streamSafe) {
    if (x >= W - 320 && x <= W - 25 && y >= H - 118 && y <= H - 74) {
      if (typeof toggleMusicMute === 'function') toggleMusicMute();
      return;
    }
  }
    this.aimX = x;
    this.aimY = y;

    if (this.phase === 'lock') {
      for (const lk of this.locks) {
        if (x >= lk.x - 105 && x <= lk.x + 105 && y >= lk.y - 90 && y <= lk.y + 100) {
          this.tryUnlock(lk);
          break;
        }
      }
      return;
    }

    if (this.phase !== 'arena') return;

    if (this.ammo <= 0) {
      playMicroOnce('click.mp3', 0.8);
      return;
    }

    this.ammo--;
    playMicroOnce('gunshot-sound.mp3', 0.8);

    // 1. Träff på fiende (tappar ammolåda vid nedskjutning!)
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const en = this.enemies[i];
      if (Math.hypot(x - en.x, y - en.y) <= en.r + 14) {
        en.hp--;
        playMicroOnce('hit.mp3', 0.8);
        if (en.hp <= 0) {
          this.enemies.splice(i, 1);
          playMicroOnce('explosion.mp3', 0.7);
          this.drops.push({ x: en.x, y: en.y });
        }
        return;
      }
    }

    // 2. Träff på bandspelaren (8% skada per skott -> kräver flera skott + bomber!)
    const bb = this.boombox;
    if (x >= bb.x - bb.w / 2 && x <= bb.x + bb.w / 2 && y >= bb.y - bb.h / 2 && y <= bb.y + bb.h / 2) {
      playMicroOnce('hit.mp3', 0.85);
      this.damageBoombox(8);
    }
  }
};

/* === NYTT MIKROSPEL: KRYPSKYTTE (10 MÅLTAVLOR, 15/12/10 SKOTT, ZOOM & VIND!) === */
const gameSniperRange = {
  id: 'sniperRange',
  noTimer: true, // Egen ammobaserad utmaning + gott om tid (60s)
  command: 'KRYPSKYTTE: SKJUT 10 MÅLTAVLOR! (ZOOM & VIND)',
  baseTime: 99,
  timeLeft: 60,
  targets: [],
  hits: 0,
  ammo: 12,
  maxAmmo: 12,
  wind: 0, // m/s (negativ = vänster, positiv = höger)
  windChangeT: 6.0,
  scopeActive: true,
  zoomLevel: 1.0, // 1.0x .. 3.2x
  mx: W / 2,
  my: H / 2,
  recoilT: 0,
  popups: [],
  _kd: null,
  _ctxMenu: null,

  start() {
    canvas.style.cursor = 'none';
    const diffId = SETTINGS.difficulty || 'medium';

    // 15 / 12 / 10 skott beroende på svårighetsgrad
    this.maxAmmo = diffId === 'hard' ? 10 : (diffId === 'easy' ? 15 : 12);
    this.ammo = this.maxAmmo;
    this.hits = 0;
    this.timeLeft = diffId === 'hard' ? 50 : (diffId === 'easy' ? 75 : 60);
    this.scopeActive = true;
    this.zoomLevel = 1.0;
    this.mx = W / 2;
    this.my = H / 2;
    this.recoilT = 0;
    this.popups = [];

    this.rollWind();
    this.windChangeT = diffId === 'hard' ? 5.5 : 8.5;

    // Skapa 10 måltavlor på varierande avstånd (några pyttesmå som kräver zoom!)
    this.targets = [];
    for (let i = 0; i < 10; i++) {
      const far = i >= 4; // 6 st längre bort, 4 st närmare
      const r = far ? (12 + Math.random() * 6) : (20 + Math.random() * 8);
      this.targets.push({
        x: 140 + Math.random() * (W - 280),
        y: 195 + Math.random() * 315,
        r,
        far,
        hit: false,
        vx: (diffId === 'hard' && i >= 6) ? (Math.random() < 0.5 ? -38 : 38) : 0
      });
    }

    this._kd = (e) => {
      if (e.code === 'KeyZ') {
        this.scopeActive = !this.scopeActive;
        this.zoomLevel = this.scopeActive ? Math.max(1.6, this.zoomLevel) : 1.0;
      } else if (e.key === '+' || e.key === '=' || e.code === 'ArrowUp') {
        this.scopeActive = true;
        this.zoomLevel = Math.min(3.2, +(this.zoomLevel + 0.3).toFixed(2));
      } else if (e.key === '-' || e.code === 'ArrowDown') {
        this.zoomLevel = Math.max(1.0, +(this.zoomLevel - 0.3).toFixed(2));
        if (this.zoomLevel <= 1.0) this.scopeActive = false;
      }
    };
    this._ctxMenu = (e) => { e.preventDefault(); };
    window.addEventListener('keydown', this._kd);
    canvas.addEventListener('contextmenu', this._ctxMenu);
  },

  cleanup() {
    canvas.style.cursor = 'default';
    if (this._kd) window.removeEventListener('keydown', this._kd);
    if (this._ctxMenu) canvas.removeEventListener('contextmenu', this._ctxMenu);
  },

  rollWind() {
    // Ibland vindstilla, ibland sidvind som påverkar skottet!
    if (Math.random() < 0.25) {
      this.wind = 0;
    } else {
      const mag = (1 + Math.floor(Math.random() * 5)) * (SETTINGS.difficulty === 'hard' ? 1.4 : 1.0);
      this.wind = (Math.random() < 0.5 ? -1 : 1) * mag;
    }
  },

  update(dt) {
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      canvas.style.cursor = 'default';
      playMicroOnce('downer_noise.mp3', 0.9);
      resolveMicrogame(false, `TIDEN TOG SLUT! (${this.hits}/10 MÅLTAVLOR)`);
      return;
    }

    if (this.recoilT > 0) this.recoilT = Math.max(0, this.recoilT - dt * 5);

    this.windChangeT -= dt;
    if (this.windChangeT <= 0) {
      this.windChangeT = SETTINGS.difficulty === 'hard' ? 5.5 : 8.5;
      this.rollWind();
    }

    for (const t of this.targets) {
      if (t.hit || t.vx === 0) continue;
      t.x += t.vx * dt;
      if (t.x < 100 || t.x > W - 100) t.vx *= -1;
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].t -= dt;
      this.popups[i].y -= 36 * dt;
      if (this.popups[i].t <= 0) this.popups.splice(i, 1);
    }
  },

  draw(ctx) {
    ctx.save();

    // Zoom-kamera runt kikarsiktet
    if (this.scopeActive && this.zoomLevel > 1.0) {
      ctx.translate(this.mx, this.my);
      ctx.scale(this.zoomLevel, this.zoomLevel);
      ctx.translate(-this.mx, -this.my);
    }

    // Skjutbana-bakgrund (himmel + fält + skog)
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#3a6073');
    sky.addColorStop(0.52, '#a7c5bd');
    sky.addColorStop(0.53, '#4f6d4a');
    sky.addColorStop(1, '#2f4530');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Rita de 10 måltavlorna
    for (const t of this.targets) {
      if (t.hit) continue;
      // Stativpinne
      ctx.fillStyle = '#3e2723';
      ctx.fillRect(t.x - 3, t.y + t.r, 6, 36);

      // Röd-vit måltavla
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#e53935';
      ctx.beginPath(); ctx.arc(t.x, t.y, t.r * 0.66, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(t.x, t.y, t.r * 0.36, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#ffeb3b';
      ctx.beginPath(); ctx.arc(t.x, t.y, t.r * 0.16, 0, Math.PI * 2); ctx.fill();
    }

    // Träff-popups
    for (const p of this.popups) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.t * 2);
      ctx.font = 'bold 20px "Russo One", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    }

    ctx.restore();

    // === FAST HUD OVANPÅ ZOOMEN ===
    // Vänster: Måltavlor & Skott
    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.strokeStyle = '#ffca28';
    ctx.lineWidth = 3;
    ctx.fillRect(28, 72, 290, 62);
    ctx.strokeRect(28, 72, 290, 62);
    ctx.fillStyle = '#39ff14';
    ctx.font = 'bold 17px "Russo One", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`MÅLTAVLOR: ${this.hits} / 10`, 42, 92);
    ctx.fillStyle = this.ammo <= 2 ? '#ff5252' : '#ffeb3b';
    ctx.fillText(`SKOTT KVAR: ${this.ammo} / ${this.maxAmmo}`, 42, 118);

    // Mitten: Vindmätare
    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.strokeStyle = this.wind === 0 ? '#94a3b8' : '#38bdf8';
    ctx.fillRect(W / 2 - 140, 72, 280, 62);
    ctx.strokeRect(W / 2 - 140, 72, 280, 62);
    ctx.textAlign = 'center';
    ctx.fillStyle = this.wind === 0 ? '#cbd5e1' : '#38bdf8';
    const windStr = this.wind === 0
      ? 'VIND: STILLA (0 m/s)'
      : (this.wind > 0 ? `VIND: ${this.wind.toFixed(1)} m/s ➡️` : `VIND: ⬅️ ${Math.abs(this.wind).toFixed(1)} m/s`);
    ctx.font = 'bold 18px "Russo One", sans-serif';
    ctx.fillText(windStr, W / 2, 104);

    // Höger: Klocka & Zoom
    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.strokeStyle = this.timeLeft <= 10 ? '#ff1744' : '#ffca28';
    ctx.fillRect(W - 258, 72, 230, 62);
    ctx.strokeRect(W - 258, 72, 230, 62);
    ctx.fillStyle = this.timeLeft <= 10 ? '#ff5252' : '#ffffff';
    ctx.textAlign = 'right';
    ctx.font = 'bold 17px "Russo One", sans-serif';
    ctx.fillText(`TID: ${Math.ceil(this.timeLeft)}s`, W - 42, 92);
    ctx.fillStyle = '#00e5ff';
    ctx.fillText(`ZOOM: ${this.zoomLevel.toFixed(1)}x`, W - 42, 118);

    // Kontrollrad
    ctx.fillStyle = 'rgba(0,0,0,0.72)';
    ctx.fillRect(W / 2 - 360, H - 52, 720, 32);
    ctx.fillStyle = '#ffeb3b';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SCROLL / +/- = ZOOM  |  HÖGERKLICK / Z = KIKARSIKTE  |  VÄNSTERKLICK = SKJUT (KOMPENSERA VINDEN!)', W / 2, H - 36);

    // Kikarsikte (svart ram runt hårkorset när zoom/kikare är aktiv)
    const aimY = this.my - this.recoilT * 28;
    ctx.save();
    ctx.translate(this.mx, aimY);

    ctx.strokeStyle = this.scopeActive ? '#000000' : '#39ff14';
    ctx.lineWidth = this.scopeActive ? 12 : 4;
    ctx.beginPath();
    ctx.arc(0, 0, this.scopeActive ? 92 : 28, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 2;
    ctx.strokeStyle = this.scopeActive ? '#000000' : '#39ff14';
    ctx.beginPath();
    ctx.moveTo(-92, 0); ctx.lineTo(92, 0);
    ctx.moveTo(0, -92); ctx.lineTo(0, 92);
    ctx.stroke();

    // Liten röd riktpunkt i mitten
    ctx.fillStyle = '#ff1744';
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  },

  onMouseMove(x, y) {
    this.mx = x;
    this.my = y;
  },

  onWheel(e) {
    if (!this.scopeActive) this.scopeActive = true;
    if (e.deltaY < 0) {
      this.zoomLevel = Math.min(3.2, +(this.zoomLevel + 0.25).toFixed(2));
    } else if (e.deltaY > 0) {
      this.zoomLevel = Math.max(1.0, +(this.zoomLevel - 0.25).toFixed(2));
      if (this.zoomLevel <= 1.0) this.scopeActive = false;
    }
  },

  onMouseDown(x, y, button = 0) {
    this.mx = x;
    this.my = y;

    if (button === 2) {
      this.scopeActive = !this.scopeActive;
      this.zoomLevel = this.scopeActive ? Math.max(1.8, this.zoomLevel) : 1.0;
      return;
    }

    if (this.ammo <= 0) {
      playMicroOnce('click.mp3', 0.8);
      return;
    }

    this.ammo--;
    this.recoilT = 1.0;
    playMicroOnce('awp.mp3', 0.92);

    // Vindpåverkan: skottet driver i sidled (större effekt på långa avstånd!)
    const windDriftX = this.wind * 5.2;
    const hitX = this.mx + windDriftX;
    const hitY = this.my;

    let hitAny = false;
    for (const t of this.targets) {
      if (t.hit) continue;
      const distFactor = t.far ? 1.0 : 0.65;
      const effectiveHitX = this.mx + windDriftX * distFactor;
      if (Math.hypot(effectiveHitX - t.x, hitY - t.y) <= t.r + 3) {
        t.hit = true;
        this.hits++;
        hitAny = true;
        playMicroOnce('pling.mp3', 0.85);
        this.popups.push({ x: t.x, y: t.y - 20, text: `TRÄFF! ${this.hits}/10`, color: '#39ff14', t: 0.75 });
        break;
      }
    }

    if (!hitAny) {
      this.popups.push({ x: hitX, y: hitY - 12, text: 'BOM!', color: '#ff5252', t: 0.55 });
    }

    if (this.hits >= 10) {
      canvas.style.cursor = 'default';
      playMicroOnce('applause.mp3', 0.9);
      resolveMicrogame(true, `KRYPSKYTTE KLARAT! 10/10 (${this.ammo} skott kvar)`);
      return;
    }

    // Slut på skott och inte klarat 10 måltavlor -> fail!
    if (this.ammo <= 0) {
      canvas.style.cursor = 'default';
      playMicroOnce('downer_noise.mp3', 0.9);
      resolveMicrogame(false, `SLUT PÅ SKOTT! (${this.hits}/10 MÅLTAVLOR)`);
    }
  }
};

/* === NYTT MIKROSPEL: TIDSBOMB I LUFTEN (FALLSKÄRMSBOMBER, RELOAD-RUTA & HÖGERKLICK-SIKTE) === */
const gameAirBombDrop = {
  id: 'airBombDrop',
  noTimer: true, // Egen våg-/bomb-utmaning
  command: 'SKJUT NER ALLA FALLSKÄRMSBOMBER!',
  baseTime: 99,
  bombs: [],
  spawnT: 0.6,
  totalToClear: 14,
  cleared: 0,
  spawned: 0,
  misses: 0,
  maxMisses: 2,
  ammo: 6,
  maxAmmo: 6,
  reloading: false,
  reloadT: 0,
  aimMode: false, // Högerklick = sikte (zoom/precision)
  mx: W / 2,
  my: H / 2,
  popups: [],
  _kd: null,
  _ctxMenu: null,

  start() {
    canvas.style.cursor = 'none';
    const diffId = (typeof SETTINGS !== 'undefined' && SETTINGS.difficulty) ? SETTINGS.difficulty : 'medium';

    // Skala antal bomber, tillåtna missar och magasin efter svårighetsgrad
    this.totalToClear = diffId === 'hard' ? 18 : (diffId === 'easy' ? 10 : 14);
    this.maxMisses    = diffId === 'hard' ? 1  : (diffId === 'easy' ? 4  : 2);
    this.maxAmmo      = diffId === 'hard' ? 5  : (diffId === 'easy' ? 8  : 6);

    this.ammo = this.maxAmmo;
    this.cleared = 0;
    this.spawned = 0;
    this.misses = 0;
    this.bombs = [];
    this.spawnT = 0.5;
    this.reloading = false;
    this.reloadT = 0;
    this.aimMode = false;
    this.mx = W / 2;
    this.my = H / 2;
    this.popups = [];

    this._kd = (e) => {
      if (e.code === 'KeyR' || e.key.toUpperCase() === 'R') {
        this.startReload();
      }
    };
    this._ctxMenu = (e) => { e.preventDefault(); };
    window.addEventListener('keydown', this._kd);
    canvas.addEventListener('contextmenu', this._ctxMenu);
  },

  cleanup() {
    canvas.style.cursor = 'default';
    if (this._kd) window.removeEventListener('keydown', this._kd);
    if (this._ctxMenu) canvas.removeEventListener('contextmenu', this._ctxMenu);
  },

  startReload() {
    if (this.reloading || this.ammo >= this.maxAmmo) return;
    this.reloading = true;
    this.reloadT = 0.65;
    playMicroOnce('reload.mp3', 0.9);
  },

  spawnBomb() {
    const diffId = (typeof SETTINGS !== 'undefined' && SETTINGS.difficulty) ? SETTINGS.difficulty : 'medium';
    const fallSpd = (diffId === 'hard' ? 145 : (diffId === 'easy' ? 82 : 112)) + Math.random() * 35;
    const fuseMax = diffId === 'hard' ? 4.2 : (diffId === 'easy' ? 7.2 : 5.6);

    this.bombs.push({
      x: 110 + Math.random() * (W - 220),
      y: 70,
      vy: fallSpd,
      r: 32,
      sway: Math.random() * Math.PI * 2,
      fuse: fuseMax,
      maxFuse: fuseMax
    });
    this.spawned++;
  },

  registerMiss(x, y, reason) {
    this.misses++;
    playMicroOnce('explosion.mp3', 0.85);
    if (typeof FX !== 'undefined') {
      FX.shake(12, 0.25);
      FX.spawnExplosion(x, y, 22);
    }
    this.popups.push({ x, y: Math.min(H - 90, y - 20), text: reason, color: '#ff5252', t: 0.9 });

    if (this.misses > this.maxMisses) {
      canvas.style.cursor = 'default';
      playMicroOnce('explosion_big.mp3', 0.95);
      resolveMicrogame(false, `FÖR MÅNGA MISSAR! (${this.misses}/${this.maxMisses + 1}) 💥`);
    }
  },

  update(dt) {
    const diffId = (typeof SETTINGS !== 'undefined' && SETTINGS.difficulty) ? SETTINGS.difficulty : 'medium';

    // 1. Omladdning
    if (this.reloading) {
      this.reloadT -= dt;
      if (this.reloadT <= 0) {
        this.reloading = false;
        this.ammo = this.maxAmmo;
        playMicroOnce('click.mp3', 0.85);
      }
    }

    // 2. Spawna nya fallskärmsbomber
    if (this.spawned < this.totalToClear) {
      this.spawnT -= dt;
      if (this.spawnT <= 0) {
        this.spawnBomb();
        this.spawnT = diffId === 'hard' ? 1.05 : (diffId === 'easy' ? 1.95 : 1.45);
      }
    }

    // 3. Uppdatera bombernas fall & nedräkning
    for (let i = this.bombs.length - 1; i >= 0; i--) {
      const b = this.bombs[i];
      b.sway += dt * 2.4;
      b.x += Math.sin(b.sway) * 32 * dt;
      b.y += b.vy * dt;
      b.fuse -= dt;

      if (b.y >= H - 72 || b.fuse <= 0) {
        const bx = b.x, by = b.y;
        this.bombs.splice(i, 1);
        this.registerMiss(bx, by, b.fuse <= 0 ? 'SPRÄNGDES I LUFTEN! 💥' : 'NEDSLAG! 💥');
        if (this.misses > this.maxMisses) return;
      }
    }

    // 4. Vinstkontroll: alla bomber hanterade!
    if (this.spawned >= this.totalToClear && this.bombs.length === 0 && this.misses <= this.maxMisses) {
      canvas.style.cursor = 'default';
      playMicroOnce('applause.mp3', 0.9);
      resolveMicrogame(true, `ALLA BOMBER OSKADLIGGJORDA! (${this.cleared}/${this.totalToClear}) 🎯`);
    }

    // 5. Popups
    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].t -= dt;
      this.popups[i].y -= 38 * dt;
      if (this.popups[i].t <= 0) this.popups.splice(i, 1);
    }
  },

  draw(ctx) {
    ctx.save();

    // Lätt zoom runt muspekaren när man siktar med högerklick!
    if (this.aimMode) {
      ctx.translate(this.mx, this.my);
      ctx.scale(1.35, 1.35);
      ctx.translate(-this.mx, -this.my);
    }

    // Himmel + mark
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#0f2027');
    sky.addColorStop(0.65, '#2c5364');
    sky.addColorStop(0.88, '#4e342e');
    sky.addColorStop(1, '#2d1e17');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Marklinje
    ctx.fillStyle = '#3e2723';
    ctx.fillRect(0, H - 64, W, 64);
    ctx.strokeStyle = '#ffca28';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, H - 64); ctx.lineTo(W, H - 64); ctx.stroke();

    // Rita alla fallskärmsbomber med nedräkning (3-2-1)
    for (const b of this.bombs) {
      // Fallskärm
      ctx.fillStyle = '#ffeb3b';
      ctx.beginPath();
      ctx.arc(b.x, b.y - 38, 30, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(b.x - 28, b.y - 38); ctx.lineTo(b.x - 8, b.y - 10);
      ctx.moveTo(b.x + 28, b.y - 38); ctx.lineTo(b.x + 8, b.y - 10);
      ctx.stroke();

      // Bombkropp
      const urgent = b.fuse <= 2.0;
      ctx.fillStyle = urgent && Math.floor(performance.now() / 110) % 2 === 0 ? '#ff1744' : '#1e293b';
      ctx.strokeStyle = urgent ? '#ffeb3b' : '#94a3b8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Nedräkningssiffra på bomben
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 24px "Russo One", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(Math.ceil(b.fuse), b.x, b.y + 1);
    }

    // Popups
    for (const p of this.popups) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.t * 2);
      ctx.font = 'bold 24px "Russo One", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    }

    ctx.restore();

    // === FAST HUD ===
    // Vänster: Nedskjutna bomber & tillåtna missar
    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.strokeStyle = '#ffca28';
    ctx.lineWidth = 3;
    ctx.fillRect(28, 72, 310, 62);
    ctx.strokeRect(28, 72, 310, 62);
    ctx.fillStyle = '#39ff14';
    ctx.font = 'bold 17px "Russo One", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`OSKADLIGGJORDA: ${this.cleared} / ${this.totalToClear}`, 42, 92);
    ctx.fillStyle = this.misses >= this.maxMisses ? '#ff5252' : '#ffeb3b';
    ctx.fillText(`MISSAR: ${this.misses} / ${this.maxMisses} TILLÅTNA`, 42, 118);

    // Ammobar längst ner
    if (typeof drawAmmoBar === 'function') {
      drawAmmoBar(ctx, this.ammo, this.maxAmmo);
    }

    // Kontrolltips
    ctx.fillStyle = 'rgba(0,0,0,0.72)';
    ctx.fillRect(W / 2 - 340, H - 122, 680, 28);
    ctx.fillStyle = '#ffeb3b';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('VÄNSTERKLICK = SKJUT  |  HÖGERKLICK = SIKTA (ZOOM)  |  R = LADDA OM', W / 2, H - 108);

    // === STOR STÖRANDE "LADDA OM!"-RUTA ÖVER SKÄRMEN NÄR SKOTTEN ÄR SLUT ===
    if (this.ammo <= 0) {
      const blink = Math.floor(performance.now() / 130) % 2 === 0;
      ctx.save();
      ctx.fillStyle = blink ? 'rgba(183, 28, 28, 0.90)' : 'rgba(220, 38, 38, 0.78)';
      ctx.strokeStyle = '#ffeb3b';
      ctx.lineWidth = 10;
      ctx.fillRect(W / 2 - 360, H / 2 - 115, 720, 230);
      ctx.strokeRect(W / 2 - 360, H / 2 - 115, 720, 230);

      ctx.fillStyle = '#ffeb3b';
      ctx.font = 'bold 68px "Russo One", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⚠️ LADDA OM! ⚠️', W / 2, H / 2 - 22);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText('TRYCK [R] NU!', W / 2, H / 2 + 52);
      ctx.restore();
    }

    // Sikte
    const onTarget = isAimingAtTarget(this.mx, this.my, this.bombs, this.aimMode ? 18 : 10);
const col = this.ammo <= 0 ? '#9e9e9e' : (onTarget ? '#ff1744' : (this.aimMode ? '#00e5ff' : '#39ff14'));
    ctx.save();
    ctx.translate(this.mx, this.my);
    ctx.strokeStyle = col;
    ctx.lineWidth = this.aimMode ? 5 : 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, this.aimMode ? 36 : 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-42, 0); ctx.lineTo(-10, 0);
    ctx.moveTo(10, 0);  ctx.lineTo(42, 0);
    ctx.moveTo(0, -42); ctx.lineTo(0, -10);
    ctx.moveTo(0, 10);  ctx.lineTo(0, 42);
    ctx.stroke();
    ctx.fillStyle = '#ff1744';
    ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },

  onMouseMove(x, y) {
    this.mx = x;
    this.my = y;
  },

  onMouseDown(x, y, button = 0) {
    this.mx = x;
    this.my = y;

    // Högerklick = växla sikte (zoom/precision)
    if (button === 2) {
      this.aimMode = !this.aimMode;
      SFX.click();
      return;
    }

    if (this.reloading || this.ammo <= 0) {
      playMicroOnce('click.mp3', 0.85);
      return;
    }

    this.ammo--;
    playMicroOnce('pang.mp3', 0.88);

    const hitPad = this.aimMode ? 18 : 10;
    for (let i = this.bombs.length - 1; i >= 0; i--) {
      const b = this.bombs[i];
      if (Math.hypot(x - b.x, y - b.y) <= b.r + hitPad) {
        this.bombs.splice(i, 1);
        this.cleared++;
        playMicroOnce('hit.mp3', 0.85);
        this.popups.push({ x: b.x, y: b.y, text: 'TRÄFF! 🎯', color: '#39ff14', t: 0.55 });
        return;
      }
    }

    // Sköt i luften (bom)
    this.popups.push({ x, y, text: 'BOM!', color: '#ff5252', t: 0.45 });
  }
};
