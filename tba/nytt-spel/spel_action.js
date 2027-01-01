

// --- 104. INBROTTSKUPPEN (STEALTH: VAKTER, KAMEROR, DATOR, 10 000 KR & FLY!) ---
const gameHeistStealth = {
  id: 'heistStealth',
  noTimer: true, // Egen dynamisk timer beroende på svårighetsgrad!
  command: 'INBROTT: Stäng datorn, ta 10 000 kr & FLY!',
  baseTime: 99,
  timeLeft: 75.0,
  maxTime: 75.0,
  player: { x: 110, y: 590, r: 18, speed: 235 },
  keys: {},
  mx: W / 2,
  my: H / 2,

  // Spelets faser
  camsDisabled: false,
  pcOff: false,
  hasCash: false,
  alarmOn: false,
  alarmTimer: 0,
  distractCooldown: 0,
  distraction: null, // { x, y, life }
  statusMsg: '1. Inaktivera kameror (⚡) eller smyg till datorn (💻)',

  // Väggar (x, y, w, h)
  walls: [
    { x: 0, y: 74, w: W, h: 18 },           // Topp
    { x: 0, y: H - 18, w: W, h: 18 },       // Botten
    { x: 0, y: 74, w: 18, h: H - 74 },      // Vänster
    { x: W - 18, y: 74, w: 18, h: H - 74 }, // Höger
    // Innerväggar / kontorsbås
    { x: 250, y: 210, w: 22, h: 250 },
    { x: 250, y: 560, w: 22, h: 140 },
    { x: 520, y: 92, w: 22, h: 220 },
    { x: 520, y: 420, w: 22, h: 190 },
    { x: 820, y: 210, w: 22, h: 260 },
    { x: 820, y: 560, w: 22, h: 140 },
    { x: 960, y: 310, w: 180, h: 22 }
  ],

  // Objekt att interagera med
  camBox: { x: 110, y: 155, r: 28 },
  pc:     { x: 670, y: 155, r: 30 },
  cash:   { x: 1130, y: 560, r: 32 },
  exit:   { x: 110, y: 590, r: 36 },

  guards: [],
  cameras: [],

  start() {
    const diff = SETTINGS.difficulty || 'medium';
    const dda = Math.max(0, Math.min(1, (speedMult - 0.85) / 1.55));

    // Tid: Lätt 85s, Mellan 70s, Svår 55s
    this.maxTime = diff === 'hard' ? 55.0 : (diff === 'easy' ? 85.0 : 70.0);
    this.timeLeft = this.maxTime;

    this.player = { x: 110, y: 590, r: 18, speed: diff === 'hard' ? 250 : 235 };
    this.keys = {};
    this.camsDisabled = false;
    this.pcOff = false;
    this.hasCash = false;
    this.alarmOn = false;
    this.alarmTimer = 0;
    this.distractCooldown = 0;
    this.distraction = null;
    this.statusMsg = '1. Stäng av kameror (⚡) eller nå datorn (💻) • [E] = Interagera • [Q] = Distrahera';

    const gSpd = (diff === 'hard' ? 128 : (diff === 'easy' ? 82 : 102)) * (1 + dda * 0.18);

    // Vakter med patrullrutter & synfält
    this.guards = [
      {
        x: 390, y: 180, angle: Math.PI / 2, speed: gSpd,
        viewDist: diff === 'hard' ? 210 : 175, viewHalf: 0.48,
        waypoints: [{ x: 390, y: 150 }, { x: 390, y: 560 }], wpIdx: 1,
        investigating: null, waitT: 0
      },
      {
        x: 680, y: 560, angle: -Math.PI / 2, speed: gSpd * 0.95,
        viewDist: diff === 'hard' ? 210 : 175, viewHalf: 0.48,
        waypoints: [{ x: 680, y: 590 }, { x: 680, y: 240 }], wpIdx: 1,
        investigating: null, waitT: 0
      },
      {
        x: 1030, y: 180, angle: Math.PI, speed: gSpd * 1.05,
        viewDist: diff === 'hard' ? 220 : 185, viewHalf: 0.5,
        waypoints: [{ x: 960, y: 165 }, { x: 1180, y: 165 }, { x: 1180, y: 470 }, { x: 960, y: 470 }], wpIdx: 1,
        investigating: null, waitT: 0
      }
    ];

    // Säkerhetskameror som sveper fram och tillbaka
    this.cameras = [
      { x: 250, y: 110, baseAng: Math.PI * 0.72, sweep: 0.55, spd: 1.05, ang: 0, dist: 230, half: 0.34 },
      { x: 820, y: 110, baseAng: Math.PI * 0.28, sweep: 0.55, spd: 1.25, ang: 0, dist: 240, half: 0.34 },
      { x: 1245, y: 390, baseAng: Math.PI, sweep: 0.65, spd: 1.15, ang: 0, dist: 230, half: 0.32 }
    ];

    if (typeof jukeboxAudio !== 'undefined' && jukeboxAudio) jukeboxAudio.pause();
    playMicroLoop('tension_loop.mp3', 0.62); // Fallback till tyst om fil saknas

    this._kd = (e) => {
      this.keys[e.code] = true;
      if (e.code === 'KeyE' || e.code === 'Space') this.tryInteract();
      if (e.code === 'KeyQ') this.throwDistraction(this.mx, this.my);
    };
    this._ku = (e) => { this.keys[e.code] = false; };
    window.addEventListener('keydown', this._kd);
    window.addEventListener('keyup', this._ku);
  },

  cleanup() {
    window.removeEventListener('keydown', this._kd);
    window.removeEventListener('keyup', this._ku);
    if (typeof stopMicroAudio === 'function') stopMicroAudio();
    if (typeof startJukebox === 'function') startJukebox();
  },

  // Kasta en distraktion (sten/mynt) mot muspekaren
  throwDistraction(tx, ty) {
    if (this.distractCooldown > 0) return;
    const x = Math.max(40, Math.min(W - 40, tx));
    const y = Math.max(110, Math.min(H - 40, ty));
    this.distraction = { x, y, life: 4.0 };
    this.distractCooldown = 3.5;
    playMicroOnce('pling.mp3', 0.7);
    this.statusMsg = 'Distraktion kastad! Vakterna kollar läget...';

    // Locka närmaste vakt som inte redan jagar spelaren
    if (!this.alarmOn) {
      let closest = null, bestD = 520;
      for (const g of this.guards) {
        const d = Math.hypot(g.x - x, g.y - y);
        if (d < bestD) { bestD = d; closest = g; }
      }
      if (closest) {
        closest.investigating = { x, y, t: 3.5 };
      }
    }
  },

  tryInteract() {
    const px = this.player.x, py = this.player.y;

    // 1. Inaktivera kameror
    if (!this.camsDisabled && Math.hypot(px - this.camBox.x, py - this.camBox.y) < 62) {
      this.camsDisabled = true;
      playMicroOnce('hit.mp3', 0.8);
      this.statusMsg = 'Kamerorna INAKTIVERADE! Smyg till datorn (💻)!';
      return;
    }

    // 2. Stäng av datorn
    if (!this.pcOff && Math.hypot(px - this.pc.x, py - this.pc.y) < 64) {
      this.pcOff = true;
      playMicroOnce('ding-sound-effect_1.mp3', 0.85);
      this.statusMsg = 'Datorn AVSTÄNGD! Hämta 10 000 kr (💰) nere till höger!';
      return;
    }

    // 3. Hämta 10 000 kr i kontanter
    if (!this.hasCash && Math.hypot(px - this.cash.x, py - this.cash.y) < 68) {
      if (!this.pcOff) {
        this.statusMsg = 'Stäng av DATORN (💻) först innan du tar pengarna!';
        playMicroOnce('fail_arcade.mp3', 0.45);
        return;
      }
      this.hasCash = true;
      playMicroOnce('yay.mp3', 0.8);
      this.statusMsg = '10 000 KR SÄKRADE! FLY TILL UTGÅNGEN (🚪)!!';
      return;
    }

    // 4. Fly ut genom utgången!
    if (this.hasCash && Math.hypot(px - this.exit.x, py - this.exit.y) < 70) {
      if (typeof stopMicroAudio === 'function') stopMicroAudio();
      playMicroOnce('win.mp3', 0.95);
      resolveMicrogame(true, 'KUPPEN LYCKADES! Du kom undan med 10 000 kr! 💰🚪');
    }
  },

  triggerAlarm() {
    if (this.alarmOn) return;
    this.alarmOn = true;
    this.statusMsg = '🚨 INBROTTSLARMET GÅR! SPRING TILL UTGÅNGEN / UNDVIK VAKTERNA!';
    if (typeof FX !== 'undefined') FX.shake(10, 0.3);
    playMicroOnce('burglar-alarm.mp3', 0.85);
  },

  circleRectCollide(cx, cy, r, rect) {
    const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
    const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
    return Math.hypot(cx - closestX, cy - closestY) < r;
  },

  pointInCone(px, py, ox, oy, ang, dist, half) {
    const dx = px - ox, dy = py - oy;
    const d = Math.hypot(dx, dy);
    if (d > dist) return false;
    let diff = Math.atan2(dy, dx) - ang;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    return Math.abs(diff) <= half;
  },

  moveWithWalls(entity, dx, dy) {
    const nx = entity.x + dx;
    if (!this.walls.some(w => this.circleRectCollide(nx, entity.y, entity.r, w))) {
      entity.x = nx;
    }
    const ny = entity.y + dy;
    if (!this.walls.some(w => this.circleRectCollide(entity.x, ny, entity.r, w))) {
      entity.y = ny;
    }
  },

  update(dt) {
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      if (typeof stopMicroAudio === 'function') stopMicroAudio();
      playMicroOnce('fail_arcade.mp3', 0.9);
      resolveMicrogame(false, 'TIDEN TOG SLUT! Inbrottet misslyckades!');
      return;
    }

    if (this.distractCooldown > 0) this.distractCooldown = Math.max(0, this.distractCooldown - dt);
    if (this.distraction) {
      this.distraction.life -= dt;
      if (this.distraction.life <= 0) this.distraction = null;
    }

    // Spelarens rörelse
    let ix = 0, iy = 0;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) ix -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) ix += 1;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) iy -= 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) iy += 1;
    if (ix !== 0 || iy !== 0) {
      const len = Math.hypot(ix, iy);
      this.moveWithWalls(this.player, (ix / len) * this.player.speed * dt, (iy / len) * this.player.speed * dt);
    }

    // Automatisk flykt om spelaren springer in i utgången med pengarna
    if (this.hasCash && Math.hypot(this.player.x - this.exit.x, this.player.y - this.exit.y) < 42) {
      this.tryInteract();
      return;
    }

    // Uppdatera kameror
    const now = performance.now() / 1000;
    if (!this.camsDisabled) {
      for (const c of this.cameras) {
        c.ang = c.baseAng + Math.sin(now * c.spd) * c.sweep;
        if (this.pointInCone(this.player.x, this.player.y, c.x, c.y, c.ang, c.dist, c.half)) {
          this.triggerAlarm();
        }
      }
    }

    // Ljudpuls vid aktivt larm
    if (this.alarmOn) {
      this.alarmTimer -= dt;
      if (this.alarmTimer <= 0) {
        this.alarmTimer = 0.65;
        tone(880, 'sawtooth', 0.14, 0.08 * SETTINGS.volume, 540);
      }
    }

    // Uppdatera vakter
    for (const g of this.guards) {
      let tx, ty, spd = g.speed;
      if (this.alarmOn) {
        tx = this.player.x;
        ty = this.player.y;
        spd = g.speed * 1.48;
      } else if (g.investigating) {
        tx = g.investigating.x;
        ty = g.investigating.y;
        g.investigating.t -= dt;
        if (g.investigating.t <= 0 || Math.hypot(g.x - tx, g.y - ty) < 18) {
          g.investigating = null;
        }
      } else {
        const wp = g.waypoints[g.wpIdx];
        tx = wp.x; ty = wp.y;
        if (Math.hypot(g.x - tx, g.y - ty) < 14) {
          g.wpIdx = (g.wpIdx + 1) % g.waypoints.length;
        }
      }

      const ang = Math.atan2(ty - g.y, tx - g.x);
      g.angle = ang;
      const dx = Math.cos(ang) * spd * dt;
      const dy = Math.sin(ang) * spd * dt;
      this.moveWithWalls({ x: g.x, y: g.y, r: 18 }, 0, 0);
      if (!this.walls.some(w => this.circleRectCollide(g.x + dx, g.y, 18, w))) g.x += dx;
      if (!this.walls.some(w => this.circleRectCollide(g.x, g.y + dy, 18, w))) g.y += dy;

      // Kolla vaktens synfält
      if (!this.alarmOn && this.pointInCone(this.player.x, this.player.y, g.x, g.y, g.angle, g.viewDist, g.viewHalf)) {
        this.triggerAlarm();
      }

      // Fångad av vakt!
      if (Math.hypot(g.x - this.player.x, g.y - this.player.y) < 34) {
        if (typeof stopMicroAudio === 'function') stopMicroAudio();
        playMicroOnce('gta_wasted.mp3', 0.9);
        resolveMicrogame(false, 'DU BLEV TAGEN AV VAKTEN! 🚨');
        return;
      }
    }
  },

  drawCone(ctx, x, y, ang, dist, half, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, dist, ang - half, ang + half);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },

  draw(ctx) {
    // Bakgrundsgolv
    ctx.fillStyle = this.alarmOn && Math.floor(performance.now() / 180) % 2 === 0 ? '#2b0909' : '#0f141e';
    ctx.fillRect(0, 0, W, H);

    // Synfält för kameror
    if (!this.camsDisabled) {
      for (const c of this.cameras) {
        this.drawCone(ctx, c.x, c.y, c.ang, c.dist, c.half, 'rgba(255, 23, 68, 0.22)');
      }
    }

    // Synfält för vakter
    for (const g of this.guards) {
      this.drawCone(ctx, g.x, g.y, g.angle, g.viewDist, g.viewHalf,
        this.alarmOn ? 'rgba(255, 23, 68, 0.34)' : 'rgba(255, 235, 59, 0.24)');
    }

    // Väggar
    ctx.fillStyle = '#2d3748';
    ctx.strokeStyle = '#4a5568';
    ctx.lineWidth = 2;
    for (const w of this.walls) {
      ctx.fillRect(w.x, w.y, w.w, w.h);
      ctx.strokeRect(w.x, w.y, w.w, w.h);
    }

    // Objekt: Utgång, Kamerabox, Dator, 10 000 kr
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Utgång
    ctx.fillStyle = this.hasCash ? 'rgba(0, 230, 118, 0.35)' : 'rgba(255, 255, 255, 0.08)';
    ctx.strokeStyle = this.hasCash ? '#00e676' : '#666';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(this.exit.x, this.exit.y, this.exit.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.font = '30px sans-serif';
    ctx.fillText('🚪', this.exit.x, this.exit.y);

    // Kameracentral
    ctx.font = '30px sans-serif';
    ctx.fillText(this.camsDisabled ? '✅' : '⚡', this.camBox.x, this.camBox.y);
    ctx.font = 'bold 12px "Courier New", monospace';
    ctx.fillStyle = this.camsDisabled ? '#00e676' : '#ffea00';
    ctx.fillText(this.camsDisabled ? 'KAMEROR AV' : 'KAMEROR [E]', this.camBox.x, this.camBox.y + 30);

    // Dator
    ctx.font = '32px sans-serif';
    ctx.fillText(this.pcOff ? '✅' : '💻', this.pc.x, this.pc.y);
    ctx.font = 'bold 12px "Courier New", monospace';
    ctx.fillStyle = this.pcOff ? '#00e676' : '#00e5ff';
    ctx.fillText(this.pcOff ? 'DATOR AV' : 'DATOR [E]', this.pc.x, this.pc.y + 30);

    // Kontanter (10 000 kr)
    if (!this.hasCash) {
      ctx.font = '34px sans-serif';
      ctx.fillText('💰', this.cash.x, this.cash.y);
      ctx.font = 'bold 12px "Courier New", monospace';
      ctx.fillStyle = '#ffea00';
      ctx.fillText('10 000 KR [E]', this.cash.x, this.cash.y + 32);
    }

    // Distraktion
    if (this.distraction) {
      ctx.font = '24px sans-serif';
      ctx.fillText('🪙', this.distraction.x, this.distraction.y);
    }

    // Kameror
    for (const c of this.cameras) {
      ctx.font = '24px sans-serif';
      ctx.fillText(this.camsDisabled ? '📵' : '📷', c.x, c.y);
    }

    // Vakter
    for (const g of this.guards) {
      ctx.font = '28px sans-serif';
      ctx.fillText(this.alarmOn ? '🚨' : '👮', g.x, g.y);
    }

    // Spelare (Tjuv)
    ctx.fillStyle = '#00e5ff';
    ctx.beginPath(); ctx.arc(this.player.x, this.player.y, this.player.r, 0, Math.PI * 2); ctx.fill();
    ctx.font = '22px sans-serif';
    ctx.fillText('🥷', this.player.x, this.player.y + 1);

    // === HUD I COURIER NEW ===
    ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
    ctx.fillRect(0, 0, W, 74);
    ctx.strokeStyle = this.alarmOn ? '#ff1744' : '#00ff00';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 74); ctx.lineTo(W, 74); ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = this.alarmOn ? '#ff1744' : '#00ff00';
    ctx.font = 'bold 16px "Courier New", monospace';
    ctx.fillText(this.statusMsg, 22, 26);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText(
      `[⚡ ${this.camsDisabled ? 'AV' : 'PÅ'}]  [💻 ${this.pcOff ? 'AV' : 'PÅ'}]  [💰 ${this.hasCash ? '10 000 KR' : '0 KR'}]  •  [Q]/Klick = Distrahera`,
      22, 52
    );

    ctx.textAlign = 'right';
    ctx.fillStyle = this.timeLeft <= 12 ? '#ff1744' : '#ffea00';
    ctx.font = 'bold 26px "Courier New", monospace';
    ctx.fillText(`${this.timeLeft.toFixed(1)}s`, W - 24, 38);
  },

  onMouseMove(x, y) { this.mx = x; this.my = y; },
  onMouseDown(x, y) { this.throwDistraction(x, y); }
};

// --- 96. RYMDBANAN: FLYGA GENOM HINDER & ELDGIVNING (NGIN_BOSS_TRACKS I RADION!) ---
const gameSpaceGauntlet = {
  id: 'spaceGauntlet',
  noTimer: true, // Egen distansbaserad rymdbana (~11 sek till målportalen!)
  command: 'TA DIG IGENOM RYMDBANAN UTAN ATT BLI NEDSKJUTEN!',
  baseTime: 99,
  ship: { x: 185, y: 360, vy: 0, hp: 100, maxHp: 100, invulnT: 0, fireT: 0 },
  progress: 0,
  // 1. Uppdatera egenskaperna överst i gameSpaceGauntlet:
  trackLength: 19600, // ~32 sek (Lätt), ~40 sek (Mellan), ~48 sek (Svår)
  scrollSpeed: 490,
  elapsedSec: 0,
  defaultCursor: 'crosshair',
  stars: [],
  obstacles: [],
  enemyBullets: [],
  playerBullets: [],
  smokeParticles: [],
  spawnTimer: 0,
  radioTrackName: 'N. GIN RADIO',
  synthRadioT: 0,
  keys: {},
  mouseDown: false,
  _kd: null,
  _ku: null,

  start() {
    const diffMult = SETTINGS.difficulty === 'hard' ? 1.22 : (SETTINGS.difficulty === 'easy' ? 0.85 : 1.05);

    this.ship = {
      x: 185,
      y: H / 2,
      vy: 0,
      hp: 100, // 4 skadesteg: 100 (intakt) -> 75 (rök) -> 50 (gnistor) -> 25 (eld) -> 0 (sprängd)
      maxHp: 100,
      invulnT: 0.7,
      fireT: 0
    };

    // Byt ut progress / trackLength / scrollSpeed-blocket i start() mot detta:
  this.progress = 0;
  this.elapsedSec = 0;
  this.healthPickups = [];
this.hpSpawnT = 6.5;
    // Mål-tid: ~32 sek på Lätt, ~40 sek på Mellan, ~48 sek på Svår (alltid 30–50 sek!)
  const targetSeconds = SETTINGS.difficulty === 'hard' ? 48 : (SETTINGS.difficulty === 'easy' ? 32 : 40);
  this.scrollSpeed = 485 * (SETTINGS.difficulty === 'hard' ? 1.15 : (SETTINGS.difficulty === 'easy' ? 0.92 : 1.0));
  this.trackLength = Math.round(this.scrollSpeed * targetSeconds);
    this.obstacles = [];
    this.enemyBullets = [];
    this.playerBullets = [];
    this.smokeParticles = [];
    this.spawnTimer = 0.35;
    this.synthRadioT = 0;
    this.keys = {};
    this.mouseDown = false;

    // Skapa djup rymdbakgrund med stjärnor i 3 lager + nebulosa
    this.stars = [];
    for (let i = 0; i < 110; i++) {
      this.stars.push({
        x: Math.random() * W,
        y: Math.random() * H,
        size: 1 + Math.random() * 2.6,
        speed: 60 + Math.random() * 240,
        color: ['#ffffff', '#90caf9', '#ffe082', '#ce93d8'][i % 4]
      });
    }

    // Spela slumpad låt från NGIN_BOSS_TRACKS i rymdskeppets radio!
    if (typeof jukeboxAudio !== 'undefined' && jukeboxAudio) jukeboxAudio.pause();
    const pool = (typeof NGIN_BOSS_TRACKS !== 'undefined' && NGIN_BOSS_TRACKS.length > 0)
      ? NGIN_BOSS_TRACKS
      : (typeof CHORUS_TRACKS !== 'undefined' ? CHORUS_TRACKS : []);

    if (pool.length > 0) {
      const pick = pool[Math.floor(Math.random() * pool.length)];
      const file = typeof pick === 'string' ? pick : pick.file;
      const startAt = typeof pick === 'object' ? (pick.chorusAt || 0) : 0;
      this.radioTrackName = typeof formatTrackLabel === 'function' ? formatTrackLabel(file) : file;
      playMicroLoop(file, 0.82, startAt);
    } else {
      this.radioTrackName = 'N. GIN SPACE FM';
      playRandomChorus(0.82);
    }

    this._kd = (e) => {
      this.keys[e.code] = true;
      if (e.code === 'Space') this.mouseDown = true;
    };
    this._ku = (e) => {
      this.keys[e.code] = false;
      if (e.code === 'Space') this.mouseDown = false;
    };
    window.addEventListener('keydown', this._kd);
    window.addEventListener('keyup', this._ku);
  },

  cleanup() {
    stopMicroAudio();
    this.mouseDown = false;
    if (this._kd) window.removeEventListener('keydown', this._kd);
    if (this._ku) window.removeEventListener('keyup', this._ku);
    if (typeof startJukebox === 'function') startJukebox();
  },

  damageShip(dmg) {
    if (this.ship.invulnT > 0 || this.ship.hp <= 0) return;
    this.ship.hp = Math.max(0, this.ship.hp - dmg);
    this.ship.invulnT = 0.72;
    playMicroOnce('hit.mp3', 0.9);
    if (typeof FX !== 'undefined') {
      FX.shake(11, 0.22);
      FX.spawnExplosion(this.ship.x + 15, this.ship.y, 18);
    }

    if (this.ship.hp <= 0) {
      stopMicroAudio();
      playMicroOnce('explosion.mp3', 0.95);
      playMicroOnce('gta_wasted.mp3', 0.9);
      if (typeof FX !== 'undefined') FX.spawnExplosion(this.ship.x, this.ship.y, 55);
      resolveMicrogame(false, 'RYMDSKEPPET BLEV HELT FÖRSTÖRT! 💥🚀');
    }
  },

  spawnWave() {
    const diffMult = SETTINGS.difficulty === 'hard' ? 1.22 : (SETTINGS.difficulty === 'easy' ? 0.85 : 1.05);
    const ratio = this.progress / this.trackLength; // 0.0 -> 1.0 längs banan
    const roll = Math.random();

    if (roll < 0.32) {
      // Sektor 1–3: Tätare asteroidbälte längre fram på banan
      const count = 2 + (ratio > 0.35 ? 1 : 0) + (ratio > 0.72 && Math.random() < 0.5 ? 1 : 0);
      for (let i = 0; i < count; i++) {
        const r = 24 + Math.random() * 24;
        this.obstacles.push({
          type: 'asteroid',
          x: W + 60 + i * 105,
          y: 95 + Math.random() * (H - 190),
          r,
          vx: -(this.scrollSpeed * (0.95 + Math.random() * 0.25)),
          vy: (Math.random() - 0.5) * (90 + ratio * 70),
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 3.5,
          hp: 40
        });
      }
    } else if (roll < 0.62) {
      // Fiendedrönare (kan spawna i par i sista tredjedelen!)
      const droneCount = (ratio > 0.65 && Math.random() < 0.45) ? 2 : 1;
      for (let d = 0; d < droneCount; d++) {
        const yPos = 115 + Math.random() * (H - 230);
        this.obstacles.push({
          type: 'drone',
          x: W + 60 + d * 95,
          y: yPos,
          r: 25,
          vx: -(this.scrollSpeed * 0.72),
          vy: Math.sin(performance.now() / 300 + d) * 115,
          fireT: 0.55 / diffMult,
          hp: 55
        });
      }
    } else if (roll < 0.83) {
      // Dubbel laserbarriär med smal öppning
      const gapY = 175 + Math.random() * (H - 350);
      const gapHalf = Math.max(68, (SETTINGS.difficulty === 'hard' ? 82 : 98) - ratio * 16);
      this.obstacles.push({
        type: 'laserGate',
        x: W + 60,
        y: gapY,
        gapHalf,
        vx: -this.scrollSpeed,
        r: 20,
        hp: 9999
      });
    } else {
      // Målsökande rymdmissil
      this.obstacles.push({
        type: 'missile',
        x: W + 60,
        y: Math.max(90, Math.min(H - 90, this.ship.y + (Math.random() - 0.5) * 140)),
        r: 16,
        vx: -(this.scrollSpeed * (1.35 + ratio * 0.2)),
        vy: 0,
        hp: 20
      });
    }
  },

  update(dt) {
    if (this.ship.hp <= 0) return;

    const diffMult = SETTINGS.difficulty === 'hard' ? 1.22 : (SETTINGS.difficulty === 'easy' ? 0.85 : 1.05);

    // Om Stream-Safe är aktivt: kör elektronisk rymd-synth i radion
    if (SETTINGS.streamSafe) {
      this.synthRadioT -= dt;
      if (this.synthRadioT <= 0) {
        this.synthRadioT = 0.25;
        const seq = [146.8, 174.6, 220, 196, 146.8, 261.6, 220, 174.6];
        const f = seq[Math.floor(performance.now() / 250) % seq.length];
        tone(f, 'sawtooth', 0.14, 0.07 * SETTINGS.volume);
      }
    }

    if (this.ship.invulnT > 0) this.ship.invulnT -= dt;

    // 1. Scrolla rymdstjärnor & framsteg längs banan
    this.stars.forEach(st => {
      st.x -= st.speed * dt;
      if (st.x < 0) {
        st.x = W;
        st.y = Math.random() * H;
      }
    });

    this.progress += this.scrollSpeed * dt;
    if (this.progress >= this.trackLength) {
      stopMicroAudio();
      playMicroOnce('ding-sound-effect_1.mp3', 0.92);
      resolveMicrogame(true, 'DU TOG DIG IGENOM RYMDBANAN! 🚀🌌');
      return;
    }

    // 2. Styr rymdskeppet (W/S, Pil Upp/Ner)
    let moveY = 0;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) moveY -= 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) moveY += 1;

    if (moveY !== 0) {
      this.ship.vy = moveY * 430;
    } else {
      this.ship.vy *= Math.pow(0.001, dt);
    }
    this.ship.y = Math.max(85, Math.min(H - 55, this.ship.y + this.ship.vy * dt));

    // Skjut med skeppets noskanon (SPACE eller vänsterklick)
    this.ship.fireT -= dt;
    if (this.mouseDown && this.ship.fireT <= 0) {
      this.ship.fireT = 0.18;
      this.playerBullets.push({ x: this.ship.x + 42, y: this.ship.y, vx: 880 });
      tone(820, 'square', 0.04, 0.05 * SETTINGS.volume, 480);
    }

    // Rök & gnistor beroende på skeppets skadesteg!
    if (this.ship.hp <= 75 && Math.random() < (this.ship.hp <= 25 ? 0.85 : 0.45)) {
      this.smokeParticles.push({
        x: this.ship.x - 28,
        y: this.ship.y + (Math.random() - 0.5) * 16,
        vx: -180 - Math.random() * 90,
        vy: (Math.random() - 0.5) * 45,
        life: 0.55,
        isFire: this.ship.hp <= 25 && Math.random() < 0.5
      });
    }
    for (let i = this.smokeParticles.length - 1; i >= 0; i--) {
      const p = this.smokeParticles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) this.smokeParticles.splice(i, 1);
    }

    this.hpSpawnT -= dt;
if (this.hpSpawnT <= 0) {
  this.hpSpawnT = 8.0 + Math.random() * 4.0;
  this.healthPickups.push({
    x: W + 40,
    y: 120 + Math.random() * (H - 240),
    vx: -210,
    r: 24
  });
}

for (let i = this.healthPickups.length - 1; i >= 0; i--) {
  const hp = this.healthPickups[i];
  hp.x += hp.vx * dt;
  if (hp.x < -50) {
    this.healthPickups.splice(i, 1);
    continue;
  }
  // Byt this.ship.x / this.ship.y / this.shipHp om dina variabler heter något annat
  if (this.ship && Math.hypot(this.ship.x - hp.x, this.ship.y - hp.y) <= hp.r + 28) {
    this.healthPickups.splice(i, 1);
    this.shipHp = Math.min(this.shipMaxHp || 4, (this.shipHp || 1) + 1);
    playMicroOnce('pling.mp3', 0.85);
  }
}

    // 3. Spawna nya hinder & fiender längs banan (sluta precis före mållinjen)
    if (this.progress < this.trackLength - 650) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnTimer = Math.max(0.62, 1.05 / diffMult);
        this.spawnWave();
      }
    }

    // 4. Uppdatera hinder & kollisioner
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const ob = this.obstacles[i];
      ob.x += ob.vx * dt;
      if (ob.vy) ob.y += ob.vy * dt;
      if (ob.rot !== undefined) ob.rot += ob.vRot * dt;

      // Drönare siktar och skjuter rakt mot spelaren!
      if (ob.type === 'drone') {
        ob.fireT -= dt;
        if (ob.fireT <= 0 && ob.x > this.ship.x + 80) {
          ob.fireT = Math.max(0.75, 1.15 / diffMult);
          const ang = Math.atan2(this.ship.y - ob.y, this.ship.x - ob.x);
          this.enemyBullets.push({
            x: ob.x - 20,
            y: ob.y,
            vx: Math.cos(ang) * 520 * diffMult,
            vy: Math.sin(ang) * 520 * diffMult,
            r: 7
          });
          playMicroOnce('laser.mp3', 0.55);
        }
      }

      // Målsökande missil styr svagt mot skeppets höjd
      if (ob.type === 'missile') {
        const dy = this.ship.y - ob.y;
        ob.vy += Math.sign(dy) * 260 * dt;
        ob.vy = Math.max(-170, Math.min(170, ob.vy));
      }

      if (ob.x < -120) {
        this.obstacles.splice(i, 1);
        continue;
      }

      // Kollision med spelarens skepp (25 HP skada per träff = 4 steg innan totalförstörelse!)
      if (ob.type === 'laserGate') {
        if (Math.abs(ob.x - this.ship.x) < 28 && Math.abs(this.ship.y - ob.y) > ob.gapHalf - 16) {
          this.damageShip(25);
        }
      } else if (Math.hypot(ob.x - this.ship.x, ob.y - this.ship.y) < ob.r + 22) {
        this.obstacles.splice(i, 1);
        this.damageShip(25);
      }
    }

    // 5. Fiendekulor mot skeppet
    for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
      const eb = this.enemyBullets[i];
      eb.x += eb.vx * dt;
      eb.y += eb.vy * dt;
      if (eb.x < -20 || eb.x > W + 20 || eb.y < -20 || eb.y > H + 20) {
        this.enemyBullets.splice(i, 1);
        continue;
      }
      if (Math.hypot(eb.x - this.ship.x, eb.y - this.ship.y) < eb.r + 18) {
        this.enemyBullets.splice(i, 1);
        this.damageShip(25);
      }
    }

    // 6. Spelarens laserskott mot asteroider, drönare & missiler
    for (let i = this.playerBullets.length - 1; i >= 0; i--) {
      const pb = this.playerBullets[i];
      pb.x += pb.vx * dt;
      if (pb.x > W + 30) {
        this.playerBullets.splice(i, 1);
        continue;
      }
      for (let j = this.obstacles.length - 1; j >= 0; j--) {
        const ob = this.obstacles[j];
        if (ob.type === 'laserGate') continue;
        if (Math.hypot(pb.x - ob.x, pb.y - ob.y) < ob.r + 10) {
          ob.hp -= 25;
          this.playerBullets.splice(i, 1);
          if (ob.hp <= 0) {
            if (typeof FX !== 'undefined') FX.spawnExplosion(ob.x, ob.y, 20);
            playMicroOnce('pang.mp3', 0.65);
            this.obstacles.splice(j, 1);
          }
          break;
        }
      }
    }
  },

  drawSpaceship(ctx, x, y, hp) {
    ctx.save();
    ctx.translate(x, y);

    // Blinka vid nyskadad invulnT
    if (this.ship.invulnT > 0 && Math.floor(performance.now() / 65) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }

    // Raketflamma bakåt (flimrar mer ju mer trasigt skeppet är!)
    const flameLen = (hp <= 25 ? 18 : 34) + Math.random() * 14;
    ctx.fillStyle = hp <= 25 ? '#ff5722' : '#00e5ff';
    ctx.beginPath();
    ctx.moveTo(-32, -8);
    ctx.lineTo(-32 - flameLen, 0);
    ctx.lineTo(-32, 8);
    ctx.closePath();
    ctx.fill();

    // Vingar (visar tydligt slitage i steg!)
    // Övre vinge (avsliten vid hp <= 50)
    ctx.fillStyle = hp <= 50 ? '#546e7a' : '#1e88e5';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-24, -10);
    ctx.lineTo(6, -10);
    ctx.lineTo(-14, hp <= 50 ? -20 : -34);
    ctx.lineTo(-30, hp <= 50 ? -18 : -30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Nedre vinge (avsliten vid hp <= 25)
    ctx.fillStyle = hp <= 25 ? '#455a64' : '#1e88e5';
    ctx.beginPath();
    ctx.moveTo(-24, 10);
    ctx.lineTo(6, 10);
    ctx.lineTo(-14, hp <= 25 ? 18 : 34);
    ctx.lineTo(-30, hp <= 25 ? 16 : 30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Huvudskrov (ändrar färg & får sprickor vid skada)
    ctx.fillStyle = hp > 75 ? '#eceff1' : (hp > 50 ? '#cfd8dc' : (hp > 25 ? '#90a4ae' : '#607d8b'));
    ctx.beginPath();
    ctx.moveTo(44, 0);
    ctx.lineTo(-26, -15);
    ctx.lineTo(-34, 0);
    ctx.lineTo(-26, 15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cockpit-glas
    ctx.fillStyle = hp <= 25 ? '#ff5252' : '#00e5ff';
    ctx.beginPath();
    ctx.ellipse(10, 0, 14, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rita sprickor och brännmärken på skrovet i skadesteg 1–3!
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 2;
    if (hp <= 75) {
      ctx.beginPath(); ctx.moveTo(18, -4); ctx.lineTo(6, -10); ctx.lineTo(0, -3); ctx.stroke();
    }
    if (hp <= 50) {
      ctx.beginPath(); ctx.moveTo(-8, 4); ctx.lineTo(-18, 11); ctx.lineTo(-24, 5); ctx.stroke();
    }
    if (hp <= 25) {
      ctx.fillStyle = 'rgba(255, 87, 34, 0.75)';
      ctx.beginPath(); ctx.arc(-14, -4, 7, 0, Math.PI * 2); ctx.fill();
    }

    ctx.restore();
  },

  draw(ctx) {
    // Djup rymdbakgrund
    ctx.fillStyle = '#050711';
    ctx.fillRect(0, 0, W, H);

    // Subtil lila/blå nebulosa i bakgrunden
    const neb = ctx.createRadialGradient(W * 0.68, H * 0.45, 40, W * 0.68, H * 0.45, 460);
    neb.addColorStop(0, 'rgba(103, 58, 183, 0.24)');
    neb.addColorStop(0.5, 'rgba(13, 71, 161, 0.14)');
    neb.addColorStop(1, 'rgba(5, 7, 17, 0)');
    ctx.fillStyle = neb;
    ctx.fillRect(0, 0, W, H);

    // Rullande stjärnor
    this.stars.forEach(st => {
      ctx.fillStyle = st.color;
      ctx.fillRect(st.x, st.y, st.size, st.size);
    });

    // Målportal (Warp Gate) när man närmar sig slutet!
    const distLeft = this.trackLength - this.progress;
    if (distLeft < 1100) {
      const gateX = this.ship.x + distLeft;
      ctx.save();
      ctx.strokeStyle = '#00e676';
      ctx.lineWidth = 10;
      ctx.setLineDash([22, 14]);
      ctx.beginPath();
      ctx.moveTo(gateX, 60);
      ctx.lineTo(gateX, H - 40);
      ctx.stroke();
      ctx.fillStyle = '#00e676';
      ctx.font = 'bold 22px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🏁 WARP-MÅL', gateX, 45);
      ctx.restore();
    }

    // Rök- och eldpartiklar från skadat skepp
    this.smokeParticles.forEach(p => {
      ctx.fillStyle = p.isFire ? 'rgba(255, 87, 34, 0.85)' : 'rgba(158, 158, 158, 0.55)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.isFire ? 7 : 10, 0, Math.PI * 2);
      ctx.fill();
    });

    // Hinder & fiender
    this.obstacles.forEach(ob => {
      if (ob.type === 'asteroid') {
        ctx.save();
        ctx.translate(ob.x, ob.y);
        ctx.rotate(ob.rot);
        ctx.fillStyle = '#6d4c41';
        ctx.strokeStyle = '#3e2723';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, ob.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#4e342e';
        ctx.beginPath(); ctx.arc(-ob.r * 0.3, -ob.r * 0.2, ob.r * 0.25, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(ob.r * 0.25, ob.r * 0.3, ob.r * 0.2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (ob.type === 'drone') {
        ctx.fillStyle = '#b71c1c';
        ctx.strokeStyle = '#ffca28';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(ob.x, ob.y, ob.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.font = '26px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🛸', ob.x, ob.y);
      } else if (ob.type === 'laserGate') {
        ctx.fillStyle = '#ff1744';
        ctx.fillRect(ob.x - 10, 0, 20, ob.y - ob.gapHalf);
        ctx.fillRect(ob.x - 10, ob.y + ob.gapHalf, 20, H - (ob.y + ob.gapHalf));
        ctx.fillStyle = '#ffeb3b';
        ctx.fillRect(ob.x - 16, ob.y - ob.gapHalf - 12, 32, 12);
        ctx.fillRect(ob.x - 16, ob.y + ob.gapHalf, 32, 12);
      } else if (ob.type === 'missile') {
        ctx.fillStyle = '#ff6d00';
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.fillRect(ob.x - 20, ob.y - 7, 40, 14);
        ctx.strokeRect(ob.x - 20, ob.y - 7, 40, 14);
      }
    });

    for (const hp of this.healthPickups) {
  ctx.save();
  ctx.fillStyle = 'rgba(0, 230, 118, 0.25)';
  ctx.strokeStyle = '#00e676';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(hp.x, hp.y, hp.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.font = '26px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🔧', hp.x, hp.y + 1);
  ctx.restore();
}

    // Fiendekulor & spelarskott
    ctx.fillStyle = '#ff1744';
    this.enemyBullets.forEach(eb => {
      ctx.beginPath(); ctx.arc(eb.x, eb.y, eb.r, 0, Math.PI * 2); ctx.fill();
    });

    ctx.fillStyle = '#00e5ff';
    this.playerBullets.forEach(pb => {
      ctx.fillRect(pb.x - 10, pb.y - 3, 20, 6);
    });

    // Spelarens rymdskepp (med 4 visuella skadesteg!)
    this.drawSpaceship(ctx, this.ship.x, this.ship.y, this.ship.hp);

    // === HUD: SKROVSTATUS (4 STEG), DISTANS & RYMDSKEPPETS RADIO ===
    const stageLabel =
      this.ship.hp > 75 ? '🟢 SKROV: INTAKT (100%)' :
      this.ship.hp > 50 ? '🟡 SKROV: LÄTT SKADAT (75%)' :
      this.ship.hp > 25 ? '🟠 SKROV: SVÅRT SKADAT (50%)' :
                          '🔴 SKROV: KRITISKT! SNART SPRÄNGD (25%)';

    ctx.fillStyle = 'rgba(10, 14, 28, 0.86)';
    ctx.strokeStyle = this.ship.hp <= 25 ? '#ff1744' : '#00e5ff';
    ctx.lineWidth = 3;
    ctx.fillRect(24, H - 78, 430, 56);
    ctx.strokeRect(24, H - 78, 430, 56);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(stageLabel, 40, H - 58);

    // 4-stegs skrovsegment
    for (let s = 0; s < 4; s++) {
      const active = this.ship.hp > s * 25;
      ctx.fillStyle = !active ? '#263238' : (this.ship.hp <= 25 ? '#ff1744' : (this.ship.hp <= 50 ? '#ff9100' : '#00e676'));
      ctx.fillRect(40 + s * 98, H - 42, 90, 12);
    }

    // Rymdskeppets radio-display nere till höger!
    ctx.fillStyle = 'rgba(18, 12, 34, 0.88)';
    ctx.strokeStyle = '#d500f9';
    ctx.lineWidth = 3;
    ctx.fillRect(W - 430, H - 78, 406, 56);
    ctx.strokeRect(W - 430, H - 78, 406, 56);
    ctx.fillStyle = '#ea80fc';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`📻 SKEPPSRADIO: ${SETTINGS.streamSafe ? 'STREAM-SAFE SYNTH' : this.radioTrackName}`, W - 414, H - 58);
    const pctDone = Math.min(100, Math.round((this.progress / this.trackLength) * 100));
    const secStr = this.elapsedSec.toFixed(1);
    const sector = pctDone < 34 ? 'SEKTOR 1' : (pctDone < 68 ? 'SEKTOR 2' : 'SEKTOR 3 (SLUTSPURT)');
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(`${sector} • ${pctDone}% (${secStr}s)  |  W/S/Mus = Styr • SPACE/Klick = Skjut`, W - 414, H - 36);
  },

  onMouseMove(x, y) {
    // Mjuk följning mot muspekarens höjd så man även kan spela med enbart mus!
    const dy = y - this.ship.y;
    this.ship.vy = Math.max(-420, Math.min(420, dy * 6));
  },

  onMouseDown() {
    this.mouseDown = true;
  },

  onMouseUp() {
    this.mouseDown = false;
  }
};


// --- 34. HÖGSÄKERHETSDÖRREN (22 GÅTOR/MATTE + KAMEKS MINIRÄKNAR-KOLL) ---
const gameSecurityDoor = {
  id: 'securityDoor',
  noTimer: true,
  command: 'KNÄCK KODEN TILL VALVDÖRREN!',
  baseTime: 99,
  puzzles: [
    { q: 'Antal dagar på ett skottår × antal handkontrollportar på en N64?', a: '1464' },
    { q: 'Antal rutor på ett schackbräde + antal kort i en vanlig kortlek?', a: '116' },
    { q: 'Antal minuter på 3 timmar − antal spelare i ett fotbollslag på plan?', a: '169' },
    { q: 'Antal stjärnor i Super Mario 64 × 2?', a: '240' },
    { q: 'Antal bytes i 1 kilobyte (binärt) − 24?', a: '1000' },
    { q: 'Antal grader i en cirkel ÷ antal sidor på en vanlig tärning?', a: '60' },
    { q: 'Antal dagar i december × antal ben på en spindel?', a: '248' },
    { q: 'Vilket årtal släpptes Super Mario 64 i Japan?', a: '1996' },
    { q: 'Antal timmar på ett dygn × antal kontinenter i världen (7)?', a: '168' },
    { q: 'Antal tangenter på ett standard-piano (88) + antal månader på ett år?', a: '100' },
    { q: '25 × 16 − 50 = ?', a: '350' },
    { q: 'Antal stjärnor för att låsa upp Bowser i källaren i SM64 (30) + 20?', a: '50' },
  { q: 'Antal kort i en UNO-lek (108) ÷ antal spelare i ett 4-mannalag?', a: '27' },
  { q: 'Antal dagar på ett vanligt år + antal månader på ett år?', a: '377' },
  { q: 'Antal tangenter på numpaden (0–9) × antal ess i en kortlek?', a: '40' },
  { q: 'Antal minuter på 2,5 timmar?', a: '150' },
    { q: 'Antal sekunder på en kvart (15 min) + 100?', a: '1000' },
    { q: 'Vilket portnummer använder standard HTTP på webben?', a: '80' },
    { q: 'Vilket portnummer använder säker HTTPS på webben?', a: '443' },
    { q: 'Antal banor i en vanlig Mario Kart-cup (4) × antal cuper i MK8DX (12)?', a: '48' },
    { q: '12 × 12 + 56 = ?', a: '200' },
    { q: 'Antal bitar i 1 byte (8) × antal bitar i ett 64-bitars system?', a: '512' },
    { q: 'Antal dagar i november + antal dagar i januari + antal dagar i maj?', a: '92' },
    { q: '7 × 8 × 10 − 60 = ?', a: '500' },
    { q: 'Antal tänder en vuxen människa normalt har (32) × 3?', a: '96' },
    { q: 'Antal spelkort i en lek utan jokrar (52) × 4?', a: '208' },
    { q: '1000 − 337 = ?', a: '663' }
  ],
  puzzle: null,
  input: '',
  fails: 0,
  maxFails: 3,
  doorState: 'closed', // 'closed' | 'unlocked' | 'alarm'
  statusMsg: '',
  shakeT: 0,
  kamekCaught: false,
  _blurHandler: null,
  _visHandler: null,

  start() {
    this.puzzle = this.puzzles[Math.floor(Math.random() * this.puzzles.length)];
    this.input = '';
    this.fails = 0;
    this.doorState = 'closed';
    this.statusMsg = 'Ingen tidspress – max 3 fel! (Tips: Koden är INTE 1234)';
    this.shakeT = 0;
    this.kamekCaught = false;

    const catchCheater = () => {
      if (state !== 'playing' || currentGame !== this || this.kamekCaught) return;
      this.kamekCaught = true;
      this.doorState = 'alarm';
      playMicroOnce('kamek.mp3', 0.9);
      playMicroOnce('burglar-alarm.mp3', 0.7);
      resolveMicrogame(false, 'KAMEK SÅG MINIRÄKNAREN! FUSK!');
    };

    this._blurHandler = () => catchCheater();
    this._visHandler = () => { if (document.hidden) catchCheater(); };
    window.addEventListener('blur', this._blurHandler);
    document.addEventListener('visibilitychange', this._visHandler);
  },

  cleanup() {
    if (this._blurHandler) window.removeEventListener('blur', this._blurHandler);
    if (this._visHandler) document.removeEventListener('visibilitychange', this._visHandler);
  },

  update(dt) {
    if (this.shakeT > 0) this.shakeT = Math.max(0, this.shakeT - dt);
  },

  draw(ctx) {
    // 1. Bakgrund beroende på dörrens status (stängd, upplåst eller larm)
    if (this.doorState === 'unlocked') {
      ctx.fillStyle = '#145a32';
    } else if (this.doorState === 'alarm') {
      ctx.fillStyle = Math.floor(performance.now() / 100) % 2 === 0 ? '#641e16' : '#2c0404';
    } else {
      ctx.fillStyle = '#263238';
    }
    ctx.fillRect(0, 0, W, H);

    // Tung ståldörr-ram
    ctx.strokeStyle = this.doorState === 'unlocked' ? '#39ff14' : (this.doorState === 'alarm' ? '#ff1744' : '#455a64');
    ctx.lineWidth = 10;
    ctx.strokeRect(40, 75, W - 80, H - 105);

    // Kamek övervakar i hörnet
    drawKamek(ctx, 130, 170, 95);
    ctx.fillStyle = '#ff5252';
    ctx.font = '22px Bangers';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ÖPPNA INTE MINIRÄKNAREN!', 160, 240);

    // Gåtan
    ctx.fillStyle = '#111';
    ctx.strokeStyle = '#ffca28';
    ctx.lineWidth = 4;
    ctx.fillRect(280, 95, 720, 95);
    ctx.strokeRect(280, 95, 720, 95);

    ctx.fillStyle = '#ffeb3b';
    ctx.font = 'bold 23px sans-serif';
    ctx.fillText(this.puzzle.q, W / 2, 130);

    ctx.fillStyle = this.fails > 0 ? '#ff8a80' : '#90caf9';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(this.statusMsg, W / 2, 168);

    // Display + 3 försök-lampor
    const jx = this.shakeT > 0 ? (Math.random() - 0.5) * 16 : 0;
    ctx.fillStyle = '#000';
    ctx.strokeStyle = this.doorState === 'unlocked' ? '#39ff14' : (this.fails > 0 ? '#ff5252' : '#39ff14');
    ctx.lineWidth = 4;
    ctx.fillRect(460 + jx, 215, 360, 70);
    ctx.strokeRect(460 + jx, 215, 360, 70);

    ctx.fillStyle = this.doorState === 'unlocked' ? '#39ff14' : '#ffffff';
    ctx.font = '46px sans-serif';
    ctx.fillText(this.input || '____', W / 2 + jx, 252);

    for (let i = 0; i < this.maxFails; i++) {
      ctx.fillStyle = i < this.fails ? '#ff1e1e' : '#2ecc71';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(870 + i * 42, 250, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Knappsats (1-9, C, 0, OK)
    const keys = ['1','2','3','4','5','6','7','8','9','C','0','OK'];
    keys.forEach((k, idx) => {
      const col = idx % 3, row = Math.floor(idx / 3);
      const bx = 470 + col * 120, by = 315 + row * 90;
      ctx.fillStyle = k === 'OK' ? '#2ecc71' : (k === 'C' ? '#e74c3c' : '#37474f');
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 4;
      ctx.fillRect(bx, by, 100, 75);
      ctx.strokeRect(bx, by, 100, 75);
      ctx.fillStyle = '#fff';
      ctx.font = '34px sans-serif';
      ctx.fillText(k, bx + 50, by + 40);
    });
  },

  submitCode() {
    if (this.doorState !== 'closed') return;
    if (!this.input) {
      playMicroOnce('windows_error.wav', 0.7);
      this.statusMsg = '⚠️ Slå in en sifferkod först!';
      this.shakeT = 0.25;
      return;
    }
    if (this.input === '1234') {
      this.doorState = 'alarm';
      playMicroOnce('kaos_laugh.mp3', 0.9);
      playMicroOnce('burglar-alarm.mp3', 0.85);
      resolveMicrogame(false, 'DET STOD JU INTE 1234!');
      return;
    }
    if (this.input === this.puzzle.a) {
      this.doorState = 'unlocked';
      this.statusMsg = '✅ RÄTT KOD! DÖRREN ÖPPNAS!';
      playMicroOnce('ding-sound-effect_1.mp3', 0.9);
      resolveMicrogame(true, 'DÖRREN UPPLÅST! 🔓');
    } else {
      this.fails++;
      this.input = '';
      this.shakeT = 0.35;
      playMicroOnce('nope.mp3', 0.9);
      if (this.fails >= this.maxFails) {
        this.doorState = 'alarm';
        playMicroOnce('burglar-alarm.mp3', 0.9);
        resolveMicrogame(false, '3 FEL! SÄKERHETSLARM! 🚨');
      } else {
        const left = this.maxFails - this.fails;
        this.statusMsg = `❌ FEL KOD! (${left} ${left === 1 ? 'försök' : 'försök'} kvar!)`;
      }
    }
  },

  pressKey(k) {
    if (this.doorState !== 'closed') return;
    if (k === 'C') { SFX.click(); this.input = ''; }
    else if (k === 'OK') { this.submitCode(); }
    else if (this.input.length < 6) { SFX.click(); this.input += k; }
  },

  onMouseDown(x, y) {
    if (this.doorState !== 'closed') return;
    const keys = ['1','2','3','4','5','6','7','8','9','C','0','OK'];
    keys.forEach((k, idx) => {
      const col = idx % 3, row = Math.floor(idx / 3);
      const bx = 470 + col * 120, by = 315 + row * 90;
      if (x >= bx && x <= bx + 100 && y >= by && y <= by + 75) this.pressKey(k);
    });
  },

  onKeyDown(e) {
    if (this.doorState !== 'closed') return;
    if (e.key === 'LaunchApplication2' || e.key === 'LaunchCalculator' || e.key === 'Meta' || (e.altKey && e.key === 'Tab')) {
      this.doorState = 'alarm';
      playMicroOnce('kamek.mp3', 0.9);
      playMicroOnce('emergency_alarm.mp3', 0.85);
      resolveMicrogame(false, 'KAMEK SÅG MINIRÄKNAREN! FUSK!');
      return;
    }
    if (/^[0-9]$/.test(e.key)) this.pressKey(e.key);
    else if (e.key === 'Backspace') { SFX.click(); this.input = this.input.slice(0, -1); }
    else if (e.key === 'Enter') this.submitCode();
  }
};

// --- 25. UNDVIK FIENDEATTACKERNA! (HÄLSOMÄTARE + BULLET HELL) ---
const gameDodgeArena = {
  id: 'dodgeArena',
  command: 'UNDVIK ATTACKERNA!',
  baseTime: 7.5,
  px: W / 2, py: H / 2 + 100,
  tx: W / 2, ty: H / 2 + 100,
  hp: 100, maxHp: 100,
  invuln: 0,
  bullets: [],
  spawnTimer: 0,
  kamekX: W / 2, kamekVx: 260,

  start() {
    this.px = W / 2; this.py = 520;
    this.tx = this.px; this.ty = this.py;
    this.hp = 100;
    this.invuln = 0.5;
    this.bullets = [];
    this.spawnTimer = 0.25;
    this.kamekX = W / 2;
    this.kamekVx = 260 * speedMult;
    playMicroOnce('kaos_laugh.mp3', 0.75);
  },

  update(dt) {
    // Mjuk förflyttning mot muspekaren
    this.px += (this.tx - this.px) * Math.min(1, dt * 16);
    this.py += (this.ty - this.py) * Math.min(1, dt * 16);
    this.px = Math.max(80, Math.min(W - 80, this.px));
    this.py = Math.max(200, Math.min(H - 80, this.py));

    if (this.invuln > 0) this.invuln -= dt;

    // Kamek flyger upptill och kastar attacker
    this.kamekX += this.kamekVx * dt;
    if (this.kamekX < 140 || this.kamekX > W - 140) this.kamekVx *= -1;

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = Math.max(0.24, 0.48 / speedMult);
      const aimAngle = Math.atan2(this.py - 150, this.px - this.kamekX);
      const spread = (Math.random() - 0.5) * 0.45;
      const spd = (320 + Math.random() * 140) * speedMult;
      this.bullets.push({
        x: this.kamekX, y: 155,
        vx: Math.cos(aimAngle + spread) * spd,
        vy: Math.sin(aimAngle + spread) * spd,
        r: 22,
        icon: Math.random() < 0.5 ? '🔮' : '🔥'
      });
      playMicroOnce('magic.mp3', 0.35);
    }

    // Uppdatera projektiler & kolla träff
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.x < -50 || b.x > W + 50 || b.y < -50 || b.y > H + 50) {
        this.bullets.splice(i, 1);
        continue;
      }
      if (this.invuln <= 0 && Math.hypot(b.x - this.px, b.y - this.py) < b.r + 22) {
        this.bullets.splice(i, 1);
        this.hp = Math.max(0, this.hp - 34);
        this.invuln = 0.45;
        if (this.hp <= 0) {
          playMicroOnce('death.wav', 0.9);
          resolveMicrogame(false, 'DU BLEV SÄNKT!');
          return;
        } else {
          playMicroOnce('08 - 000A - Lose Health.wav', 0.85);
          if (this.hp <= 34) playMicroOnce('alarm_low_health.mp3', 0.5);
        }
      }
    }
  },

  onTimeout() {
    playMicroOnce('win.mp3', 0.8);
    resolveMicrogame(true, 'ÖVERLEVDE ATTACKEN!');
  },

  onMouseMove(x, y) { this.tx = x; this.ty = y; },

  draw(ctx) {
    ctx.fillStyle = '#140b29';
    ctx.fillRect(0, 0, W, H);

    // Hälsomätare upptill i mitten
    ctx.fillStyle = '#000'; ctx.fillRect(W / 2 - 180, 82, 360, 26);
    ctx.fillStyle = this.hp > 50 ? '#2ecc71' : (this.hp > 34 ? '#f1c40f' : '#ff1e1e');
    ctx.fillRect(W / 2 - 176, 86, 352 * (this.hp / this.maxHp), 18);
    ctx.fillStyle = '#fff'; ctx.font = '20px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`HP ${this.hp}%`, W / 2, 96);

    // Fienden (Kamek)
    drawKamek(ctx, this.kamekX, 150, 95);

    // Projektiler
    ctx.font = '40px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const b of this.bullets) ctx.fillText(b.icon, b.x, b.y);

    // Spelaren (blinkar vid skada)
    if (this.invuln <= 0 || Math.floor(this.invuln * 20) % 2 === 0) {
      ctx.fillStyle = '#00e5ff'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(this.px, this.py, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.font = '28px sans-serif';
      ctx.fillText('😎', this.px, this.py + 2);
    }
  }
};

// --- 83. ÖVERLEV KAMEK & BOWSER I 30 SEKUNDER! (LÅSANDE SIKTEN + HÄLSOMÄTARE + BOSSMUSIK) ---
const gameKamekBowserSurvive = {
  id: 'kamekBowserSurvive',
  noTimer: true, // Egen 30-sekunders överlevnadsklocka!
  command: 'ÖVERLEV KAMEK & BOWSER I 30 SEKUNDER!',
  baseTime: 99,
  timeLeft: 30,
  hp: 100,
  maxHp: 100,
  invuln: 0,
  // Spelarens position (styrs med mus eller WASD/Pilar)
  px: W / 2,
  py: 500,
  tx: W / 2,
  ty: 500,
  // Kamek & Bowser i toppen av arenan
  kamek: { x: 340, y: 165, vx: 220 },
  bowser: { x: 940, y: 175, vx: -195 },
  // Sikten som följer dig, låser sig och skjuter!
  reticles: [],
  reticleTimer: 1.1,
  // Fria projektiler från båda bossarna
  bullets: [],
  bulletTimer: 0.9,
  // Explosioner i siktet efter skott
  blasts: [],
  enragedMusic: false,
  keys: {},
  _kd: null,
  _ku: null,

  playLaserLock() {
    initAudio();
    if (!audioCtx) return;
    const v = 0.16 * (typeof SETTINGS !== 'undefined' ? SETTINGS.volume : 0.85);
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(520, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1240, audioCtx.currentTime + 0.14);
    gain.gain.setValueAtTime(v, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.15);
  },

  start() {
    const d = getDiff();
    const diff = SETTINGS.difficulty || 'medium';

    // 1. DDA-faktor (0.0 = snällare när man förlorar, 1.0 = maxad press vid hög speedMult / vinstsvit)
    const dda = Math.max(0, Math.min(1, (speedMult - 0.85) / 1.55));

    // 2. Timer baserat på svårighetsgrad + DDA (alltid inom dina exakta intervall!)
    let minSec = 30, maxSec = 45;
    let baseHp = 90, hpDrop = 15;
    let aggroBase = 1.0;

    if (diff === 'easy') {
      minSec = 20; maxSec = 30;
      baseHp = 100; hpDrop = 10;   // 100 → 90 HP
      aggroBase = 0.85;
    } else if (diff === 'hard') {
      minSec = 60; maxSec = 90;
      baseHp = 75; hpDrop = 25;    // 75 → 50 HP
      aggroBase = 1.35;
    }

    // DDA skjuter tiden närmare maxSec ju bättre det går för spelaren
    this.timeLeft = Math.round(minSec + (maxSec - minSec) * dda);
    this.maxTime = this.timeLeft;

    // 3. Mindre HP ju svårare svårighetsgrad + högre DDA
    this.maxHp = Math.max(40, Math.round(baseHp - hpDrop * dda));
    this.hp = this.maxHp;
    this.invuln = 0.6;
    this.pickups = [];
    this.pickupTimer = 7.5; // Första hälso-pickupen efter 7.5 sek
    this.lastAttacker = null; // 'kamek' | 'bowser'

    // 4. Aggressivare bossar (hastighet & tätare attacker)
    const aggro = (aggroBase + dda * 0.45) * (d.bossAggro || 1.0);
    this.aggro = aggro;

    this.px = W / 2;
    this.py = 505;
    this.tx = this.px;
    this.ty = this.py;

    this.kamek = { x: 340, y: 165, vx: 230 * aggro };
    this.bowser = { x: 940, y: 175, vx: -200 * aggro };

    this.reticles = [];
    this.reticleTimer = Math.max(0.45, 1.0 / aggro);
    this.bullets = [];
    this.bulletTimer = Math.max(0.35, 0.85 / aggro);
    this.blasts = [];
    this.enragedMusic = false;
    this.keys = {};

    // Starta alltid intensiv Bowser-bossmusik!
    if (typeof jukeboxAudio !== 'undefined' && jukeboxAudio) {
      jukeboxAudio.pause();
    }
    playMicroLoop('bowser_theme.mp3', 0.78);

    playMicroOnce('bowser_roar.mp3', 0.85);
    setTimeout(() => playMicroOnce('kamek.mp3', 0.8), 260);

    this._kd = (e) => { this.keys[e.code] = true; };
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

  hurtPlayer(dmg, attacker = null) {
    if (this.invuln > 0 || this.hp <= 0) return;
    if (attacker) this.lastAttacker = attacker;

    this.hp = Math.max(0, this.hp - dmg);
    this.invuln = 0.55;
    if (typeof FX !== 'undefined') FX.shake(10, 0.25);

    if (this.hp <= 0) {
      stopMicroAudio();
      if (this.lastAttacker === 'kamek') {
        // Kamek dödade spelaren -> Kamek-skratt!
        playMicroOnce('kamek.mp3', 0.95);
        resolveMicrogame(false, 'KAMEK DÖDADE DIG! Ha-ha-ha! 🧙‍♂️');
      } else if (this.lastAttacker === 'bowser') {
        // Bowser dödade spelaren -> Bowser-skratt / vrål!
        playMicroOnce('bowser_roar.mp3', 0.95); // Byt till 'bowser_laugh.mp3' om du har den filen
        resolveMicrogame(false, 'BOWSER DÖDADE DIG! Bwa-ha-ha! 🦖');
      } else {
        playMicroOnce('tmp_7901-951678082.mp3', 0.9);
        resolveMicrogame(false, 'DU BLEV BESEGRAD!');
      }
    } else {
      playMicroOnce('08 - 000A - Lose Health.wav', 0.8);
    }
  },

  spawnReticle(shooter) {
    const d = getDiff();
    const isFinal10 = this.timeLeft <= 10;
    const trackDur = Math.max(0.55, (isFinal10 ? 0.75 : 1.0) / d.bossAggro);
    const lockDur = Math.max(0.28, 0.42 / d.bossAggro);

    this.reticles.push({
      shooter, // 'kamek' | 'bowser'
      x: this.px + (Math.random() - 0.5) * 40,
      y: this.py + (Math.random() - 0.5) * 40,
      r: shooter === 'bowser' ? 68 : 54,
      trackLeft: trackDur,
      lockLeft: lockDur,
      locked: false
    });
  },

  update(dt) {
    const d = getDiff();
    const diff = SETTINGS.difficulty || 'medium';
    const aggro = this.aggro || d.bossAggro || 1.0;

    // Skada per träff skalar också med svårighetsgrad
    const dmgScale = diff === 'hard' ? 1.25 : (diff === 'easy' ? 0.8 : 1.0);

    // 1. Dynamisk nedräkning (matchar start()-tiden från DDA & svårighetsgrad)
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      stopMicroAudio();
      playMicroOnce('win.mp3', 0.9);
      playMicroOnce('08 - 0019 - Yippee.wav', 0.85);
      const survivedSec = Math.round(this.maxTime || 30);
      resolveMicrogame(true, `${survivedSec} SEKUNDER KLARADE! DU ÖVERLEVDE DUON! 🏆`);
      return;
    }

    // Skruva upp musiktempot de sista 10 sekunderna!
    if (this.timeLeft <= 10 && !this.enragedMusic) {
      this.enragedMusic = true;
      if (activeMicroAudio) activeMicroAudio.playbackRate = 1.16;
      playMicroOnce('bowser_roar.mp3', 0.85);
    }

    if (this.invuln > 0) this.invuln = Math.max(0, this.invuln - dt);

    // 2. Spelarens rörelse (WASD/Pilar eller mus)
    const left  = this.keys['KeyA'] || this.keys['ArrowLeft'];
    const right = this.keys['KeyD'] || this.keys['ArrowRight'];
    const up    = this.keys['KeyW'] || this.keys['ArrowUp'];
    const down  = this.keys['KeyS'] || this.keys['ArrowDown'];

    if (left || right || up || down) {
      const kSpd = 460;
      if (left)  this.tx -= kSpd * dt;
      if (right) this.tx += kSpd * dt;
      if (up)    this.ty -= kSpd * dt;
      if (down)  this.ty += kSpd * dt;
      this.tx = Math.max(75, Math.min(W - 75, this.tx));
      this.ty = Math.max(255, Math.min(H - 70, this.ty));
    }

    this.px += (this.tx - this.px) * Math.min(1, dt * 18);
    this.py += (this.ty - this.py) * Math.min(1, dt * 18);
    this.px = Math.max(75, Math.min(W - 75, this.px));
    this.py = Math.max(255, Math.min(H - 70, this.py));

    // 3. Kamek & Bowser patrullerar upptill
    this.kamek.x += this.kamek.vx * dt;
    if (this.kamek.x < 150 || this.kamek.x > W - 150) this.kamek.vx *= -1;
    this.kamek.y = 160 + Math.sin(performance.now() / 190) * 24;

    this.bowser.x += this.bowser.vx * dt;
    if (this.bowser.x < 170 || this.bowser.x > W - 170) this.bowser.vx *= -1;
    this.bowser.y = 175 + Math.cos(performance.now() / 240) * 20;

    // 4. Spawna låsande sikten (snabbare med högre aggro/DDA, dubbla i sista 10 sek!)
    this.reticleTimer -= dt;
    if (this.reticleTimer <= 0) {
      const isFinal10 = this.timeLeft <= 10;
      this.reticleTimer = Math.max(0.45, (isFinal10 ? 0.90 : 1.30) / aggro);
      if (isFinal10) {
        this.spawnReticle('kamek');
        this.spawnReticle('bowser');
      } else {
        this.spawnReticle(Math.random() < 0.5 ? 'kamek' : 'bowser');
      }
    }

    // Uppdatera sikten -> lås -> skjut!
    for (let i = this.reticles.length - 1; i >= 0; i--) {
      const ret = this.reticles[i];
      if (!ret) continue;

      if (!ret.locked) {
        // Siktet jagar spelaren snabbare vid högre svårighetsgrad/DDA
        const trackRate = 6.5 * (0.85 + aggro * 0.25);
        ret.x += (this.px - ret.x) * Math.min(1, dt * trackRate);
        ret.y += (this.py - ret.y) * Math.min(1, dt * trackRate);
        ret.trackLeft -= dt;
        if (ret.trackLeft <= 0) {
          ret.locked = true;
          this.playLaserLock();
        }
      } else {
        ret.lockLeft -= dt;
        if (ret.lockLeft <= 0) {
          this.reticles.splice(i, 1);
          const isBowser = ret.shooter === 'bowser';
          playMicroOnce(isBowser ? 'explosion.mp3' : 'laser.mp3', 0.8);
          this.blasts.push({
            x: ret.x,
            y: ret.y,
            r: ret.r,
            color: isBowser ? '#ff5722' : '#e040fb',
            life: 0.28
          });

          if (Math.hypot(this.px - ret.x, this.py - ret.y) <= ret.r + 14) {
            const hitDmg = Math.round((isBowser ? 26 : 20) * dmgScale);
this.hurtPlayer(hitDmg, isBowser ? 'bowser' : 'kamek');
if (this.hp <= 0) return;
          }
        }
      }
    }

    // 5. Fria projektiler från Kamek & Bowser (tätare & snabbare med aggro)
    this.bulletTimer -= dt;
    if (this.bulletTimer <= 0) {
      const isFinal10 = this.timeLeft <= 10;
      this.bulletTimer = Math.max(0.26, (isFinal10 ? 0.42 : 0.65) / aggro);

      const fromBowser = Math.random() < 0.5;
      const sx = fromBowser ? this.bowser.x : this.kamek.x;
      const sy = fromBowser ? this.bowser.y + 45 : this.kamek.y + 35;
      const ang = Math.atan2(this.py - sy, this.px - sx) + (Math.random() - 0.5) * 0.42;
      const spd = (fromBowser ? 310 : 350) * d.enemySpeed * (0.9 + aggro * 0.15);

      this.bullets.push({
        x: sx,
        y: sy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: fromBowser ? 24 : 20,
        icon: fromBowser ? '🔥' : '🔮',
        shooter: fromBowser ? 'bowser' : 'kamek' // <-- Lägg till denna rad!
      });
    }

    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      if (!b) continue; // Skydd ifall b är undefined

      b.x += b.vx * dt;
      b.y += b.vy * dt;

      if (b.x < -50 || b.x > W + 50 || b.y < -50 || b.y > H + 50) {
        this.bullets.splice(i, 1);
        continue;
      }

      if (Math.hypot(b.x - this.px, b.y - this.py) < b.r + 20) {
        // Spara värdena FÖRST innan kulan tas bort ur arrayen
        const shooter = b.shooter || 'bowser';
        const bulletDmg = Math.round(16 * (dmgScale || 1));

        this.bullets.splice(i, 1);

        // Extra skydd ifall hurtPlayer inte skulle finnas
        if (typeof this.hurtPlayer === 'function') {
          this.hurtPlayer(bulletDmg, shooter);
        }

        if (this.hp <= 0) return;
        break; // Avbryt loopen så vi aldrig läser ett gammalt index efter träff
      }
    }

    // 6. Uppdatera träff-explosioner
    for (let i = this.blasts.length - 1; i >= 0; i--) {
      this.blasts[i].life -= dt;
      if (this.blasts[i].life <= 0) this.blasts.splice(i, 1);
    }
    // 7. Hälso-pickups (extra viktigt när man har mindre HP på Svår!)
    this.pickupTimer -= dt;
    if (this.pickupTimer <= 0 && this.pickups.length < 2) {
      this.pickupTimer = SETTINGS.difficulty === 'hard' ? 11.0 : 8.5;
      this.pickups.push({
        x: 110 + Math.random() * (W - 220),
        y: 280 + Math.random() * (H - 360),
        r: 22,
        heal: 25,
        life: 8.0
      });
    }

    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.pickups.splice(i, 1);
        continue;
      }
      if (Math.hypot(this.px - p.x, this.py - p.y) <= p.r + 24) {
        this.hp = Math.min(this.maxHp, this.hp + p.heal);
        this.pickups.splice(i, 1);
        playMicroOnce('pling.mp3', 0.85);
      }
    }
  },

  onMouseMove(x, y) {
    this.tx = x;
    this.ty = y;
  },

  draw(ctx) {
    // Bowsers slott i bakgrunden
    drawBgImage(ctx, 'bowsercastle', '#1f0714', 0.42);

    // Pulserande röd varningskant de sista 10 sekunderna
    if (this.timeLeft <= 10) {
      const pulse = 0.18 + Math.abs(Math.sin(performance.now() / 120)) * 0.22;
      ctx.fillStyle = `rgba(255, 23, 68, ${pulse})`;
      ctx.fillRect(0, 0, W, H);
    }

    // 1. Överlevnadsklocka i mitten upptill
    ctx.fillStyle = 'rgba(0, 0, 0, 0.82)';
    ctx.strokeStyle = this.timeLeft <= 10 ? '#ff1744' : '#ffca28';
    ctx.lineWidth = 4;
    ctx.fillRect(W / 2 - 115, 72, 230, 72);
    ctx.strokeRect(W / 2 - 115, 72, 230, 72);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('⏱️ ÖVERLEV KVAR', W / 2, 91);

    ctx.fillStyle = this.timeLeft <= 10 ? '#ff5252' : '#39ff14';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(`${this.timeLeft.toFixed(1)}s`, W / 2, 122);

    // 2. Spelarens hälsomätare uppe till höger
    ctx.fillStyle = 'rgba(0, 0, 0, 0.82)';
    ctx.strokeStyle = this.hp <= 30 ? '#ff1744' : '#39ff14';
    ctx.lineWidth = 4;
    ctx.fillRect(W - 360, 72, 332, 72);
    ctx.strokeRect(W - 360, 72, 332, 72);

    ctx.fillStyle = this.hp <= 30 ? '#ff5252' : '#39ff14';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`DIN HÄLSA: ${this.hp}%`, W - 44, 92);

    ctx.fillStyle = '#222';
    ctx.fillRect(W - 344, 108, 300, 22);
    ctx.fillStyle = this.hp > 50 ? '#2ecc71' : (this.hp > 30 ? '#ffca28' : '#ff1744');
    ctx.fillRect(W - 344, 108, 300 * (this.hp / this.maxHp), 22);

    // 3. Rita Kamek & Bowser i toppen
    drawKamek(ctx, this.kamek.x, this.kamek.y, 115);
    drawBowser(ctx, this.bowser.x, this.bowser.y, 155);

    // 4. Rita sikten (följande -> låsta med laserstråle från Kamek/Bowser!)
    for (const ret of this.reticles) {
      const originX = ret.shooter === 'bowser' ? this.bowser.x : this.kamek.x;
      const originY = ret.shooter === 'bowser' ? this.bowser.y : this.kamek.y;
      const col = ret.locked ? '#ff1744' : (ret.shooter === 'bowser' ? '#ff9100' : '#e040fb');

      // Laserstråle från bossen ner till siktet
      ctx.save();
      ctx.strokeStyle = col;
      ctx.globalAlpha = ret.locked ? 0.75 : 0.35;
      ctx.lineWidth = ret.locked ? 5 : 2.5;
      ctx.setLineDash(ret.locked ? [] : [10, 10]);
      ctx.beginPath();
      ctx.moveTo(originX, originY);
      ctx.lineTo(ret.x, ret.y);
      ctx.stroke();
      ctx.restore();

      // Själva siktet på arenan
      ctx.save();
      ctx.translate(ret.x, ret.y);
      ctx.fillStyle = ret.locked ? 'rgba(255, 23, 68, 0.28)' : 'rgba(255, 235, 59, 0.14)';
      ctx.beginPath();
      ctx.arc(0, 0, ret.r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = col;
      ctx.lineWidth = ret.locked ? 6 : 4;
      ctx.beginPath();
      ctx.arc(0, 0, ret.r, 0, Math.PI * 2);
      ctx.moveTo(-ret.r - 12, 0); ctx.lineTo(ret.r + 12, 0);
      ctx.moveTo(0, -ret.r - 12); ctx.lineTo(0, ret.r + 12);
      ctx.stroke();

      if (ret.locked) {
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⚠️ LÅST! FLYTTA DIG!', 0, -ret.r - 18);
      }
      ctx.restore();
    }

    // 5. Rita avlossade siktes-explosioner
    for (const bl of this.blasts) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, bl.life * 3.5);
      ctx.fillStyle = bl.color;
      ctx.beginPath();
      ctx.arc(bl.x, bl.y, bl.r * 1.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '56px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('💥', bl.x, bl.y);
      ctx.restore();
    }

    // 6. Rita flygande eldklot & magiprojektiler
    ctx.font = '42px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const b of this.bullets) {
      ctx.fillText(b.icon, b.x, b.y);
    }

    // 7. Spelaren (blinkar vid osårbarhet)
    if (this.invuln <= 0 || Math.floor(this.invuln * 22) % 2 === 0) {
      ctx.fillStyle = '#00e5ff';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(this.px, this.py, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.font = '28px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('😎', this.px, this.py + 2);
    }

    ctx.fillStyle = '#ffeb3b';
    ctx.font = 'bold 21px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MUS / WASD / PILAR = UNDVIK LÅSTA SIKTEN, ELDKLOT & MAGI!', W / 2, H - 24);

    for (const p of this.pickups) {
      if (p.life < 2.0 && Math.floor(performance.now() / 100) % 2 === 0) continue;
      ctx.save();
      ctx.fillStyle = 'rgba(46, 204, 113, 0.25)';
      ctx.strokeStyle = '#39ff14';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.font = '26px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('❤️', p.x, p.y + 1);
      ctx.restore();
    }
  }

};


// --- 99. BALLOON BATTLE (KOMPLETT UPPDATERING: SISTA BILEN KVAR + CPU-NIVÅ + SIKTEN) ---
const gameBalloonBattle = {
  id: 'balloonBattle',
  noTimer: true, // Pågår tills bara 1 bil är kvar på arenan!
  command: 'Balloon Battle: Bli sista bilen kvar!',
  baseTime: 99,
  defaultCursor: 'none', // Eget sikte ritas i canvas (blir RÖTT på fiende!)
  cars: [],
  itemBoxes: [],
  hazards: [],
  projectiles: [],
  mouseX: 640,
  mouseY: 360,
  keys: {},
  aimingOnEnemy: false,
  synthBeatT: 0,
  elimBanner: '',
  elimBannerT: 0,
  _kd: null,
  _ku: null,

  getCpuConfig() {
    if (SETTINGS.difficulty === 'hard') {
      return { speed: 270, aimRate: 6.2, fireDelay: 1.15 };
    }
    if (SETTINGS.difficulty === 'easy') {
      return { speed: 175, aimRate: 2.2, fireDelay: 3.1 };
    }
    return { speed: 225, aimRate: 3.8, fireDelay: 2.0 };
  },

  start() {
    this.keys = {};
    this.hazards = [];
    this.projectiles = [];
    this.aimingOnEnemy = false;
    this.synthBeatT = 0;
    this.elimBanner = '';
    this.elimBannerT = 0;

    // 1 Spelare + 3 CPU-bilar (3 ballonger & egna sikten vardera)
    this.cars = [
      { id: 'player', name: 'DU',       color: '#29b6f6', x: 240,  y: 540, vx: 0, vy: 0, r: 26, balloons: 3, item: null, invulnT: 0.9, aimX: 640, aimY: 360, aimLocked: false, aiFireT: 0,   aiDirT: 0, aiTx: 640, aiTy: 360 },
      { id: 'cpu1',   name: 'CPU RÖD',  color: '#ef5350', x: 1040, y: 540, vx: 0, vy: 0, r: 26, balloons: 3, item: null, invulnT: 0.9, aimX: 640, aimY: 360, aimLocked: false, aiFireT: 1.8, aiDirT: 0, aiTx: 420, aiTy: 250 },
      { id: 'cpu2',   name: 'CPU GRÖN', color: '#66bb6a', x: 240,  y: 185, vx: 0, vy: 0, r: 26, balloons: 3, item: null, invulnT: 0.9, aimX: 640, aimY: 360, aimLocked: false, aiFireT: 2.3, aiDirT: 0, aiTx: 860, aiTy: 450 },
      { id: 'cpu3',   name: 'CPU GUL',  color: '#ffee58', x: 1040, y: 185, vx: 0, vy: 0, r: 26, balloons: 3, item: null, invulnT: 0.9, aimX: 640, aimY: 360, aimLocked: false, aiFireT: 2.8, aiDirT: 0, aiTx: 540, aiTy: 390 }
    ];

    // 6 ?-föremålslådor på arenan
    this.itemBoxes = [
      { x: 640, y: 360, active: true, respawnT: 0 },
      { x: 420, y: 240, active: true, respawnT: 0 },
      { x: 860, y: 240, active: true, respawnT: 0 },
      { x: 420, y: 490, active: true, respawnT: 0 },
      { x: 860, y: 490, active: true, respawnT: 0 },
      { x: 640, y: 155, active: true, respawnT: 0 }
    ];

    // Starta enbart MODERN musik / popmusik (inga gamla eller retro-låtar!)
    if (typeof jukeboxAudio !== 'undefined' && jukeboxAudio) jukeboxAudio.pause();

    // 1. Använd en egen modern spellista om du har en, annars filtrera bort gamla/retro-spår
    const rawPool =
      (typeof MODERN_POP_TRACKS !== 'undefined' && MODERN_POP_TRACKS.length > 0)
        ? MODERN_POP_TRACKS
        : ((typeof CHORUS_TRACKS !== 'undefined' && CHORUS_TRACKS.length > 0)
            ? CHORUS_TRACKS
            : (typeof ANNOYING_CHORUS_TRACKS !== 'undefined' ? ANNOYING_CHORUS_TRACKS : []));

    const modernPool = rawPool.filter(t => {
      const f = (typeof t === 'string' ? t : (t.file || '')).toLowerCase();
      return !f.includes('retro') &&
             !f.includes('8bit') &&
             !f.includes('nes') &&
             !f.includes('snes') &&
             !f.includes('midi') &&
             !f.includes('classic') &&
             !f.includes('old');
    });

    const finalPool = modernPool.length > 0 ? modernPool : rawPool;

    if (finalPool.length > 0) {
      const pick = finalPool[Math.floor(Math.random() * finalPool.length)];
      const file = typeof pick === 'string' ? pick : pick.file;
      const startAt = typeof pick === 'object' ? (pick.chorusAt || 0) : 0;
      playMicroLoop(file, 0.78, startAt);
    } else {
      playRandomChorus(0.78);
    }

    this._kd = (e) => { this.keys[e.code] = true; };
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

  rollItem() {
    const items = ['banana', 'rocket', 'homing', 'bomb'];
    return items[Math.floor(Math.random() * items.length)];
  },

  itemLabel(item) {
    if (item === 'banana') return '🍌 Bananskal';
    if (item === 'rocket') return '🚀 Raket';
    if (item === 'homing') return '🎯 Målsökande';
    if (item === 'bomb')   return '💣 Bomb';
    return 'Tomt';
  },

  hitCar(car, reason) {
    if (car.invulnT > 0 || car.balloons <= 0) return;
    car.balloons -= 1;
    car.invulnT = 1.15;
    playMicroOnce('balloon-pop.mp3', 0.85);
    if (typeof FX !== 'undefined') {
      FX.shake(9, 0.18);
      FX.spawnExplosion(car.x, car.y, 16);
    }

    if (car.balloons <= 0) {
      car.balloons = 0;
      car.item = null;

      if (car.id === 'player') {
        stopMicroAudio();
        playMicroOnce('downer_noise.mp3', 0.9);
        resolveMicrogame(false, `Du åkte ut! Alla dina ballonger spräcktes (${reason})! 🎈💥`);
        return;
      }

      // En CPU-bil åkte ut — visa notis och fortsätt tills bara 1 bil är kvar!
      const alive = this.cars.filter(c => c.balloons > 0);
      this.elimBanner = `💥 ${car.name} åkte ut! (${alive.length} bilar kvar)`;
      this.elimBannerT = 2.4;

      if (alive.length === 1 && alive[0].id === 'player') {
        stopMicroAudio();
        playMicroOnce('ding-sound-effect_1.mp3', 0.92);
        resolveMicrogame(true, 'Victory! Du är den sista bilen kvar på arenan! 🏆🎈');
      } else {
        playMicroOnce('crowd_ooh.mp3', 0.78);
      }
    }
  },

  fireItem(car, targetX, targetY) {
    if (!car.item || car.balloons <= 0) return;
    const item = car.item;
    car.item = null;

    const ang = Math.atan2(targetY - car.y, targetX - car.x);

    if (item === 'banana') {
      const dist = Math.min(185, Math.hypot(targetX - car.x, targetY - car.y));
      this.hazards.push({
        owner: car.id,
        x: Math.max(70, Math.min(W - 70, car.x + Math.cos(ang) * dist)),
        y: Math.max(105, Math.min(H - 65, car.y + Math.sin(ang) * dist)),
        r: 18,
        life: 14
      });
      tone(520, 'triangle', 0.08, 0.08 * SETTINGS.volume, 320);
    } else if (item === 'rocket') {
      this.projectiles.push({
        type: 'rocket',
        owner: car.id,
        x: car.x + Math.cos(ang) * 34,
        y: car.y + Math.sin(ang) * 34,
        vx: Math.cos(ang) * 690,
        vy: Math.sin(ang) * 690,
        r: 11,
        life: 3.0
      });
      playMicroOnce('laser.mp3', 0.65);
    } else if (item === 'homing') {
      const foes = this.cars.filter(c => c.id !== car.id && c.balloons > 0);
      const target = foes.sort((a, b) => Math.hypot(a.x - car.x, a.y - car.y) - Math.hypot(b.x - car.x, b.y - car.y))[0];
      this.projectiles.push({
        type: 'homing',
        owner: car.id,
        targetId: target ? target.id : null,
        x: car.x + Math.cos(ang) * 34,
        y: car.y + Math.sin(ang) * 34,
        vx: Math.cos(ang) * 440,
        vy: Math.sin(ang) * 440,
        r: 13,
        life: 4.5
      });
      tone(880, 'sawtooth', 0.14, 0.08 * SETTINGS.volume, 1180);
    } else if (item === 'bomb') {
      this.projectiles.push({
        type: 'bomb',
        owner: car.id,
        x: car.x + Math.cos(ang) * 30,
        y: car.y + Math.sin(ang) * 30,
        vx: Math.cos(ang) * 430,
        vy: Math.sin(ang) * 430,
        r: 15,
        fuse: 1.05
      });
      tone(300, 'square', 0.12, 0.08 * SETTINGS.volume, 220);
    }
  },

  update(dt) {
    const aliveCars = this.cars.filter(c => c.balloons > 0);
    if (this.cars[0].balloons <= 0 || aliveCars.length <= 1) return;

    if (this.elimBannerT > 0) this.elimBannerT -= dt;

    // Stream-Safe synth-partymusik när Stream-Safe är aktivt
    if (SETTINGS.streamSafe) {
      this.synthBeatT -= dt;
      if (this.synthBeatT <= 0) {
        this.synthBeatT = 0.24;
        const notes = [261.6, 329.6, 392.0, 523.3, 392.0, 329.6];
        tone(notes[Math.floor(performance.now() / 240) % notes.length], 'triangle', 0.12, 0.07 * SETTINGS.volume);
      }
    }

    const player = this.cars[0];
    const cpuCfg = this.getCpuConfig();

    // 1. Spelarens styrning (WASD / Piltangenter)
    let mx = 0, my = 0;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) mx -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) mx += 1;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) my -= 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) my += 1;
    if (mx !== 0 || my !== 0) {
      const len = Math.hypot(mx, my);
      player.vx = (mx / len) * 290;
      player.vy = (my / len) * 290;
    } else {
      player.vx *= Math.pow(0.01, dt);
      player.vy *= Math.pow(0.01, dt);
    }

    // Spelarens sikte = muspekaren (blir RÖTT när det ligger på en levande CPU-bil)
    player.aimX = this.mouseX;
    player.aimY = this.mouseY;
    this.aimingOnEnemy = this.cars.some(
      c => c.id !== 'player' && c.balloons > 0 && Math.hypot(c.x - this.mouseX, c.y - this.mouseY) <= c.r + 18
    );
    player.aimLocked = this.aimingOnEnemy;

    // 2. Uppdatera alla levande bilar (spelare + CPU)
    this.cars.forEach(car => {
      if (car.balloons <= 0) return;
      if (car.invulnT > 0) car.invulnT -= dt;

      if (car.id !== 'player') {
        car.aiDirT -= dt;
        if (!car.item) {
          const activeBox = this.itemBoxes.find(b => b.active);
          if (activeBox) {
            car.aiTx = activeBox.x;
            car.aiTy = activeBox.y;
          }
        } else if (car.aiDirT <= 0) {
          car.aiDirT = 1.4 + Math.random() * 1.2;
          car.aiTx = 140 + Math.random() * (W - 280);
          car.aiTy = 140 + Math.random() * (H - 260);
        }

        const dx = car.aiTx - car.x;
        const dy = car.aiTy - car.y;
        const dist = Math.hypot(dx, dy) || 1;
        car.vx = (dx / dist) * cpuCfg.speed;
        car.vy = (dy / dist) * cpuCfg.speed;

        // CPU:s sikte & eldhastighet styrs av SETTINGS.difficulty
        const foes = this.cars.filter(o => o.id !== car.id && o.balloons > 0);
        const foe = foes.sort((a, b) => Math.hypot(a.x - car.x, a.y - car.y) - Math.hypot(b.x - car.x, b.y - car.y))[0];
        if (foe) {
          car.aimX += (foe.x - car.aimX) * Math.min(1, dt * cpuCfg.aimRate);
          car.aimY += (foe.y - car.aimY) * Math.min(1, dt * cpuCfg.aimRate);
          car.aimLocked = Math.hypot(car.aimX - foe.x, car.aimY - foe.y) <= foe.r + 22;

          if (car.item) {
            car.aiFireT -= dt;
            if (car.aiFireT <= 0 && car.aimLocked) {
              car.aiFireT = cpuCfg.fireDelay;
              this.fireItem(car, car.aimX, car.aimY);
            }
          }
        }
      }

      car.x = Math.max(60, Math.min(W - 60, car.x + car.vx * dt));
      car.y = Math.max(98, Math.min(H - 55, car.y + car.vy * dt));
    });

    // 3. Uppdatera ?-föremålslådor (endast levande bilar plockar upp!)
    this.itemBoxes.forEach(box => {
      if (!box.active) {
        box.respawnT -= dt;
        if (box.respawnT <= 0) box.active = true;
        return;
      }
      for (const car of this.cars) {
        if (car.balloons <= 0) continue;
        if (!car.item && Math.hypot(car.x - box.x, car.y - box.y) < car.r + 24) {
          car.item = this.rollItem();
          box.active = false;
          box.respawnT = 4.5;
          if (car.id === 'player') playMicroOnce('pling.mp3', 0.75);
          break;
        }
      }
    });

    // 4. Uppdatera bananskal
    for (let i = this.hazards.length - 1; i >= 0; i--) {
      const h = this.hazards[i];
      h.life -= dt;
      if (h.life <= 0) {
        this.hazards.splice(i, 1);
        continue;
      }
      for (const car of this.cars) {
        if (car.balloons <= 0 || car.id === h.owner) continue;
        if (Math.hypot(car.x - h.x, car.y - h.y) < car.r + h.r) {
          this.hazards.splice(i, 1);
          this.hitCar(car, 'Bananskal');
          break;
        }
      }
    }

    // 5. Uppdatera raketer, målsökande raketer & bomber
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];

      if (p.type === 'homing' && p.targetId) {
        const tgt = this.cars.find(c => c.id === p.targetId && c.balloons > 0);
        if (tgt) {
          const ang = Math.atan2(tgt.y - p.y, tgt.x - p.x);
          p.vx += Math.cos(ang) * 900 * dt;
          p.vy += Math.sin(ang) * 900 * dt;
          const spd = Math.hypot(p.vx, p.vy) || 1;
          p.vx = (p.vx / spd) * 460;
          p.vy = (p.vy / spd) * 460;
        }
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;

      if (p.type === 'bomb') {
        p.fuse -= dt;
        if (p.fuse <= 0) {
          if (typeof FX !== 'undefined') FX.spawnExplosion(p.x, p.y, 30);
          playMicroOnce('explosion.mp3', 0.72);
          for (const car of this.cars) {
            if (car.balloons <= 0) continue;
            if (Math.hypot(car.x - p.x, car.y - p.y) < 115) {
              this.hitCar(car, 'Bombexplosion');
            }
          }
          this.projectiles.splice(i, 1);
          continue;
        }
      } else {
        p.life -= dt;
        if (p.life <= 0 || p.x < -30 || p.x > W + 30 || p.y < -30 || p.y > H + 30) {
          this.projectiles.splice(i, 1);
          continue;
        }
        let exploded = false;
        for (const car of this.cars) {
          if (car.balloons <= 0 || car.id === p.owner) continue;
          if (Math.hypot(car.x - p.x, car.y - p.y) < car.r + p.r) {
            this.hitCar(car, p.type === 'homing' ? 'Målsökande raket' : 'Raket');
            exploded = true;
            break;
          }
        }
        if (exploded) this.projectiles.splice(i, 1);
      }
    }
  },

  drawCrosshair(ctx, x, y, color, size, isPlayer) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = isPlayer ? 4 : 2.5;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x - size - 8, y); ctx.lineTo(x + size + 8, y);
    ctx.moveTo(x, y - size - 8); ctx.lineTo(x, y + size + 8);
    ctx.stroke();
    ctx.restore();
  },

  draw(ctx) {
    // Party-arena bakgrund
    ctx.fillStyle = '#1b5e20';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#2e7d32';
    ctx.fillRect(36, 76, W - 72, H - 108);
    ctx.strokeStyle = '#ffeb3b';
    ctx.lineWidth = 6;
    ctx.strokeRect(36, 76, W - 72, H - 108);

    // Arena-cirkel i mitten
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(W / 2, H / 2, 130, 0, Math.PI * 2);
    ctx.stroke();

    // ?-föremålslådor
    this.itemBoxes.forEach(box => {
      if (!box.active) return;
      ctx.save();
      ctx.translate(box.x, box.y);
      ctx.rotate(Math.sin(performance.now() / 240 + box.x) * 0.2);
      ctx.fillStyle = '#ffca28';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.fillRect(-20, -20, 40, 40);
      ctx.strokeRect(-20, -20, 40, 40);
      ctx.fillStyle = '#000';
      ctx.font = 'bold 26px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', 0, 1);
      ctx.restore();
    });

    // Bananskal
    ctx.font = '28px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    this.hazards.forEach(h => ctx.fillText('🍌', h.x, h.y));

    // Raketer & bomber
    this.projectiles.forEach(p => {
      if (p.type === 'bomb') ctx.fillText('💣', p.x, p.y);
      else if (p.type === 'homing') ctx.fillText('🎯', p.x, p.y);
      else ctx.fillText('🚀', p.x, p.y);
    });

    // CPU-bilarnas egna sikten (bara för levande CPU-bilar!)
    this.cars.forEach(car => {
      if (car.id === 'player' || car.balloons <= 0) return;
      this.drawCrosshair(ctx, car.aimX, car.aimY, car.aimLocked ? '#ff1744' : car.color, 13, false);
    });

    // Rita bara levande bilar + ballonger ovanför dem
    this.cars.forEach(car => {
      if (car.balloons <= 0) return;
      ctx.save();
      if (car.invulnT > 0 && Math.floor(performance.now() / 70) % 2 === 0) ctx.globalAlpha = 0.45;
      ctx.fillStyle = car.color;
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(car.x, car.y, car.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#000';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText(car.id === 'player' ? 'DU' : car.name.replace('CPU ', ''), car.x, car.y + 1);

      ctx.font = '20px sans-serif';
      ctx.fillText('🎈'.repeat(Math.max(0, car.balloons)), car.x, car.y - 36);
      ctx.restore();
    });

    // Spelarens sikte (blir RÖTT när det ligger på en levande CPU-bil!)
    this.drawCrosshair(
      ctx,
      this.mouseX,
      this.mouseY,
      this.aimingOnEnemy ? '#ff1744' : '#ffffff',
      this.aimingOnEnemy ? 22 : 18,
      true
    );

    // Notis om en CPU-bil precis åkte ut
    if (this.elimBannerT > 0 && this.elimBanner) {
      ctx.fillStyle = 'rgba(0,0,0,0.82)';
      ctx.fillRect(W / 2 - 260, 92, 520, 44);
      ctx.fillStyle = '#ffeb3b';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.elimBanner, W / 2, 114);
    }

    // HUD nere till vänster: Föremål & kontroller
    const p = this.cars[0];
    const aliveCount = this.cars.filter(c => c.balloons > 0).length;
    ctx.fillStyle = 'rgba(0,0,0,0.82)';
    ctx.strokeStyle = '#ffca28';
    ctx.lineWidth = 3;
    ctx.fillRect(46, H - 82, 520, 44);
    ctx.strokeRect(46, H - 82, 520, 44);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Föremål: ${this.itemLabel(p.item)}  •  Kvar: ${aliveCount}/4  |  WASD + Klick`, 62, H - 60);

    // HUD nere till höger: CPU-svårighetsgrad
    ctx.fillStyle = 'rgba(0,0,0,0.82)';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.fillRect(W - 290, H - 82, 244, 44);
    ctx.strokeRect(W - 290, H - 82, 244, 44);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    const diffLabel = SETTINGS.difficulty === 'hard' ? 'SVÅR' : (SETTINGS.difficulty === 'easy' ? 'LÄTT' : 'MELLAN');
    ctx.fillText(`CPU-nivå: ${diffLabel}`, W - 168, H - 60);
  },

  onMouseMove(x, y) {
    this.mouseX = x;
    this.mouseY = y;
  },

  onMouseDown(x, y) {
    this.mouseX = x;
    this.mouseY = y;
    const player = this.cars[0];
    if (player && player.balloons > 0 && player.item) {
      this.fireItem(player, x, y);
    }
  }
};


// --- 38. KÖR IFRÅN POLISEN! (POLICE_SIREN.MP3 + KVADDAD BIL VID KROCK) ---
const gamePoliceChase = {
  id: 'policeChase',
  command: 'KÖR IFRÅN POLISEN (W/S)!',
  baseTime: 10.0,
  py: 360,
  dist: 0,
  goalDist: 2800,
  crashed: false,
  obstacles: [],
  spawnT: 0,
  sirenT: 0,
  keys: {},
  _kd: null, _ku: null,

  start() {
    this.py = 360;
    this.dist = 0;
    this.crashed = false;
    this.goalDist = 2600 + Math.min(1200, round * 80);
    this.obstacles = [];
    this.spawnT = 0.5;
    this.sirenT = 0;
    this.keys = {};
    this._kd = (e) => { this.keys[e.code] = true; };
    this._ku = (e) => { this.keys[e.code] = false; };
    window.addEventListener('keydown', this._kd);
    window.addEventListener('keyup', this._ku);
    // Spelar police_siren.mp3 i bakgrunden under hela jakten!
    playMicroLoop('police_siren.mp3', 0.65);
  },

  cleanup() {
    stopMicroAudio();
    if (this._kd) window.removeEventListener('keydown', this._kd);
    if (this._ku) window.removeEventListener('keyup', this._ku);
  },

  update(dt) {
    this.sirenT += dt * 10;
    if (this.crashed) return;

    const roadSpeed = 460 * speedMult;
    this.dist += roadSpeed * dt;

    if (this.keys['KeyW'] || this.keys['ArrowUp']) this.py -= 420 * dt;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) this.py += 420 * dt;
    this.py = Math.max(175, Math.min(545, this.py));

    this.spawnT -= dt;
    if (this.spawnT <= 0 && this.dist < this.goalDist - 450) {
      this.spawnT = Math.max(0.45, 0.85 / speedMult);
      const lanes = [210, 360, 510];
      const laneY = lanes[Math.floor(Math.random() * lanes.length)];
      this.obstacles.push({
        x: W + 80,
        y: laneY,
        w: 110, h: 58,
        type: Math.random() < 0.55 ? 'police' : 'cone'
      });
    }

    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const o = this.obstacles[i];
      o.x -= (roadSpeed + (o.type === 'police' ? 120 : 0)) * dt;
      if (o.x < -140) { this.obstacles.splice(i, 1); continue; }

      if (Math.abs(o.x - 340) < 88 && Math.abs(o.y - this.py) < 46) {
        this.crashed = true;
        playMicroOnce('car_crash_loud.wav', 0.95);
        resolveMicrogame(false, 'KVADDAD! POLISEN TOG DIG!');
        return;
      }
    }

    if (this.dist >= this.goalDist) {
      stopMicroAudio();
      playMicroOnce('08 - 0019 - Yippee.wav', 0.9);
      resolveMicrogame(true, 'DU KOM UNDAN POLISEN!');
    }
  },

  draw(ctx) {
    ctx.fillStyle = '#1b4f24'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#2f3640'; ctx.fillRect(0, 140, W, 440);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.setLineDash([40, 30]);
    const dashOff = -(this.dist % 70);
    ctx.lineDashOffset = -dashOff;
    ctx.beginPath();
    ctx.moveTo(0, 285); ctx.lineTo(W, 285);
    ctx.moveTo(0, 435); ctx.lineTo(W, 435);
    ctx.stroke();
    ctx.setLineDash([]);

    const remain = this.goalDist - this.dist;
    if (remain < 950) {
      const fx = 340 + remain;
      ctx.fillStyle = '#fff'; ctx.fillRect(fx, 140, 28, 440);
      ctx.fillStyle = '#000';
      for (let y = 140; y < 580; y += 44) ctx.fillRect(fx, y, 28, 22);
    }

    // Jagande polisbil bakom dig (kör ikapp om du krockar!)
    const blinkRed = Math.floor(this.sirenT) % 2 === 0;
    const copX = this.crashed ? 165 : 60;
    ctx.fillStyle = '#111'; ctx.fillRect(copX, this.py - 28, 115, 56);
    ctx.fillStyle = '#fff'; ctx.fillRect(copX + 32, this.py - 26, 48, 52);
    ctx.fillStyle = blinkRed ? '#ff1e1e' : '#00a8ff';
    ctx.fillRect(copX + 48, this.py - 12, 16, 24);

    // Spelarens flyktbil (blir kvaddad & brinnande vid krock!)
    ctx.save();
    ctx.translate(340, this.py);
    if (this.crashed) {
      ctx.rotate(-0.22);
      ctx.fillStyle = '#7f8c8d';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 4;
      ctx.fillRect(-52, -26, 92, 52);
      ctx.strokeRect(-52, -26, 92, 52);
      ctx.font = '56px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🔥💥', 18, -14);
    } else {
      ctx.fillStyle = '#ffca28'; ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
      ctx.fillRect(-55, -28, 110, 56); ctx.strokeRect(-55, -28, 110, 56);
      ctx.fillStyle = '#2980b9'; ctx.fillRect(10, -20, 26, 40);
    }
    ctx.restore();

    for (const o of this.obstacles) {
      if (o.type === 'police') {
        ctx.fillStyle = '#111'; ctx.fillRect(o.x - 55, o.y - 28, 110, 56);
        ctx.fillStyle = '#fff'; ctx.fillRect(o.x - 25, o.y - 26, 50, 52);
        ctx.fillStyle = blinkRed ? '#00a8ff' : '#ff1e1e';
        ctx.fillRect(o.x - 8, o.y - 12, 16, 24);
      } else {
        ctx.font = '56px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('🚧', o.x, o.y);
      }
    }

    const pct = Math.min(1, this.dist / this.goalDist);
    ctx.fillStyle = '#000'; ctx.fillRect(340, 86, 600, 24);
    ctx.fillStyle = '#39ff14'; ctx.fillRect(344, 90, 592 * pct, 16);
    ctx.fillStyle = '#fff'; ctx.font = '20px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(`TILL MÅL: ${Math.round(pct * 100)}%`, W / 2, 100);
  }
};

/* === NYTT MIKROSPEL: BANKRÅN — LASERLABYRINT (BEEP, -6 SEK & MAX LARM!) === */
const gameBankLaserMaze = {
  id: 'bankLaserMaze',
  noTimer: true, // Egen klocka så vi kan dra exakt -6 sek per laserträff!
  command: 'BANKRÅN: TA DIG FÖRBI LASERN TILL VALVET!',
  baseTime: 99,
  timeLeft: 38,
  beeps: 0,
  maxBeeps: 3,
  player: { x: 80, y: H / 2, r: 18, invulnT: 0 },
  vault: { x: W - 95, y: H / 2, r: 44 },
  lasers: [],
  keys: {},
  dragging: false,
  flashT: 0,
  popups: [],
  _kd: null,
  _ku: null,

  start() {
    const diffId = (typeof SETTINGS !== 'undefined' && SETTINGS.difficulty) ? SETTINGS.difficulty : 'medium';

    this.timeLeft = diffId === 'hard' ? 32 : (diffId === 'easy' ? 45 : 38);
    this.maxBeeps = diffId === 'hard' ? 2  : (diffId === 'easy' ? 4  : 3);
    this.beeps = 0;
    this.flashT = 0;
    this.dragging = false;
    this.keys = {};
    this.popups = [];

    this.player = { x: 80, y: H / 2, r: 18, invulnT: 0.6 };
    this.vault  = { x: W - 95, y: H / 2, r: 44 };

    // Skapa lasertrådar (fasta, rörliga och blinkande beroende på svårighetsgrad)
    this.lasers = [
      // Fasta lodräta hinder med öppningar
      { x1: 240, y1: 120, x2: 240, y2: 390, type: 'static' },
      { x1: 240, y1: 500, x2: 240, y2: 640, type: 'static' },
      { x1: 420, y1: 120, x2: 420, y2: 240, type: 'static' },
      { x1: 420, y1: 350, x2: 420, y2: 640, type: 'static' },
      // Rörlig laser
      { x1: 600, y1: 130, x2: 600, y2: 630, type: 'sweepY', baseY: 360, amp: 145, spd: diffId === 'hard' ? 2.5 : 1.7, gap: 118, phase: 0 }
    ];

    if (diffId !== 'easy') {
      this.lasers.push({ x1: 790, y1: 120, x2: 790, y2: 420, type: 'blink', period: 2.2, phase: 0, on: true });
      this.lasers.push({ x1: 790, y1: 515, x2: 790, y2: 640, type: 'static' });
      this.lasers.push({ x1: 965, y1: 130, x2: 965, y2: 630, type: 'sweepY', baseY: 380, amp: 150, spd: diffId === 'hard' ? 2.9 : 2.0, gap: 108, phase: 1.6 });
    } else {
      this.lasers.push({ x1: 820, y1: 120, x2: 820, y2: 330, type: 'static' });
      this.lasers.push({ x1: 820, y1: 445, x2: 820, y2: 640, type: 'static' });
    }

    if (diffId === 'hard') {
      // Diagonal extra-laser på Svår!
      this.lasers.push({ x1: 480, y1: 260, x2: 740, y2: 480, type: 'blink', period: 1.8, phase: 0.9, on: true });
    }

    this._kd = (e) => {
      this.keys[e.code] = true;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
    };
    this._ku = (e) => { this.keys[e.code] = false; };
    window.addEventListener('keydown', this._kd);
    window.addEventListener('keyup', this._ku);
  },

  cleanup() {
    this.dragging = false;
    if (this._kd) window.removeEventListener('keydown', this._kd);
    if (this._ku) window.removeEventListener('keyup', this._ku);
  },

  pointToSegmentDist(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - x1, py - y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  },

  triggerBeep() {
    const p = this.player;
    if (p.invulnT > 0) return;

    this.beeps++;
    this.timeLeft = Math.max(0, this.timeLeft - 6.0); // Dra 6 sek från timern!
    this.flashT = 0.35;
    p.invulnT = 1.05; // Kort immunitet så du hinner backa ut ur tråden

    playMicroOnce('beep.mp3', 0.92);
    if (typeof tone === 'function') {
      tone(1520, 'square', 0.14, 0.18 * (SETTINGS.volume || 0.85));
    }
    if (typeof FX !== 'undefined') FX.shake(10, 0.25);

    this.popups.push({
      x: p.x,
      y: p.y - 34,
      text: `BEEP! -6s (${this.beeps}/${this.maxBeeps})`,
      color: '#ff1744',
      t: 1.0
    });

    if (this.beeps >= this.maxBeeps) {
      playMicroOnce('burglar-alarm.mp3', 0.95);
      if (typeof FX !== 'undefined') FX.startSiren(1.4);
      resolveMicrogame(false, `LARM! FÖR MÅNGA BEEP (${this.beeps}/${this.maxBeeps})! 🚨`);
    } else if (this.timeLeft <= 0) {
      playMicroOnce('burglar-alarm.mp3', 0.95);
      resolveMicrogame(false, 'TIDEN TOG SLUT EFTER LASERTRÄFF! 🚨');
    }
  },

  update(dt) {
    // 1. Tidskontroll
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      playMicroOnce('burglar-alarm.mp3', 0.95);
      resolveMicrogame(false, 'TIDEN TOG SLUT! POLISEN KOM! 🚨');
      return;
    }

    if (this.flashT > 0) this.flashT = Math.max(0, this.flashT - dt);

    const p = this.player;
    if (p.invulnT > 0) p.invulnT = Math.max(0, p.invulnT - dt);

    // 2. Styrning med WASD / Piltangenter
    let vx = 0, vy = 0;
    if (this.keys['KeyA'] || this.keys['ArrowLeft'])  vx -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) vx += 1;
    if (this.keys['KeyW'] || this.keys['ArrowUp'])    vy -= 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown'])  vy += 1;

    if (vx !== 0 || vy !== 0) {
      const len = Math.hypot(vx, vy);
      const spd = 285;
      p.x += (vx / len) * spd * dt;
      p.y += (vy / len) * spd * dt;
    }
    p.x = Math.max(44, Math.min(W - 44, p.x));
    p.y = Math.max(138, Math.min(H - 50, p.y));

    // 3. Uppdatera lasertrådar & kolla kollision
    for (const l of this.lasers) {
      if (l.type === 'static') {
        if (this.pointToSegmentDist(p.x, p.y, l.x1, l.y1, l.x2, l.y2) < p.r + 3) {
          this.triggerBeep();
          return;
        }
      } else if (l.type === 'blink') {
        l.phase += dt;
        l.on = (l.phase % l.period) < (l.period * 0.62);
        if (l.on && this.pointToSegmentDist(p.x, p.y, l.x1, l.y1, l.x2, l.y2) < p.r + 3) {
          this.triggerBeep();
          return;
        }
      } else if (l.type === 'sweepY') {
        l.phase += dt * l.spd;
        const gapCenter = l.baseY + Math.sin(l.phase) * l.amp;
        const topEnd = Math.max(l.y1, gapCenter - l.gap / 2);
        const botStart = Math.min(l.y2, gapCenter + l.gap / 2);
        if (
          this.pointToSegmentDist(p.x, p.y, l.x1, l.y1, l.x2, topEnd) < p.r + 3 ||
          this.pointToSegmentDist(p.x, p.y, l.x1, botStart, l.x2, l.y2) < p.r + 3
        ) {
          this.triggerBeep();
          return;
        }
      }
    }

    // 4. Vinstkontroll: nådde fram till bankvalvet!
    if (Math.hypot(p.x - this.vault.x, p.y - this.vault.y) <= p.r + this.vault.r) {
      playMicroOnce('money-soundfx.mp3', 0.92);
      resolveMicrogame(true, `KUPPEN LYCKADES! 💰 (${this.beeps}/${this.maxBeeps} beep)`);
      return;
    }

    // 5. Popups
    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].t -= dt;
      this.popups[i].y -= 36 * dt;
      if (this.popups[i].t <= 0) this.popups.splice(i, 1);
    }
  },

  drawLaserLine(ctx, x1, y1, x2, y2) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 23, 68, 0.35)';
    ctx.lineWidth = 14;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();

    ctx.strokeStyle = '#ff1744';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();

    ctx.strokeStyle = '#ffcdd2';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.restore();
  },

  draw(ctx) {
    // Mörk bankkorridor
    ctx.fillStyle = this.flashT > 0 ? '#4a0000' : '#0f172a';
    ctx.fillRect(0, 0, W, H);

    // Golvplattor
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 2;
    for (let gx = 0; gx < W; gx += 64) {
      ctx.beginPath(); ctx.moveTo(gx, 120); ctx.lineTo(gx, H - 30); ctx.stroke();
    }
    for (let gy = 120; gy < H - 30; gy += 64) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
    }

    // Väggar
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 110, W, 16);
    ctx.fillRect(0, H - 34, W, 34);

    // Rita alla lasertrådar
    for (const l of this.lasers) {
      if (l.type === 'static') {
        this.drawLaserLine(ctx, l.x1, l.y1, l.x2, l.y2);
      } else if (l.type === 'blink') {
        if (l.on) this.drawLaserLine(ctx, l.x1, l.y1, l.x2, l.y2);
        else {
          ctx.save();
          ctx.strokeStyle = 'rgba(255, 23, 68, 0.22)';
          ctx.lineWidth = 2;
          ctx.setLineDash([8, 8]);
          ctx.beginPath(); ctx.moveTo(l.x1, l.y1); ctx.lineTo(l.x2, l.y2); ctx.stroke();
          ctx.restore();
        }
      } else if (l.type === 'sweepY') {
        const gapCenter = l.baseY + Math.sin(l.phase) * l.amp;
        const topEnd = Math.max(l.y1, gapCenter - l.gap / 2);
        const botStart = Math.min(l.y2, gapCenter + l.gap / 2);
        if (topEnd > l.y1) this.drawLaserLine(ctx, l.x1, l.y1, l.x2, topEnd);
        if (l.y2 > botStart) this.drawLaserLine(ctx, l.x1, botStart, l.x2, l.y2);
      }
    }

    // Bankvalvet (Målet till höger)
    ctx.fillStyle = 'rgba(46, 204, 113, 0.24)';
    ctx.strokeStyle = '#39ff14';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(this.vault.x, this.vault.y, this.vault.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.font = '46px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('💰', this.vault.x, this.vault.y + 2);

    // Spelaren (tjuv)
    const p = this.player;
    if (p.invulnT <= 0 || Math.floor(performance.now() / 70) % 2 === 0) {
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#00e5ff';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.font = '24px sans-serif';
      ctx.fillText('🥷', p.x, p.y + 1);
    }

    // Popups
    for (const pp of this.popups) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, pp.t * 2);
      ctx.font = 'bold 22px "Russo One", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = pp.color;
      ctx.fillText(pp.text, pp.x, pp.y);
      ctx.restore();
    }

    // HUD upptill
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.strokeStyle = this.beeps >= this.maxBeeps - 1 ? '#ff1744' : '#ffca28';
    ctx.lineWidth = 3;
    ctx.fillRect(28, 62, 290, 42);
    ctx.strokeRect(28, 62, 290, 42);
    ctx.fillStyle = this.beeps >= this.maxBeeps - 1 ? '#ff5252' : '#ffeb3b';
    ctx.font = 'bold 18px "Russo One", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`🚨 BEEP: ${this.beeps} / ${this.maxBeeps} (-6s/träff)`, 42, 84);

    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.strokeStyle = this.timeLeft <= 8 ? '#ff1744' : '#39ff14';
    ctx.fillRect(W - 218, 62, 190, 42);
    ctx.strokeRect(W - 218, 62, 190, 42);
    ctx.fillStyle = this.timeLeft <= 8 ? '#ff5252' : '#39ff14';
    ctx.textAlign = 'right';
    ctx.fillText(`TID: ${Math.ceil(this.timeLeft)}s`, W - 44, 84);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WASD / PILAR (ELLER DRA MED MUSEN) = SMYG TILL 💰  •  VIDRÖR INTE LASERN!', W / 2, H - 16);
  },

  onMouseDown(x, y) {
    if (Math.hypot(x - this.player.x, y - this.player.y) <= this.player.r + 36) {
      this.dragging = true;
    }
  },

  onMouseMove(x, y) {
    if (!this.dragging) return;
    this.player.x = Math.max(44, Math.min(W - 44, x));
    this.player.y = Math.max(138, Math.min(H - 50, y));
  },

  onMouseUp() {
    this.dragging = false;
  }
};

/* === NYTT MIKROSPEL: SORTERA BOLLAR I RÄTT LÅDA (DDA + SVÅRHETSGRAD) === */
const gameSortBalls = {
  id: 'sortBalls',
  noTimer: true,
  command: 'SORTERA BOLLARNA I RÄTT LÅDA!',
  baseTime: 99,
  timeLeft: 18,
  balls: [],
  boxes: [],
  draggingIdx: -1,
  sortedCount: 0,
  totalBalls: 6,
  mistakes: 0,
  maxMistakes: 2,
  popups: [],

  start() {
    const diffId = (typeof SETTINGS !== 'undefined' && SETTINGS.difficulty) ? SETTINGS.difficulty : 'medium';
    const dda = typeof speedMult === 'number' ? speedMult : 1.0;

    // Färger & antal lådor per svårighetsgrad
    const allColors = [
      { id: 'red',    label: 'RÖD',  hex: '#ef4444' },
      { id: 'blue',   label: 'BLÅ',  hex: '#3b82f6' },
      { id: 'yellow', label: 'GUL',  hex: '#facc15' },
      { id: 'green',  label: 'GRÖN', hex: '#22c55e' }
    ];
    const colorCount = diffId === 'hard' ? 4 : (diffId === 'easy' ? 2 : 3);
    const activeColors = allColors.slice(0, colorCount);

    // Bygg lådor längst ner
    const boxW = Math.min(240, (W - 180) / colorCount - 20);
    const totalW = colorCount * boxW + (colorCount - 1) * 20;
    const startX = W / 2 - totalW / 2;
    this.boxes = activeColors.map((c, idx) => ({
      id: c.id,
      label: c.label,
      hex: c.hex,
      x: startX + idx * (boxW + 20),
      y: H - 185,
      w: boxW,
      h: 135
    }));

    // Antal bollar skalas efter både svårighetsgrad och DDA (speedMult)
    const baseCount = diffId === 'hard' ? 9 : (diffId === 'easy' ? 5 : 7);
    const ddaBonus = Math.min(5, Math.max(0, Math.floor((dda - 1.0) * 4)));
    this.totalBalls = baseCount + ddaBonus;
    this.sortedCount = 0;
    this.mistakes = 0;
    this.maxMistakes = diffId === 'hard' ? 1 : (diffId === 'easy' ? 3 : 2);
    this.timeLeft = Math.max(10, (diffId === 'hard' ? 17 : (diffId === 'easy' ? 24 : 20)) / (0.85 + dda * 0.15));
    this.draggingIdx = -1;
    this.popups = [];

    // Spawna bollarna i övre/mellersta området
    this.balls = [];
    for (let i = 0; i < this.totalBalls; i++) {
      const pick = activeColors[Math.floor(Math.random() * activeColors.length)];
      this.balls.push({
        colorId: pick.id,
        hex: pick.hex,
        x: 160 + Math.random() * (W - 320),
        y: 165 + Math.random() * 265,
        r: 28,
        vx: (Math.random() - 0.5) * (diffId === 'hard' ? 55 : 22),
        vy: (Math.random() - 0.5) * (diffId === 'hard' ? 40 : 16),
        done: false
      });
    }
  },

  cleanup() {
    this.draggingIdx = -1;
  },

  update(dt) {
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      playMicroOnce('downer_noise.mp3', 0.92);
      resolveMicrogame(false, `TIDEN TOG SLUT! (${this.sortedCount}/${this.totalBalls} sorterade)`);
      return;
    }

    // Lätt rörelse på bollar som inte dras just nu
    for (let i = 0; i < this.balls.length; i++) {
      const b = this.balls[i];
      if (b.done || i === this.draggingIdx) continue;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.x < 90 || b.x > W - 90) b.vx *= -1;
      if (b.y < 145 || b.y > H - 220) b.vy *= -1;
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].t -= dt;
      this.popups[i].y -= 34 * dt;
      if (this.popups[i].t <= 0) this.popups.splice(i, 1);
    }
  },

  draw(ctx) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, W, H);

    // Sorteringslådor
    for (const bx of this.boxes) {
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.strokeStyle = bx.hex;
      ctx.lineWidth = 6;
      ctx.fillRect(bx.x, bx.y, bx.w, bx.h);
      ctx.strokeRect(bx.x, bx.y, bx.w, bx.h);

      ctx.fillStyle = bx.hex;
      ctx.fillRect(bx.x, bx.y, bx.w, 38);
      ctx.fillStyle = bx.id === 'yellow' ? '#000' : '#fff';
      ctx.font = 'bold 20px "Russo One", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(bx.label, bx.x + bx.w / 2, bx.y + 19);

      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.font = '14px sans-serif';
      ctx.fillText('SLÄPP HÄR', bx.x + bx.w / 2, bx.y + 88);
    }

    // Bollar
    for (let i = 0; i < this.balls.length; i++) {
      const b = this.balls[i];
      if (b.done) continue;
      ctx.fillStyle = b.hex;
      ctx.strokeStyle = i === this.draggingIdx ? '#ffffff' : '#000000';
      ctx.lineWidth = i === this.draggingIdx ? 5 : 3;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Glans på bollen
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.arc(b.x - 9, b.y - 9, 8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Popups
    for (const p of this.popups) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.t * 2);
      ctx.font = 'bold 22px "Russo One", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    }

    // HUD
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.strokeStyle = '#ffca28';
    ctx.lineWidth = 3;
    ctx.fillRect(W / 2 - 330, 68, 660, 44);
    ctx.strokeRect(W / 2 - 330, 68, 660, 44);
    ctx.fillStyle = this.timeLeft <= 5 ? '#ff5252' : '#ffeb3b';
    ctx.font = 'bold 18px "Russo One", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      `SORTERADE: ${this.sortedCount}/${this.totalBalls}  •  FEL: ${this.mistakes}/${this.maxMistakes}  •  TID: ${Math.ceil(this.timeLeft)}s`,
      W / 2, 90
    );
  },

  onMouseDown(x, y) {
    for (let i = this.balls.length - 1; i >= 0; i--) {
      const b = this.balls[i];
      if (!b.done && Math.hypot(x - b.x, y - b.y) <= b.r + 10) {
        this.draggingIdx = i;
        SFX.click();
        return;
      }
    }
  },

  onMouseMove(x, y) {
    if (this.draggingIdx < 0) return;
    const b = this.balls[this.draggingIdx];
    b.x = Math.max(40, Math.min(W - 40, x));
    b.y = Math.max(125, Math.min(H - 40, y));
  },

  onMouseUp() {
    if (this.draggingIdx < 0) return;
    const b = this.balls[this.draggingIdx];
    this.draggingIdx = -1;

    for (const bx of this.boxes) {
      if (b.x >= bx.x && b.x <= bx.x + bx.w && b.y >= bx.y && b.y <= bx.y + bx.h) {
        if (b.colorId === bx.id) {
          b.done = true;
          this.sortedCount++;
          playMicroOnce('pling.mp3', 0.85);
          this.popups.push({ x: bx.x + bx.w / 2, y: bx.y - 12, text: 'RÄTT! ✅', color: '#39ff14', t: 0.6 });
          if (this.sortedCount >= this.totalBalls) {
            playMicroOnce('applause.mp3', 0.9);
            resolveMicrogame(true, `ALLA ${this.totalBalls} BOLLAR SORTERADE! 🎯`);
          }
        } else {
          this.mistakes++;
          playMicroOnce('boooop.mp3', 0.9);
          this.popups.push({ x: bx.x + bx.w / 2, y: bx.y - 12, text: 'FEL LÅDA! ❌', color: '#ff5252', t: 0.7 });
          b.y = 260;
          if (this.mistakes >= this.maxMistakes) {
            resolveMicrogame(false, `FÖR MÅNGA FEL! (${this.mistakes}/${this.maxMistakes})`);
          }
        }
        return;
      }
    }
  }
};

/* === NYTT MIKROSPEL: SKJUT FIENDEN — RÖR INTE SNÄLLA VARELSER! === */
const gameFriendOrFoeShoot = {
  id: 'friendOrFoeShoot',
  noTimer: true,
  command: 'SKJUT FIENDERNA — SKONA DE SNÄLLA!',
  baseTime: 99,
  timeLeft: 18,
  entities: [],
  hostilesLeft: 0,
  mx: W / 2,
  my: H / 2,
  popups: [],

  start() {
    canvas.style.cursor = 'none';
    const diffId = (typeof SETTINGS !== 'undefined' && SETTINGS.difficulty) ? SETTINGS.difficulty : 'medium';

    const hostileCount = diffId === 'hard' ? 8 : (diffId === 'easy' ? 4 : 6);
    const friendlyCount = diffId === 'hard' ? 6 : (diffId === 'easy' ? 3 : 4);
    this.timeLeft = diffId === 'hard' ? 16 : (diffId === 'easy' ? 22 : 18);

    const foeIcons = ['👾', '👹', '🦇', '🤖'];
    const friendIcons = ['🐶', '🐰', '🐥', '🧸', '🐱'];

    this.entities = [];
    for (let i = 0; i < hostileCount; i++) {
      this.entities.push({
        isHostile: true,
        icon: foeIcons[Math.floor(Math.random() * foeIcons.length)],
        x: 120 + Math.random() * (W - 240),
        y: 165 + Math.random() * (H - 280),
        vx: (Math.random() - 0.5) * (diffId === 'hard' ? 210 : 120),
        vy: (Math.random() - 0.5) * (diffId === 'hard' ? 150 : 90),
        r: 36,
        alive: true
      });
    }
    for (let i = 0; i < friendlyCount; i++) {
      this.entities.push({
        isHostile: false,
        icon: friendIcons[Math.floor(Math.random() * friendIcons.length)],
        x: 120 + Math.random() * (W - 240),
        y: 165 + Math.random() * (H - 280),
        vx: (Math.random() - 0.5) * 105,
        vy: (Math.random() - 0.5) * 80,
        r: 34,
        alive: true
      });
    }

    this.hostilesLeft = hostileCount;
    this.mx = W / 2;
    this.my = H / 2;
    this.popups = [];
  },

  cleanup() {
    canvas.style.cursor = 'default';
  },

  update(dt) {
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      playMicroOnce('downer_noise.mp3', 0.92);
      resolveMicrogame(false, `TIDEN SLUT! ${this.hostilesLeft} fiender kvar!`);
      return;
    }

    for (const en of this.entities) {
      if (!en.alive) continue;
      en.x += en.vx * dt;
      en.y += en.vy * dt;
      if (en.x < 70 || en.x > W - 70) en.vx *= -1;
      if (en.y < 140 || en.y > H - 70) en.vy *= -1;
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].t -= dt;
      this.popups[i].y -= 32 * dt;
      if (this.popups[i].t <= 0) this.popups.splice(i, 1);
    }
  },

  draw(ctx) {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, W, H);

    for (const en of this.entities) {
      if (!en.alive) continue;
      ctx.save();
      ctx.fillStyle = en.isHostile ? 'rgba(239, 68, 68, 0.20)' : 'rgba(34, 197, 94, 0.20)';
      ctx.strokeStyle = en.isHostile ? '#ef4444' : '#22c55e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(en.x, en.y, en.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.font = '46px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(en.icon, en.x, en.y + 2);
      ctx.restore();
    }

    for (const p of this.popups) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.t * 2);
      ctx.font = 'bold 22px "Russo One", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    }

    // HUD
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.strokeStyle = '#ffca28';
    ctx.lineWidth = 3;
    ctx.fillRect(W / 2 - 310, 68, 620, 44);
    ctx.strokeRect(W / 2 - 310, 68, 620, 44);
    ctx.fillStyle = '#ffeb3b';
    ctx.font = 'bold 18px "Russo One", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`FIENDER KVAR: ${this.hostilesLeft}  •  SKONA GRÖNA!  •  TID: ${Math.ceil(this.timeLeft)}s`, W / 2, 90);

    // Sikte
    ctx.save();
    ctx.translate(this.mx, this.my);
    const onFoe = isAimingAtTarget(this.mx, this.my, this.entities, 8);
ctx.strokeStyle = onFoe ? '#ff1744' : '#39ff14';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-30, 0); ctx.lineTo(-8, 0);
    ctx.moveTo(8, 0);   ctx.lineTo(30, 0);
    ctx.moveTo(0, -30); ctx.lineTo(0, -8);
    ctx.moveTo(0, 8);   ctx.lineTo(0, 30);
    ctx.stroke();
    ctx.restore();
  },

  onMouseMove(x, y) {
    this.mx = x;
    this.my = y;
  },

  onMouseDown(x, y) {
    this.mx = x;
    this.my = y;
    playMicroOnce('pang.mp3', 0.85);

    for (let i = this.entities.length - 1; i >= 0; i--) {
      const en = this.entities[i];
      if (!en.alive) continue;
      if (Math.hypot(x - en.x, y - en.y) <= en.r + 8) {
        en.alive = false;
        if (!en.isHostile) {
          playMicroOnce('wrong.mp3', 0.95);
          resolveMicrogame(false, 'DU SKÖT EN SNÄLL VARELSE! 😭');
          return;
        }
        this.hostilesLeft--;
        playMicroOnce('hit.mp3', 0.85);
        this.popups.push({ x: en.x, y: en.y, text: 'TRÄFF! 💥', color: '#39ff14', t: 0.55 });
        if (this.hostilesLeft <= 0) {
          playMicroOnce('applause.mp3', 0.9);
          resolveMicrogame(true, 'ALLA FIENDER UTPLÅNADE! 🎯');
        }
        return;
      }
    }
  }
};

/* === NYTT MIKROSPEL: PLÖTSLIGA MÅLTAVLOR (1-10 POÄNG, 1 SKOTT / TAVLA!) === */
const gameQuickTargetScore = {
  id: 'quickTargetScore',
  noTimer: true,
  command: 'TRÄFFA MÅLTAVLORNA (1 SKOTT / TAVLA)!',
  baseTime: 99,
  totalTargets: 5,
  targetIdx: 0,
  score: 0,
  goalScore: 28,
  activeTarget: null,
  waitT: 0.5,
  mx: W / 2,
  my: H / 2,
  popups: [],

  start() {
    canvas.style.cursor = 'none';
    const diffId = (typeof SETTINGS !== 'undefined' && SETTINGS.difficulty) ? SETTINGS.difficulty : 'medium';

    // Slumpa 3–8 måltavlor beroende på svårighetsgrad
    if (diffId === 'easy') {
      this.totalTargets = 3 + Math.floor(Math.random() * 2); // 3–4 tavlor
      this.goalScore = this.totalTargets * 5;                // Snitt 5p/tavla
    } else if (diffId === 'hard') {
      this.totalTargets = 6 + Math.floor(Math.random() * 3); // 6–8 tavlor
      this.goalScore = this.totalTargets * 8;                // Snitt 8p/tavla!
    } else {
      this.totalTargets = 4 + Math.floor(Math.random() * 3); // 4–6 tavlor
      this.goalScore = this.totalTargets * 6;                // Snitt 6p/tavla
    }

    this.targetIdx = 0;
    this.score = 0;
    this.activeTarget = null;
    this.waitT = 0.55;
    this.mx = W / 2;
    this.my = H / 2;
    this.popups = [];
  },

  cleanup() {
    canvas.style.cursor = 'default';
  },

  spawnNextTarget() {
    const diffId = (typeof SETTINGS !== 'undefined' && SETTINGS.difficulty) ? SETTINGS.difficulty : 'medium';
    const r = diffId === 'hard' ? 56 : (diffId === 'easy' ? 76 : 66);
    const stayT = diffId === 'hard' ? 1.55 : (diffId === 'easy' ? 2.6 : 2.0);

    this.activeTarget = {
      x: 150 + Math.random() * (W - 300),
      y: 180 + Math.random() * (H - 300),
      r,
      timeLeft: stayT,
      maxTime: stayT
    };
    this.targetIdx++;
    playMicroOnce('pling.mp3', 0.65);
  },

  finishIfDone() {
    if (this.targetIdx >= this.totalTargets && !this.activeTarget) {
      if (this.score >= this.goalScore) {
        playMicroOnce('applause.mp3', 0.9);
        resolveMicrogame(true, `KLARAT! ${this.score}/${this.goalScore} POÄNG 🎯`);
      } else {
        playMicroOnce('downer_noise.mp3', 0.92);
        resolveMicrogame(false, `FÖR LÅG POÄNG! (${this.score}/${this.goalScore} krävdes)`);
      }
      return true;
    }
    return false;
  },

  update(dt) {
    if (this.activeTarget) {
      this.activeTarget.timeLeft -= dt;
      if (this.activeTarget.timeLeft <= 0) {
        this.popups.push({ x: this.activeTarget.x, y: this.activeTarget.y, text: '0p (MISS!)', color: '#ff5252', t: 0.75 });
        this.activeTarget = null;
        this.waitT = 0.45;
        playMicroOnce('nope.mp3', 0.7);
      }
    } else if (!this.finishIfDone()) {
      this.waitT -= dt;
      if (this.waitT <= 0) {
        this.spawnNextTarget();
      }
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].t -= dt;
      this.popups[i].y -= 34 * dt;
      if (this.popups[i].t <= 0) this.popups.splice(i, 1);
    }
  },

  draw(ctx) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, W, H);

    // Rita aktiv måltavla (5 klassiska ringar för 1–10 poäng)
    if (this.activeTarget) {
      const t = this.activeTarget;
      const rings = [
        { scale: 1.0, color: '#ffffff' },
        { scale: 0.8, color: '#1e293b' },
        { scale: 0.6, color: '#3b82f6' },
        { scale: 0.4, color: '#ef4444' },
        { scale: 0.2, color: '#facc15' }
      ];
      for (const rg of rings) {
        ctx.fillStyle = rg.color;
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.r * rg.scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Liten tidsbåge runt tavlan
      const pct = Math.max(0, t.timeLeft / t.maxTime);
      ctx.strokeStyle = pct < 0.35 ? '#ff1744' : '#39ff14';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.r + 10, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 28px "Russo One", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('VÄNTA PÅ NÄSTA TAVLA...', W / 2, H / 2);
    }

    // Popups
    for (const p of this.popups) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.t * 2);
      ctx.font = 'bold 26px "Russo One", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    }

    // HUD
    ctx.fillStyle = 'rgba(0,0,0,0.82)';
    ctx.strokeStyle = '#ffca28';
    ctx.lineWidth = 3;
    ctx.fillRect(W / 2 - 330, 68, 660, 46);
    ctx.strokeRect(W / 2 - 330, 68, 660, 46);
    ctx.fillStyle = '#ffeb3b';
    ctx.font = 'bold 19px "Russo One", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      `TAVLA: ${this.targetIdx}/${this.totalTargets}  •  POÄNG: ${this.score} / ${this.goalScore}  •  1 SKOTT/TAVLA`,
      W / 2, 91
    );

    // Sikte
    ctx.save();
    ctx.translate(this.mx, this.my);
    const onTarget = this.activeTarget && Math.hypot(this.mx - this.activeTarget.x, this.my - this.activeTarget.y) <= this.activeTarget.r;
ctx.strokeStyle = onTarget ? '#ff1744' : '#00e5ff';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-26, 0); ctx.lineTo(-6, 0);
    ctx.moveTo(6, 0);   ctx.lineTo(26, 0);
    ctx.moveTo(0, -26); ctx.lineTo(0, -6);
    ctx.moveTo(0, 6);   ctx.lineTo(0, 26);
    ctx.stroke();
    ctx.restore();
  },

  onMouseMove(x, y) {
    this.mx = x;
    this.my = y;
  },

  onMouseDown(x, y) {
    this.mx = x;
    this.my = y;
    if (!this.activeTarget) return;

    playMicroOnce('pang.mp3', 0.9);
    const t = this.activeTarget;
    const dist = Math.hypot(x - t.x, y - t.y);

    let pts = 0;
    if (dist <= t.r) {
      // 1–10 poäng beroende på hur nära mitten du träffar!
      pts = Math.max(1, Math.min(10, Math.ceil((1 - dist / t.r) * 10)));
      this.score += pts;
      playMicroOnce('hit.mp3', 0.85);
      this.popups.push({ x: t.x, y: t.y, text: `+${pts} POÄNG!`, color: pts >= 8 ? '#39ff14' : '#ffeb3b', t: 0.8 });
    } else {
      playMicroOnce('nope.mp3', 0.75);
      this.popups.push({ x, y, text: '0p (BOM!)', color: '#ff5252', t: 0.75 });
    }

    // Exakt 1 skott per tavla -> tavlan försvinner direkt!
    this.activeTarget = null;
    this.waitT = 0.42;
  }
};