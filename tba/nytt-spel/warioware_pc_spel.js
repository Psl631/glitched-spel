
// --- 1. RÄKNA! ---
const gameCount = {
  id: 'count',
  command: 'RÄKNA STJÄRNORNA!',
  baseTime: 5.5,
  items: [], options: [], answer: 0,
  start() {
  const d = getDiff();
  const [minC, maxC] = d.countRange;
  this.answer = minC + Math.floor(Math.random() * (maxC - minC + 1));
  this.items = [];
  for (let i = 0; i < this.answer; i++) {
    this.items.push({
      x: 200 + Math.random() * 880,
      y: 160 + Math.random() * 280,
      vx: (Math.random() - 0.5) * 230 * speedMult * d.enemySpeed,
      vy: (Math.random() - 0.5) * 230 * speedMult * d.enemySpeed
    });
  }
    const set = new Set([this.answer]);
    while (set.size < 3) {
      const wrong = Math.max(2, this.answer + (Math.random() < 0.5 ? -1 : 1) * (1 + Math.floor(Math.random() * 2)));
      set.add(wrong);
    }
    this.options = Array.from(set).sort(() => Math.random() - 0.5);
  },
  update(dt) {
    for (const it of this.items) {
      it.x += it.vx * dt; it.y += it.vy * dt;
      if (it.x < 120 || it.x > W - 120) it.vx *= -1;
      if (it.y < 130 || it.y > 470) it.vy *= -1;
    }
  },
  draw(ctx) {
    ctx.fillStyle = '#192a56'; ctx.fillRect(0, 0, W, H);
    ctx.font = '64px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const it of this.items) ctx.fillText('⭐', it.x, it.y);

    // 3 svarsknappar
    this.options.forEach((opt, i) => {
      const bx = 340 + i * 300, by = 570;
      ctx.fillStyle = '#ffca28'; ctx.strokeStyle = '#000'; ctx.lineWidth = 5;
      ctx.fillRect(bx - 90, by - 45, 180, 90); ctx.strokeRect(bx - 90, by - 45, 180, 90);
      ctx.fillStyle = '#000'; ctx.font = '52px Luckiest Guy';
      ctx.fillText(opt, bx, by + 6);
    });
  },
  onMouseDown(x, y) {
    this.options.forEach((opt, i) => {
      const bx = 340 + i * 300, by = 570;
      if (x >= bx - 90 && x <= bx + 90 && y >= by - 45 && y <= by + 45) {
        SFX.click();
        resolveMicrogame(opt === this.answer);
      }
    });
  },
  onKeyDown(e) {
    const n = parseInt(e.key, 10);
    if (!isNaN(n) && this.options.includes(n)) {
      SFX.click();
      resolveMicrogame(n === this.answer);
    }
  }
};

// --- 2. STAVA ORDET! ---
const gameSpell = {
  id: 'spell',
  command: 'SKRIV ORDET BLIXTSNABBT!',
  baseTime: 5.5,
  requiresKeyboard: true,
  words: ['PIXEL', 'TURBO', 'KAMEK', 'MARIO', 'KAOS', 'SPEL', 'BOSS', 'NOOB', 'LAN', 'SNABB', 'VINST'],
  word: '', index: 0,
 start() {
  const pool = getDiff().wordPool;
  this.word = pool[Math.floor(Math.random() * pool.length)];
  this.index = 0;
},
  update() {},
  draw(ctx) {
    ctx.fillStyle = '#2c1654'; ctx.fillRect(0, 0, W, H);
    ctx.font = '32px sans-serif'; ctx.fillStyle = '#ddd'; ctx.textAlign = 'center';
  ctx.fillText('Hamra in varje bokstav på tangentbordet – inga stavfel!', W / 2, 210);

  const step = Math.min(95, Math.floor(1080 / this.word.length));
  const boxW = Math.min(76, step - 14);
  const startX = W / 2 - ((this.word.length - 1) * step) / 2;
  for (let i = 0; i < this.word.length; i++) {
    const x = startX + i * step;
    ctx.fillStyle = i < this.index ? '#2ecc71' : (i === this.index ? '#ffca28' : '#444');
    ctx.strokeStyle = '#000'; ctx.lineWidth = 5;
    ctx.fillRect(x - boxW / 2, 300, boxW, 95); ctx.strokeRect(x - boxW / 2, 300, boxW, 95);
    ctx.fillStyle = '#000'; ctx.font = `${Math.min(60, boxW - 10)}px Russo One`;
    ctx.fillText(this.word[i], x, 365);
  }
  },
  onKeyDown(e) {
    const ch = e.key.toUpperCase();
    if (ch.length !== 1 || !/[A-ZÅÄÖ]/.test(ch)) return;
    if (ch === this.word[this.index]) {
      SFX.click();
      this.index++;
      if (this.index >= this.word.length) resolveMicrogame(true);
    } else {
      playMicroOnce('pauseerr.wav', 0.9);
      resolveMicrogame(false, 'FEL BOKSTAV!');
    }
  }
};

// --- 5. TRYCK TANGENTER I ORDNING! ---
const gameSequence = {
  id: 'sequence',
  command: 'TRYCK I ORDNING!',
  requiresKeyboard: true,
  baseTime: 5.0,
  pool: ['W', 'A', 'S', 'D', 'Q', 'E', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'F', 'G', 'H', 'J', 'K', 'L', 'R', 'T', 'Y', 'I', 'O', 'P'],
  seq: [], idx: 0,
  start() {
  this.seq = [];
  this.idx = 0;
  const len = getDiff().seqLen;
  for (let i = 0; i < len; i++) {
    this.seq.push(this.pool[Math.floor(Math.random() * this.pool.length)]);
  }
},
  update() {},
  draw(ctx) {
    ctx.fillStyle = '#1b4f72'; ctx.fillRect(0, 0, W, H);
    const startX = W / 2 - 240;
    this.seq.forEach((k, i) => {
      const x = startX + i * 160;
      ctx.fillStyle = i < this.idx ? '#2ecc71' : (i === this.idx ? '#ffca28' : '#34495e');
      ctx.strokeStyle = '#000'; ctx.lineWidth = 6;
      ctx.fillRect(x - 50, 290, 100, 110); ctx.strokeRect(x - 50, 290, 100, 110);
      ctx.fillStyle = i <= this.idx ? '#000' : '#fff';
      ctx.font = '64px Luckiest Guy'; ctx.textAlign = 'center';
      ctx.fillText(k, x, 368);
      if (i < this.seq.length - 1) {
        ctx.fillStyle = '#fff'; ctx.font = '40px sans-serif';
        ctx.fillText('➔', x + 80, 355);
      }
    });
  },
  onKeyDown(e) {
    const k = e.key.toUpperCase();
    if (!this.pool.includes(k)) return;
    if (k === this.seq[this.idx]) {
      SFX.click();
      this.idx++;
      if (this.idx >= this.seq.length) resolveMicrogame(true);
    } else {
      playMicroOnce('pauseerr.wav', 0.9);
      resolveMicrogame(false, 'FEL TANGENT!');
    }
  }
};

// --- 7. HITTA INTE KAMEK! (16 dolda kort, hitta 2 par) ---
const gameNoKamek = {
  id: 'noKamek',
  command: 'MEMORERA & HITTA PAREN (UNDVIK KAMEK!)',
  baseTime: 11.5,
  cards: [],
  flipped: [],
  pairsFound: 0,
  targetPairs: 2,
  peekTimer: 0,
  lockTimer: 0,
  start() {
    this.pairsFound = 0;
  this.targetPairs = SETTINGS.difficulty === 'hard' ? 3 : 2;
  this.flipped = [];
  this.peekTimer = SETTINGS.difficulty === 'hard' ? 0.65 : (SETTINGS.difficulty === 'easy' ? 1.8 : 1.1);
  this.lockTimer = 0;

  const icons = ['⭐', '🍄', '🔥', '💎', '⚡', '🍒', '👑'];
  const deck = SETTINGS.difficulty === 'hard' ? ['kamek', 'kamek', 'kamek'] : ['kamek', 'kamek'];
  const pairIcons = SETTINGS.difficulty === 'hard' ? icons.slice(0, 6) : icons;
  // Lägg till en extra singel-fälla vid 3 Kamek så antalet blir jämnt (16 kort)
  if (SETTINGS.difficulty === 'hard') deck.push('💣');
  pairIcons.forEach(ic => deck.push(ic, ic));
    deck.sort(() => Math.random() - 0.5);

    this.cards = [];
    for (let i = 0; i < 16; i++) {
      const col = i % 4;
      const row = Math.floor(i / 4);
      this.cards.push({
        x: 340 + col * 200,
        y: 165 + row * 140,
        w: 160,
        h: 115,
        role: deck[i],
        open: false,
        matched: false
      });
    }
  },
  update(dt) {
    if (this.peekTimer > 0) {
      this.peekTimer = Math.max(0, this.peekTimer - dt);
      return;
    }
    if (this.lockTimer > 0) {
      this.lockTimer -= dt;
      if (this.lockTimer <= 0) {
        // Vänd tillbaka om de inte matchade
        this.flipped.forEach(c => { if (!c.matched) c.open = false; });
        this.flipped = [];
      }
    }
  },
  draw(ctx) {
    ctx.fillStyle = '#145a32';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#ffeb3b';
    ctx.font = '28px Luckiest Guy';
    ctx.textAlign = 'center';
    const statusText = this.peekTimer > 0
      ? 'MEMORERA VAR KAMEK ÄR!'
      : `PAR HITTADE: ${this.pairsFound} / ${this.targetPairs}`;
    ctx.fillText(statusText, W / 2, 85);

    for (const c of this.cards) {
      const showFront = c.open || c.matched || this.peekTimer > 0;
      ctx.fillStyle = c.matched ? '#2ecc71' : (showFront ? '#fff8e1' : '#2c3e50');
      ctx.strokeStyle = c.matched ? '#fff' : '#ffca28';
      ctx.lineWidth = 5;
      ctx.fillRect(c.x - c.w / 2, c.y - c.h / 2, c.w, c.h);
      ctx.strokeRect(c.x - c.w / 2, c.y - c.h / 2, c.w, c.h);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (!showFront) {
        ctx.fillStyle = '#ffca28';
        ctx.font = '52px Luckiest Guy';
        ctx.fillText('?', c.x, c.y + 4);
      } else if (c.role === 'kamek') {
        if (kamekImg.complete && kamekImg.naturalWidth > 0) {
          ctx.drawImage(kamekImg, c.x - 45, c.y - 45, 90, 90);
        } else {
          ctx.font = '60px sans-serif';
          drawKamek(ctx, c.x, c.y, 90);
        }
      } else {
        ctx.font = '56px sans-serif';
        ctx.fillText(c.role, c.x, c.y + 2);
      }
    }
  },
  onMouseDown(x, y) {
    if (this.peekTimer > 0 || this.lockTimer > 0) return;
    for (const c of this.cards) {
      if (c.open || c.matched) continue;
      if (x >= c.x - c.w / 2 && x <= c.x + c.w / 2 && y >= c.y - c.h / 2 && y <= c.y + c.h / 2) {
        c.open = true;

        // Hittade Kamek = direkt förlust!
        if (c.role === 'kamek') {
          const ka = new Audio('kamek.mp3');
          ka.play().catch(() => { return; });
          resolveMicrogame(false, 'DU HITTADE KAMEK!');
          return;
        }

        SFX.click();
        this.flipped.push(c);

        if (this.flipped.length === 2) {
          const [a, b] = this.flipped;
          if (a.role === b.role) {
            a.matched = true;
            b.matched = true;
            this.flipped = [];
            this.pairsFound++;
            if (this.pairsFound >= this.targetPairs) {
              resolveMicrogame(true, 'ALLA PAR HITTADE!');
            }
          } else {
            this.lockTimer = 0.45;
          }
        }
        break;
      }
    }
  }
};

// --- 10. STOPPA MÄTAREN I GRÖNT (MELLANSLAG / KLICK) ---
const gameTiming = {
  id: 'timing',
  command: 'TRYCK SPACE I DET GRÖNA!',
  baseTime: 4.5,
  pos: 0, dir: 1, zoneStart: 0.4, zoneWidth: 0.18,
  start() {
    this.pos = 0;
    this.dir = 1;
    this.zoneWidth = Math.max(0.11, 0.22 - speedMult * 0.03);
    this.zoneStart = 0.2 + Math.random() * (0.6 - this.zoneWidth);
  },
  update(dt) {
    this.pos += this.dir * dt * (1.25 * speedMult);
    if (this.pos >= 1) { this.pos = 1; this.dir = -1; }
    if (this.pos <= 0) { this.pos = 0; this.dir = 1; }
  },
  draw(ctx) {
    ctx.fillStyle = '#2c0a3a'; ctx.fillRect(0, 0, W, H);
    const bx = 190, by = 310, bw = 900, bh = 90;

    // Röd bakgrund + grön träffzon
    ctx.fillStyle = '#c0392b'; ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = '#2ecc71'; ctx.fillRect(bx + bw * this.zoneStart, by, bw * this.zoneWidth, bh);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.strokeRect(bx, by, bw, bh);

    // Nålen
    const nx = bx + bw * this.pos;
    ctx.fillStyle = '#ffeb3b'; ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
    ctx.fillRect(nx - 10, by - 25, 20, bh + 50);
    ctx.strokeRect(nx - 10, by - 25, 20, bh + 50);
  },
  checkHit() {
    SFX.click();
    const ok = this.pos >= this.zoneStart && this.pos <= this.zoneStart + this.zoneWidth;
    resolveMicrogame(ok, ok ? 'PERFEKT TAJMING!' : 'UTANFÖR!');
  },
  onMouseDown() { this.checkHit(); },
  onKeyDown(e) { if (e.code === 'Space') this.checkHit(); }
};

// --- 11. HÅLL MUSEN I CIRKELN! ---
const gameStayIn = {
  id: 'stayIn',
  command: 'HÅLL MUSEN I CIRKELN!',
  baseTime: 5.5,
  cx: W / 2, cy: H / 2, vx: 190, vy: 150, r: 95,
  mx: W / 2, my: H / 2, outsideTime: 0, grace: 0.9,
  start() {
    this.cx = W / 2; this.cy = H / 2;
    this.vx = (Math.random() < 0.5 ? 1 : -1) * (170 * speedMult);
    this.vy = (Math.random() < 0.5 ? 1 : -1) * (140 * speedMult);
    this.outsideTime = 0;
    this.grace = 0.9; // 0.9 sek att hinna in med musen
  },
  update(dt) {
    this.cx += this.vx * dt; this.cy += this.vy * dt;
    if (this.cx < 140 || this.cx > W - 140) this.vx *= -1;
    if (this.cy < 150 || this.cy > H - 140) this.vy *= -1;

    if (this.grace > 0) { this.grace -= dt; return; }
    const inside = Math.hypot(this.mx - this.cx, this.my - this.cy) <= this.r;
    if (!inside) {
      this.outsideTime += dt;
      if (this.outsideTime > 0.35) resolveMicrogame(false, 'DU TAPPADE CIRKELN!');
    } else {
      this.outsideTime = 0;
    }
  },
  onTimeout() { resolveMicrogame(true, 'STADIG HAND!'); },
  onMouseMove(x, y) { this.mx = x; this.my = y; },
  draw(ctx) {
    ctx.fillStyle = '#0d1b2a'; ctx.fillRect(0, 0, W, H);
    const inside = Math.hypot(this.mx - this.cx, this.my - this.cy) <= this.r;

    ctx.fillStyle = inside ? 'rgba(46, 204, 113, 0.35)' : 'rgba(231, 76, 60, 0.35)';
    ctx.strokeStyle = inside ? '#39ff14' : '#ff1e1e';
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(this.cx, this.cy, this.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#fff'; ctx.font = '26px Luckiest Guy'; ctx.textAlign = 'center';
    ctx.fillText(this.grace > 0 ? 'SÄTT MUSEN HÄR!' : 'FÖLJ MED!', this.cx, this.cy + 8);
  }
};

// --- 12. ALARM KAOS! ---
const ALARM_SOUNDS = [
  'iphone_radar.mp3',
  'cukoo_clock.mp3',
  'classic_alarm.mp3',
  'alarm_buzzer.mp3',
  'clock_alarm.mp3',
  'samsung_morning_flower.mp3',
  'alarm.mp3',
  'emergency_alarm.mp3',
  'alarm_overheat.mp3',
  'mlg-airhorn.mp3'
];

const gameAlarmKaos = {
  id: 'alarmKaos',
  command: 'STÄNG AV ALARMET!',
  baseTime: 6.5,
  mode: 'buttons', // 'buttons' | 'dot' | 'target' | 'drag' | 'smash' | 'spamQ' | 'spamSnooze' | 'throwClock'
  shakePhase: 0,
  mx: W / 2, my: H / 2,
  // Mode-specifik data
  trickNoSnooze: false,
  dot: { x: 640, y: 360, vx: 420, vy: 360, r: 30 },
  target: { x: 640, y: 360, r: 46 },
  sliderX: 340, dragging: false,
  smashLeft: 6,
  // Nya lägen:
  qCount: 0, qTarget: 10,
  snoozeClicks: 0, snoozeTarget: 8, snoozeBtnX: 640,
  clockPos: { x: 640, y: 340 }, draggingClock: false, clockThrown: false,

  start() {
    this.shakePhase = 0;
    this.dragging = false;
    this.sliderX = 340;
    this.smashLeft = 6;
    this.qCount = 0;
    this.qTarget = Math.max(7, Math.round(10 * getDiff().mashMult));
    this.snoozeClicks = 0;
    this.snoozeTarget = Math.max(6, Math.round(8 * getDiff().mashMult));
    this.snoozeBtnX = W / 2;
    this.clockPos = { x: W / 2, y: 340 };
    this.draggingClock = false;
    this.clockThrown = false;

    // Slumpa larmljud
    const snd = ALARM_SOUNDS[Math.floor(Math.random() * ALARM_SOUNDS.length)];
    playMicroLoop(snd, 0.8);

    // Slumpa bland alla 8 larmlägen
    const r = Math.random();
    if (r < 0.22) {
      this.mode = 'buttons';
      this.trickNoSnooze = Math.random() < 0.4;
    } else if (r < 0.36) {
      this.mode = 'spamQ';
    } else if (r < 0.50) {
      this.mode = 'spamSnooze';
    } else if (r < 0.64) {
      this.mode = 'throwClock';
    } else if (r < 0.76) {
      this.mode = 'dot';
      this.dot = {
        x: 260 + Math.random() * 760,
        y: 180 + Math.random() * 340,
        vx: (Math.random() < 0.5 ? 1 : -1) * (430 * speedMult),
        vy: (Math.random() < 0.5 ? 1 : -1) * (350 * speedMult),
        r: 32
      };
    } else if (r < 0.86) {
      this.mode = 'target';
      canvas.style.cursor = 'none';
      this.target = {
        x: 240 + Math.random() * 800,
        y: 180 + Math.random() * 320,
        r: 46
      };
    } else if (r < 0.94) {
      this.mode = 'drag';
    } else {
      this.mode = 'smash';
    }
  },

  cleanup() {
    stopMicroAudio();
    canvas.style.cursor = 'default';
  },

  update(dt) {
    this.shakePhase += dt * 45;
    if (this.mode === 'dot') {
      const d = this.dot;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.x < 100 || d.x > W - 100) d.vx *= -1;
      if (d.y < 140 || d.y > H - 100) d.vy *= -1;
    }
  },

  drawClock(ctx, cx, cy, scale = 1, jitter = true) {
    ctx.save();
    const sx = jitter ? Math.sin(this.shakePhase) * 10 : 0;
    const rot = jitter ? Math.sin(this.shakePhase * 1.2) * 0.14 : 0;
    ctx.translate(cx + sx, cy);
    ctx.rotate(rot);
    ctx.scale(scale, scale);

    // Ring-vågor
    ctx.strokeStyle = '#ffeb3b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 108 + (Math.sin(this.shakePhase * 0.5) * 12), -0.7, 0.7);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 108 + (Math.sin(this.shakePhase * 0.5) * 12), Math.PI - 0.7, Math.PI + 0.7);
    ctx.stroke();

    // Klockor upptill
    ctx.fillStyle = '#ffca28'; ctx.strokeStyle = '#000'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(-58, -68, 28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(58, -68, 28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Klockkropp
    ctx.fillStyle = '#e74c3c';
    ctx.beginPath(); ctx.arc(0, 0, 82, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(0, 0, 66, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Visare
    ctx.strokeStyle = '#000'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -40); ctx.moveTo(0, 0); ctx.lineTo(32, 16); ctx.stroke();
    ctx.restore();
  },

  draw(ctx) {
    // Blinkande morgonpanik-bakgrund
    ctx.fillStyle = Math.floor(this.shakePhase / 8) % 2 === 0 ? '#3a0a0a' : '#240505';
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (this.mode === 'buttons') {
      this.drawClock(ctx, W / 2, 240, 1.0);
      ctx.fillStyle = '#ffeb3b'; ctx.font = '38px Bangers';
      ctx.fillText(this.trickNoSnooze ? 'TRYCK STÄNG AV (INTE SNOOZE!)' : 'TRYCK SNOOZE ELLER STÄNG AV!', W / 2, 395);

      ctx.fillStyle = '#f39c12'; ctx.strokeStyle = '#000'; ctx.lineWidth = 6;
      ctx.fillRect(300, 460, 280, 110); ctx.strokeRect(300, 460, 280, 110);
      ctx.fillStyle = '#000'; ctx.font = '44px Luckiest Guy';
      ctx.fillText('SNOOZE', 440, 520);

      ctx.fillStyle = '#e74c3c'; ctx.strokeStyle = '#000'; ctx.lineWidth = 6;
      ctx.fillRect(700, 460, 280, 110); ctx.strokeRect(700, 460, 280, 110);
      ctx.fillStyle = '#fff'; ctx.font = '44px Luckiest Guy';
      ctx.fillText('STÄNG AV', 840, 520);

    } else if (this.mode === 'spamQ') {
      this.drawClock(ctx, W / 2, 215, 0.9);
      ctx.fillStyle = '#ffeb3b'; ctx.font = '42px Bangers';
      ctx.fillText(`SPAMMA [Q] ${this.qTarget} GÅNGER FÖR ATT TYSTA ALARMET!`, W / 2, 345);

      // Stor Q-tangent som studsar vid varje tryck
      const pressScale = (this.qCount % 2 === 1) ? 1.08 : 1.0;
      ctx.save();
      ctx.translate(W / 2, 445);
      ctx.scale(pressScale, pressScale);
      ctx.fillStyle = '#ffca28'; ctx.strokeStyle = '#000'; ctx.lineWidth = 7;
      ctx.fillRect(-65, -55, 130, 110); ctx.strokeRect(-65, -55, 130, 110);
      ctx.fillStyle = '#000'; ctx.font = '66px Russo One, sans-serif';
      ctx.fillText('Q', 0, 5);
      ctx.restore();

      // Framstegsmätare
      ctx.fillStyle = '#111'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 4;
      ctx.fillRect(340, 535, 600, 38); ctx.strokeRect(340, 535, 600, 38);
      ctx.fillStyle = '#39ff14';
      ctx.fillRect(344, 539, 592 * (this.qCount / this.qTarget), 30);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 22px sans-serif';
      ctx.fillText(`${this.qCount} / ${this.qTarget}`, W / 2, 555);

    } else if (this.mode === 'spamSnooze') {
      this.drawClock(ctx, W / 2, 220, 0.95);
      ctx.fillStyle = '#ffeb3b'; ctx.font = '42px Bangers';
      ctx.fillText(`SPAM-KLICKA SNOOZE! (${this.snoozeClicks} / ${this.snoozeTarget})`, W / 2, 360);

      // Stor orange SNOOZE-knapp
      const bx = this.snoozeBtnX;
      ctx.fillStyle = '#ff9800'; ctx.strokeStyle = '#000'; ctx.lineWidth = 7;
      ctx.fillRect(bx - 180, 420, 360, 125); ctx.strokeRect(bx - 180, 420, 360, 125);
      ctx.fillStyle = '#000'; ctx.font = '52px Russo One, sans-serif';
      ctx.fillText('SNOOZE!', bx, 484);

    } else if (this.mode === 'throwClock') {
      // Streckad utkast-ram runt kanterna av skärmen
      ctx.strokeStyle = '#39ff14';
      ctx.lineWidth = 8;
      ctx.setLineDash([24, 16]);
      ctx.strokeRect(24, 24, W - 48, H - 48);
      ctx.setLineDash([]);

      ctx.fillStyle = '#ffeb3b'; ctx.font = '40px Bangers';
      ctx.fillText('🪟 DRA OCH KASTA UT KLOCKAN UTANFÖR SKÄRMEN!', W / 2, 115);

      // Rita den dragbara klockan
      this.drawClock(ctx, this.clockPos.x, this.clockPos.y, 1.15, !this.draggingClock);

    } else if (this.mode === 'dot') {
      this.drawClock(ctx, W / 2, 220, 0.75);
      ctx.fillStyle = '#ffeb3b'; ctx.font = '36px Bangers';
      ctx.fillText('JAGA OCH KLICKA DEN RÖDA PRICKEN!', W / 2, 110);

      const d = this.dot;
      ctx.fillStyle = '#ff1e1e'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 20px sans-serif';
      ctx.fillText('AV', d.x, d.y + 1);

    } else if (this.mode === 'target') {
      this.drawClock(ctx, W / 2, 200, 0.7);
      ctx.fillStyle = '#ffeb3b'; ctx.font = '38px Bangers';
      ctx.fillText('SKJUT MÅLTAVLAN FÖR ATT TYSTA ALARMET!', W / 2, 100);

      const t = this.target;
      ctx.fillStyle = '#e74c3c'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(t.x, t.y, t.r * 0.55, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e74c3c'; ctx.beginPath(); ctx.arc(t.x, t.y, t.r * 0.25, 0, Math.PI * 2); ctx.fill();

      const onTarget = Math.hypot(this.mx - t.x, this.my - t.y) <= t.r + 8;
      ctx.strokeStyle = onTarget ? '#ff1e1e' : '#39ff14';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(this.mx, this.my, 24, 0, Math.PI * 2);
      ctx.moveTo(this.mx - 34, this.my); ctx.lineTo(this.mx + 34, this.my);
      ctx.moveTo(this.mx, this.my - 34); ctx.lineTo(this.mx, this.my + 34);
      ctx.stroke();

    } else if (this.mode === 'drag') {
      this.drawClock(ctx, W / 2, 230, 0.95);
      ctx.fillStyle = '#ffeb3b'; ctx.font = '38px Bangers';
      ctx.fillText('DRA IKONEN HELA VÄGEN PÅ PILEN ➔', W / 2, 390);

      ctx.fillStyle = '#111'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 5;
      ctx.fillRect(280, 460, 720, 100); ctx.strokeRect(280, 460, 720, 100);
      ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.font = '34px Luckiest Guy';
      ctx.fillText('DRA FÖR ATT STÄNGA AV ➔', 660, 515);

      ctx.fillStyle = '#2ecc71'; ctx.strokeStyle = '#000'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(this.sliderX, 510, 44, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#000'; ctx.font = '42px sans-serif';
      ctx.fillText('⏰', this.sliderX, 512);

    } else if (this.mode === 'smash') {
      this.drawClock(ctx, W / 2, 370, 1.3);
      ctx.fillStyle = '#ffeb3b'; ctx.font = '42px Bangers';
      ctx.fillText(`HAMRA SÖNDER KLOCKAN! (${this.smashLeft} KVAR)`, W / 2, 130);
    }
  },

  onKeyDown(e) {
    if (this.mode === 'spamQ' && (e.code === 'KeyQ' || e.key.toUpperCase() === 'Q')) {
      SFX.click();
      this.qCount++;
      if (this.qCount >= this.qTarget) {
        playMicroOnce('ding-sound-effect_1.mp3', 0.9);
        resolveMicrogame(true, 'Q-SPAM KLARAT! TYST!');
      }
    }
  },

  onMouseMove(x, y) {
    this.mx = x; this.my = y;
    if (this.mode === 'drag' && this.dragging) {
      this.sliderX = Math.max(330, Math.min(950, x));
      if (this.sliderX >= 925) {
        this.dragging = false;
        resolveMicrogame(true, 'TYSTNAD!');
      }
    } else if (this.mode === 'throwClock' && this.draggingClock && !this.clockThrown) {
      this.clockPos.x = x;
      this.clockPos.y = y;

      // Utanför skärmen (nära någon av de 4 kanterna) -> KLOCKAN UTKASTAD!
      if (x <= 75 || x >= W - 75 || y <= 75 || y >= H - 75) {
        this.draggingClock = false;
        this.clockThrown = true;
        playMicroOnce('glass_break.mp3', 0.9);
        resolveMicrogame(true, 'KLOCKAN UTKASTAD GENOM FÖNSTRET! 🪟');
      }
    }
  },

  onMouseUp() {
    this.dragging = false;
    this.draggingClock = false;
  },

  onMouseDown(x, y) {
    this.mx = x; this.my = y;

    if (this.mode === 'buttons') {
      const hitSnooze = (x >= 300 && x <= 580 && y >= 460 && y <= 570);
      const hitOff = (x >= 700 && x <= 980 && y >= 460 && y <= 570);
      if (hitOff) {
        SFX.click();
        resolveMicrogame(true, 'ALARM AVSTÄNGT!');
      } else if (hitSnooze) {
        SFX.click();
        if (this.trickNoSnooze) resolveMicrogame(false, 'DU TRYCKTE SNOOZE!');
        else resolveMicrogame(true, 'SNOOZAD! 5 MIN TILL...');
      }
    } else if (this.mode === 'spamSnooze') {
      const bx = this.snoozeBtnX;
      if (x >= bx - 180 && x <= bx + 180 && y >= 420 && y <= 545) {
        SFX.click();
        this.snoozeClicks++;
        // Flytta knappen lite åt sidan efter halva vägen för extra panik!
        if (this.snoozeClicks >= Math.floor(this.snoozeTarget / 2)) {
          this.snoozeBtnX = 320 + Math.random() * (W - 640);
        }
        if (this.snoozeClicks >= this.snoozeTarget) {
          playMicroOnce('ding-sound-effect_1.mp3', 0.9);
          resolveMicrogame(true, 'SNOOZAD TILL SLUT! 😴');
        }
      }
    } else if (this.mode === 'throwClock') {
      if (Math.hypot(x - this.clockPos.x, y - this.clockPos.y) <= 115) {
        SFX.click();
        this.draggingClock = true;
      }
    } else if (this.mode === 'dot') {
      if (Math.hypot(x - this.dot.x, y - this.dot.y) <= this.dot.r + 14) {
        SFX.click();
        resolveMicrogame(true, 'FÅNGAD! TYST!');
      }
    } else if (this.mode === 'target') {
      playMicroOnce('pang.mp3', 0.9);
      if (Math.hypot(x - this.target.x, y - this.target.y) <= this.target.r + 10) {
        resolveMicrogame(true, 'PANG! KLOCKAN SPRÄNGD!');
      }
    } else if (this.mode === 'drag') {
      if (Math.hypot(x - this.sliderX, y - 510) <= 55) {
        this.dragging = true;
      }
    } else if (this.mode === 'smash') {
      if (Math.hypot(x - W / 2, y - 370) <= 130) {
        SFX.click();
        this.smashLeft--;
        if (this.smashLeft <= 0) {
          playMicroOnce('glass_break.mp3', 0.85);
          resolveMicrogame(true, 'KROSSAD!');
        }
      }
    }
  }
};


// --- 15. KAMEKS SPEGELVÄNDA MUS! ---
const gameInverted = {
  id: 'inverted',
  command: 'SPEGELVÄND MUS! KLICKA GRÖNT!',
  baseTime: 5.5,
  ix: W / 2, iy: H / 2,
  bx: 250, by: 250,
  start() {
    canvas.style.cursor = 'none';
    this.bx = Math.random() < 0.5 ? 240 : W - 240;
    this.by = Math.random() < 0.5 ? 220 : H - 220;
  },
  cleanup() { canvas.style.cursor = 'default'; },
  update() {},
  draw(ctx) {
    ctx.fillStyle = '#2d0b4e'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffeb3b'; ctx.font = '34px Bangers'; ctx.textAlign = 'center';
    ctx.fillText('🧙‍♂️ KAMEK HAR VÄNT PÅ DIN MUSPEKARE!', W / 2, 110);

    // Målknapp
    ctx.fillStyle = '#2ecc71'; ctx.strokeStyle = '#000'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(this.bx, this.by, 65, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#000'; ctx.font = '28px Luckiest Guy';
    ctx.fillText('KLICKA!', this.bx, this.by + 8);

    // Inverterad muspekare
    ctx.fillStyle = '#ff1e1e'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(this.ix, this.iy, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  },
  onMouseMove(x, y) {
    this.ix = W - x;
    this.iy = H - y;
  },
  onMouseDown(x, y) {
    const ix = W - x, iy = H - y;
    if (Math.hypot(ix - this.bx, iy - this.by) <= 72) {
      playMicroOnce('pling.mp3', 0.85);
      resolveMicrogame(true, 'HJÄRNGYMPA KLARAD!');
    }
  }
};


// --- 19. CAPS LOCK-PANIK! (TANGENTBORD) ---
const gameCapsLock = {
  id: 'capsLock',
  command: 'HAMRA PÅ CAPS LOCK!',
  baseTime: 5.0,
  toggles: 0,
  requiresKeyboard: true,
  target: 6,
  start() { this.toggles = 0; },
  update() {},
  draw(ctx) {
    ctx.fillStyle = '#2c3e50'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffca28'; ctx.strokeStyle = '#000'; ctx.lineWidth = 8;
    ctx.fillRect(W / 2 - 220, 260, 440, 160); ctx.strokeRect(W / 2 - 220, 260, 440, 160);
    ctx.fillStyle = '#000'; ctx.font = '56px Luckiest Guy'; ctx.textAlign = 'center';
    ctx.fillText('CAPS LOCK', W / 2, 355);

    ctx.fillStyle = '#39ff14'; ctx.font = '46px sans-serif';
    ctx.fillText(`${this.toggles} / ${this.target}`, W / 2, 500);
  },
  onKeyDown(e) {
    if (e.code === 'CapsLock') {
      SFX.click();
      this.toggles++;
      if (this.toggles >= this.target) resolveMicrogame(true, 'SKRIKANDE TANGENTBORD!');
    }
  }
};

// --- 27. PUSSEL: KLICKA 1 ➔ 6 I ORDNING! ---
const gamePuzzleOrder = {
  id: 'puzzleOrder',
  command: 'KLICKA 1 ➔ 6 I ORDNING!',
  baseTime: 6.5,
  tiles: [],
  nextNum: 1,

  start() {
    this.nextNum = 1;
    this.tiles = [];
    // Placera 6 numrerade brickor i ett slumpat 3x2-rutnät
    const nums = [1, 2, 3, 4, 5, 6].sort(() => Math.random() - 0.5);
    for (let i = 0; i < 6; i++) {
      const col = i % 3, row = Math.floor(i / 3);
      this.tiles.push({
        num: nums[i],
        x: 340 + col * 300 + (Math.random() - 0.5) * 60,
        y: 250 + row * 230 + (Math.random() - 0.5) * 40,
        r: 58,
        done: false
      });
    }
  },

  update() {},

  draw(ctx) {
    ctx.fillStyle = '#0f3460'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffeb3b'; ctx.font = '34px Bangers'; ctx.textAlign = 'center';
    ctx.fillText(`NÄSTA SIFFRA: ${this.nextNum}`, W / 2, 110);

    for (const t of this.tiles) {
      ctx.fillStyle = t.done ? '#2ecc71' : '#ffca28';
      ctx.strokeStyle = '#000'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#000'; ctx.font = '56px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(t.done ? '✓' : t.num, t.x, t.y + 3);
    }
  },

  onMouseDown(x, y) {
    for (const t of this.tiles) {
      if (t.done) continue;
      if (Math.hypot(x - t.x, y - t.y) <= t.r + 8) {
        if (t.num === this.nextNum) {
          t.done = true;
          this.nextNum++;
          playMicroOnce('pling.mp3', 0.8);
          if (this.nextNum > 6) {
            playMicroOnce('ding-sound-effect_1.mp3', 0.85);
            resolveMicrogame(true, 'SNABBT TÄNKT!');
          }
        } else {
          playMicroOnce('nope.mp3', 0.9);
          resolveMicrogame(false, 'FEL ORDNING!');
        }
        break;
      }
    }
  }
};

// --- 28. PUSSEL: HITTA DEN UDDA SYMBOLEN! ---
const gamePuzzleOddOne = {
  id: 'puzzleOddOne',
  command: 'HITTA DEN UDDA SYMBOLEN!',
  baseTime: 5.5,
  pairs: [
    ['😀', '😃'], ['🍎', '🍅'], ['⭐', '🌟'], ['🐱', '🐯'], ['🔵', '🟣'], ['🍄', '🍒']
  ],
  grid: [],
  oddIdx: 0,

  start() {
    const [common, odd] = this.pairs[Math.floor(Math.random() * this.pairs.length)];
    this.oddIdx = Math.floor(Math.random() * 12);
    this.grid = [];
    for (let i = 0; i < 12; i++) {
      const col = i % 4, row = Math.floor(i / 4);
      this.grid.push({
        x: 340 + col * 200,
        y: 210 + row * 165,
        sym: i === this.oddIdx ? odd : common,
        isOdd: i === this.oddIdx
      });
    }
  },

  update() {},

  draw(ctx) {
    ctx.fillStyle = '#222f3e'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffeb3b'; ctx.font = '36px Bangers'; ctx.textAlign = 'center';
    ctx.fillText('EN AV DESSA SKILJER SIG – KLICKA PÅ DEN!', W / 2, 105);

    for (const cell of this.grid) {
      ctx.fillStyle = '#34495e'; ctx.strokeStyle = '#ffca28'; ctx.lineWidth = 4;
      ctx.fillRect(cell.x - 75, cell.y - 60, 150, 120);
      ctx.strokeRect(cell.x - 75, cell.y - 60, 150, 120);
      ctx.font = '68px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(cell.sym, cell.x, cell.y + 4);
    }
  },

  onMouseDown(x, y) {
    for (const cell of this.grid) {
      if (x >= cell.x - 75 && x <= cell.x + 75 && y >= cell.y - 60 && y <= cell.y + 60) {
        if (cell.isOdd) {
          playMicroOnce('ding-sound-effect_1.mp3', 0.85);
          resolveMicrogame(true, 'HÖKÖGA!');
        } else {
          playMicroOnce('nope.mp3', 0.9);
          resolveMicrogame(false, 'FEL SYMBOL!');
        }
        break;
      }
    }
  }
};

// --- 29. PUSSEL: MATCHA FÄRGLÅSET! ---
const gamePuzzleLock = {
  id: 'puzzleLock',
  command: 'MATCHA FÄRGKODEN!',
  baseTime: 7.0,
  palette: ['#e74c3c', '#2ecc71', '#3498db', '#f1c40f'],
  target: [0, 1, 2, 3],
  current: [0, 0, 0, 0],

  start() {
    this.target = [0, 1, 2, 3].map(() => Math.floor(Math.random() * 4));
    this.current = this.target.map(c => (c + 1 + Math.floor(Math.random() * 3)) % 4);
  },

  update() {},

  draw(ctx) {
    ctx.fillStyle = '#1e272e'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffeb3b'; ctx.font = '34px Bangers'; ctx.textAlign = 'center';
    ctx.fillText('KLICKA PÅ KNAPPARNA NEDAN SÅ DE MATCHAR KODEN UPPTILL!', W / 2, 110);

    // Målkod upptill
    for (let i = 0; i < 4; i++) {
      const x = 340 + i * 200;
      ctx.fillStyle = this.palette[this.target[i]];
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 5;
      ctx.fillRect(x - 55, 170, 110, 80); ctx.strokeRect(x - 55, 170, 110, 80);
    }

    // Spelarens låsknappar nedtill
    for (let i = 0; i < 4; i++) {
      const x = 340 + i * 200;
      const matched = this.current[i] === this.target[i];
      ctx.fillStyle = this.palette[this.current[i]];
      ctx.strokeStyle = matched ? '#39ff14' : '#000';
      ctx.lineWidth = matched ? 8 : 5;
      ctx.fillRect(x - 65, 360, 130, 130); ctx.strokeRect(x - 65, 360, 130, 130);

      ctx.fillStyle = '#000'; ctx.font = '32px Luckiest Guy'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(matched ? '✓' : 'BYT', x, 428);
    }
  },

  onMouseDown(x, y) {
    for (let i = 0; i < 4; i++) {
      const bx = 340 + i * 200;
      if (x >= bx - 65 && x <= bx + 65 && y >= 360 && y <= 490) {
        this.current[i] = (this.current[i] + 1) % 4;
        playMicroOnce('click.mp3', 0.8);
        if (this.current.every((val, idx) => val === this.target[idx])) {
          playMicroOnce('win.mp3', 0.85);
          resolveMicrogame(true, 'LÅSET UPPLÅST!');
        }
        break;
      }
    }
  }
};


// Ladda toad.png med fallback-ikon
const toadImg = new Image();
toadImg.src = 'toad.jfif';

function drawToad(ctx, x, y, size = 50) {
  if (toadImg.complete && toadImg.naturalWidth > 0) {
    ctx.drawImage(toadImg, x - size / 2, y - size / 2, size, size);
  } else {
    ctx.font = `${Math.round(size * 0.85)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🍄', x, y + 2);
  }
}

// --- 35. DRA TOAD GENOM ELSTÄNGSLET! (INGEN TID, 1 FÖRSÖK) ---
const gameToadFence = {
  id: 'toadFence',
  noTimer: true,
  command: 'DRA TOAD TILL MÅL (NUDDA EJ ELEN!)',
  baseTime: 99,
  tx: 130, ty: 360,
  defaultCursor: 'grab',
  dragging: false,
  sparkT: 0,
  // Säkra korridor-segment från vänster till höger (smalnar av i slutet!)
  path: [
    { x: 70,  y: 290, w: 290, h: 140 },
    { x: 260, y: 150, w: 100, h: 280 },
    { x: 260, y: 150, w: 440, h: 90  },
    { x: 610, y: 150, w: 90,  h: 410 },
    { x: 610, y: 475, w: 340, h: 85  },
    { x: 875, y: 295, w: 75,  h: 265 },
    { x: 875, y: 295, w: 315, h: 80  }
  ],

  start() {
    this.tx = 130;
    this.ty = 360;
    this.dragging = false;
    this.sparkT = 0;
  },

  pointInSafePath(px, py) {
    return this.path.some(r => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h);
  },

  isToadSafe(x, y) {
    const pad = 16;
    return this.pointInSafePath(x, y) &&
           this.pointInSafePath(x - pad, y) &&
           this.pointInSafePath(x + pad, y) &&
           this.pointInSafePath(x, y - pad) &&
           this.pointInSafePath(x, y + pad);
  },

  update(dt) {
    this.sparkT += dt * 18;
  },

  draw(ctx) {
    // Bakgrund = Elstängsel-zon
    ctx.fillStyle = Math.floor(this.sparkT) % 2 === 0 ? '#1b0000' : '#2a0505';
    ctx.fillRect(0, 0, W, H);

    // Rita blixtar i bakgrunden
    ctx.fillStyle = 'rgba(255, 235, 59, 0.25)';
    ctx.font = '32px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let gx = 100; gx < W; gx += 180) {
      for (let gy = 130; gy < H; gy += 150) {
        ctx.fillText('⚡', gx, gy);
      }
    }

    // Rita el-kant runt korridoren
    ctx.fillStyle = Math.floor(this.sparkT) % 2 === 0 ? '#ffeb3b' : '#00e5ff';
    for (const r of this.path) {
      ctx.fillRect(r.x - 6, r.y - 6, r.w + 12, r.h + 12);
    }

    // Rita själva säkra banan
    ctx.fillStyle = '#1e272e';
    for (const r of this.path) {
      ctx.fillRect(r.x, r.y, r.w, r.h);
    }

    // Målzon
    ctx.fillStyle = '#2ecc71';
    ctx.fillRect(1110, 295, 80, 80);
    ctx.font = '46px sans-serif';
    ctx.fillText('⭐', 1150, 336);

    // Instruktion
    ctx.fillStyle = '#ffeb3b'; ctx.font = '32px Bangers';
    ctx.fillText(
      this.dragging ? 'HÅLL INNE MUSEN HELA VÄGEN TILL STJÄRNAN!' : 'KLICKA & HÅLL INNE PÅ TOAD FÖR ATT BÖRJA!',
      W / 2, 100
    );

    // Rita Toad
    drawToad(ctx, this.tx, this.ty, 48);
  },

  onMouseDown(x, y) {
    if (!this.dragging && Math.hypot(x - this.tx, y - this.ty) <= 40) {
      SFX.click();
      this.dragging = true;
    }
  },

  onMouseMove(x, y) {
    if (!this.dragging) return;
    this.tx = x;
    this.ty = y;

    if (!this.isToadSafe(x, y)) {
      this.dragging = false;
      playMicroOnce('toad-screaming.mp3', 0.85);
      resolveMicrogame(false, 'ZAP!! TOAD NUDDADE ELSTÄNGSLET!');
      return;
    }

    if (x >= 1110 && y >= 295 && y <= 375) {
      this.dragging = false;
      playMicroOnce('yay.mp3', 0.85);
      resolveMicrogame(true, 'TOAD KLARADE SIG!');
    }
  },

  onMouseUp() {
    if (this.dragging) {
      this.dragging = false;
      playMicroOnce('sonic-rings-drop.mp3', 0.85);
      resolveMicrogame(false, 'DU SLÄPPTE TOAD MITT I BANAN!');
    }
  }
};

const colaImg = new Image();
colaImg.src = 'cola.jfif';

// --- 42. WII REMOTE / MUS: SKAKA LÄSKBURKEN! ---
const gameShakeCan = {
  id: 'shakeCan',
  command: 'SKAKA LÄSKBURKEN TILL 100%!',
  baseTime: 5.0,
  shake: 0,
  lastX: null,
  lastY: null,

  start() {
    this.shake = 0;
    this.lastX = null;
    this.lastY = null;
  },

  update() {},

  onMouseMove(x, y) {
    if (this.lastX !== null) {
      const dist = Math.hypot(x - this.lastX, y - this.lastY);
      this.shake = Math.min(100, this.shake + dist * 0.025);
      if (this.shake >= 100) {
        playMicroOnce('soda_open.mp3', 0.85);
        resolveMicrogame(true, 'PSSSSHH!! EXPLOSION!');
      }
    }
    this.lastX = x;
    this.lastY = y;
  },

  draw(ctx) {
    ctx.fillStyle = '#006266'; ctx.fillRect(0, 0, W, H);
    const jx = (Math.random() - 0.5) * (this.shake * 0.35);
    const jy = (Math.random() - 0.5) * (this.shake * 0.35);
    const cx = W / 2 + jx;
    const cy = H / 2 - 20 + jy;

    if (colaImg.complete && colaImg.naturalWidth > 0) {
      const h = 250;
      const w = (colaImg.naturalWidth / colaImg.naturalHeight) * h;
      ctx.drawImage(colaImg, cx - w / 2, cy - h / 2, w, h);
    } else {
      ctx.font = '180px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🥫', cx, cy);
    }

    ctx.fillStyle = '#111'; ctx.fillRect(W / 2 - 240, 520, 480, 38);
    ctx.fillStyle = this.shake > 75 ? '#ff1e1e' : '#ffca28';
    ctx.fillRect(W / 2 - 236, 524, 4.72 * this.shake, 30);

    ctx.fillStyle = '#ffeb3b'; ctx.font = '38px Bangers'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('SVEP WII REMOTE / MUS VILT FRAM OCH TILLBAKA!', W / 2, 130);
  }
};


// --- 44. RÄDDA PS2-SKIVAN! (PUTSA BORT REPORNA) ---
const gamePS2Disc = {
  id: 'ps2Disc',
  command: 'PUTSA PS2-SKIVAN!',
  baseTime: 5.5,
  dirt: 100,
  lastX: null, lastY: null,

  start() {
    this.dirt = 100;
    this.lastX = null; this.lastY = null;
  },

  update() {},

  onMouseMove(x, y) {
    // Måste gnugga PÅ själva skivan i mitten
    if (Math.hypot(x - W / 2, y - 375) <= 175 && this.lastX !== null) {
      const d = Math.hypot(x - this.lastX, y - this.lastY);
      this.dirt = Math.max(0, this.dirt - d * 0.032);
      if (this.dirt <= 0) {
        playMicroOnce('yay.mp3', 0.85);
        resolveMicrogame(true, 'SKIVAN LÄSTES IN!');
      }
    }
    this.lastX = x; this.lastY = y;
  },

  draw(ctx) {
    // Hotande röd PS2-bakgrund när tiden blir knapp
    ctx.fillStyle = timeLeft < 2.0 ? '#4a0000' : '#0a0a18';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#ff5252'; ctx.font = '34px Bangers'; ctx.textAlign = 'center';
    ctx.fillText('💿 GNUGGA BORT REPORNA INNAN RED SCREEN OF DEATH!', W / 2, 110);

    // Blå PS2-skiva
    const cx = W / 2, cy = 375;
    ctx.fillStyle = '#1565c0'; ctx.strokeStyle = '#90caf9'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(cx, cy, 165, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Mitt-hål
    ctx.fillStyle = '#0a0a18';
    ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Repor & smuts (tonar bort när man putsar)
    if (this.dirt > 0) {
      ctx.strokeStyle = `rgba(255, 255, 255, ${this.dirt / 100})`;
      ctx.lineWidth = 4;
      for (let i = 0; i < 10; i++) {
        const a = i * 0.63;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 50, cy + Math.sin(a) * 50);
        ctx.lineTo(cx + Math.cos(a + 0.4) * 145, cy + Math.sin(a + 0.4) * 145);
        ctx.stroke();
      }
    }

    ctx.fillStyle = '#ffeb3b'; ctx.font = '32px sans-serif';
    ctx.fillText(`REPOR KVAR: ${Math.round(this.dirt)}%`, W / 2, 595);
  }
};

// --- 45. SÄNK VOLYMEN TILL 0% (GLIDER UPPÅT IGEN!) ---
const gameLowerVolume = {
  id: 'lowerVolume',
  command: 'DRA NER VOLYMEN TILL 0%!',
  baseTime: 5.5,
  vol: 100,
  dragging: false,

  start() {
    this.vol = 100;
    this.dragging = false;
    playRandomChorus(0.85);
  },

  cleanup() { stopMicroAudio(); },

  update(dt) {
    // Reglaget är halt och glider sakta uppåt igen om man inte drar ner det!
    if (!this.dragging) {
      this.vol = Math.min(100, this.vol + 22 * dt);
    }
    if (activeMicroAudio) {
      activeMicroAudio.volume = Math.max(0.05, (this.vol / 100) * 0.85);
    }
  },

  draw(ctx) {
    ctx.fillStyle = this.vol > 70 ? '#3b0a0a' : '#1b2631';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#ffeb3b'; ctx.font = '40px Bangers'; ctx.textAlign = 'center';
    ctx.fillText('🔊 SÄNK VOLYMEN INNAN HELA LAN-HALLEN HÖR!', W / 2, 130);

    // Volymstapel (x: 240 -> 1040)
    ctx.fillStyle = '#111'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 5;
    ctx.fillRect(240, 320, 800, 70); ctx.strokeRect(240, 320, 800, 70);

    ctx.fillStyle = this.vol > 60 ? '#ff1e1e' : (this.vol > 20 ? '#ffca28' : '#2ecc71');
    ctx.fillRect(245, 325, 790 * (this.vol / 100), 60);

    // Handtag
    const kx = 245 + 790 * (this.vol / 100);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(kx, 355, 42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#fff'; ctx.font = '48px sans-serif';
    ctx.fillText(`${Math.round(this.vol)}%`, W / 2, 480);
  },

  onMouseDown(x, y) {
    const kx = 245 + 790 * (this.vol / 100);
    if (Math.hypot(x - kx, y - 355) <= 60 || (x >= 240 && x <= 1040 && y >= 300 && y <= 410)) {
      this.dragging = true;
      this.onMouseMove(x, y);
    }
  },

  onMouseMove(x) {
    if (!this.dragging) return;
    this.vol = Math.max(0, Math.min(100, ((x - 245) / 790) * 100));
    if (this.vol <= 1) {
      this.vol = 0;
      this.dragging = false;
      resolveMicrogame(true, 'ÄNTLIGEN TYST!');
    }
  },

  onMouseUp() { this.dragging = false; }
};


// --- 48. HITTA LADDAREN INNAN GALAXY-BATTERIET DÖR! ---
const gameFindCharger = {
  id: 'findCharger',
  command: 'HITTA LADDAREN INNAN BATTERIET DÖR!',
  baseTime: 6.5,
  charger: { x: 0, y: 0, found: false },
  clutter: [],
  blinkT: 0,

  start() {
    this.blinkT = 0;
    this.clutter = [];

    // Slumpa var laddaren ligger gömd på bordet
    const cx = 260 + Math.random() * 760;
    const cy = 240 + Math.random() * 310;
    this.charger = { x: cx, y: cy, found: false };

    const junkIcons = ['🎮', '🥫', '🎧', '🧦', '📦', '📚', '🍕', '🕹️', '⌨️'];
    const count = 7 + Math.min(4, Math.floor(round / 4));

    // Lägg minst 2 prylar rakt över laddaren så man måste gräva fram den
    for (let i = 0; i < count; i++) {
      const onCharger = i < 2;
      this.clutter.push({
        x: onCharger ? cx + (Math.random() - 0.5) * 45 : 210 + Math.random() * 860,
        y: onCharger ? cy + (Math.random() - 0.5) * 45 : 210 + Math.random() * 370,
        vx: 0,
        vy: 0,
        tossed: false,
        rot: (Math.random() - 0.5) * 0.8,
        icon: junkIcons[i % junkIcons.length]
      });
    }
  },

  update(dt) {
    this.blinkT += dt * 10;
    for (const item of this.clutter) {
      if (item.tossed) {
        item.x += item.vx * dt;
        item.y += item.vy * dt;
        item.rot += 8 * dt;
      }
    }
  },

  onTimeout() {
    playMicroOnce('galaxy_battery.mp3', 0.95);
    resolveMicrogame(false, 'GALAXY-BATTERIET DOG! (0%)');
  },

  draw(ctx) {
    // Skrivbordsbakgrund
    ctx.fillStyle = '#3e2723';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#5d4037';
    ctx.lineWidth = 6;
    ctx.strokeRect(120, 150, W - 240, H - 190);

    // Samsung Galaxy-telefon i övre högra hörnet med kritiskt batteri
    const pct = Math.max(1, Math.ceil((timeLeft / gameDuration) * 5));
    const flashRed = Math.floor(this.blinkT) % 2 === 0;
    ctx.fillStyle = '#111';
    ctx.strokeStyle = flashRed ? '#ff1e1e' : '#90caf9';
    ctx.lineWidth = 5;
    ctx.fillRect(W - 255, 82, 210, 88);
    ctx.strokeRect(W - 255, 82, 210, 88);

    ctx.fillStyle = flashRed ? '#ff1e1e' : '#ffca28';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`📱 GALAXY ${pct}%`, W - 150, 114);
    ctx.fillStyle = '#fff';
    ctx.font = '15px sans-serif';
    ctx.fillText('ANSLUT LADDARE NU!', W - 150, 144);

    // Rita den gömda USB-C-laddaren
    const ch = this.charger;
    ctx.fillStyle = '#ffeb3b';
    ctx.beginPath();
    ctx.arc(ch.x, ch.y, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '56px sans-serif';
    ctx.fillText('🔌', ch.x, ch.y + 2);

    // Rita prylarna som täcker skrivbordet
    for (const item of this.clutter) {
      if (item.x < -120 || item.x > W + 120 || item.y < -120 || item.y > H + 120) continue;
      ctx.save();
      ctx.translate(item.x, item.y);
      ctx.rotate(item.rot);
      ctx.font = '86px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.icon, 0, 0);
      ctx.restore();
    }

    ctx.fillStyle = '#ffeb3b';
    ctx.font = '32px Bangers';
    ctx.textAlign = 'center';
    ctx.fillText('KLICKA BORT SKRÄPET OCH KLICKA PÅ LADDAREN (🔌)!', W / 2 - 70, 108);
  },

  onMouseDown(x, y) {
    // 1. Kolla översta prylen först så man måste flytta bort det som ligger ovanpå
    for (let i = this.clutter.length - 1; i >= 0; i--) {
      const item = this.clutter[i];
      if (!item.tossed && Math.hypot(x - item.x, y - item.y) <= 52) {
        item.tossed = true;
        item.vx = (Math.random() < 0.5 ? -1 : 1) * (950 + Math.random() * 400);
        item.vy = -650 - Math.random() * 350;
        playMicroOnce('cartoon-boing_7vRWDIc.mp3', 0.7);
        return;
      }
    }

    // 2. Klickade på laddaren när den är framgrävd!
    if (Math.hypot(x - this.charger.x, y - this.charger.y) <= 48) {
      playMicroOnce('pling.mp3', 0.9);
      resolveMicrogame(true, 'GALAXY LADDAS!');
    }
  }
};

// --- 49. DRAGKAMP MOT BOWSER! (HAMRA SPACE TILL GRÖNT) ---
const gameTugOfWar = {
  id: 'tugOfWar',
  command: 'DRAGKAMP! HAMRA SPACE TILL GRÖNT!',
  baseTime: 6.5,
  pos: 50, // 0 = Bowser vinner, 100 = Du vinner (grön zon >= 88)
  pullShake: 0,

  start() {
    this.pos = 48;
    this.pullShake = 0;
    playMicroOnce("08 - 001A - Let's a go.wav", 0.85);
  },

  update(dt) {
    // Bowser drar konstant åt vänster!
    const bowserPull = (16 + Math.min(14, round * 0.9)) * speedMult;
    this.pos = Math.max(0, this.pos - bowserPull * dt);
    this.pullShake *= Math.pow(0.01, dt);

    if (this.pos <= 5) {
      playMicroOnce('bowser_roar.mp3', 0.9);
      playMicroOnce('mario_falling_scream.mp3', 0.85);
      resolveMicrogame(false, 'BOWSER DROG NER DIG!');
    }
  },

  pull() {
    this.pos = Math.min(100, this.pos + 5.8);
    this.pullShake = 10;
    playMicroOnce('step.wav', 0.65);

    if (this.pos >= 88) {
      playMicroOnce('splash.wav', 0.9);
      playMicroOnce('08 - 0019 - Yippee.wav', 0.9);
      resolveMicrogame(true, 'BOWSER ÅKTE I VATTNET!');
    }
  },

  draw(ctx) {
    ctx.fillStyle = '#1e3799'; ctx.fillRect(0, 0, W, H);
    // Vattengrav i mitten
    ctx.fillStyle = '#00a8ff'; ctx.fillRect(W / 2 - 140, 440, 280, 280);
    ctx.fillStyle = '#4a69bd'; ctx.fillRect(0, 440, W / 2 - 140, 280);
    ctx.fillRect(W / 2 + 140, 440, W / 2 - 140, 280);

    // Repet
    const ropeOffset = (this.pos - 50) * 4.5 + this.pullShake;
    ctx.strokeStyle = '#e1b12c'; ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(220 + ropeOffset, 390);
    ctx.lineTo(1060 + ropeOffset, 390);
    ctx.stroke();

    // Bowser till vänster, spelaren till höger
    drawBowser(ctx, 210 + ropeOffset, 375, 145);
    ctx.font = '96px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🏃‍♂️', 1050 + ropeOffset, 375);

    // Mätare högst upp (Röd -> Gul -> Grön zon till höger)
    const bx = 240, by = 140, bw = 800, bh = 46;
    ctx.fillStyle = '#111'; ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = '#e74c3c'; ctx.fillRect(bx + 4, by + 4, bw * 0.15, bh - 8);
    ctx.fillStyle = '#2ecc71'; ctx.fillRect(bx + bw * 0.85, by + 4, bw * 0.15 - 4, bh - 8);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.strokeRect(bx, by, bw, bh);

    // Markör på mätaren
    const mx = bx + (this.pos / 100) * bw;
    ctx.fillStyle = '#ffeb3b';
    ctx.fillRect(mx - 10, by - 10, 20, bh + 20);

    ctx.fillStyle = '#ffeb3b'; ctx.font = '38px Bangers';
    ctx.fillText('HAMRA [SPACE] ELLER KLICKA FÖR ATT DRA IN I GRÖNT!', W / 2, 100);
  },

  onKeyDown(e) { if (e.code === 'Space') this.pull(); },
  onMouseDown() { this.pull(); }
};

// --- 50. BUTTON MASHING: SPRÄNG BALLONGEN! ---
const gameButtonMash = {
  id: 'buttonMash',
  command: 'HAMRA SPACE SÅ FORT DU KAN!',
  baseTime: 5.0,
  presses: 0,
  target: 22,

  start() {
    this.presses = 0;
    this.target = 18 + Math.min(12, Math.floor(round * 0.8));
    playMicroOnce("08 - 001A - Let's a go.wav", 0.85);
  },

  update() {},

  onTimeout() {
    playMicroOnce('crowd_ohh.mp3', 0.9);
    resolveMicrogame(false, `BARFOTA! DU HANN BARA ${this.presses}/${this.target}!`);
  },

  mash() {
    this.presses++;
    playMicroOnce('hit.mp3', 0.6);
    if (this.presses >= this.target) {
      playMicroOnce('balloon-pop.mp3', 0.9);
      playMicroOnce('applause.mp3', 0.8);
      resolveMicrogame(true, 'KABOOM!! MAXFART!');
    }
  },

  draw(ctx) {
    ctx.fillStyle = '#2c003e'; ctx.fillRect(0, 0, W, H);
    const pct = Math.min(1, this.presses / this.target);
    const r = 55 + pct * 145;

    // Pumpande ballong som blir rödare ju närmare explosion den är
    ctx.fillStyle = pct > 0.75 ? '#ff1e1e' : (pct > 0.4 ? '#ff9800' : '#ffca28');
    ctx.strokeStyle = '#000'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(W / 2, 355, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#000'; ctx.font = '56px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${Math.round(pct * 100)}%`, W / 2, 358);

    ctx.fillStyle = '#ffeb3b'; ctx.font = '40px Bangers';
    ctx.fillText(`HAMRA [SPACE] / KLICKA! (${this.presses} / ${this.target})`, W / 2, 110);
  },

  onKeyDown(e) { if (e.code === 'Space') this.mash(); },
  onMouseDown() { this.mash(); }
};


// --- 52. MARIO PARTY: HOT ROPE JUMP! ---
const gameHotRopeJump = {
  id: 'hotRopeJump',
  command: 'HOT ROPE JUMP! HOPPA ÖVER ELDEN!',
  baseTime: 7.0,
  angle: 0,
  jumps: 0,
  playerY: 0,
  vy: 0,
  checkedPass: false,

  start() {
    this.angle = 0.5;
    this.jumps = 0;
    this.playerY = 0;
    this.vy = 0;
    this.checkedPass = false;
    playMicroOnce("08 - 001A - Let's a go.wav", 0.85);
  },

  jump() {
    if (this.playerY === 0) {
      this.vy = 620;
      playMicroOnce('cartoon-boing_7vRWDIc.mp3', 0.75);
    }
  },

  update(dt) {
    // Hoppfysik
    if (this.playerY > 0 || this.vy > 0) {
      this.playerY += this.vy * dt;
      this.vy -= 1750 * dt;
      if (this.playerY <= 0) { this.playerY = 0; this.vy = 0; }
    }

    // Svinga eldrepet (0 -> 2*PI, botten är vid PI)
    const prev = this.angle;
    this.angle = (this.angle + dt * 3.1 * speedMult) % (Math.PI * 2);

    // När repet passerar marknivå (PI)
    if (prev < Math.PI && this.angle >= Math.PI) {
      if (this.playerY < 45) {
        playMicroOnce('0A - 0005 - Hot, hot, hot.wav', 0.95);
        resolveMicrogame(false, 'AJ!! DU BRÄNDE FÖTTERNA!');
        return;
      } else {
        this.jumps++;
        playMicroOnce('ding-sound-effect_1.mp3', 0.8);
        if (this.jumps >= 3) {
          playMicroOnce('08 - 0019 - Yippee.wav', 0.9);
          resolveMicrogame(true, '3 HOPP KLARADE!');
        }
      }
    }
  },

  draw(ctx) {
    ctx.fillStyle = '#2d132c'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#510a32'; ctx.fillRect(0, 500, W, 220);

    // Repets höjd baserat på cos(angle): -1 i botten (PI), +1 i toppen (0)
    const ropeY = 340 - Math.cos(this.angle) * 185;
    const inFront = this.angle > Math.PI * 0.5 && this.angle < Math.PI * 1.5;

    const drawRope = () => {
      ctx.strokeStyle = '#ff5722'; ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(180, 380);
      ctx.quadraticCurveTo(W / 2, ropeY, W - 180, 380);
      ctx.stroke();
      ctx.font = '38px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🔥', W / 2, ropeY * 0.5 + 190);
    };

    if (!inFront) drawRope();

    // Spelaren
    ctx.font = '96px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🍄', W / 2, 465 - this.playerY);

    if (inFront) drawRope();

    ctx.fillStyle = '#ffeb3b'; ctx.font = '40px Bangers';
    ctx.fillText(`🔥 HOPPA MED [SPACE] / KLICK! (${this.jumps} / 3)`, W / 2, 105);
  },

  onKeyDown(e) { if (e.code === 'Space') this.jump(); },
  onMouseDown() { this.jump(); }
};

// --- 54. REAKTION: FÅNGA GLASET (KROSSAS I SKÄRVOR VID FAIL!) ---
const gameCatchGlass = {
  id: 'catchGlass',
  noTimer: true,
  command: 'FÅNGA GLASET I GRÖNA ZONEN!',
  baseTime: 7.0,
  phase: 'wobble', // 'wobble' | 'fall' | 'shattered' | 'caught'
  wobbleT: 1.5,
  glassY: 180,
  vy: 0,
  shards: [],

  start() {
    this.phase = 'wobble';
    this.wobbleT = 0.8 + Math.random() * 1.8;
    this.glassY = 180;
    this.vy = 0;
    this.shards = [];
  },

  spawnShards(cx, cy) {
    this.shards = [];
    for (let i = 0; i < 18; i++) {
      const a = -Math.PI + Math.random() * Math.PI;
      const spd = 140 + Math.random() * 340;
      this.shards.push({
        x: cx + (Math.random() - 0.5) * 30,
        y: cy,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 60,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 14,
        size: 12 + Math.random() * 16,
        isMilk: i < 6
      });
    }
  },

  update(dt) {
    if (this.phase === 'wobble') {
      this.wobbleT -= dt;
      if (this.wobbleT <= 0) {
        this.phase = 'fall';
        this.vy = 260 * (Number(speedMult) || 1);
      }
    } else if (this.phase === 'fall') {
      this.vy += 1150 * dt * (Number(speedMult) || 1);
      this.glassY += this.vy * dt;
      if (this.glassY >= 575) {
        this.phase = 'shattered';
        this.spawnShards(W / 2, 595);
        playMicroOnce('glass_break.mp3', 0.95);
        playMicroOnce('0A - 000B - Mamma Mia.wav', 0.85);
        resolveMicrogame(false, 'KRASCH! GLASET KROSSADES!');
      }
    } else if (this.phase === 'shattered') {
      for (const s of this.shards) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 900 * dt;
        s.rot += s.vrot * dt;
        if (s.y > 602) { s.y = 602; s.vy = 0; s.vx *= 0.85; }
      }
    }
  },

  tryCatch() {
    if (this.phase === 'shattered' || this.phase === 'caught') return;
    if (this.phase === 'fall' && this.glassY >= 390 && this.glassY <= 545) {
      this.phase = 'caught';
      playMicroOnce('pling.mp3', 0.9);
      playMicroOnce('applause.mp3', 0.8);
      resolveMicrogame(true, 'SNYGG RÄDDNING!');
    } else {
      this.phase = 'shattered';
      this.spawnShards(W / 2, Math.max(220, this.glassY));
      playMicroOnce('glass_break.mp3', 0.9);
      resolveMicrogame(false, 'DU TAPPA / SLOG NER GLASET!');
    }
  },

  drawGlass(ctx, cx, cy, caught) {
    ctx.save();
    ctx.translate(cx, cy);
    // Mjölk inuti glaset
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-22, -18); ctx.lineTo(22, -18);
    ctx.lineTo(18, 34);   ctx.lineTo(-18, 34);
    ctx.closePath();
    ctx.fill();

    // Själva glaset
    ctx.fillStyle = 'rgba(179, 229, 252, 0.38)';
    ctx.strokeStyle = '#e1f5fe';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-26, -38); ctx.lineTo(26, -38);
    ctx.lineTo(20, 38);   ctx.lineTo(-20, 38);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (caught) {
      ctx.font = '68px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🧤', 0, 12);
    }
    ctx.restore();
  },

  draw(ctx) {
    ctx.fillStyle = '#1b2631'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#8d6e63'; ctx.fillRect(W / 2 - 140, 225, 280, 22);

    ctx.fillStyle = 'rgba(46, 204, 113, 0.3)';
    ctx.strokeStyle = '#39ff14'; ctx.lineWidth = 5;
    ctx.fillRect(W / 2 - 160, 400, 320, 140);
    ctx.strokeRect(W / 2 - 160, 400, 320, 140);
    ctx.fillStyle = '#39ff14'; ctx.font = '28px Bangers'; ctx.textAlign = 'center';
    ctx.fillText('FÅNGA HÄR (SPACE / KLICK)', W / 2, 475);

    ctx.fillStyle = '#34495e'; ctx.fillRect(0, 600, W, 120);

    if (this.phase === 'shattered') {
      // Spilld mjölkpöl på golvet
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(W / 2, 606, 130, 14, 0, 0, Math.PI * 2);
      ctx.fill();

      // Flygande & liggande glasskärvor
      for (const s of this.shards) {
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.rot);
        if (s.isMilk) {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(0, 0, s.size * 0.45, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(225, 245, 254, 0.85)';
          ctx.strokeStyle = '#81d4fa';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, -s.size);
          ctx.lineTo(s.size * 0.7, s.size * 0.6);
          ctx.lineTo(-s.size * 0.6, s.size * 0.4);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }
    } else {
      const wobbleX = this.phase === 'wobble' ? Math.sin(performance.now() / 35) * 8 : 0;
      this.drawGlass(ctx, W / 2 + wobbleX, this.glassY, this.phase === 'caught');
    }
  },

  onKeyDown(e) { if (e.code === 'Space') this.tryCatch(); },
  onMouseDown() { this.tryCatch(); }
};

// --- 55. REAKTION: SPARKA TILLBAKA GRÖNA SKALET! ---
const gameShellParry = {
  id: 'shellParry',
  noTimer: true,
  command: 'SPARKA TILLBAKA SKALET I RÄTT SEKUND!',
  baseTime: 6.0,
  shellX: 1220,
  shellSpeed: 760,
  done: false,

  start() {
    this.shellX = 1220 + Math.random() * 240;
    this.shellSpeed = (680 + Math.random() * 200) * (0.7 + (Number(speedMult) || 1) * 0.3);
    this.done = false;
  },

  update(dt) {
    if (this.done) return;
    this.shellX -= this.shellSpeed * dt;
    if (this.shellX <= 230) {
      this.done = true;
      playMicroOnce('08 - 000A - Lose Health.wav', 0.9);
      playMicroOnce('sonic-rings-drop.mp3', 0.85);
      resolveMicrogame(false, 'AJ! SKALET TRÄFFADE DIG!');
    }
  },

  parry() {
    if (this.done) return;
    this.done = true;
    if (this.shellX >= 250 && this.shellX <= 430) {
      playMicroOnce('mario_shell_kick.mp3', 0.95);
      playMicroOnce('08 - 0019 - Yippee.wav', 0.85);
      resolveMicrogame(true, 'PERFEKT PARRY!!');
    } else {
      playMicroOnce('0A - 0002 - Ooh.wav', 0.9);
      resolveMicrogame(false, 'SPARKADE FÖR TIDIGT!');
    }
  },

  draw(ctx) {
    ctx.fillStyle = '#1e8449'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#145a32'; ctx.fillRect(0, 490, W, 230);

    // Parry-zon framför spelaren
    ctx.fillStyle = 'rgba(255, 235, 59, 0.25)';
    ctx.strokeStyle = '#ffeb3b'; ctx.lineWidth = 5;
    ctx.fillRect(265, 365, 155, 130); ctx.strokeRect(265, 365, 155, 130);

    // Spelaren
    ctx.font = '105px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🍄', 195, 440);

    // Inkommande grönt skal
    ctx.fillStyle = '#2ecc71'; ctx.strokeStyle = '#000'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(this.shellX, 445, 36, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 24px sans-serif';
    ctx.fillText('🐢', this.shellX, 446);

    ctx.fillStyle = '#ffeb3b'; ctx.font = '40px Bangers';
    ctx.fillText('TRYCK [SPACE] / KLICKA NÄR SKALET ÄR I GULA RUTAN!', W / 2, 120);
  },

  onKeyDown(e) { if (e.code === 'Space') this.parry(); },
  onMouseDown() { this.parry(); }
};

// --- 56. REAKTION: SVARA I RÄTT TELEFON! ---
const gameAnswerPhone = {
  id: 'answerPhone',
  command: 'SVARA I MOBILEN SOM RINGER!',
  baseTime: 5.5,
  ringingIdx: -1,
  waitT: 0.8,
  phones: [
    { x: 260, y: 370 }, { x: 510, y: 370 },
    { x: 770, y: 370 }, { x: 1020, y: 370 }
  ],

  start() {
    this.ringingIdx = -1;
    this.waitT = 0.6 + Math.random() * 1.4;
  },

  cleanup() { stopMicroAudio(); },

  update(dt) {
    if (this.ringingIdx === -1) {
      this.waitT -= dt;
      if (this.waitT <= 0) {
        this.ringingIdx = Math.floor(Math.random() * this.phones.length);
        playMicroLoop('phone-ring.mp3', 0.85);
      }
    }
  },

  draw(ctx) {
    ctx.fillStyle = '#263238'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffeb3b'; ctx.font = '40px Bangers'; ctx.textAlign = 'center';
    ctx.fillText(
      this.ringingIdx === -1 ? 'VÄNTA TILLS EN MOBIL BÖRJAR RINGA...' : '📞 SVARA NU!! KLICKA PÅ DEN SOM RINGER!',
      W / 2, 125
    );

    this.phones.forEach((p, i) => {
      const isRing = i === this.ringingIdx;
      const jx = isRing ? (Math.random() - 0.5) * 18 : 0;
      const jy = isRing ? (Math.random() - 0.5) * 18 : 0;

      ctx.fillStyle = isRing ? '#2ecc71' : '#111';
      ctx.strokeStyle = isRing ? '#ffeb3b' : '#555';
      ctx.lineWidth = 6;
      ctx.fillRect(p.x - 75 + jx, p.y - 120 + jy, 150, 240);
      ctx.strokeRect(p.x - 75 + jx, p.y - 120 + jy, 150, 240);

      ctx.font = '72px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(isRing ? '📞' : '📱', p.x + jx, p.y + jy);
    });
  },

  onMouseDown(x, y) {
    this.phones.forEach((p, i) => {
      if (x >= p.x - 80 && x <= p.x + 80 && y >= p.y - 125 && y <= p.y + 125) {
        if (i === this.ringingIdx) {
          stopMicroAudio();
          playMicroOnce('ding-sound-effect_1.mp3', 0.9);
          resolveMicrogame(true, 'HALLÅ?! DU HANN SVARA!');
        } else {
          stopMicroAudio();
          playMicroOnce('windows_error.wav', 0.9);
          resolveMicrogame(false, 'FEL MOBIL! DEN RINGDE INTE!');
        }
      }
    });
  }
};


// --- 60. DUBBELKLICKA PÅ ALLA LEDSNA GUBBAR! (GLAD BLIR RÖD & ARG VID FELKLICK) ---
const gameDoubleClickFaces = {
  id: 'doubleClickFaces',
  command: 'DUBBELKLICKA PÅ ALLA LEDSNA GUBBAR!',
  baseTime: 6.5,
  faces: [],
  lastClickIdx: -1,
  lastClickTime: 0,
  angryIdx: -1,

  start() {
    this.lastClickIdx = -1;
    this.lastClickTime = 0;
    this.angryIdx = -1;
    this.faces = [];

    const sadStates = [true, true, true, Math.random() < 0.5, Math.random() < 0.5, false]
      .sort(() => Math.random() - 0.5);

    for (let i = 0; i < 6; i++) {
      const col = i % 3;
      const row = Math.floor(i / 3);
      this.faces.push({
        x: 340 + col * 300,
        y: 265 + row * 225,
        r: 72,
        happy: !sadStates[i],
        clicks: 0,
        popScale: 1
      });
    }
  },

  update(dt) {
    if (this.lastClickIdx !== -1 && performance.now() - this.lastClickTime > 480) {
      this.faces[this.lastClickIdx].clicks = 0;
      this.lastClickIdx = -1;
    }
    for (const f of this.faces) {
      if (f.popScale > 1) f.popScale = Math.max(1, f.popScale - dt * 2.5);
    }
  },

  draw(ctx) {
    ctx.fillStyle = '#1e272e';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#ffeb3b';
    ctx.font = '34px Bangers';
    ctx.textAlign = 'center';
    ctx.fillText('DUBBELKLICKA PÅ 😢 FÖR ATT GÖRA DEM GLADA! (RÖR INTE 😄!)', W / 2, 108);

    this.faces.forEach((f, idx) => {
      const isAngry = idx === this.angryIdx;
      const pending = idx === this.lastClickIdx && f.clicks === 1;
      const jx = isAngry ? (Math.random() - 0.5) * 14 : 0;

      ctx.save();
      ctx.translate(f.x + jx, f.y);
      ctx.scale(isAngry ? 1.22 : f.popScale, isAngry ? 1.22 : f.popScale);

      ctx.fillStyle = isAngry ? '#ff1744' : (f.happy ? '#2ecc71' : (pending ? '#ffca28' : '#3498db'));
      ctx.strokeStyle = isAngry ? '#ffffff' : '#000';
      ctx.lineWidth = isAngry ? 8 : 6;
      ctx.beginPath();
      ctx.arc(0, 0, f.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.font = '82px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(isAngry ? '😡' : (f.happy ? '😄' : '😢'), 0, 4);
      ctx.restore();

      if (pending && !isAngry) {
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 18px sans-serif';
        ctx.fillText('1 KLICK TILL!', f.x, f.y + f.r + 22);
      }
    });
  },

  onMouseDown(x, y) {
    const now = performance.now();
    this.faces.forEach((f, idx) => {
      if (Math.hypot(x - f.x, y - f.y) <= f.r + 8) {
        if (f.happy) {
          // Glad gubbe blir knallröd & arg 😡 direkt!
          this.angryIdx = idx;
          playMicroOnce('wrong.mp3', 0.95);
          resolveMicrogame(false, 'DU KLICKADE PÅ EN GLAD GUBBE! 😡');
          return;
        }

        if (this.lastClickIdx === idx && now - this.lastClickTime <= 480) {
          f.happy = true;
          f.clicks = 0;
          f.popScale = 1.28;
          this.lastClickIdx = -1;
          playMicroOnce('pling.mp3', 0.85);

          if (this.faces.every(face => face.happy)) {
            playMicroOnce('08 - 0019 - Yippee.wav', 0.9);
            resolveMicrogame(true, 'ALLA ÄR GLADA! 😄');
          }
        } else {
          if (this.lastClickIdx !== -1) this.faces[this.lastClickIdx].clicks = 0;
          f.clicks = 1;
          this.lastClickIdx = idx;
          this.lastClickTime = now;
          SFX.click();
        }
      }
    });
  }
};

// --- 61. HÅRDVARA (STEREO-LJUD): VÄNSTER ELLER HÖGER HÖRLUR? ---
const gameStereoEar = {
  id: 'stereoEar',
  command: 'VILKEN SIDA LÅTER DET I? (🎧)',
  baseTime: 5.5,
  side: 'left', // 'left' | 'right'
  beepT: 0,

  playPanBeep() {
    initAudio();
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const panner = audioCtx.createStereoPanner ? audioCtx.createStereoPanner() : null;
    const gain = audioCtx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(660, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.16);

    const vol = 0.35 * (typeof SETTINGS !== 'undefined' ? SETTINGS.volume : 0.85);
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.18);

    if (panner) {
      panner.pan.setValueAtTime(this.side === 'left' ? -1 : 1, audioCtx.currentTime);
      osc.connect(panner);
      panner.connect(gain);
    } else {
      osc.connect(gain);
    }
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.18);
  },

  start() {
    this.side = Math.random() < 0.5 ? 'left' : 'right';
    this.beepT = 0.15;
    this.playPanBeep();
  },

  update(dt) {
    this.beepT -= dt;
    if (this.beepT <= 0) {
      this.beepT = 0.65;
      this.playPanBeep();
    }
  },

  choose(picked) {
    if (picked === this.side) {
      playMicroOnce('ding-sound-effect_1.mp3', 0.9);
      resolveMicrogame(true, picked === 'left' ? 'VÄNSTER HÖRLUR!' : 'HÖGER HÖRLUR!');
    } else {
      playMicroOnce('wrong.mp3', 0.9);
      resolveMicrogame(false, 'FEL ÖRA! VÄND PÅ HEADSETET!');
    }
  },

  draw(ctx) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#ffeb3b';
    ctx.font = '38px Bangers';
    ctx.textAlign = 'center';
    ctx.fillText('🎧 LYSSNA I HÖRLURARNA — VÄNSTER ELLER HÖGER SIDA?', W / 2, 130);

    // Vänster knapp
    ctx.fillStyle = '#3b82f6';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 6;
    ctx.fillRect(220, 270, 340, 220);
    ctx.strokeRect(220, 270, 340, 220);
    ctx.fillStyle = '#fff';
    ctx.font = '52px Luckiest Guy';
    ctx.textBaseline = 'middle';
    ctx.fillText('⬅️ VÄNSTER', 390, 382);

    // Höger knapp
    ctx.fillStyle = '#ec4899';
    ctx.fillRect(720, 270, 340, 220);
    ctx.strokeRect(720, 270, 340, 220);
    ctx.fillStyle = '#fff';
    ctx.fillText('HÖGER ➡️', 890, 382);
  },

  onMouseDown(x, y) {
    if (x >= 220 && x <= 560 && y >= 270 && y <= 490) this.choose('left');
    if (x >= 720 && x <= 1060 && y >= 270 && y <= 490) this.choose('right');
  },

  onKeyDown(e) {
    if (e.key === 'ArrowLeft' || e.key.toUpperCase() === 'A') this.choose('left');
    if (e.key === 'ArrowRight' || e.key.toUpperCase() === 'D') this.choose('right');
  }
};

// --- 62. HÅRDVARA (MUSHJUL): PUMPA UPP DÄCKET (PLATT + "SSSSSSSS" VID FAIL!) ---
const gameScrollPump = {
  id: 'scrollPump',
  command: 'SCROLLA MED MUSHJULET TILL 100%!',
  baseTime: 5.5,
  air: 15,
  deflated: false,

  start() {
    this.air = 15;
    this.deflated = false;
  },

  playHiss() {
    initAudio();
    if (!audioCtx) return;
    // Vitt brus-pysljud ("ssssssssssss")
    const bufferSize = audioCtx.sampleRate * 0.95;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(5200, audioCtx.currentTime);
    filter.Q.setValueAtTime(2.5, audioCtx.currentTime);

    const gain = audioCtx.createGain();
    const vol = 0.25 * (typeof SETTINGS !== 'undefined' ? SETTINGS.volume : 0.85);
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.95);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    noise.start();
  },

  update(dt) {
    if (this.deflated) {
      this.air = Math.max(0, this.air - 95 * dt);
      return;
    }
    this.air = Math.max(0, this.air - 14 * dt);
  },

  onTimeout() {
    this.deflated = true;
    this.playHiss();
    playMicroOnce('tire_deflate.wav', 0.9);
    resolveMicrogame(false, 'SSSSSSSSSSSSSS... PUNKTERING!');
  },

  onWheel(e) {
    if (this.deflated) return;
    if (Math.abs(e.deltaY) > 0) {
      this.air = Math.min(100, this.air + 7.5);
      SFX.click();
      if (this.air >= 100) {
        playMicroOnce('pling.mp3', 0.9);
        resolveMicrogame(true, 'FULLT LUFTTRYCK!');
      }
    }
  },

  draw(ctx) {
    ctx.fillStyle = this.deflated ? '#2c1810' : '#145a32';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#ffeb3b';
    ctx.font = '40px Bangers';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      this.deflated ? '💨 SSSSSSSSSSSSSS... ALL LUFT PYSER UT!' : '🖱️ SNURRA PÅ MUSHJULET FÖR ATT PUMPA UPP DÄCKET!',
      W / 2, 120
    );

    if (this.deflated) {
      // Helt tillplattat, slappt cykeldäck på marken!
      ctx.fillStyle = '#1b2631';
      ctx.fillRect(0, 505, W, 215);

      ctx.save();
      ctx.translate(W / 2, 470);
      ctx.scale(1.65, 0.28);
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 34;
      ctx.beginPath();
      ctx.arc(0, 0, 120, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#95a5a6';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(0, 0, 68, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#ff5252';
      ctx.font = 'bold 42px Luckiest Guy';
      ctx.fillText('💨 SSSSSSSSSSSSSS...', W / 2, 330);
    } else {
      const r = 65 + this.air * 1.1;
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 28;
      ctx.beginPath();
      ctx.arc(W / 2, 370, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#bdc3c7';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(W / 2, 370, r * 0.55, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#fff';
      ctx.font = '44px sans-serif';
      ctx.fillText(`${Math.round(this.air)}%`, W / 2, 372);
    }
  }
};


// --- 70. SUPER MARIO BROS 1-1 (MED KLASSISK NES-KLOCKA ISTÄLLT FÖR MÄTARE!) ---
const gameMario1_1 = {
  id: 'mario1_1',
  noTimer: true, // Döljer vanliga mätaren och använder egen NES-klocka!
  command: 'Klara bana 1-1 utan att dö!',
  baseTime: 99,
  nesClock: 45,
  clockAccum: 0,
  camX: 0,
  player: { x: 140, y: 470, vx: 0, vy: 0, grounded: true, big: false },
  keys: {},
  _kd: null, _ku: null,
  pits: [
    { x: 960, w: 130 },
    { x: 1780, w: 150 }
  ],
  pipes: [
    { x: 520, w: 76, h: 90 },
    { x: 760, w: 76, h: 130 },
    { x: 1450, w: 76, h: 110 }
  ],
  blocks: [
    { x: 360, y: 340, used: false, hasMushroom: true },
    { x: 650, y: 340, used: false, hasMushroom: false },
    { x: 1250, y: 330, used: false, hasMushroom: false }
  ],
  enemies: [],
  mushroom: null,
  goalX: 2280,
  flagY: 220,
  wonWalk: false,

  start() {
    this.nesClock = 45;
    this.clockAccum = 0;
    this.camX = 0;
    this.wonWalk = false;
    this.player = { x: 140, y: 470, vx: 0, vy: 0, grounded: true, big: false };
    this.mushroom = null;
    this.blocks.forEach(b => { b.used = false; });

    this.enemies = [
      { x: 640, y: 484, vx: -85, alive: true, type: 'goomba' },
      { x: 1180, y: 484, vx: -95, alive: true, type: 'goomba' },
      { x: 1620, y: 484, vx: -105, alive: true, type: 'koopa' },
      { x: 2040, y: 484, vx: -95, alive: true, type: 'goomba' }
    ];

    this._kd = (e) => {
      this.keys[e.code] = true;
      if ((e.code === 'Space' || e.code === 'KeyW' || e.code === 'ArrowUp') && this.player.grounded && !this.wonWalk) {
        this.player.vy = -660;
        this.player.grounded = false;
        playMicroOnce('cartoon-boing_7vRWDIc.mp3', 0.65);
      }
    };
    this._ku = (e) => { this.keys[e.code] = false; };
    window.addEventListener('keydown', this._kd);
    window.addEventListener('keyup', this._ku);

    // Lägg in t.ex. 'mario_1_1.mp3' i mappen för riktig 8-bitars bakgrundsmusik!
    playMicroLoop('../mario64_slider.mp3', 0.5);
  },

  cleanup() {
    stopMicroAudio();
    if (this._kd) window.removeEventListener('keydown', this._kd);
    if (this._ku) window.removeEventListener('keyup', this._ku);
  },

  killPlayer(msg) {
    stopMicroAudio();
    playMicroOnce('mario_death_sound.mp3', 0.9);
    resolveMicrogame(false, msg);
  },

  update(dt) {
    // 1. Klassisk NES-klocka tickar ner (snabbare än riktiga sekunder, precis som i SMB1!)
    if (!this.wonWalk) {
      this.clockAccum += dt * (2.4 * (0.8 + (Number(speedMult) || 1) * 0.2));
      if (this.clockAccum >= 1) {
        this.clockAccum -= 1;
        this.nesClock--;
        if (this.nesClock === 15) playMicroOnce('alarm_low_health.mp3', 0.55); // "HURRY UP!"-varning
        if (this.nesClock <= 0) {
          this.nesClock = 0;
          this.killPlayer('TIME UP! KLOCKAN BLEV 000!');
          return;
        }
      }
    }

    const p = this.player;
    const prevY = p.y;

    // Horisontell rörelse (A/D eller Piltangenter)
    const left = this.keys['KeyA'] || this.keys['ArrowLeft'];
    const right = this.keys['KeyD'] || this.keys['ArrowRight'];
    const runBoost = (this.keys['ShiftLeft'] || this.keys['ShiftRight']) ? 1.35 : 1.0;

    if (this.wonWalk) {
      p.vx = 180;
    } else if (left) {
      p.vx = -290 * runBoost;
    } else if (right) {
      p.vx = 290 * runBoost;
    } else {
      p.vx *= Math.pow(0.001, dt);
    }

    p.x = Math.max(40, p.x + p.vx * dt);

    // Gravitation
    p.vy += 1650 * dt;
    p.y += p.vy * dt;
    p.grounded = false;

    const ph = p.big ? 68 : 48;

    // Mark-kollision (om man inte är över ett stup)
    const overPit = this.pits.some(pit => p.x > pit.x + 12 && p.x < pit.x + pit.w - 12);
    if (!overPit && p.y >= 510) {
      p.y = 510;
      p.vy = 0;
      p.grounded = true;
    }

    // Föll ner i hål!
    if (p.y > H + 40) {
      this.killPlayer('DU FÖLL NER I STUPET!');
      return;
    }

    // Kollision med gröna rör
    for (const pipe of this.pipes) {
      const topY = 510 - pipe.h;
      if (p.x + 18 > pipe.x && p.x - 18 < pipe.x + pipe.w && p.y > topY && p.y - ph < 510) {
        if (prevY <= topY + 12 && p.vy >= 0) {
          p.y = topY;
          p.vy = 0;
          p.grounded = true;
        } else if (p.x < pipe.x + pipe.w / 2) {
          p.x = pipe.x - 18;
        } else {
          p.x = pipe.x + pipe.w + 18;
        }
      }
    }

    // Slå underifrån på ?-block
    for (const b of this.blocks) {
      if (Math.abs(p.x - (b.x + 24)) < 34 && p.y - ph <= b.y + 48 && p.y - ph >= b.y + 20 && p.vy < 0) {
        p.vy = 120;
        if (!b.used) {
          b.used = true;
          playMicroOnce('pling.mp3', 0.85);
          if (b.hasMushroom) {
            this.mushroom = { x: b.x + 24, y: b.y - 24, vx: 110 };
          }
        }
      }
    }

    // Supersvamp som åker åt höger
    if (this.mushroom) {
      this.mushroom.x += this.mushroom.vx * dt;
      if (Math.hypot(p.x - this.mushroom.x, (p.y - ph / 2) - this.mushroom.y) < 42) {
        this.mushroom = null;
        p.big = true;
        playMicroOnce('08 - 0019 - Yippee.wav', 0.85);
      }
    }

    // Fiender (Goombas & Koopas)
    for (const en of this.enemies) {
      if (!en.alive) continue;
      en.x += en.vx * dt;
      if (en.x < 400 || en.x > 2180) en.vx *= -1;

      if (Math.abs(p.x - en.x) < 34 && Math.abs((p.y - ph / 2) - en.y) < ph / 2 + 22) {
        // Hoppade ovanpå fienden!
        if (p.vy > 0 && prevY <= en.y - 8) {
          en.alive = false;
          p.vy = -420;
          playMicroOnce('hit.mp3', 0.85);
        } else if (p.big) {
          // Hade supersvamp -> krymp istället för att dö!
          p.big = false;
          en.alive = false;
          playMicroOnce('08 - 000A - Lose Health.wav', 0.85);
        } else {
          this.killPlayer('DU BLEV TRÄFFAD AV EN GOOMBA!');
          return;
        }
      }
    }

    // Målflaggan!
    if (!this.wonWalk && p.x >= this.goalX) {
      this.wonWalk = true;
      stopMicroAudio();
      playMicroOnce('win.mp3', 0.9);
      setTimeout(() => {
        if (state === 'playing' && currentGame === this) {
          resolveMicrogame(true, `BANA 1-1 KLARAD! (${this.nesClock} SEK KVAR)`);
        }
      }, 650);
    }

    // Kamera följer spelaren
    this.camX = Math.max(0, Math.min(1350, p.x - 320));
  },

  draw(ctx) {
    // Klassisk SMB 1-1 blå himmel
    const pal = typeof TIME_OF_DAY !== 'undefined' ? TIME_OF_DAY.getSkyPalette() : { sky: '#5c94fc' };
ctx.fillStyle = pal.sky;
ctx.fillRect(0, 0, W, H);

    // EGEN NES-KLOCKA UPPE TILL HÖGER (ISTÄLLT FÖR MÄTARE!)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
    ctx.strokeStyle = this.nesClock <= 15 ? '#ff1e1e' : '#ffca28';
    ctx.lineWidth = 4;
    ctx.fillRect(W - 245, 76, 210, 82);
    ctx.strokeRect(W - 245, 76, 210, 82);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('⏰ TIME', W - 140, 100);
    ctx.fillStyle = this.nesClock <= 15 ? '#ff5252' : '#39ff14';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText(String(this.nesClock).padStart(3, '0'), W - 140, 134);

    ctx.save();
    ctx.translate(-this.camX, 0);

    // Moln & kullar i bakgrunden
    ctx.font = '64px sans-serif';
    ctx.fillText('☁️', 280, 170);
    ctx.fillText('☁️', 820, 145);
    ctx.fillText('☁️', 1480, 175);
    ctx.fillText('☁️', 2050, 150);

    // Tegelmark (med hål för stupen!)
    ctx.fillStyle = '#c84c0c';
    ctx.fillRect(0, 510, 960, 210);
    ctx.fillRect(1090, 510, 690, 210);
    ctx.fillRect(1930, 510, 750, 210);

    // Grön gräskant på marken
    ctx.fillStyle = '#00a800';
    ctx.fillRect(0, 510, 960, 18);
    ctx.fillRect(1090, 510, 690, 18);
    ctx.fillRect(1930, 510, 750, 18);

    // ?-block
    for (const b of this.blocks) {
      ctx.fillStyle = b.used ? '#7f8c8d' : '#f39c12';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 4;
      ctx.fillRect(b.x, b.y, 48, 48);
      ctx.strokeRect(b.x, b.y, 48, 48);
      if (!b.used) {
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 30px Luckiest Guy';
        ctx.fillText('?', b.x + 24, b.y + 26);
      }
    }

    // Gröna rör
    for (const pipe of this.pipes) {
      const topY = 510 - pipe.h;
      ctx.fillStyle = '#00a800';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 4;
      ctx.fillRect(pipe.x + 6, topY + 24, pipe.w - 12, pipe.h - 24);
      ctx.strokeRect(pipe.x + 6, topY + 24, pipe.w - 12, pipe.h - 24);
      ctx.fillRect(pipe.x, topY, pipe.w, 26);
      ctx.strokeRect(pipe.x, topY, pipe.w, 26);
    }

    // Supersvamp
    if (this.mushroom) {
      ctx.font = '42px sans-serif';
      ctx.fillText('🍄', this.mushroom.x, this.mushroom.y);
    }

    // Fiender
    for (const en of this.enemies) {
      if (!en.alive) continue;
      ctx.font = '46px sans-serif';
      ctx.fillText(en.type === 'koopa' ? '🐢' : '🌰', en.x, en.y);
    }

    // Målflagga & slott
    ctx.fillStyle = '#fff';
    ctx.fillRect(this.goalX, 200, 10, 310);
    ctx.fillStyle = '#39ff14';
    ctx.beginPath();
    ctx.arc(this.goalX + 5, 195, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '48px sans-serif';
    ctx.fillText('🚩', this.goalX + 26, 235);
    ctx.font = '120px sans-serif';
    ctx.fillText('🏰', this.goalX + 160, 455);

    // Spelaren (växer om man tagit supersvamp!)
    const p = this.player;
    ctx.font = p.big ? '74px sans-serif' : '50px sans-serif';
    ctx.fillText('🏃‍♂️', p.x, p.y - (p.big ? 34 : 22));

    ctx.restore();

    ctx.fillStyle = '#fff';
    ctx.font = '24px Bangers';
    ctx.textAlign = 'center';
    ctx.fillText('A/D = SPRING  |  SPACE/W = HOPPA  |  SHIFT = SPRINTSNABB!', W / 2, H - 28);
  }
};

// --- 78. GAMMAL TELEFON MED NUMMERSKIVA: SLÅ NUMRET & SVARA NÄR DET RINGER! ---
const gameRotaryPhone = {
  id: 'rotaryPhone',
  noTimer: true, // Egen tidsrytm: slå numret i lugn takt -> blixtsnabbt svar när det ringer!
  command: 'SLÅ NUMRET PÅ NUMMERSKIVAN & SVARA!',
  baseTime: 99,
  phase: 'dial', // 'dial' | 'ring' | 'answered'
  targetNumber: '90510',
  dialedSoFar: '',
  defaultCursor: 'grab',
  // Nummerskivans geometri & rotation
  dialCx: 470,
  dialCy: 425,
  dialR: 148,
  holes: [],
  draggingDigit: null,
  dragStartAngle: 0,
  currentAngle: 0, // Nuvarande medurs vridning (radianer)
  targetAngle: 0,  // Hur långt siffran måste dras till fingerstoppet
  springAngle: 0,  // Återfjädring när man släpper skivan
  tickAccum: 0,
  // Fas 2: Nästa telefon ringer ("RRRRRRRRING!")
  ringWaitT: 0.5,
  ringReactLeft: 1.6,
  ringBurstT: 0,
  shakePhase: 0,
  dialTimeLimit: 18.0,

  // Klassiskt mekaniskt klick när nummerskivan dras/fjädrar tillbaka
  playDialTick() {
    initAudio();
    if (!audioCtx) return;
    const v = 0.14 * (typeof SETTINGS !== 'undefined' ? SETTINGS.volume : 0.85);
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1150, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(320, audioCtx.currentTime + 0.025);
    gain.gain.setValueAtTime(v, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.028);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.028);
  },

  // Analog mekanisk ringsignal ("RRRRRRRRING!")
  playAnalogRingBurst() {
    playMicroOnce('old-phone-ring.mp3', 0.85);
    initAudio();
    if (!audioCtx) return;
    const v = 0.16 * (typeof SETTINGS !== 'undefined' ? SETTINGS.volume : 0.85);
    const now = audioCtx.currentTime;

    // Två metallklockor som slår mot varandra i 22 Hz
    for (let i = 0; i < 14; i++) {
      const t = now + i * 0.042;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(i % 2 === 0 ? 1560 : 1840, t);
      gain.gain.setValueAtTime(v, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.038);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + 0.038);
    }
  },

  start() {
    this.phase = 'dial';
    this.dialedSoFar = '';
    this.draggingDigit = null;
    this.currentAngle = 0;
    this.targetAngle = 0;
    this.springAngle = 0;
    this.tickAccum = 0;
    this.shakePhase = 0;

    const diffId = SETTINGS.difficulty || 'medium';
    const len = diffId === 'hard' ? 6 : (diffId === 'easy' ? 3 : 4);
    this.dialTimeLimit = diffId === 'hard' ? 16.0 : (diffId === 'easy' ? 24.0 : 20.0);
    this.ringReactLeft = diffId === 'hard' ? 1.15 : (diffId === 'easy' ? 2.1 : 1.55);

    // Slumpa telefonnummer (1–9 och 0)
    const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
    let num = '';
    for (let i = 0; i < len; i++) {
      num += digits[Math.floor(Math.random() * digits.length)];
    }
    this.targetNumber = num;

    // Bygg de 10 hålen på nummerskivan (1 uppe till höger -> 0 nere till höger, fingerstopp vid ~0.48 rad)
    const order = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
    const stopAngle = 0.52; // Fingerstoppets vinkel nere till höger
    this.holes = order.map((digit, idx) => {
      // Vinkel runt skivan (1 sitter närmast fingerstoppet moturs, 0 sitter längst bort)
      const baseAngle = -0.35 - idx * 0.44;
      const pullNeeded = stopAngle - baseAngle;
      return {
        digit,
        baseAngle,
        pullNeeded
      };
    });
  },

  cleanup() {
    stopMicroAudio();
  },

  commitDigit(digit) {
    const expected = this.targetNumber[this.dialedSoFar.length];
    if (digit !== expected) {
      // Fel siffra -> upptaget-tut!
      tone(425, 'sine', 0.45, 0.22);
      playMicroOnce('mill_fail.mp3', 0.9);
      resolveMicrogame(false, `FEL SIFFRA (${digit})! UPPTAGET-TUT!`);
      return;
    }

    this.dialedSoFar += digit;
    SFX.click();

    // Hela numret slaget -> växla till fas 2 där nästa telefon börjar ringa!
    if (this.dialedSoFar.length >= this.targetNumber.length) {
      this.phase = 'ring';
      this.ringWaitT = 0.35;
      this.ringBurstT = 0;
    }
  },

  answerRingingPhone() {
    if (this.phase !== 'ring' || this.ringWaitT > 0) return;
    this.phase = 'answered';
    playMicroOnce('ding-sound-effect_1.mp3', 0.9);
    playMicroOnce('08 - 0019 - Yippee.wav', 0.85);
    resolveMicrogame(true, 'HALLÅ?! DU HANN SVARA I TID! ☎️');
  },

  update(dt) {
    this.shakePhase += dt * 55;

    if (this.phase === 'dial') {
      this.dialTimeLimit -= dt;
      if (this.dialTimeLimit <= 0) {
        tone(425, 'sine', 0.5, 0.22);
        resolveMicrogame(false, 'FÖR LÅNGSAMT! LINJEN BRÖTS!');
        return;
      }

      // Om man släppt skivan innan fingerstoppet fjädrar den tillbaka
      if (this.draggingDigit === null && this.springAngle > 0) {
        const prev = this.springAngle;
        this.springAngle = Math.max(0, this.springAngle - dt * 5.2);
        if (Math.floor(prev * 4) !== Math.floor(this.springAngle * 4)) {
          this.playDialTick();
        }
      }
      return;
    }

    if (this.phase === 'ring') {
      if (this.ringWaitT > 0) {
        this.ringWaitT -= dt;
        if (this.ringWaitT <= 0) {
          this.playAnalogRingBurst();
          this.ringBurstT = 0.85;
        }
        return;
      }

      this.ringBurstT -= dt;
      if (this.ringBurstT <= 0) {
        this.ringBurstT = 0.85;
        this.playAnalogRingBurst();
      }

      this.ringReactLeft -= dt;
      if (this.ringReactLeft <= 0) {
        playMicroOnce('fail3.mp3', 0.9);
        resolveMicrogame(false, 'MISSAT SAMTAL! DEN SLUTADE RINGA!');
      }
    }
  },

  drawRotaryPhone(ctx) {
    const cx = this.dialCx, cy = this.dialCy, R = this.dialR;

    // Bakelit-telefonkropp
    ctx.fillStyle = '#1c1c1c';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(cx - 210, cy - 185, 420, 390, 48);
    ctx.fill();
    ctx.stroke();

    // Telefonlur vilande upptill
    ctx.fillStyle = '#111';
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(cx - 245, cy - 235, 490, 76, 36);
    ctx.fill();
    ctx.stroke();

    // Nummerskivans basplatta (vit/krämfärgad)
    ctx.fillStyle = '#f5f0e1';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, R + 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Siffror tryckta under hålen på basplattan
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 26px sans-serif';
    for (const h of this.holes) {
      const tx = cx + Math.cos(h.baseAngle) * (R - 34);
      const ty = cy + Math.sin(h.baseAngle) * (R - 34);
      ctx.fillStyle = '#111';
      ctx.fillText(h.digit, tx, ty);
    }

    // Den roterande genomskinliga fingerskivan med 10 fingerhål
    const rotOffset = this.draggingDigit !== null ? this.currentAngle : this.springAngle;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotOffset);

    ctx.fillStyle = 'rgba(200, 215, 225, 0.42)';
    ctx.strokeStyle = '#90a4ae';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const nextExpected = this.targetNumber[this.dialedSoFar.length];
    for (const h of this.holes) {
      const hx = Math.cos(h.baseAngle) * (R - 34);
      const hy = Math.sin(h.baseAngle) * (R - 34);
      const isNext = h.digit === nextExpected;

      ctx.fillStyle = isNext ? 'rgba(57, 255, 20, 0.32)' : 'rgba(255, 255, 255, 0.88)';
      ctx.strokeStyle = isNext ? '#2ecc71' : '#263238';
      ctx.lineWidth = isNext ? 4 : 3;
      ctx.beginPath();
      ctx.arc(hx, hy, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Mittbricka på skivan
    ctx.fillStyle = '#263238';
    ctx.beginPath();
    ctx.arc(0, 0, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffca28';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('TELEVERKET', 0, 0);
    ctx.restore();

    // Metall-fingerstopp nere till höger (vinkel 0.52 rad)
    const stopAngle = 0.52;
    const sx = cx + Math.cos(stopAngle) * (R - 14);
    const sy = cy + Math.sin(stopAngle) * (R - 14);
    ctx.strokeStyle = '#cfd8dc';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(stopAngle) * (R + 12), cy + Math.sin(stopAngle) * (R + 12));
    ctx.lineTo(sx, sy);
    ctx.stroke();

    // Post-it-lapp till höger med telefonnumret att slå!
    ctx.fillStyle = '#fff59d';
    ctx.strokeStyle = '#fbc02d';
    ctx.lineWidth = 5;
    ctx.fillRect(760, 215, 390, 270);
    ctx.strokeRect(760, 215, 390, 270);

    ctx.fillStyle = '#333';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('📌 RING DETTA NUMMER:', 955, 255);

    ctx.fillStyle = '#000';
    ctx.font = 'bold 48px sans-serif';
    ctx.fillText(this.targetNumber, 955, 320);

    ctx.fillStyle = '#1b5e20';
    ctx.font = 'bold 28px sans-serif';
    const shown = this.dialedSoFar.padEnd(this.targetNumber.length, '_');
    ctx.fillText(`SLAGET: ${shown}`, 955, 390);

    ctx.fillStyle = '#555';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('Dra den gröna siffran medurs till stoppet!', 955, 445);
  },

  drawRingingPhone(ctx) {
    const cx = W / 2, cy = 415;
    const ringing = this.ringWaitT <= 0;
    const jx = ringing ? Math.sin(this.shakePhase) * 14 : 0;
    const jy = ringing ? Math.cos(this.shakePhase * 1.3) * 8 : 0;

    // Ljudvågor & "RRRRRRRRING!" runt telefonen
    if (ringing) {
      ctx.strokeStyle = '#ffeb3b';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx, cy - 60, 250 + Math.sin(this.shakePhase * 0.4) * 18, -0.55, 0.55);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy - 60, 250 + Math.sin(this.shakePhase * 0.4) * 18, Math.PI - 0.55, Math.PI + 0.55);
      ctx.stroke();

      ctx.fillStyle = '#ff1744';
      ctx.font = '56px Russo One, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🔔 RRRRRRRRING!! 🔔', cx + jx * 0.5, 165);
    }

    // Den andra telefonen som ringer
    ctx.save();
    ctx.translate(cx + jx, cy + jy);

    // Klockor upptill
    ctx.fillStyle = '#ffca28';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(-95, -95, 42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(95, -95, 42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Telefonkropp (röd retrotelefon)
    ctx.fillStyle = '#c62828';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(-185, -85, 370, 230, 42);
    ctx.fill();
    ctx.stroke();

    // Den hoppande telefonluren som spelaren ska klicka på!
    const liftY = ringing ? -135 - Math.abs(Math.sin(this.shakePhase * 0.8)) * 22 : -125;
    const tilt = ringing ? Math.sin(this.shakePhase) * 0.12 : 0;
    ctx.save();
    ctx.translate(0, liftY);
    ctx.rotate(tilt);

    ctx.fillStyle = '#b71c1c';
    ctx.strokeStyle = '#39ff14';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(-230, -36, 460, 72, 34);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px Russo One, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('📞 KLICKA PÅ LUREN FÖR ATT SVARA!', 0, 2);
    ctx.restore();

    ctx.restore();
  },

  draw(ctx) {
    ctx.fillStyle = this.phase === 'ring' ? '#2c0b1e' : '#1b2631';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#ffeb3b';
    ctx.font = '34px Russo One, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (this.phase === 'dial') {
      ctx.fillText(
        `☎️ SLÅ NUMRET PÅ NUMMERSKIVAN! (${Math.ceil(this.dialTimeLimit)}s)`,
        W / 2, 98
      );
      this.drawRotaryPhone(ctx);
    } else {
      ctx.fillText('⚡ ANDRA TELEFONEN RINGER — LYFT LUREN NU!!', W / 2, 98);
      this.drawRingingPhone(ctx);
    }
  },

  onMouseDown(x, y) {
    if (this.phase === 'ring') {
      // Klicka på telefonen / luren för att svara!
      if (Math.hypot(x - W / 2, y - 340) <= 265) {
        this.answerRingingPhone();
      }
      return;
    }

    if (this.phase !== 'dial') return;

    // Kolla om spelaren klickade i ett av de 10 hålen på nummerskivan
    const rotOffset = this.springAngle;
    for (const h of this.holes) {
      const ang = h.baseAngle + rotOffset;
      const hx = this.dialCx + Math.cos(ang) * (this.dialR - 34);
      const hy = this.dialCy + Math.sin(ang) * (this.dialR - 34);
      if (Math.hypot(x - hx, y - hy) <= 28) {
        this.draggingDigit = h;
        this.dragStartAngle = Math.atan2(y - this.dialCy, x - this.dialCx);
        this.currentAngle = rotOffset;
        this.targetAngle = h.pullNeeded;
        this.tickAccum = 0;
        SFX.click();
        break;
      }
    }
  },

  onMouseMove(x, y) {
    if (this.phase !== 'dial' || !this.draggingDigit) return;

    const ang = Math.atan2(y - this.dialCy, x - this.dialCx);
    let delta = ang - this.dragStartAngle;
    while (delta <= -Math.PI) delta += Math.PI * 2;
    while (delta > Math.PI) delta -= Math.PI * 2;

    if (delta > 0) {
      this.currentAngle = Math.min(this.targetAngle, this.currentAngle + delta);
      this.tickAccum += delta;
      if (this.tickAccum >= 0.35) {
        this.tickAccum = 0;
        this.playDialTick();
      }
    }
    this.dragStartAngle = ang;

    // När skivan dras hela vägen fram till fingerstoppet registreras siffran!
    if (this.currentAngle >= this.targetAngle - 0.06) {
      const doneDigit = this.draggingDigit.digit;
      this.springAngle = this.currentAngle;
      this.draggingDigit = null;
      this.commitDigit(doneDigit);
    }
  },

  onMouseUp() {
    if (this.draggingDigit !== null) {
      // Släppte för tidigt -> fjädrar tillbaka utan att slå siffran
      this.springAngle = this.currentAngle;
      this.draggingDigit = null;
    }
  },

  onKeyDown(e) {
    if (this.phase === 'ring' && e.code === 'Space') {
      this.answerRingingPhone();
    } else if (this.phase === 'dial' && /^[0-9]$/.test(e.key)) {
      // Stöd även för siffertangenter (snurr-effekt + registrering)
      this.springAngle = 1.4;
      this.playDialTick();
      this.commitDigit(e.key);
    }
  }
};

// --- 76. PANTSORTERING: BARA SVENSKA RETURPACK (INGEN TIMER, MAX 3 FEL!) ---
const gamePantSort = {
  id: 'pantSort',
  noTimer: true, // Ingen tidsgräns utöver bandets tempo!
  command: 'PANTA BARA SVENSKA! SLÄNG NORSKA & DANSKA!',
  baseTime: 99,
  items: [],
  fails: 0,
  maxFails: 3,
  sortedCount: 0,
  totalCount: 0,
  beltOffset: 0,
  feedbackText: '',
  feedbackColor: '#ffeb3b',
  feedbackTimer: 0,
  machineFlash: 0,
  trashFlash: 0,

  start() {
    this.fails = 0;
    this.sortedCount = 0;
    this.beltOffset = 0;
    this.feedbackText = '';
    this.feedbackTimer = 0;
    this.machineFlash = 0;
    this.trashFlash = 0;

    // Antal förpackningar på bandet skalas med svårighetsgraden
    const diffId = SETTINGS.difficulty || 'medium';
    const count = diffId === 'hard' ? 14 : (diffId === 'easy' ? 8 : 11);
    this.totalCount = count;

    const templates = [
      // SVENSKA (Returpack) -> SKA PANTAS!
      {
        country: 'SE', isSwedish: true, isBottle: false,
        brand: 'RETURPACK', badge: 'PANT 1 KR',
        bodyColor: '#006aa7', stripeColor: '#fecc02', labelBg: '#2ecc71', labelFg: '#000'
      },
      {
        country: 'SE', isSwedish: true, isBottle: true,
        brand: 'RETURPACK', badge: 'PANT 2 KR',
        bodyColor: '#1e8449', stripeColor: '#fecc02', labelBg: '#2ecc71', labelFg: '#000'
      },
      // NORSKA (Infinitum) -> SKA SLÄNGAS!
      {
        country: 'NO', isSwedish: false, isBottle: false,
        brand: 'INFINITUM', badge: '2 KR NOK',
        bodyColor: '#ba0c2f', stripeColor: '#00205b', labelBg: '#ffffff', labelFg: '#ba0c2f'
      },
      {
        country: 'NO', isSwedish: false, isBottle: true,
        brand: 'INFINITUM', badge: '3 KR NOK',
        bodyColor: '#00205b', stripeColor: '#ba0c2f', labelBg: '#ffffff', labelFg: '#00205b'
      },
      // DANSKA (Dansk Retursystem) -> SKA SLÄNGAS!
      {
        country: 'DK', isSwedish: false, isBottle: false,
        brand: 'DANSK RETUR', badge: 'PANT A',
        bodyColor: '#c8102e', stripeColor: '#ffffff', labelBg: '#ffffff', labelFg: '#c8102e'
      },
      {
        country: 'DK', isSwedish: false, isBottle: true,
        brand: 'DANSK RETUR', badge: 'PANT C',
        bodyColor: '#900c3f', stripeColor: '#ffffff', labelBg: '#ffffff', labelFg: '#c8102e'
      }
    ];

    this.items = [];
    const spacing = diffId === 'hard' ? 235 : (diffId === 'easy' ? 305 : 265);
    for (let i = 0; i < count; i++) {
      // Ungefär hälften svenska, hälften norska/danska
      const pool = Math.random() < 0.5 ? templates.slice(0, 2) : templates.slice(2);
      const tpl = pool[Math.floor(Math.random() * pool.length)];
      this.items.push({
        ...tpl,
        x: -110 - i * spacing,
        y: 350,
        resolved: false
      });
    }
  },

  registerError(msg) {
    this.fails++;
    this.feedbackText = msg;
    this.feedbackColor = '#ff5252';
    this.feedbackTimer = 1.15;
    playMicroOnce('windows_error.wav', 0.9);
    if (typeof failBonusGoal === 'function') failBonusGoal();

    if (this.fails >= this.maxFails) {
      playMicroOnce('fail3.mp3', 0.85);
      resolveMicrogame(false, '3 FEL! PANTMASKINEN STOPPADE!');
    }
  },

  sortFrontItem(toPantMachine) {
    const active = this.items.find(it => !it.resolved);
    if (!active) return;

    active.resolved = true;
    this.sortedCount++;

    if (toPantMachine) {
      this.machineFlash = 0.25;
      if (active.isSwedish) {
        playMicroOnce('pling.mp3', 0.85);
        this.feedbackText = `✅ RÄTT! Svensk ${active.badge} pantad!`;
        this.feedbackColor = '#39ff14';
        this.feedbackTimer = 0.8;
      } else {
        const land = active.country === 'NO' ? 'Norsk Infinitum' : 'Dansk Retursystem';
        this.registerError(`❌ FEL! ${land} ger ingen pant i Sverige!`);
        if (this.fails >= this.maxFails) return;
      }
    } else {
      this.trashFlash = 0.25;
      if (!active.isSwedish) {
        SFX.click();
        const land = active.country === 'NO' ? 'norsk' : 'dansk';
        this.feedbackText = `🗑️ RÄTT! Slängde ${land} förpackning!`;
        this.feedbackColor = '#39ff14';
        this.feedbackTimer = 0.8;
      } else {
        this.registerError('❌ FEL! Du slängde en svensk Returpack-pant!');
        if (this.fails >= this.maxFails) return;
      }
    }

    // Vinst när hela bandet är tomt och man har < 3 fel!
    if (this.items.every(it => it.resolved) && this.fails < this.maxFails) {
      playMicroOnce('money-soundfx.mp3', 0.9);
      resolveMicrogame(true, `BANDET TOMT! ${this.fails === 0 ? 'PERFEKT SORTERING!' : 'KLARAT!'}`);
    }
  },

  update(dt) {
    if (this.feedbackTimer > 0) this.feedbackTimer = Math.max(0, this.feedbackTimer - dt);
    if (this.machineFlash > 0) this.machineFlash = Math.max(0, this.machineFlash - dt);
    if (this.trashFlash > 0) this.trashFlash = Math.max(0, this.trashFlash - dt);

    const diffSpeed = getDiff().enemySpeed;
    const beltSpeed = (165 + Math.min(110, round * 4)) * (0.75 + speedMult * 0.25) * diffSpeed;
    this.beltOffset = (this.beltOffset + beltSpeed * dt) % 60;

    for (const it of this.items) {
      if (it.resolved) continue;
      it.x += beltSpeed * dt;

      // Om förpackningen rullar av slutet på bandet (x > 900) utan att sorteras = 1 fel!
      if (it.x > 900) {
        it.resolved = true;
        this.sortedCount++;
        this.registerError('❌ DU MISSADE EN FÖRPACKNING PÅ BANDET!');
        if (this.fails >= this.maxFails) return;

        if (this.items.every(x => x.resolved)) {
          playMicroOnce('money-soundfx.mp3', 0.9);
          resolveMicrogame(true, 'BANDET TOMT!');
          return;
        }
      }
    }
  },

  drawItem(ctx, it, isFront) {
    ctx.save();
    ctx.translate(it.x, it.y);

    // Lysande markering runt den främsta förpackningen som sorteras härnäst
    if (isFront) {
      ctx.strokeStyle = '#ffeb3b';
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(-64, -108, 128, 184);
      ctx.setLineDash([]);
    }

    if (it.isBottle) {
      // PET-flaska (hals + kork + kropp)
      ctx.fillStyle = '#ecf0f1';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 3;
      ctx.fillRect(-13, -95, 26, 16);
      ctx.strokeRect(-13, -95, 26, 16);

      ctx.fillStyle = it.bodyColor;
      ctx.beginPath();
      ctx.moveTo(-14, -79);
      ctx.lineTo(14, -79);
      ctx.lineTo(36, -42);
      ctx.lineTo(36, 62);
      ctx.lineTo(-36, 62);
      ctx.lineTo(-36, -42);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Dekorband
      ctx.fillStyle = it.stripeColor;
      ctx.fillRect(-34, -36, 68, 12);
    } else {
      // Aluminiumburk
      ctx.fillStyle = '#bdc3c7';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 3;
      ctx.fillRect(-34, -76, 68, 12);
      ctx.strokeRect(-34, -76, 68, 12);

      ctx.fillStyle = it.bodyColor;
      ctx.fillRect(-38, -64, 76, 126);
      ctx.strokeRect(-38, -64, 76, 126);

      ctx.fillStyle = it.stripeColor;
      ctx.fillRect(-36, -56, 72, 14);
    }

    // Pantmärke-etikett mitt på burken/flaskan
    ctx.fillStyle = it.labelBg;
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2.5;
    ctx.fillRect(-48, -28, 96, 64);
    ctx.strokeRect(-48, -28, 96, 64);

    // Officiell pantsymbol per land (Returpack / Infinitum / Dansk Retursystem)
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (it.country === 'SE') {
      // Svenska Returpack-symbolen (grön/blå cirkel med återvinningspilar + PANT)
      ctx.strokeStyle = '#006aa7';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -11, 11, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#006aa7';
      ctx.font = 'bold 10px sans-serif';
      ctx.fillText('♻️', 0, -11);
    } else if (it.country === 'NO') {
      // Norska Infinitum-symbolen (evighetstecken ∞)
      ctx.fillStyle = '#ba0c2f';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText('∞', 0, -12);
    } else {
      // Danska Dansk Retursystem-symbolen (cirkel med DK)
      ctx.strokeStyle = '#c8102e';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, -11, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#c8102e';
      ctx.font = 'bold 10px sans-serif';
      ctx.fillText('DK', 0, -11);
    }

    // Märkesnamn + pantvalör
    ctx.fillStyle = it.labelFg;
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(it.brand, 0, 6);
    ctx.font = 'bold 13px sans-serif, sans-serif';
    ctx.fillText(it.badge, 0, 22);

    ctx.restore();
  },

  draw(ctx) {
    ctx.fillStyle = '#1b2631';
    ctx.fillRect(0, 0, W, H);

    // Statuspanel högst upp: Kvar på bandet + 3 fel-kryss
    ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
    ctx.strokeStyle = '#ffca28';
    ctx.lineWidth = 3;
    ctx.fillRect(40, 74, 430, 56);
    ctx.strokeRect(40, 74, 430, 56);
    ctx.fillStyle = '#39ff14';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const rem = this.items.filter(it => !it.resolved).length;
    ctx.fillText(`KVAR PÅ BANDET: ${rem} / ${this.totalCount}`, 60, 102);

    // 3 fel-indikatorer uppe till höger
    ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
    ctx.fillRect(W - 350, 74, 310, 56);
    ctx.strokeRect(W - 350, 74, 310, 56);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px Russo One, sans-serif';
    ctx.fillText('FEL:', W - 330, 102);
    for (let i = 0; i < this.maxFails; i++) {
      ctx.font = '28px sans-serif';
      ctx.fillText(i < this.fails ? '❌' : '⚪', W - 255 + i * 75, 102);
    }

    // Rullbandet (x: 0 -> 910)
    ctx.fillStyle = '#2c3e50';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 5;
    ctx.fillRect(0, 412, 910, 56);
    ctx.strokeRect(-4, 412, 914, 56);

    // Rörliga rullar på bandet
    ctx.fillStyle = '#7f8c8d';
    for (let rx = -60 + this.beltOffset; rx < 900; rx += 60) {
      ctx.beginPath();
      ctx.arc(rx, 440, 14, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rita alla aktiva burkar och flaskor på bandet
    const frontItem = this.items.find(it => !it.resolved);
    for (const it of this.items) {
      if (!it.resolved) {
        this.drawItem(ctx, it, it === frontItem);
      }
    }

    // === HÖGER SIDA: PANTMASKIN (SVENSK) & SOPTUNNA (NORSK / DANSK) ===
    // 1. Pantmaskin (uppe till höger)
    ctx.fillStyle = this.machineFlash > 0 ? '#2ecc71' : '#006aa7';
    ctx.strokeStyle = '#fecc02';
    ctx.lineWidth = 6;
    ctx.fillRect(945, 155, 295, 225);
    ctx.strokeRect(945, 155, 295, 225);

    // Runt pant-hål i maskinen
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(1092, 240, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#39ff14';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px Russo One, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🇸🇪 PANTMASKIN', 1092, 315);
    ctx.fillStyle = '#ffeb3b';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('Returpack  •  [1 / ⬅️ / A]', 1092, 346);

    // 2. Soptunna (nere till höger)
    ctx.fillStyle = this.trashFlash > 0 ? '#e74c3c' : '#37474f';
    ctx.strokeStyle = '#ff5252';
    ctx.lineWidth = 6;
    ctx.fillRect(945, 410, 295, 225);
    ctx.strokeRect(945, 410, 295, 225);

    ctx.font = '68px sans-serif';
    ctx.fillText('🗑️', 1092, 488);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px Russo One, sans-serif';
    ctx.fillText('🇳🇴🇩🇰 SLÄNG ÖVRIGA', 1092, 558);
    ctx.fillStyle = '#ff8a80';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('Infinitum & Dansk Retur  •  [2 / ➡️ / D]', 1092, 588);

    // Återkopplingsbanner vid rätt/fel
    if (this.feedbackTimer > 0 && this.feedbackText) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
      ctx.fillRect(140, 155, 660, 46);
      ctx.fillStyle = this.feedbackColor;
      ctx.font = 'bold 22px Russo One, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.feedbackText, 470, 179);
    }

    // Kontrollhjälp längst ner
    ctx.fillStyle = '#ffeb3b';
    ctx.font = '24px Bangers';
    ctx.textAlign = 'center';
    ctx.fillText('KLICKA PÅ PANTMASKINEN [1 / ⬅️] FÖR SVENSKA  |  KLICKA PÅ SOPTUNNAN [2 / ➡️] FÖR NORSKA/DANSKA!', W / 2, H - 24);
  },

  onMouseDown(x, y) {
    // Klick på Pantmaskinen
    if (x >= 945 && x <= 1240 && y >= 155 && y <= 380) {
      this.sortFrontItem(true);
      return;
    }
    // Klick på Soptunnan
    if (x >= 945 && x <= 1240 && y >= 410 && y <= 635) {
      this.sortFrontItem(false);
    }
  },

  onKeyDown(e) {
    if (e.key === '1' || e.code === 'ArrowLeft' || e.code === 'KeyA') {
      this.sortFrontItem(true);
    } else if (e.key === '2' || e.code === 'ArrowRight' || e.code === 'KeyD') {
      this.sortFrontItem(false);
    }
  }
};

// --- 77. STOLLEKEN: SPELAR 20–45 SEK -> PAUSAR MUSIKEN -> KLICKA NÄRMASTE STOL! ---
const gameMusicalChairs = {
  id: 'musicalChairs',
  noTimer: true, // Ingen fast timer — 20–45 sek musik styr när man måste sätta sig!
  command: 'STOLLEKEN! SÄTT DIG NÄR MUSIKEN PAUSAS!',
  baseTime: 99,
  phase: 'music', // 'music' | 'grab' | 'done'
  musicStopT: 25.0,
  trackNum: '01',
  trackSec: 93, // Visar "01  1:33" vid start och räknar uppåt
  blinkT: 0,
  walkAngle: 0,
  racers: [],
  chairs: [],
  notes: [],
  noteSpawnT: 0,
  keys: {},
  _kd: null, _ku: null,

  start() {
    this.phase = 'music';
    // Slumpa hur länge låten spelas: mellan 20 och 45 sekunder!
    this.musicStopT = 20 + Math.random() * 25;
    this.trackNum = String(1 + Math.floor(Math.random() * 12)).padStart(2, '0');
    this.trackSec = 93; // Startar på "01  1:33" på CD-displayen
    this.blinkT = 0;
    this.walkAngle = 0;
    this.notes = [];
    this.noteSpawnT = 0;
    this.keys = {};

    const diffId = SETTINGS.difficulty || 'medium';
    const racerCount = diffId === 'hard' ? 6 : (diffId === 'easy' ? 4 : 5);
    const chairCount = racerCount - 1; // Alltid 1 stol för lite!

    // Stolar i en inre cirkel runt bandspelaren
    const cx = W / 2, cy = 385, chairR = 155;
    this.chairs = [];
    for (let i = 0; i < chairCount; i++) {
      const ang = (i * Math.PI * 2) / chairCount - Math.PI / 2;
      this.chairs.push({
        idx: i,
        x: cx + Math.cos(ang) * chairR,
        y: cy + Math.sin(ang) * chairR,
        takenBy: null
      });
    }

    // Spelaren + motståndare i en yttre cirkel
    const botIcons = ['🍄', '🦖', '🧙‍♂️', '🐢', '👻'];
    this.racers = [];
    for (let i = 0; i < racerCount; i++) {
      const isPlayer = i === 0;
      const reactionBase = diffId === 'hard' ? 0.34 : (diffId === 'easy' ? 0.85 : 0.55);
      this.racers.push({
        id: i,
        isPlayer,
        icon: isPlayer ? '🏃‍♂️' : botIcons[(i - 1) % botIcons.length],
        angleOffset: (i * Math.PI * 2) / racerCount,
        x: 0,
        y: 0,
        seatedChair: null,
        botReactT: reactionBase + i * 0.14 + Math.random() * 0.16,
        targetChair: null
      });
    }
    this.updateRacerPositions(0);

    // Starta låt (visar automatiskt låtnamn.mp3 nere i hörnet med klick-för-mute!)
    if (typeof playRandomChorus === 'function') {
      playRandomChorus(0.78);
    } else {
      playMicroLoop('../caramelldansen.mp3', 0.78, 28);
    }

    this._kd = (e) => {
      this.keys[e.code] = true;
      if (e.code === 'KeyM') {
        toggleMusicMute();
      }
      if (e.code === 'Space') {
        if (this.phase === 'music') {
          this.triggerFalseStart();
        } else if (this.phase === 'grab') {
          this.sitOnNearestChair();
        }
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
  },

  pauseBoomboxMusic() {
    this.phase = 'grab';
    this.notes = []; // Noterna slutar komma ut direkt!
    if (activeMicroAudio) {
      activeMicroAudio.pause();
    }
    currentSongLabel = '';
    updateNowPlayingHUD();
    SFX.tick();
  },

  triggerFalseStart() {
    if (this.phase === 'done') return;
    this.phase = 'done';
    stopMicroAudio();
    playMicroOnce('fail.mp3', 0.85);
    resolveMicrogame(false, 'TJUVSTART! MUSIKEN SPELADES FORTFARANDE!');
  },

  updateRacerPositions(dt) {
    const cx = W / 2, cy = 385, walkR = 245;

    let speedFactor = 1.0;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) speedFactor = 1.45;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) speedFactor = 0.55;

    this.walkAngle += dt * 1.45 * (0.85 + speedMult * 0.15) * speedFactor;

    for (const r of this.racers) {
      if (r.seatedChair !== null) {
        const ch = this.chairs[r.seatedChair];
        r.x = ch.x;
        r.y = ch.y - 12;
      } else if (this.phase === 'music') {
        const a = this.walkAngle + r.angleOffset;
        r.x = cx + Math.cos(a) * walkR;
        r.y = cy + Math.sin(a) * (walkR * 0.78);
      }
    }
  },

  sitOnChair(chair) {
    if (this.phase !== 'grab' || !chair || chair.takenBy !== null) return;
    const player = this.racers[0];

    const freeChairs = this.chairs.filter(c => c.takenBy === null);
    let minDist = Infinity;
    for (const fc of freeChairs) {
      const d = Math.hypot(player.x - fc.x, player.y - fc.y);
      if (d < minDist) minDist = d;
    }
    const clickedDist = Math.hypot(player.x - chair.x, player.y - chair.y);

    if (clickedDist > minDist + 85) {
      playMicroOnce('windows_error.wav', 0.8);
      return;
    }

    chair.takenBy = player.id;
    player.seatedChair = chair.idx;
    player.x = chair.x;
    player.y = chair.y - 12;

    this.phase = 'done';
    stopMicroAudio();
    playMicroOnce('ding-sound-effect_1.mp3', 0.9);
    playMicroOnce('08 - 0019 - Yippee.wav', 0.85);
    resolveMicrogame(true, 'DU HANN FÅ EN STOL! 🪑🎉');
  },

  sitOnNearestChair() {
    const player = this.racers[0];
    const freeChairs = this.chairs.filter(c => c.takenBy === null);
    if (freeChairs.length === 0) return;
    freeChairs.sort((a, b) => Math.hypot(player.x - a.x, player.y - a.y) - Math.hypot(player.x - b.x, player.y - b.y));
    this.sitOnChair(freeChairs[0]);
  },

  update(dt) {
    if (this.phase === 'done') return;

    if (this.phase === 'music') {
      // CD-displayen räknar upp sekund för sekund (01 1:33 -> 01 1:34 ...)
      this.trackSec += dt;

      // Flygande noter kommer ur bandspelaren så länge musiken spelar (syns även om ljudet är mutad!)
      this.noteSpawnT -= dt;
      if (this.noteSpawnT <= 0) {
        this.noteSpawnT = 0.28;
        this.notes.push({
          x: W / 2 + (Math.random() - 0.5) * 70,
          y: 350,
          vx: (Math.random() - 0.5) * 90,
          vy: -75 - Math.random() * 45,
          life: 1.1,
          icon: Math.random() < 0.5 ? '🎵' : '🎶'
        });
      }

      for (let i = this.notes.length - 1; i >= 0; i--) {
        const n = this.notes[i];
        n.x += n.vx * dt;
        n.y += n.vy * dt;
        n.life -= dt;
        if (n.life <= 0) this.notes.splice(i, 1);
      }

      this.updateRacerPositions(dt);

      // Nedräkning (20–45 sek) tills musiken pausas plötsligt!
      this.musicStopT -= dt;
      if (this.musicStopT <= 0) {
        this.pauseBoomboxMusic();
      }
      return;
    }

    // === FAS 2: MUSIKEN PAUSAD — DISPLAYEN BLINKAR & BOTARNA TAR STOLAR ===
    this.blinkT += dt * 9;

    for (const r of this.racers) {
      if (r.isPlayer || r.seatedChair !== null) continue;

      if (r.botReactT > 0) {
        r.botReactT -= dt;
        continue;
      }

      const free = this.chairs.filter(c => c.takenBy === null);
      if (free.length === 0) break;

      if (!r.targetChair || r.targetChair.takenBy !== null) {
        free.sort((a, b) => Math.hypot(r.x - a.x, r.y - a.y) - Math.hypot(r.x - b.x, r.y - b.y));
        r.targetChair = free[0];
      }

      const tc = r.targetChair;
      const dx = tc.x - r.x;
      const dy = tc.y - r.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 18) {
        tc.takenBy = r.id;
        r.seatedChair = tc.idx;
        r.x = tc.x;
        r.y = tc.y - 12;
      } else {
        const rushSpeed = SETTINGS.difficulty === 'hard' ? 340 : (SETTINGS.difficulty === 'easy' ? 210 : 270);
        r.x += (dx / dist) * rushSpeed * dt;
        r.y += (dy / dist) * rushSpeed * dt;
      }
    }

    if (this.chairs.every(c => c.takenBy !== null)) {
      this.phase = 'done';
      stopMicroAudio();
      playMicroOnce('mk64_loser.wav', 0.9);
      resolveMicrogame(false, 'ALLA STOLAR UPPTAGNA! DU BLEV UTAN PLATS!');
    }
  },

  formatCdTime() {
    const total = Math.floor(this.trackSec);
    const min = Math.floor(total / 60);
    const sec = String(total % 60).padStart(2, '0');
    return `${this.trackNum}  ${min}:${sec}`;
  },

  draw(ctx) {
    if (typeof drawBgImage === 'function') {
      drawBgImage(ctx, 'disco', '#1b1033', 0.42);
    } else {
      ctx.fillStyle = '#1b1033';
      ctx.fillRect(0, 0, W, H);
    }

    const cx = W / 2, cy = 385;

    // Gångcirkel
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 6;
    ctx.setLineDash([18, 14]);
    ctx.beginPath();
    ctx.ellipse(cx, cy, 245, 245 * 0.78, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    const player = this.racers[0];
    let nearestFree = null;
    if (this.phase === 'grab') {
      let bestD = Infinity;
      for (const ch of this.chairs) {
        if (ch.takenBy !== null) continue;
        const d = Math.hypot(player.x - ch.x, player.y - ch.y);
        if (d < bestD) { bestD = d; nearestFree = ch; }
      }
    }

    // 1. Stolar
    for (const ch of this.chairs) {
      const isNearest = nearestFree && nearestFree.idx === ch.idx;

      if (isNearest) {
        ctx.strokeStyle = '#39ff14';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(ch.x, ch.y, 44 + Math.sin(performance.now() / 80) * 4, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = ch.takenBy !== null ? '#7f8c8d' : (isNearest ? '#2ecc71' : '#d35400');
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(ch.x - 28, ch.y - 26, 56, 52, 10);
      ctx.fill();
      ctx.stroke();

      ctx.font = '36px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🪑', ch.x, ch.y + 2);
    }

    // 2. CD-bandspelaren (bandspelare.jfif + CD-display "01  1:33")
    if (typeof boomboxImg !== 'undefined' && boomboxImg.complete && boomboxImg.naturalWidth > 0) {
      ctx.drawImage(boomboxImg, cx - 72, cy - 62, 144, 108);
    } else {
      ctx.fillStyle = '#37474f';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 4;
      ctx.fillRect(cx - 68, cy - 52, 136, 92);
      ctx.strokeRect(cx - 68, cy - 52, 136, 92);
    }

    // CD-display ("01  1:33" — blinkar när musiken pausas!)
    const displayVisible = this.phase === 'music' || (Math.floor(this.blinkT) % 2 === 0);
    ctx.fillStyle = '#071a0e';
    ctx.strokeStyle = this.phase === 'grab' ? '#ff1744' : '#ffca28';
    ctx.lineWidth = 3;
    ctx.fillRect(cx - 62, cy - 86, 124, 30);
    ctx.strokeRect(cx - 62, cy - 86, 124, 30);

    if (displayVisible) {
      ctx.fillStyle = this.phase === 'grab' ? '#ff5252' : '#39ff14';
      ctx.font = 'bold 17px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.formatCdTime(), cx, cy - 71);
    }

    // Flygande musiknoter ur bandspelaren (bara medan musiken spelar!)
    for (const n of this.notes) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, n.life);
      ctx.font = '32px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(n.icon, n.x, n.y);
      ctx.restore();
    }

    // 3. Deltagare
    for (const r of this.racers) {
      if (r.isPlayer) {
        ctx.fillStyle = 'rgba(57, 255, 20, 0.35)';
        ctx.beginPath();
        ctx.ellipse(r.x, r.y + 24, 26, 11, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.font = r.isPlayer ? '54px sans-serif' : '46px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(r.icon, r.x, r.y);

      if (r.isPlayer) {
        ctx.fillStyle = '#39ff14';
        ctx.font = 'bold 14px Russo One, sans-serif';
        ctx.fillText('DU', r.x, r.y - 36);
      }
    }

    ctx.fillStyle = this.phase === 'grab' ? '#ff5252' : '#ffeb3b';
    ctx.font = '32px Russo One, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      this.phase === 'grab'
        ? '🔇 MUSIKEN PAUSAD! KLICKA PÅ NÄRMASTE LEDIGA STOL NU!'
        : '🎵 MUSIKEN SPELAR — GÅ RUNT & VÄNTA TILLS NOTERNA SLUTAR!',
      W / 2, 102
    );

    ctx.fillStyle = '#ddd';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('A/D = Ändra gångfart  |  Klicka på närmaste stol (eller SPACE) när CD-displayen blinkar!', W / 2, H - 26);
  },

  onMouseDown(x, y) {
    if (this.phase === 'music') {
      const clickedChair = this.chairs.find(ch => Math.hypot(x - ch.x, y - ch.y) <= 46);
      if (clickedChair) {
        this.triggerFalseStart();
      }
      return;
    }

    if (this.phase === 'grab') {
      const clickedChair = this.chairs.find(ch => ch.takenBy === null && Math.hypot(x - ch.x, y - ch.y) <= 52);
      if (clickedChair) {
        this.sitOnChair(clickedChair);
      }
    }
  }
};



// --- 79. HITTA MUSIKKÄLLAN (RETRO 80/90-TAL): TRYCK STOPP & MATA UT BAND/CD! ---
const RETRO_80_90_TRACKS = [
  { file: '../take_on_me.mp3',                 chorusAt: 49 },
  { file: '../what_is_love.mp3',               chorusAt: 30 },
  { file: '../no_limit.mp3',                   chorusAt: 30 },
  { file: '../blue.mp3',                       chorusAt: 32 },
  { file: '../rhythm_is_a_dancer.mp3',         chorusAt: 36 },
  { file: '../pump_up_the_jam.mp3',            chorusAt: 33 },
  { file: '../we_like_to_party.mp3',           chorusAt: 32 },
  { file: '../boom_boom_boom.mp3',             chorusAt: 28 },
  { file: '../cotton_eye_joe.mp3',             chorusAt: 25 },
  { file: '../coco_jamboo.mp3',                chorusAt: 32 },
  { file: '../barbie_girl.mp3',                chorusAt: 26 },
  { file: '../freestyler.mp3',                 chorusAt: 39 },
  { file: '../insomnia.mp3',                   chorusAt: 45 },
  { file: '../l_amour_toujours.mp3',           chorusAt: 42 },
  { file: '../better_off_alone.mp3',           chorusAt: 34 },
  { file: '../sandstorm.mp3',                  chorusAt: 31 },
  { file: '../be_my_lover.mp3',                chorusAt: 35 },
  { file: '../self_control.mp3',               chorusAt: 40 },
  { file: '../smalltown_boy.mp3',              chorusAt: 44 },
  { file: '../send_me_an_angel.mp3',          chorusAt: 38 },
  { file: '../we_built_this_city.mp3',         chorusAt: 42 },
  { file: '../the_final_countdown.mp3',        chorusAt: 42 },
  { file: '../eye_of_the_tiger.mp3',           chorusAt: 48 },
  { file: '../livin_on_a_prayer.mp3',          chorusAt: 46 },
  { file: '../here_i_go_again.mp3',            chorusAt: 44 },
  { file: '../kickstart_my_heart.mp3',         chorusAt: 38 },
  { file: '../thunderstruck.mp3',              chorusAt: 52 },
  { file: '../the_trooper.mp3',                chorusAt: 40 },
  { file: '../u_cant_touch_this.mp3',          chorusAt: 28 },
  { file: '../ice_ice_baby.mp3',               chorusAt: 30 },
  { file: '../baby_i_love_your_way.mp3',       chorusAt: 36 },
  { file: '../died_in_your_arms.mp3',          chorusAt: 42 },
  { file: '../dancing_queen.mp3',              chorusAt: 37 },
  { file: '../mamma_mia.mp3',                  chorusAt: 32 },
  { file: '../the_winner_takes_it_all.mp3',    chorusAt: 48 },
  { file: '../knowing_me_knowing_you.mp3',     chorusAt: 40 },
  { file: '../take_a_chance.mp3',              chorusAt: 34 },
  { file: '../främling.mp3',                   chorusAt: 32 },
  { file: '../diggiloo_diggiley.mp3',          chorusAt: 30 },
  { file: '../eloise.mp3',                     chorusAt: 36 },
  { file: '../lyssna_till_ditt_hjärta.mp3',    chorusAt: 38 }
];
const gameRetroDeckStop = {
  id: 'retroDeckStop',
  noTimer: true,
  command: 'HITTA BANDSPELAREN / CD-SPELAREN: TRYCK STOPP & MATA UT!',
  baseTime: 99,
  phase: 'find', // 'find' | 'control'
  isCd: false,
  devices: [],
  stopped: false,
  ejected: false,
  reelAngle: 0,
  statusMsg: '',
  timeLimit: 22.0,

  start() {
    this.phase = 'find';
    this.isCd = Math.random() < 0.5;
    this.stopped = false;
    this.ejected = false;
    this.reelAngle = 0;
    this.statusMsg = 'Klicka på enheten som spelar 80/90-talsmusiken!';
    const diffId = SETTINGS.difficulty || 'medium';
    this.timeLimit = diffId === 'hard' ? 16.0 : (diffId === 'easy' ? 28.0 : 22.0);

    // 3 enheter i rummet: 1 riktig aktiv bandspelare/CD + 2 decoys
    const activeType = this.isCd ? 'cd_active' : 'tape_active';
    const pool = [activeType, 'speaker_dummy', 'radio_off'].sort(() => Math.random() - 0.5);
    this.devices = pool.map((type, idx) => ({
      type,
      x: 270 + idx * 370,
      y: 380,
      w: 270,
      h: 190,
      isReal: type === activeType
    }));

    const pick = RETRO_80_90_TRACKS[Math.floor(Math.random() * RETRO_80_90_TRACKS.length)];
    playMicroLoop(pick.file, 0.78, pick.chorusAt);
  },

  cleanup() {
    stopMicroAudio();
  },

  update(dt) {
    this.timeLimit -= dt;
    if (this.timeLimit <= 0) {
      stopMicroAudio();
      playMicroOnce('sad_trombone.mp3', 0.9);
      resolveMicrogame(false, 'TIDEN TOG SLUT! RETRO-MUSIKEN FORTSÄTTER!');
      return;
    }

    if (!this.stopped) {
      this.reelAngle += dt * 6.5;
    }
  },

  draw(ctx) {
    if (typeof drawBgImage === 'function') {
      drawBgImage(ctx, 'disco', '#1c1230', 0.52);
    } else {
      ctx.fillStyle = '#1c1230';
      ctx.fillRect(0, 0, W, H);
    }

    ctx.fillStyle = '#ffeb3b';
    ctx.font = '32px Russo One, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      this.phase === 'find'
        ? `📻 HITTA VAD SOM SPELAR 80/90-TALSMUSIKEN! (${Math.ceil(this.timeLimit)}s)`
        : (this.isCd ? '💿 CD-SPELARE: TRYCK STOPP (⏹️) SEN EJECT (⏏️)!' : '📼 BANDSPELARE: TRYCK STOPP (⏹️) SEN EJECT (⏏️)!'),
      W / 2, 95
    );

    if (this.phase === 'find') {
      // Rita 3 enheter på en hylla
      ctx.fillStyle = '#4e342e';
      ctx.fillRect(90, 475, W - 180, 32);

      for (const d of this.devices) {
        ctx.fillStyle = '#263238';
        ctx.strokeStyle = d.isReal ? '#ffca28' : '#546e7a';
        ctx.lineWidth = 5;
        ctx.fillRect(d.x - d.w / 2, d.y - d.h / 2, d.w, d.h);
        ctx.strokeRect(d.x - d.w / 2, d.y - d.h / 2, d.w, d.h);

        if (d.type === 'tape_active') {
          // Bandspelare med snurrande kassetthjul + noter!
          ctx.fillStyle = '#111';
          ctx.fillRect(d.x - 75, d.y - 45, 150, 75);
          [-38, 38].forEach(ox => {
            ctx.save();
            ctx.translate(d.x + ox, d.y - 8);
            ctx.rotate(this.reelAngle);
            ctx.strokeStyle = '#ffca28';
            ctx.lineWidth = 4;
            ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(18, 0); ctx.stroke();
            ctx.restore();
          });
          ctx.font = '32px sans-serif';
          ctx.fillText('🎵🎶', d.x, d.y - 115);
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 16px sans-serif';
          ctx.fillText('KASSETTDÄCK 1988', d.x, d.y + 62);
        } else if (d.type === 'cd_active') {
          // CD-spelare med lysande grön display + noter!
          ctx.fillStyle = '#071a0e';
          ctx.fillRect(d.x - 85, d.y - 55, 170, 38);
          ctx.fillStyle = '#39ff14';
          ctx.font = 'bold 18px sans-serif';
          ctx.fillText('CD 01  1:33 ▶', d.x, d.y - 36);
          ctx.fillStyle = '#111';
          ctx.fillRect(d.x - 85, d.y - 5, 170, 22);
          ctx.font = '32px sans-serif';
          ctx.fillText('🎶🎵', d.x, d.y - 115);
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 16px sans-serif';
          ctx.fillText('CD-SPELARE 1994', d.x, d.y + 62);
        } else if (d.type === 'speaker_dummy') {
          ctx.font = '68px sans-serif';
          ctx.fillText('🔇', d.x, d.y - 12);
          ctx.fillStyle = '#90a4ae';
          ctx.font = 'bold 16px sans-serif';
          ctx.fillText('URKOPPLAD HÖGTALARE', d.x, d.y + 62);
        } else {
          ctx.font = '68px sans-serif';
          ctx.fillText('📺', d.x, d.y - 12);
          ctx.fillStyle = '#90a4ae';
          ctx.font = 'bold 16px sans-serif';
          ctx.fillText('AVSTÄNGD TJOCK-TV', d.x, d.y + 62);
        }
      }
      return;
    }

    // === FAS 2: NÄRBILD PÅ BANDSPELAREN / CD-SPELAREN (STOPP + EJECT) ===
    const cx = W / 2, cy = 340;
    ctx.fillStyle = '#212121';
    ctx.strokeStyle = '#ffca28';
    ctx.lineWidth = 6;
    ctx.fillRect(cx - 330, cy - 170, 660, 360);
    ctx.strokeRect(cx - 330, cy - 170, 660, 360);

    // Statusdisplay
    ctx.fillStyle = '#071a0e';
    ctx.fillRect(cx - 280, cy - 140, 560, 48);
    ctx.fillStyle = this.stopped ? '#ffca28' : '#39ff14';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(
      this.ejected ? 'EJECTED — TOMT!' : (this.stopped ? 'STOPPED ■  (TRYCK EJECT!)' : 'PLAYING ▶  80/90s HIT'),
      cx, cy - 116
    );

    // Kassetlucka eller CD-släde som öppnas vid EJECT!
    const trayDrop = this.ejected ? 48 : 0;
    ctx.fillStyle = '#37474f';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 4;
    ctx.fillRect(cx - 210, cy - 70 + trayDrop, 420, 120);
    ctx.strokeRect(cx - 210, cy - 70 + trayDrop, 420, 120);

    if (this.isCd) {
      // Snurrande eller utmatad CD-skiva
      ctx.save();
      ctx.translate(cx, cy - 10 + trayDrop);
      ctx.rotate(this.reelAngle);
      ctx.fillStyle = '#80deea';
      ctx.beginPath(); ctx.arc(0, 0, 46, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#111';
      ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else {
      // Kassettband med två snurrande spolar
      ctx.fillStyle = '#111';
      ctx.fillRect(cx - 135, cy - 52 + trayDrop, 270, 84);
      [-65, 65].forEach(ox => {
        ctx.save();
        ctx.translate(cx + ox, cy - 10 + trayDrop);
        ctx.rotate(this.reelAngle);
        ctx.strokeStyle = '#ffca28';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(22, 0); ctx.stroke();
        ctx.restore();
      });
    }

    // Knappar nedtill: STOPP (⏹️) och EJECT (⏏️)
    // 1. STOPP-knapp
    ctx.fillStyle = this.stopped ? '#2ecc71' : '#e74c3c';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 5;
    ctx.fillRect(cx - 230, cy + 95, 200, 72);
    ctx.strokeRect(cx - 230, cy + 95, 200, 72);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 26px Russo One, sans-serif';
    ctx.fillText('⏹️ STOPP [1]', cx - 130, cy + 132);

    // 2. EJECT-knapp
    ctx.fillStyle = this.stopped ? '#ffca28' : '#616161';
    ctx.fillRect(cx + 30, cy + 95, 200, 72);
    ctx.strokeRect(cx + 30, cy + 95, 200, 72);
    ctx.fillStyle = '#000';
    ctx.fillText('⏏️ EJECT [2]', cx + 130, cy + 132);

    ctx.fillStyle = '#ffeb3b';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(this.statusMsg, W / 2, H - 36);
  },

  pressStop() {
    if (this.phase !== 'control' || this.stopped) return;
    this.stopped = true;
    if (activeMicroAudio) activeMicroAudio.pause();
    currentSongLabel = '';
    if (typeof updateNowPlayingHUD === 'function') updateNowPlayingHUD();
    SFX.click();
    this.statusMsg = '✅ Musiken stoppad! Tryck nu på EJECT (⏏️) för att mata ut!';
  },

  pressEject() {
    if (this.phase !== 'control' || this.ejected) return;
    if (!this.stopped) {
      // Fälla: Tryckte Eject innan Stopp!
      stopMicroAudio();
      playMicroOnce('boooop.mp3', 0.95);
      resolveMicrogame(false, 'DU TRYCKTE EJECT INNAN STOPP! BANDTRASSEL!');
      return;
    }
    this.ejected = true;
    playMicroOnce('ding-sound-effect_1.mp3', 0.9);
    playMicroOnce('08 - 0019 - Yippee.wav', 0.85);
    resolveMicrogame(true, this.isCd ? 'CD-SKIVAN UTMATAD! 💿' : 'KASSETTBANDET UTMATAT! 📼');
  },

  onMouseDown(x, y) {
    if (this.phase === 'find') {
      for (const d of this.devices) {
        if (x >= d.x - d.w / 2 && x <= d.x + d.w / 2 && y >= d.y - d.h / 2 && y <= d.y + d.h / 2) {
          if (d.isReal) {
            SFX.click();
            this.phase = 'control';
            this.statusMsg = 'Tryck först på STOPP (⏹️) och sedan på EJECT (⏏️)!';
          } else {
            playMicroOnce('windows_error.wav', 0.85);
            this.statusMsg = '❌ Den där är helt tyst! Klicka på enheten som spelar musik!';
          }
          break;
        }
      }
      return;
    }

    const cx = W / 2, cy = 340;
    if (x >= cx - 230 && x <= cx - 30 && y >= cy + 95 && y <= cy + 167) {
      this.pressStop();
    } else if (x >= cx + 30 && x <= cx + 230 && y >= cy + 95 && y <= cy + 167) {
      this.pressEject();
    }
  },

  onKeyDown(e) {
    if (this.phase === 'control') {
      if (e.key === '1' || e.code === 'Space') this.pressStop();
      else if (e.key === '2' || e.code === 'KeyE') this.pressEject();
    }
  }
};


// --- 81. BALLONG-BANA: BLÅS UPP BALLONGEN & DRA DEN LÄNGS BANAN (3 FÖRSÖK, PANG!) ---
const gameBalloonCourse = {
  id: 'balloonCourse',
  noTimer: true,
  command: 'BLÅS UPP BALLONGEN & DRA DEN TILL MÅL! (3 FÖRSÖK)',
  baseTime: 99,
  attemptsLeft: 3,
  defaultCursor: 'grab',
  phase: 'inflate', // 'inflate' | 'drag' | 'popped'
  inflation: 0,
  bx: 155,
  by: 360,
  dragging: false,
  popTimer: 0,
  popTextPos: { x: 155, y: 360 },
  timeLimit: 24.0,
  path: [
    { x: 75,  y: 270, w: 300, h: 180 },
    { x: 275, y: 155, w: 110, h: 295 },
    { x: 275, y: 155, w: 430, h: 105 },
    { x: 595, y: 155, w: 110, h: 395 },
    { x: 595, y: 445, w: 340, h: 105 },
    { x: 830, y: 275, w: 105, h: 275 },
    { x: 830, y: 275, w: 365, h: 115 }
  ],

  playPopSound() {
    playMicroOnce('balloon-pop.mp3', 0.95);
    initAudio();
    if (!audioCtx) return;
    const v = 0.35 * (typeof SETTINGS !== 'undefined' ? SETTINGS.volume : 0.85);
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(240, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(32, audioCtx.currentTime + 0.14);
    gain.gain.setValueAtTime(v, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.15);
  },

  start() {
    const diffId = SETTINGS.difficulty || 'medium';
    this.attemptsLeft = 3;
    this.timeLimit = diffId === 'hard' ? 20.0 : (diffId === 'easy' ? 30.0 : 25.0);
    this.resetBalloon();
  },

  resetBalloon() {
    this.phase = 'inflate';
    this.inflation = 0;
    this.bx = 165;
    this.by = 360;
    this.dragging = false;
  },

  pumpBalloon(amount = 14) {
    if (this.phase !== 'inflate') return;
    this.inflation += amount;
    tone(260 + this.inflation * 3, 'sine', 0.06, 0.12);

    if (this.inflation > 118) {
      // Överpumpad -> PANG!
      this.triggerPop(this.bx, this.by, 'ÖVERPUMPAD! PANG!');
    } else if (this.inflation >= 100) {
      this.inflation = 100;
      this.phase = 'drag';
      playMicroOnce('pling.mp3', 0.85);
    }
  },

  triggerPop(px, py, reason) {
    if (this.phase === 'popped') return;
    this.dragging = false;
    this.phase = 'popped';
    this.popTimer = 0.85;
    this.popTextPos = { x: px, y: py };
    this.attemptsLeft--;
    this.playPopSound();

    if (typeof FX !== 'undefined') {
      FX.shake(16, 0.35);
      FX.spawnExplosion(px, py, 24);
    }

    if (this.attemptsLeft <= 0) {
      setTimeout(() => {
        if (state === 'playing' && currentGame === this) {
          playMicroOnce('crowd_ohh.mp3', 0.9);
          resolveMicrogame(false, `PANG!! ${reason} (0 FÖRSÖK KVAR)`);
        }
      }, 550);
    }
  },

  pointInPath(x, y) {
    return this.path.some(r => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
  },

  isBalloonSafe(x, y) {
    const r = 24;
    return this.pointInPath(x, y) &&
           this.pointInPath(x - r, y) &&
           this.pointInPath(x + r, y) &&
           this.pointInPath(x, y - r) &&
           this.pointInPath(x, y + r);
  },

  update(dt) {
    this.timeLimit -= dt;
    if (this.timeLimit <= 0) {
      playMicroOnce('crowd_ohh.mp3', 0.9);
      resolveMicrogame(false, 'TIDEN TOG SLUT!');
      return;
    }

    if (this.phase === 'popped') {
      this.popTimer -= dt;
      if (this.popTimer <= 0 && this.attemptsLeft > 0) {
        this.resetBalloon();
      }
      return;
    }

    // Stöd även för mikrofon-blåsning i fas 1!
    if (this.phase === 'inflate' && typeof hasMic !== 'undefined' && hasMic) {
      const vol = getMicVolume();
      if (vol > 0.05) {
        this.pumpBalloon(vol * 145 * dt);
      }
    }
  },

  draw(ctx) {
    ctx.fillStyle = '#141e30';
    ctx.fillRect(0, 0, W, H);

    // Rita taggig kant runt hela banan
    for (const r of this.path) {
      ctx.fillStyle = '#ff1744';
      ctx.fillRect(r.x - 8, r.y - 8, r.w + 16, r.h + 16);
    }
    for (const r of this.path) {
      ctx.fillStyle = '#243b55';
      ctx.fillRect(r.x, r.y, r.w, r.h);
    }

    // Målzon längst till höger
    ctx.fillStyle = '#2ecc71';
    ctx.fillRect(1105, 275, 90, 115);
    ctx.font = '46px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🏁', 1150, 333);

    // HUD: Försök kvar (3 ballong-ikoner) + instruktion
    let triesStr = '';
    for (let i = 0; i < 3; i++) triesStr += i < this.attemptsLeft ? '🎈 ' : '💥 ';

    ctx.fillStyle = '#ffeb3b';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText(
      this.phase === 'inflate'
        ? `BLÅS UPP BALLONGEN (${Math.min(100, Math.round(this.inflation))}%) MED SPACE / KLICK / MICK!   ${triesStr}`
        : `HÅLL INNE MUSEN & DRA BALLONGEN TILL MÅL!   ${triesStr}`,
      W / 2, 102
    );

    // Rita ballongen (eller "PANG!" vid explosion)
    if (this.phase === 'popped') {
      ctx.save();
      ctx.translate(this.popTextPos.x, this.popTextPos.y);
      ctx.fillStyle = '#ff1744';
      ctx.strokeStyle = '#ffeb3b';
      ctx.lineWidth = 5;
      ctx.font = 'bold 54px sans-serif';
      ctx.strokeText('💥 PANG! 💥', 0, 0);
      ctx.fillText('💥 PANG! 💥', 0, 0);
      ctx.restore();
      return;
    }

    const r = 14 + (Math.min(115, this.inflation) / 100) * 18;
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(this.bx, this.by + r);
    ctx.lineTo(this.bx, this.by + r + 24);
    ctx.stroke();

    ctx.fillStyle = this.phase === 'drag' ? '#00e5ff' : '#ff4081';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(this.bx, this.by, r * 0.88, r, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (this.phase === 'drag' && !this.dragging) {
      ctx.fillStyle = '#39ff14';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText('KLICKA & DRA MIG!', this.bx + 95, this.by - 42);
    }
  },

  onKeyDown(e) {
    if (this.phase === 'inflate' && e.code === 'Space') {
      this.pumpBalloon(14);
    }
  },

  onMouseDown(x, y) {
    if (this.phase === 'inflate') {
      this.pumpBalloon(14);
      return;
    }
    if (this.phase === 'drag' && Math.hypot(x - this.bx, y - this.by) <= 44) {
      SFX.click();
      this.dragging = true;
    }
  },

  onMouseMove(x, y) {
    if (this.phase !== 'drag' || !this.dragging) return;
    this.bx = x;
    this.by = y;

    if (!this.isBalloonSafe(x, y)) {
      this.triggerPop(x, y, 'NUDDADE TAGGARNA!');
      return;
    }

    if (x >= 1105 && y >= 275 && y <= 390) {
      this.dragging = false;
      playMicroOnce('08 - 0019 - Yippee.wav', 0.9);
      resolveMicrogame(true, 'BALLONGEN FRAMME HEL! 🎈🎉');
    }
  },

  onMouseUp() {
    if (this.phase === 'drag' && this.dragging) {
      this.triggerPop(this.bx, this.by, 'DU SLÄPPTE BALLONGEN!');
    }
  }
};

// --- 91. TYSTA MUSIKEN — MEN DET FINNS INGEN MUTE-KNAPP! ---
const gameNoMuteButton = {
  id: 'noMuteButton',
  command: 'TYSTA MUSIKEN (INGEN MUTE-KNAPP FINNS)!',
  baseTime: 7.0,
  method: 'cable', // 'cable' | 'power' | 'headphones'
  cablePulled: 0,
  draggingCable: false,
  synthTimer: 0,

  start() {
    const methods = ['cable', 'power', 'headphones'];
    this.method = methods[Math.floor(Math.random() * methods.length)];
    this.cablePulled = 0;
    this.draggingCable = false;
    this.synthTimer = 0;

    // Spela högljudd musik (eller DMCA-säker synth om Stream-Safe är på)
    if (typeof jukeboxAudio !== 'undefined' && jukeboxAudio) jukeboxAudio.pause();
    playRandomChorus(0.85);

    // Dölj globala mute-HUD-rutan under rundan så man inte kan klicka på den
    const npHud = document.getElementById('now-playing-hud');
    if (npHud) npHud.classList.add('hidden');
  },

  cleanup() {
    stopMicroAudio();
    this.draggingCable = false;
    if (typeof startJukebox === 'function') startJukebox();
  },

  winMute(msg) {
    stopMicroAudio();
    playMicroOnce('ding-sound-effect_1.mp3', 0.9);
    resolveMicrogame(true, msg);
  },

  update(dt) {
    // Om Stream-Safe är aktivt: kör rytmiska synth-toner så det ändå låter som musik i rummet
    if (SETTINGS.streamSafe) {
      this.synthTimer -= dt;
      if (this.synthTimer <= 0) {
        this.synthTimer = 0.28;
        const notes = [330, 392, 440, 523, 392, 330];
        const freq = notes[Math.floor(performance.now() / 280) % notes.length];
        tone(freq, 'square', 0.14, 0.08 * SETTINGS.volume);
      }
    }
  },

  draw(ctx) {
    ctx.fillStyle = '#151922';
    ctx.fillRect(0, 0, W, H);

    // Mediaspelarfönster i mitten
    const px = 250, py = 115, pw = 780, ph = 370;
    ctx.fillStyle = '#1e2430';
    ctx.strokeStyle = '#ff5252';
    ctx.lineWidth = 5;
    ctx.fillRect(px, py, pw, ph);
    ctx.strokeRect(px, py, pw, ph);

    // Titelrad
    ctx.fillStyle = '#ff5252';
    ctx.fillRect(px, py, pw, 52);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🔊 KAOS-PLAYER 3000 — VOLYM: 100% (LÅST!)', W / 2, py + 26);

    // Pulserande ljudvågor
    const pulse = Math.abs(Math.sin(performance.now() / 110));
    for (let i = 0; i < 14; i++) {
      const barH = 24 + Math.abs(Math.sin(performance.now() / 90 + i)) * 85;
      ctx.fillStyle = i % 2 === 0 ? '#00e5ff' : '#ffca28';
      ctx.fillRect(px + 135 + i * 38, py + 175 - barH / 2, 24, barH);
    }

    // Fejkade fäll-knappar i spelaren (Ingen mute-knapp!)
    ctx.fillStyle = '#37474f';
    ctx.strokeStyle = '#78909c';
    ctx.lineWidth = 3;
    ctx.fillRect(px + 70, py + 255, 290, 74);
    ctx.strokeRect(px + 70, py + 255, 290, 74);
    ctx.fillStyle = '#b0bec5';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText('🚫 MUTE-KNAPP BORTTAGEN', px + 215, py + 283);
    ctx.font = '14px sans-serif';
    ctx.fillText('(Kräver VIP-abonnemang)', px + 215, py + 307);

    ctx.fillStyle = '#e65100';
    ctx.fillRect(px + 420, py + 255, 290, 74);
    ctx.strokeRect(px + 420, py + 255, 290, 74);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 19px sans-serif';
    ctx.fillText('🔊 HÖJ BASEN +200%', px + 565, py + 292);

    // === SKRIVBORDET NEDANFÖR MED DEN RIKTIGA LÖSNINGEN ===
    ctx.fillStyle = '#263238';
    ctx.fillRect(0, 515, W, H - 515);

    // 1. Förstärkare + Strömbrytare (nere till vänster)
    ctx.fillStyle = '#111';
    ctx.strokeStyle = '#ffca28';
    ctx.lineWidth = 4;
    ctx.fillRect(110, 540, 270, 125);
    ctx.strokeRect(110, 540, 270, 125);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('FÖRSTÄRKARE', 245, 565);

    // Fysisk POWER-knapp på förstärkaren
    ctx.fillStyle = this.method === 'power' ? '#2ecc71' : '#555';
    ctx.fillRect(145, 588, 125, 56);
    ctx.fillStyle = '#000';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(this.method === 'power' ? '⏻ STÄNG AV' : '⏻ POWER', 207, 616);

    // 2. AUX-ljudkabel som sitter i jacket (mitten på skrivbordet)
    const jackX = 560, jackY = 605;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(jackX, jackY, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 4;
    ctx.stroke();

    const plugX = jackX + 26 + this.cablePulled;
    // Sladd ut till höger
    ctx.strokeStyle = '#ff1744';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(plugX + 45, jackY);
    ctx.bezierCurveTo(plugX + 120, jackY + 45, 860, 560, 930, 620);
    ctx.stroke();

    // Själva AUX-kontakten (dra åt höger eller klicka om method === 'cable')
    ctx.fillStyle = '#ff1744';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.fillRect(plugX, jackY - 18, 56, 36);
    ctx.strokeRect(plugX, jackY - 18, 56, 36);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('AUX ➔', plugX + 28, jackY + 1);

    // 3. Hörlurar på skrivbordet (nere till höger)
    ctx.fillStyle = '#1c2530';
    ctx.strokeStyle = this.method === 'headphones' ? '#39ff14' : '#666';
    ctx.lineWidth = 4;
    ctx.fillRect(920, 540, 250, 125);
    ctx.strokeRect(920, 540, 250, 125);
    ctx.font = '48px sans-serif';
    ctx.fillText('🎧', 1045, 592);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(this.method === 'headphones' ? 'KOPPLA IN HÖRLURAR!' : 'Hörlurar', 1045, 642);

    // Subtil ledtråd i nederkant
    ctx.fillStyle = '#90caf9';
    ctx.font = '16px sans-serif';
    ctx.fillText('Ingen mute-knapp i appen? Lös det fysiskt på skrivbordet (eller tryck M)!', W / 2, 692);
  },

  onKeyDown(e) {
    // Tangentbordets universella Mute-tangent [M] funkar alltid som smart genväg!
    if (e.code === 'KeyM') {
      this.winMute('TYSTAD MED TANGENTEN [M]! ⌨️🔇');
    }
  },

  onMouseDown(x, y) {
    const px = 250, py = 115;

    // Fälla 1: Klicka på "MUTE-KNAPP BORTTAGEN"
    if (x >= px + 70 && x <= px + 360 && y >= py + 255 && y <= py + 329) {
      playMicroOnce('windows_error.wav', 0.9);
      resolveMicrogame(false, 'DET FANNS JU INGEN MUTE-KNAPP DÄR! 🚫');
      return;
    }

    // Fälla 2: Klicka på "HÖJ BASEN +200%"
    if (x >= px + 420 && x <= px + 710 && y >= py + 255 && y <= py + 329) {
      playMicroOnce('mlg-airhorn.mp3', 0.95);
      resolveMicrogame(false, 'DU HÖJDE BASEN TILL MAX!! 📢💀');
      return;
    }

    // Lösning A: Strömbrytaren på förstärkaren
    if (x >= 145 && x <= 270 && y >= 588 && y <= 644) {
      if (this.method === 'power') {
        this.winMute('FÖRSTÄRKAREN AVSTÄNGD! ⏻🔇');
      } else {
        playMicroOnce('nope.mp3', 0.8);
      }
      return;
    }

    // Lösning B: Dra ur AUX-kabeln
    const plugX = 586 + this.cablePulled;
    if (x >= plugX - 15 && x <= plugX + 75 && y >= 575 && y <= 635) {
      if (this.method === 'cable') {
        this.draggingCable = true;
        SFX.click();
      } else {
        playMicroOnce('nope.mp3', 0.8);
      }
      return;
    }

    // Lösning C: Koppla in hörlurarna
    if (x >= 920 && x <= 1170 && y >= 540 && y <= 665) {
      if (this.method === 'headphones') {
        this.winMute('HÖRLURAR INKOPPLADE! 🎧🔇');
      } else {
        playMicroOnce('nope.mp3', 0.8);
      }
    }
  },

  onMouseMove(x) {
    if (!this.draggingCable || this.method !== 'cable') return;
    this.cablePulled = Math.max(0, Math.min(130, x - 586));
    if (this.cablePulled >= 95) {
      this.draggingCable = false;
      this.winMute('AUX-KABELN UTDRAGEN! 🔌🔇');
    }
  },

  onMouseUp() {
    this.draggingCable = false;
  }
};

// --- 98. LÄGG PUSSLET KOMPLETT (BILDER FRÅN PUSSELMAPP + KONTROLLERA-KNAPP) ---
// Lägg dina pusselbilder i mappen "pussel/" (eller ändra sökvägen om de ligger bredvid HTML-filen)
const PUZZLE_IMAGES = [
  'pussel/bliss.jfif',
  'pussel/sjn.jpg',
  'pussel/crt-tv.jpg',
  'pussel/dh.jfif',
  'pussel/dhg.jfif',
  'pussel/lanbit_bg.jfif',
  'pussel/n64.jfif',
  'pussel/tåg.jpg',
  'pussel/gd.jpg',
  'pussel/crt3.jfif'
];

const gamePuzzleFolder = {
  id: 'puzzleFolder',
  command: 'Lägg pusslet komplett & tryck Kontrollera!',
  baseTime: 84, // Gott om tid att hinna se och byta bitarna
  cols: 3,
  rows: 3,
  // Överst i gamePuzzleFolder:
  mistakes: 0,
  maxMistakes: 3,
  pieces: [],      // pieces[slotIndex] = originalIndex (0 .. cols*rows-1)
  selectedSlot: -1,
  wrongSlots: [],
  wrongFlashT: 0,
  img: null,
  imgReady: false,
  imgName: 'bliss.jfif',
  board: { x: 165, y: 112, w: 690, h: 486 },
  btnCheck: { x: 895, y: 498, w: 280, h: 86 },
  defaultCursor: 'pointer',

  start() {
    // Svårighetsgrad styr antal bitar
    if (SETTINGS.difficulty === 'easy') {
      this.cols = 3; this.rows = 2; // 6 bitar
    } else if (SETTINGS.difficulty === 'hard') {
      this.cols = 4; this.rows = 3; // 12 bitar
    } else {
      this.cols = 3; this.rows = 3; // 9 bitar
    }
    this.mistakes = 0;
  this.maxMistakes = 3;

    this.selectedSlot = -1;
    this.wrongSlots = [];
    this.wrongFlashT = 0;

    // Slumpa bild från pusselmappen
    const chosenPath = PUZZLE_IMAGES[Math.floor(Math.random() * PUZZLE_IMAGES.length)];
    this.imgName = chosenPath.split('/').pop();
    this.imgReady = false;
    this.img = new Image();
    this.img.onload = () => { this.imgReady = true; };
    this.img.onerror = () => {
      // Fallback: testa i rotmappen (t.ex. "bliss.jfif") om "pussel/bliss.jfif" saknas
      if (this.img.src.includes('pussel/')) {
        this.img.onerror = () => { this.imgReady = false; };
        this.img.src = this.imgName;
      }
    };
    this.img.src = chosenPath;

    // Skapa och blanda bitarna (se till att det inte råkar vara löst från start!)
    const total = this.cols * this.rows;
    this.pieces = Array.from({ length: total }, (_, i) => i);
    for (let tries = 0; tries < 5; tries++) {
      for (let i = this.pieces.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [this.pieces[i], this.pieces[j]] = [this.pieces[j], this.pieces[i]];
      }
      if (!this.isSolved()) break;
    }
  },

  cleanup() {
    this.selectedSlot = -1;
    this.wrongSlots = [];
  },

  isSolved() {
    return this.pieces.every((origIdx, slotIdx) => origIdx === slotIdx);
  },

  getSlotAt(x, y) {
    const b = this.board;
    if (x < b.x || x > b.x + b.w || y < b.y || y > b.y + b.h) return -1;
    const c = Math.floor(((x - b.x) / b.w) * this.cols);
    const r = Math.floor(((y - b.y) / b.h) * this.rows);
    const idx = r * this.cols + c;
    return (idx >= 0 && idx < this.pieces.length) ? idx : -1;
  },

  checkPuzzle() {
    if (this.isSolved()) {
      playMicroOnce('ding-sound-effect_1.mp3', 0.92);
      resolveMicrogame(true, 'Pusslet komplett! Snyggt jobbat! 🧩✅');
      return;
    }

    this.mistakes++;
    this.wrongSlots = [];
    this.pieces.forEach((origIdx, slotIdx) => {
      if (origIdx !== slotIdx) this.wrongSlots.push(slotIdx);
    });
    this.wrongFlashT = 1.1;
    playMicroOnce('wrong.mp3', 0.85);
    if (typeof FX !== 'undefined') FX.shake(8, 0.2);

    if (this.mistakes >= this.maxMistakes) {
      playMicroOnce('downer_noise.mp3', 0.9);
      resolveMicrogame(false, `Game Over! Du gjorde ${this.mistakes}/${this.maxMistakes} fel på pusslet! 🧩❌`);
    }
  },

  update(dt) {
    if (this.wrongFlashT > 0) {
      this.wrongFlashT -= dt;
      if (this.wrongFlashT <= 0) this.wrongSlots = [];
    }
  },

  drawFallbackTile(ctx, origIdx, dx, dy, dw, dh) {
    // Reservbild om filen saknas i mappen (klassisk XP-kulle + nummer)
    const oc = origIdx % this.cols;
    const or = Math.floor(origIdx / this.cols);
    const grad = ctx.createLinearGradient(0, dy - or * dh, 0, dy - or * dh + this.board.h);
    grad.addColorStop(0, '#1e88e5');
    grad.addColorStop(0.55, '#90caf9');
    grad.addColorStop(0.56, '#43a047');
    grad.addColorStop(1, '#1b5e20');
    ctx.fillStyle = grad;
    ctx.fillRect(dx, dy, dw, dh);

    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(origIdx + 1), dx + dw / 2, dy + dh / 2);
  },

  draw(ctx) {
    // Bakgrund
    ctx.fillStyle = '#121826';
    ctx.fillRect(0, 0, W, H);

    const b = this.board;
    const tileW = b.w / this.cols;
    const tileH = b.h / this.rows;

    // Ram runt pusselbrädet
    ctx.fillStyle = '#0a0e17';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 6;
    ctx.fillRect(b.x - 8, b.y - 8, b.w + 16, b.h + 16);
    ctx.strokeRect(b.x - 8, b.y - 8, b.w + 16, b.h + 16);

    // Rita alla pusselbitar
    for (let slot = 0; slot < this.pieces.length; slot++) {
      const origIdx = this.pieces[slot];
      const sc = slot % this.cols;
      const sr = Math.floor(slot / this.cols);
      const dx = b.x + sc * tileW;
      const dy = b.y + sr * tileH;

      if (this.imgReady && this.img.naturalWidth > 0) {
        const oc = origIdx % this.cols;
        const or = Math.floor(origIdx / this.cols);
        const sw = this.img.naturalWidth / this.cols;
        const sh = this.img.naturalHeight / this.rows;
        ctx.drawImage(this.img, oc * sw, or * sh, sw, sh, dx, dy, tileW, tileH);
      } else {
        this.drawFallbackTile(ctx, origIdx, dx, dy, tileW, tileH);
      }

      // Vit rutnätslinje mellan bitarna
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 2;
      ctx.strokeRect(dx, dy, tileW, tileH);

      // Markering för vald bit
      if (slot === this.selectedSlot) {
        ctx.strokeStyle = '#ffeb3b';
        ctx.lineWidth = 6;
        ctx.strokeRect(dx + 3, dy + 3, tileW - 6, tileH - 6);
      }

      // Röd felmarkering om man tryckt Kontrollera med fel bitar
      if (this.wrongFlashT > 0 && this.wrongSlots.includes(slot)) {
        ctx.fillStyle = 'rgba(255, 23, 68, 0.35)';
        ctx.fillRect(dx, dy, tileW, tileH);
        ctx.strokeStyle = '#ff1744';
        ctx.lineWidth = 5;
        ctx.strokeRect(dx + 2, dy + 2, tileW - 4, tileH - 4);
      }
    }

    // Höger sidopanel: liten förhandsvisning + filnamn + Kontrollera-knapp
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3;
    ctx.fillRect(885, 112, 300, 355);
    ctx.strokeRect(885, 112, 300, 355);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Målbild (Facit)', 1035, 140);

    if (this.imgReady && this.img.naturalWidth > 0) {
      ctx.drawImage(this.img, 910, 162, 250, 176);
    } else {
      ctx.fillStyle = '#1e88e5';
      ctx.fillRect(910, 162, 250, 95);
      ctx.fillStyle = '#43a047';
      ctx.fillRect(910, 257, 250, 81);
    }
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(910, 162, 250, 176);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(this.imgName, 1035, 366);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '14px sans-serif';
    ctx.fillText('Klicka på 2 bitar', 1035, 405);
    ctx.fillText('för att byta plats!', 1035, 428);
    const crosses = '❌'.repeat(this.mistakes) + '⚪'.repeat(Math.max(0, this.maxMistakes - this.mistakes));
    ctx.fillStyle = this.mistakes >= 2 ? '#ff5252' : '#f8fafc';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(`Fel: ${crosses} (${this.mistakes}/${this.maxMistakes})`, 1035, 452);

    // Stor "KONTROLLERA"-knapp
    const btn = this.btnCheck;
    ctx.fillStyle = '#16a34a';
    ctx.strokeStyle = '#bbf7d0';
    ctx.lineWidth = 4;
    ctx.fillRect(btn.x, btn.y, btn.w, btn.h);
    ctx.strokeRect(btn.x, btn.y, btn.w, btn.h);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('✅ Kontrollera', btn.x + btn.w / 2, btn.y + btn.h / 2);
  },

  onMouseMove(x, y) {
    const btn = this.btnCheck;
    const overBtn = x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h;
    const overSlot = this.getSlotAt(x, y) !== -1;
    if (typeof CURSOR_MGR !== 'undefined') {
      CURSOR_MGR.set((overBtn || overSlot) ? 'pointer' : 'default');
    }
  },

  onMouseDown(x, y) {
    // 1. Klick på Kontrollera-knappen
    const btn = this.btnCheck;
    if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
      this.checkPuzzle();
      return;
    }

    // 2. Klick på pusselbit -> välj eller byt plats med tidigare vald bit
    const slot = this.getSlotAt(x, y);
    if (slot === -1) return;

    if (this.selectedSlot === -1) {
      this.selectedSlot = slot;
      SFX.click();
    } else if (this.selectedSlot === slot) {
      this.selectedSlot = -1;
      SFX.click();
    } else {
      // Byt plats på de två bitarna
      [this.pieces[this.selectedSlot], this.pieces[slot]] = [this.pieces[slot], this.pieces[this.selectedSlot]];
      this.selectedSlot = -1;
      this.wrongSlots = [];
      playMicroOnce('pling.mp3', 0.65);
    }
  }
};

// --- 101. KLASSISKA ARKADSPEL: FROGGER (VÄGEN + VATTNET, 3 GRODOR I MÅL, COURIER NEW) ---
const gameFrogger = {
  id: 'froggerArcade',
  noTimer: true, // Egen klassisk Frogger-timer per groda!
  command: 'FROGGER: Få alla 3 grodor i mål!',
  baseTime: 99,
  cellW: 64,
  cellH: 48,      // var 52 (lite kompaktare så allt får plats)
  offsetX: 160,
  offsetY: 122,   // var 82 (flyttar ner banan 40px)
  // Lägg till i toppen av gameFrogger:
  dying: false,
  dyingT: 0,
  dyingReason: '',
  dyingType: 'squash',
  blinkLifeIndex: -1,
  cols: 15,
  rows: 11,
  frog: { col: 7, row: 10, x: 0, y: 0, onLogSpeed: 0 },
  homes: [
    { col: 2,  filled: false },
    { col: 7,  filled: false },
    { col: 12, filled: false }
  ],
  lives: 3,
  frogsSaved: 0,
  timeLeft: 30.0,
  maxTime: 30.0,
  cars: [],
  logs: [],
  score: 0,
  flashMsg: '',
  flashT: 0,
  _kd: null,

  playFroggerSfx(name) {
    const fileMap = {
      hop: 'frogger_hop.mp3',
      squash: 'frogger_squash.mp3',
      plunk: 'frogger_plunk.mp3',
      home: 'frogger_home.mp3',
      win: 'frogger_win.mp3',
      fail: 'fail_arcade.mp3' // Spelas vid förlust av liv!
    };
    const file = fileMap[name];
    if (file && typeof playMicroOnce === 'function') {
      const a = new Audio(file);
      a.volume = Math.min(1, 0.88 * (typeof SETTINGS !== 'undefined' ? SETTINGS.volume : 0.85));
      a.play().catch(() => {
        // Enkel reserv-synth om filen saknas i mappen
        if (name === 'hop') tone(440, 'square', 0.06, 0.08 * SETTINGS.volume, 680);
        else if (name === 'fail') tone(220, 'sawtooth', 0.32, 0.14 * SETTINGS.volume, 95);
        else if (name === 'home') tone(660, 'square', 0.14, 0.1 * SETTINGS.volume, 990);
      });
    }
  },

  start() {
    const diffMult = SETTINGS.difficulty === 'hard' ? 1.32 : (SETTINGS.difficulty === 'easy' ? 0.78 : 1.0);

    this.lives = 3;
    this.frogsSaved = 0;
    this.score = 0;
    this.maxTime = SETTINGS.difficulty === 'hard' ? 24 : 32;
    this.timeLeft = this.maxTime;
    this.flashMsg = '';
    this.flashT = 0;

    this.homes = [
      { col: 2,  filled: false },
      { col: 7,  filled: false },
      { col: 12, filled: false }
    ];

    this.resetFrog();

    // Bilar på vägen (rader 6..9)
    this.cars = [
      // Rad 9 (nedersta filen, höger -> vänster)
      { row: 9, x: 120, w: 68, speed: -140 * diffMult, color: '#ffeb3b', label: '🚗' },
      { row: 9, x: 460, w: 68, speed: -140 * diffMult, color: '#ffeb3b', label: '🚗' },
      { row: 9, x: 760, w: 68, speed: -140 * diffMult, color: '#ffeb3b', label: '🚗' },
      // Rad 8 (vänster -> höger)
      { row: 8, x: 200, w: 98, speed: 175 * diffMult, color: '#ff5252', label: '🚚' },
      { row: 8, x: 620, w: 98, speed: 175 * diffMult, color: '#ff5252', label: '🚚' },
      // Rad 7 (höger -> vänster, snabb!)
      { row: 7, x: 100, w: 62, speed: -220 * diffMult, color: '#00e5ff', label: '🏎️' },
      { row: 7, x: 520, w: 62, speed: -220 * diffMult, color: '#00e5ff', label: '🏎️' },
      // Rad 6 (vänster -> höger)
      { row: 6, x: 80,  w: 112, speed: 130 * diffMult, color: '#ffffff', label: '🚌' },
      { row: 6, x: 500, w: 112, speed: 130 * diffMult, color: '#ffffff', label: '🚌' }
    ];

    // Stockar & sköldpaddor i vattnet (rader 1..4)
    this.logs = [
      // Rad 4 (sköldpaddor, höger -> vänster)
      { row: 4, x: 120, w: 130, speed: -95 * diffMult, type: 'turtle' },
      { row: 4, x: 450, w: 130, speed: -95 * diffMult, type: 'turtle' },
      { row: 4, x: 780, w: 130, speed: -95 * diffMult, type: 'turtle' },
      // Rad 3 (långa stockar, vänster -> höger)
      { row: 3, x: 80,  w: 185, speed: 115 * diffMult, type: 'log' },
      { row: 3, x: 430, w: 185, speed: 115 * diffMult, type: 'log' },
      { row: 3, x: 770, w: 185, speed: 115 * diffMult, type: 'log' },
      // Rad 2 (korta stockar, höger -> vänster)
      { row: 2, x: 150, w: 145, speed: -125 * diffMult, type: 'log' },
      { row: 2, x: 500, w: 145, speed: -125 * diffMult, type: 'log' },
      { row: 2, x: 820, w: 145, speed: -125 * diffMult, type: 'log' },
      // Rad 1 (sköldpaddor/stockar, vänster -> höger)
      { row: 1, x: 100, w: 160, speed: 105 * diffMult, type: 'turtle' },
      { row: 1, x: 460, w: 160, speed: 105 * diffMult, type: 'turtle' },
      { row: 1, x: 800, w: 160, speed: 105 * diffMult, type: 'turtle' }
    ];

    this._kd = (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) {
        e.preventDefault();
      }
      this.handleMove(e.code);
    };
    window.addEventListener('keydown', this._kd);
    playMicroLoop('frogger_music.mp3', 0.65);
  },

  cleanup() {
    if (typeof stopMicroAudio === 'function') stopMicroAudio();
    if (this._kd) window.removeEventListener('keydown', this._kd);
    if (typeof startJukebox === 'function') startJukebox();
  },

  resetFrog() {
    this.frog.col = 7;
    this.frog.row = 10;
    this.frog.x = this.frog.col * this.cellW + this.cellW / 2;
    this.frog.y = this.frog.row * this.cellH + this.cellH / 2;
    this.frog.onLogSpeed = 0;
    this.timeLeft = this.maxTime;
    if (this.lives > 0 && this.frogsSaved < 3 && typeof playMicroLoop === 'function') {
    playMicroLoop('frogger_music.mp3', 0.65);
  }
  },

  handleMove(code) {
    if (this.lives <= 0 || this.frogsSaved >= 3) return;
    let dCol = 0, dRow = 0;
    if (code === 'ArrowUp' || code === 'KeyW') dRow = -1;
    else if (code === 'ArrowDown' || code === 'KeyS') dRow = 1;
    else if (code === 'ArrowLeft' || code === 'KeyA') dCol = -1;
    else if (code === 'ArrowRight' || code === 'KeyD') dCol = 1;
    else return;

    const boardW = this.cols * this.cellW;
    const nextX = this.frog.x + dCol * this.cellW;
    const nextRow = this.frog.row + dRow;

    if (nextRow < 0 || nextRow >= this.rows) return;
    if (nextX < this.cellW / 2 || nextX > boardW - this.cellW / 2) return;

    this.frog.x = nextX;
    this.frog.row = nextRow;
    this.frog.y = nextRow * this.cellH + this.cellH / 2;
    this.playFroggerSfx('hop');
    if (dRow === -1) this.score += 10;

    // Kolla om grodan hoppade in i målraden (rad 0)
    if (this.frog.row === 0) {
      let landedHome = false;
      for (const h of this.homes) {
        const hx = h.col * this.cellW + this.cellW / 2;
        if (!h.filled && Math.abs(this.frog.x - hx) <= this.cellW * 0.65) {
          h.filled = true;
          this.frogsSaved++;
          this.score += 200;
          landedHome = true;

          if (this.frogsSaved >= 3) {
            this.playFroggerSfx('win');
            resolveMicrogame(true, `ALLA 3 GRODOR I MÅL! POÄNG: ${this.score} 🐸🏆`);
          } else {
            this.playFroggerSfx('home');
            this.flashMsg = `GRODA ${this.frogsSaved}/3 I MÅL!`;
            this.flashT = 1.0;
            this.resetFrog();
          }
          break;
        }
      }
      if (!landedHome) {
        this.loseLife('plunk', 'MISSADE BOET!');
      }
    }
  },

  loseLife(type, msg) {
    if (this.dying) return;
    if (typeof stopMicroAudio === 'function') stopMicroAudio();
    this.dying = true;
    this.dyingT = 0.9; // Tid som grodan blinkar i HUD:en innan livet dras!
    this.dyingType = type;
    this.dyingReason = msg;
    this.blinkLifeIndex = this.lives - 1; // Blinka den sista levande grodan i HUD:en

    this.flashMsg = msg;
    this.flashT = 0.95;

    // Spela både träffljud (t.ex. plums/squash) och fail_arcade.mp3!
    this.playFroggerSfx(type);
    this.playFroggerSfx('fail');
    if (typeof FX !== 'undefined') FX.shake(10, 0.25);
  },

  update(dt) {
    if (this.lives <= 0 || this.frogsSaved >= 3) return;
    if (this.flashT > 0) this.flashT -= dt;

    // Under blinkningen före livförlust: pausa trafik & timer tills livet dras
    if (this.dying) {
      this.dyingT -= dt;
      if (this.dyingT <= 0) {
        this.dying = false;
        this.blinkLifeIndex = -1;
        this.lives--;
        if (this.lives <= 0) {
          resolveMicrogame(false, `GAME OVER! ${this.dyingReason} (${this.frogsSaved}/3 grodor i mål) 🐸💥`);
        } else {
          this.resetFrog();
        }
      }
      return;
    }

    const boardW = this.cols * this.cellW;

    // 0. Egen Frogger-timer per groda
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.loseLife('squash', 'TIDEN TOG SLUT!');
      return;
    }

    // 1. Uppdatera bilar på vägen (rader 6..9) & kolla krock!
    for (const c of this.cars) {
      c.x += c.speed * dt;
      if (c.speed > 0 && c.x > boardW + 40) c.x = -c.w - 40;
      if (c.speed < 0 && c.x < -c.w - 40) c.x = boardW + 40;

      if (this.frog.row === c.row) {
        // Lite snällare hitbox (marginal på 10 px)
        if (this.frog.x + 12 >= c.x && this.frog.x - 12 <= c.x + c.w) {
          this.loseLife('squash', 'KÖRD ÖVER AV EN BIL!');
          return;
        }
      }
    }

    // 2. Uppdatera stockar & sköldpaddor i vattnet (rader 1..4)
    let onPlatform = false;
    for (const lg of this.logs) {
      lg.x += lg.speed * dt;
      if (lg.speed > 0 && lg.x > boardW + 40) lg.x = -lg.w - 40;
      if (lg.speed < 0 && lg.x < -lg.w - 40) lg.x = boardW + 40;

      if (this.frog.row === lg.row) {
        if (this.frog.x >= lg.x - 8 && this.frog.x <= lg.x + lg.w + 8) {
          onPlatform = true;
          this.frog.x += lg.speed * dt;
        }
      }
    }

    // Drunkna om grodan är i vattnet (rader 1..4) utan stock/sköldpadda!
    if (this.frog.row >= 1 && this.frog.row <= 4) {
      if (!onPlatform || this.frog.x < 10 || this.frog.x > boardW - 10) {
        this.loseLife('plunk', 'PLUMS! I VATTNET!');
      }
    }
  },

  draw(ctx) {
    // Svart klassisk arkadbakgrund
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);

    const ox = this.offsetX;
    const oy = this.offsetY;
    const bw = this.cols * this.cellW;
    const bh = this.rows * this.cellH;

    // 1. Spelplan: Vatten (rader 0..4), Mitt-trottoar (rad 5), Väg (rader 6..9), Start-trottoar (rad 10)
    // Vatten
    const isNight = typeof TIME_OF_DAY !== 'undefined' && TIME_OF_DAY.isNight();

    // 1. Vatten (mörkare på natten)
    ctx.fillStyle = isNight ? '#000038' : '#00008b';
    ctx.fillRect(ox, oy, bw, this.cellH * 5);

    // Övre gräskant (rad 0) med 3 mål-gluggar
    ctx.fillStyle = '#00a800';
    ctx.fillRect(ox, oy, bw, this.cellH);
    this.homes.forEach(h => {
      const hx = ox + h.col * this.cellW;
      ctx.fillStyle = '#000055';
      ctx.fillRect(hx - 6, oy + 6, this.cellW + 12, this.cellH - 6);
      if (h.filled) {
        ctx.font = '34px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🐸', hx + this.cellW / 2, oy + this.cellH / 2 + 2);
      }
    });

    // Mitt-trottoar (säker zon)
    ctx.fillStyle = '#6a1b9a';
    ctx.fillRect(ox, oy + 5 * this.cellH, bw, this.cellH);

    // Vägen
    ctx.fillStyle = '#111111';
    ctx.fillRect(ox, oy + 6 * this.cellH, bw, this.cellH * 4);
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 2;
    ctx.setLineDash([20, 18]);
    for (let r = 7; r <= 9; r++) {
      ctx.beginPath();
      ctx.moveTo(ox, oy + r * this.cellH);
      ctx.lineTo(ox + bw, oy + r * this.cellH);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Start-trottoar
    ctx.fillStyle = '#6a1b9a';
    ctx.fillRect(ox, oy + 10 * this.cellH, bw, this.cellH);

    // 2. Rita stockar & sköldpaddor
    this.logs.forEach(lg => {
      const ly = oy + lg.row * this.cellH + 8;
      if (lg.type === 'log') {
        ctx.fillStyle = '#8d5524';
        ctx.strokeStyle = '#5c3317';
        ctx.lineWidth = 3;
        ctx.fillRect(ox + lg.x, ly, lg.w, this.cellH - 16);
        ctx.strokeRect(ox + lg.x, ly, lg.w, this.cellH - 16);
      } else {
        // Sköldpaddor i rad
        const count = Math.floor(lg.w / 42);
        for (let t = 0; t < count; t++) {
          ctx.fillStyle = '#c62828';
          ctx.strokeStyle = '#ff8a80';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(ox + lg.x + 22 + t * 42, ly + (this.cellH - 16) / 2, 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
    });

    // 3. Rita bilar
    this.cars.forEach(c => {
      const cy = oy + c.row * this.cellH + 8;
      ctx.fillStyle = c.color;
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 2;
      ctx.fillRect(ox + c.x, cy, c.w, this.cellH - 16);
      ctx.strokeRect(ox + c.x, cy, c.w, this.cellH - 16);

      if (isNight) {
        // Strålkastarljus framåt i körriktningen
        ctx.fillStyle = 'rgba(255, 255, 160, 0.35)';
        const beamX = c.speed > 0 ? ox + c.x + c.w : ox + c.x - 42;
        ctx.fillRect(beamX, cy + 4, 42, this.cellH - 24);
      }
    });

    // 4. Rita spelarens groda
    ctx.font = '34px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🐸', ox + this.frog.x, oy + this.frog.y + 1);

    // 5. Klassisk ram runt arkadskärmen
    ctx.strokeStyle = '#00ff00';
    ctx.lineWidth = 4;
    ctx.strokeRect(ox, oy, bw, bh);

    // 6. HUD I COURIER NEW (flyttad ner till y = 92 så den inte täcks av #hud!)
    ctx.font = 'bold 22px "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#00ff00';
    ctx.fillText(`FROGGER // SCORE: ${String(this.score).padStart(5, '0')}`, ox, 92);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffff00';
    ctx.fillText(`MÅL: ${this.frogsSaved}/3`, W / 2 + 40, 92);

    // HUD: Blinkande grodor för liv
    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ff5252';
    ctx.fillText('LIV:', ox + bw - 108, 92);

    const blinkOn = Math.floor(performance.now() / 75) % 2 === 0;
    for (let i = 0; i < 3; i++) {
      const gx = ox + bw - 82 + i * 32;
      const gy = 92;
      if (i >= this.lives) continue;
      if (this.dying && i === this.blinkLifeIndex && !blinkOn) continue;

      ctx.save();
      ctx.font = '24px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🐸', gx, gy);
      ctx.restore();
    }

    // Timer-mätare nere till höger i Courier New
    const barW = 280;
    const barX = ox + bw - barW;
    const barY = oy + bh + 18;
    const pct = Math.max(0, this.timeLeft / this.maxTime);

    ctx.fillStyle = '#222222';
    ctx.fillRect(barX, barY, barW, 22);
    ctx.fillStyle = pct < 0.28 ? '#ff1744' : '#00ff00';
    ctx.fillRect(barX, barY, barW * pct, 22);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(barX, barY, barW, 22);

    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.fillStyle = '#ffff00';
    ctx.textAlign = 'right';
    ctx.fillText(`TIME ${Math.ceil(this.timeLeft)}s`, barX - 16, barY + 11);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('STYR: WASD / PILAR', ox, barY + 11);

    // Kort meddelande vid livförlust / groda i mål
    if (this.flashT > 0 && this.flashMsg) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
      ctx.fillRect(W / 2 - 210, H / 2 - 34, 420, 68);
      ctx.strokeStyle = '#ffff00';
      ctx.lineWidth = 3;
      ctx.strokeRect(W / 2 - 210, H / 2 - 34, 420, 68);
      ctx.fillStyle = '#ffff00';
      ctx.font = 'bold 24px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(this.flashMsg, W / 2, H / 2 + 1);
    }
  }
};

/* === NYTT MIKROSPEL: HISS ELLER TRAPPOR (TÄVLA NER TILL VÅNING 0) === */
const gameElevatorVsStairs = {
  id: 'elevatorVsStairs',
  baseTime: 9.0,
  TXT: {
    sv: {
      command: 'FÖRST NER TILL VÅNING 0!',
      chooseElev: '1: HISS (Lugn men kan stanna)',
      chooseStairs: '2: TRAPPOR (Snabb, passa staminan!)',
      you: 'DU',
      rival: 'RIVAL',
      stamina: 'STAMINA',
      floor: 'VÅNING',
      mashHint: 'HAMRA SPACE / KLICKA!',
      win: 'DU KOM NER FÖRST!',
      loseRival: 'RIVALEN VANN!',
      loseStamina: 'SLUT PÅ STAMINA!'
    },
    en: {
      command: 'FIRST DOWN TO FLOOR 0!',
      chooseElev: '1: ELEVATOR (Safe, might stop)',
      chooseStairs: '2: STAIRS (Fast, watch stamina!)',
      you: 'YOU',
      rival: 'RIVAL',
      stamina: 'STAMINA',
      floor: 'FLOOR',
      mashHint: 'MASH SPACE / CLICK!',
      win: 'YOU ARRIVED FIRST!',
      loseRival: 'RIVAL WON!',
      loseStamina: 'OUT OF STAMINA!'
    }
  },
  t() {
    const lang = (typeof SETTINGS !== 'undefined' && SETTINGS.lang === 'en') || document.documentElement.lang === 'en' ? 'en' : 'sv';
    return this.TXT[lang];
  },
  get command() { return this.t().command; },

  start() {
    this.choice = null; // 'elevator' | 'stairs'
    this.startFloor = 8;
    this.youFloor = 8;
    this.rivalFloor = 8;
    this.rivalChoice = Math.random() < 0.5 ? 'elevator' : 'stairs';
    this.stamina = 100;
    this.elevStopTimer = 0;
  },

  choose(mode) {
    if (this.choice) return;
    this.choice = mode;
    if (typeof SFX !== 'undefined') SFX.click();
  },

  pushAction() {
    if (!this.choice) return;
    if (this.choice === 'stairs') {
      this.youFloor = Math.max(0, this.youFloor - 0.38);
      this.stamina = Math.max(0, this.stamina - 10);
      if (this.stamina <= 0) {
        if (typeof playMicroOnce === 'function') playMicroOnce('oof.mp3', 0.9);
        resolveMicrogame(false, this.t().loseStamina); 
        return;
      }
    } else {
      // Hiss: klicka för att snabba på lite
      this.youFloor = Math.max(0, this.youFloor - 0.14);
    }
    if (this.youFloor <= 0) resolveMicrogame(true, this.t().win);
  },

  onKeyDown(e) {
    if (!this.choice) {
      if (e.key === '1') this.choose('elevator');
      if (e.key === '2') this.choose('stairs');
      return;
    }
    if (e.code === 'Space' || e.key === 'ArrowDown' || e.key.toLowerCase() === 's') {
      this.pushAction();
    }
  },

  onMouseDown(x, y) {
    if (!this.choice) {
      if (x < W / 2) this.choose('elevator');
      else this.choose('stairs');
      return;
    }
    this.pushAction();
  },

  update(dt) {
    if (!this.choice) return;

    // Rivalens rörelse
    const rivalSpeed = this.rivalChoice === 'stairs' ? 1.15 : 0.95;
    this.rivalFloor = Math.max(0, this.rivalFloor - rivalSpeed * dt);
    if (this.rivalFloor <= 0) {
      if (typeof playMicroOnce === 'function') playMicroOnce('dk_lose.mp3', 0.9);
      resolveMicrogame(false, this.t().loseRival);
      return;
    }

    // Din rörelse
    if (this.choice === 'elevator') {
      if (this.elevStopTimer > 0) {
        this.elevStopTimer -= dt;
      } else {
        this.youFloor = Math.max(0, this.youFloor - 1.05 * dt);
        if (Math.random() < 0.012 && this.youFloor > 1.5 && this.youFloor < 6.5) {
          this.elevStopTimer = 0.75;
        }
      }
      if (this.youFloor <= 0) resolveMicrogame(true, this.t().win);
    } else {
      // Stamina återhämtar sig lite när du inte hamrar
      this.stamina = Math.min(100, this.stamina + 26 * dt);
    }
  },

  draw(ctx) {
    const tr = this.t();
    ctx.fillStyle = '#1e1b2e';
    ctx.fillRect(0, 0, W, H);

    if (!this.choice) {
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(100, 180, W / 2 - 130, 340);
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(W / 2 + 30, 180, W / 2 - 130, 340);

      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.font = 'bold 30px sans-serif';
      ctx.fillText(`🛗 ${tr.chooseElev}`, 100 + (W / 2 - 130) / 2, 360);
      ctx.fillText(`🏃 ${tr.chooseStairs}`, W / 2 + 30 + (W / 2 - 130) / 2, 360);
      return;
    }

    // Rita två schakt: DU (vänster) och RIVAL (höger)
    const drawShaft = (x, label, floorVal, color) => {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x, 120, 180, 480);
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 4;
      ctx.strokeRect(x, 120, 180, 480);

      const yPos = 150 + (1 - floorVal / this.startFloor) * 410;
      ctx.fillStyle = color;
      ctx.fillRect(x + 30, yPos, 120, 42);

      ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText(label, x + 90, 100);
      ctx.font = 'bold 20px monospace';
      ctx.fillText(`${tr.floor} ${Math.ceil(floorVal)}`, x + 90, yPos + 28);
    };

    drawShaft(320, tr.you, this.youFloor, '#39ff14');
    drawShaft(780, `${tr.rival} (${this.rivalChoice === 'stairs' ? '🏃' : '🛗'})`, this.rivalFloor, '#ff5252');

    if (this.choice === 'stairs') {
      // Stamina-mätare
      ctx.fillStyle = '#111';
      ctx.fillRect(W / 2 - 160, 625, 320, 32);
      ctx.fillStyle = this.stamina < 30 ? '#ff1744' : '#ffca28';
      ctx.fillRect(W / 2 - 160, 625, (this.stamina / 100) * 320, 32);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
      ctx.strokeRect(W / 2 - 160, 625, 320, 32);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 18px sans-serif';
      ctx.fillText(`${tr.stamina}: ${Math.round(this.stamina)}%`, W / 2, 612);
    }

    ctx.fillStyle = '#ffeb3b';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(tr.mashHint, W / 2, 680);
  }
};

/* === NYTT MIKROSPEL: CRASH BANDICOOT — STENBUMLINGSJAKT (30 SEK) === */
const gameCrashBoulder = {
  id: 'crashBoulder',
  noTimer: true, // Egen 30-sekunderstimer för hela banan
  command: 'SPRING FRÅN STENBUMLINGEN!',
  baseTime: 99,
  duration: 30.0,
  timeLeft: 30.0,
  lives: 3,
  hasMask: false,
  invulnT: 0,
  boulderDist: 210, // Avstånd bakom Crash (0 = tillplattad!)
  boulderAngle: 0,
  roadOffset: 0,
  // Crash position: 3 filer i djupled eller fri sidled (lane 0..2)
  player: { x: 420, y: 470, vy: 0, grounded: true, spinT: 0, lane: 1 },
  items: [], // TNT, Nitro, Fiender, Aku Aku, Gropar
  spawnT: 0.7,
  keys: {},
  _kd: null,
  _ku: null,

  start() {
    this.timeLeft = this.duration;
    this.lives = 3;
    this.hasMask = false;
    this.invulnT = 0;
    this.boulderDist = 220;
    this.boulderAngle = 0;
    this.roadOffset = 0;
    this.spawnT = 0.65;
    this.items = [];
    this.keys = {};
    this.player = { x: 420, y: 470, vy: 0, grounded: true, spinT: 0, lane: 1 };

    this._kd = (e) => {
      this.keys[e.code] = true;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (e.code === 'Space' || e.code === 'KeyW' || e.code === 'ArrowUp') {
        if (this.player.grounded) {
          this.player.vy = -650;
          this.player.grounded = false;
          playMicroOnce('cartoon-boing_7vRWDIc.mp3', 0.6);
        }
      } else if (e.code === 'KeyX' || e.code === 'ShiftLeft' || e.code === 'KeyE') {
        // Snurr-attack för att slå bort fiender
        this.player.spinT = 0.35;
        playMicroOnce('hit.mp3', 0.45);
      }
    };
    this._ku = (e) => { this.keys[e.code] = false; };
    window.addEventListener('keydown', this._kd);
    window.addEventListener('keyup', this._ku);

    // Lägg din egen mp3-fil som "crash_boulder.mp3" i spelets mapp
    playMicroLoop('un_bearable.mp3', 0.7);
  },

  cleanup() {
    stopMicroAudio();
    if (this._kd) window.removeEventListener('keydown', this._kd);
    if (this._ku) window.removeEventListener('keyup', this._ku);
  },

  loseCrashLife(reason) {
    if (this.invulnT > 0) return;

    // Om Crash har en Aku Aku-mask tar masken smällen!
    if (this.hasMask) {
      this.hasMask = false;
      this.invulnT = 1.4;
      playMicroOnce('sonic-rings-drop.mp3', 0.85);
      if (typeof FX !== 'undefined') FX.shake(10, 0.25);
      return;
    }

    this.lives--;
    this.invulnT = 1.5;
    this.boulderDist = Math.max(95, this.boulderDist); // Ge lite andrum efter träff
    playMicroOnce('crash_woah.mp3', 0.92);
    if (typeof FX !== 'undefined') FX.shake(14, 0.3);

    if (this.lives <= 0) {
      stopMicroAudio();
      playMicroOnce('downer_noise.mp3', 0.9);
      resolveMicrogame(false, `${reason} (0/3 CRASH-LIV KVAR)`);
    }
  },

  spawnObstacle() {
    const r = Math.random();
    const x = W + 90;
    if (r < 0.22) {
      // TNT-låda (nedräkning 3-2-1 om man nuddar den!)
      this.items.push({ type: 'tnt', x, y: 470, w: 58, h: 58, fuse: 0, armed: false });
    } else if (r < 0.42) {
      // Nitrolåda (exploderar direkt!)
      this.items.push({ type: 'nitro', x, y: 470, w: 58, h: 58 });
    } else if (r < 0.68) {
      // Fiende (krabba / sköldpadda)
      this.items.push({ type: 'enemy', x, y: 474, w: 54, h: 48, alive: true });
    } else if (r < 0.84 && !this.hasMask) {
      // Aku Aku-mask (ger 1 extra skydd!)
      this.items.push({ type: 'mask', x, y: 375, w: 48, h: 48, taken: false });
    } else {
      // Vanlig trälåda med Wumpa-bonus (hoppa på eller spring igenom)
      this.items.push({ type: 'crate', x, y: 470, w: 52, h: 52, broken: false });
    }
  },

  update(dt) {
    if (this.lives <= 0) return;

    // 1. 30-sekunderstimer
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      stopMicroAudio();
      playMicroOnce('08 - 0019 - Yippee.wav', 0.95);
      resolveMicrogame(true, 'UNDKOM STENBUMLINGEN! 30 SEK KLARADE!');
      return;
    }

    if (this.invulnT > 0) this.invulnT -= dt;

    const p = this.player;
    if (p.spinT > 0) p.spinT -= dt;

    // Hastighet & stenbumlingens avstånd
    const baseSpeed = 430 * (0.85 + (Number(speedMult) || 1) * 0.15);
    const holdingRight = this.keys['ArrowRight'] || this.keys['KeyD'];
    const holdingLeft  = this.keys['ArrowLeft']  || this.keys['KeyA'];

    const speedBoost = holdingRight ? 115 : (holdingLeft ? -110 : 0);
    const scrollSpeed = Math.max(250, baseSpeed + speedBoost);
    this.roadOffset = (this.roadOffset + scrollSpeed * dt) % 80;
    this.boulderAngle += (scrollSpeed / 70) * dt;

    // Stenbumlingen kryper närmare om du bromsar, dras isär lite om du sprintar!
    if (holdingLeft) this.boulderDist -= 88 * dt;
    else if (holdingRight) this.boulderDist += 38 * dt;
    else this.boulderDist -= 18 * dt;
    this.boulderDist = Math.max(0, Math.min(260, this.boulderDist));

    if (this.boulderDist <= 18) {
      this.boulderDist = 140;
      playMicroOnce('thwomp.wav', 0.95);
      this.loseCrashLife('TILLPLATTAD AV STENBUMLINGEN!');
      if (this.lives <= 0) return;
    }

    // Hoppfysik för Crash
    p.vy += 1750 * dt;
    p.y += p.vy * dt;
    if (p.y >= 470) {
      p.y = 470;
      p.vy = 0;
      p.grounded = true;
    }

    // Spawna hinder & lådor
    this.spawnT -= dt;
    if (this.spawnT <= 0) {
      this.spawnObstacle();
      this.spawnT = Math.max(0.68, 1.15 - (this.duration - this.timeLeft) * 0.012);
    }

    // Uppdatera & kolla kollision med lådor/fiender/mask
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      it.x -= scrollSpeed * dt;

      if (it.type === 'tnt' && it.armed) {
        it.fuse -= dt;
        if (it.fuse <= 0) {
          playMicroOnce('explosion.mp3', 0.85);
          if (Math.abs(it.x - p.x) < 110) {
            this.loseCrashLife('TNT SPRÄNGDES!');
          }
          this.items.splice(i, 1);
          continue;
        }
      }

      if (it.x < -120 || it.taken || it.broken || (it.type === 'enemy' && !it.alive)) {
        if (it.x < -120 || it.taken || it.broken || (it.type === 'enemy' && !it.alive)) {
          this.items.splice(i, 1);
        }
        continue;
      }

      const hit = Math.abs(it.x - p.x) < 42 && Math.abs(it.y - p.y) < 44;
      if (!hit) continue;

      if (it.type === 'mask') {
        it.taken = true;
        this.hasMask = true;
        playMicroOnce('magic.mp3', 0.85);
      } else if (it.type === 'crate') {
        it.broken = true;
        playMicroOnce('hit.mp3', 0.55);
      } else if (it.type === 'nitro') {
        this.items.splice(i, 1);
        playMicroOnce('explosion.mp3', 0.9);
        this.loseCrashLife('DU KROCKADE MED NITROLÅDA!');
      } else if (it.type === 'tnt') {
        if (!it.armed) {
          it.armed = true;
          it.fuse = 1.6;
          playMicroOnce('beep.mp3', 0.75);
        }
      } else if (it.type === 'enemy') {
        if (p.spinT > 0 || (p.vy > 0 && p.y < it.y - 10)) {
          it.alive = false;
          if (p.vy > 0) p.vy = -420;
          playMicroOnce('hit.mp3', 0.8);
        } else {
          this.loseCrashLife('TRÄFFAD AV EN FIENDE!');
        }
      }
    }
  },

  draw(ctx) {
    // Djungelbakgrund (med dag/natt-känsla)
    const isNight = typeof TIME_OF_DAY !== 'undefined' && TIME_OF_DAY.isNight();
    ctx.fillStyle = isNight ? '#0d1b2a' : '#1b4332';
    ctx.fillRect(0, 0, W, H);

    // Träd & palmer i bakgrunden
    ctx.font = '96px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let tx = -40; tx < W + 120; tx += 220) {
      ctx.fillText('🌴', ((tx - this.roadOffset * 1.4) % (W + 220) + (W + 220)) % (W + 220) - 80, 390);
    }

    // Jordväg
    ctx.fillStyle = '#6d4c41';
    ctx.fillRect(0, 495, W, H - 495);
    ctx.fillStyle = '#4e342e';
    ctx.fillRect(0, 495, W, 14);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    for (let rx = -80; rx < W + 80; rx += 80) {
      ctx.fillRect(rx - this.roadOffset, 540, 40, 8);
    }

    // Rita lådor, fiender & Aku Aku-mask
    for (const it of this.items) {
      if (it.type === 'tnt') {
        ctx.fillStyle = it.armed ? '#ff1744' : '#c62828';
        ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
        ctx.fillRect(it.x - 28, it.y - 28, 56, 56);
        ctx.strokeRect(it.x - 28, it.y - 28, 56, 56);
        ctx.fillStyle = '#fff'; ctx.font = 'bold 18px sans-serif';
        ctx.fillText(it.armed ? Math.ceil(it.fuse * 2) : 'TNT', it.x, it.y + 1);
      } else if (it.type === 'nitro') {
        ctx.fillStyle = '#00e676';
        ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
        ctx.fillRect(it.x - 28, it.y - 28, 56, 56);
        ctx.strokeRect(it.x - 28, it.y - 28, 56, 56);
        ctx.fillStyle = '#000'; ctx.font = 'bold 14px sans-serif';
        ctx.fillText('NITRO', it.x, it.y + 1);
      } else if (it.type === 'crate') {
        ctx.fillStyle = '#d4a373';
        ctx.strokeStyle = '#5c3317'; ctx.lineWidth = 4;
        ctx.fillRect(it.x - 26, it.y - 26, 52, 52);
        ctx.strokeRect(it.x - 26, it.y - 26, 52, 52);
        ctx.fillStyle = '#ffeb3b'; ctx.font = 'bold 20px sans-serif';
        ctx.fillText('🍎', it.x, it.y + 2);
      } else if (it.type === 'enemy') {
        ctx.font = '46px sans-serif';
        ctx.fillText('🦀', it.x, it.y + 2);
      } else if (it.type === 'mask') {
        ctx.font = '44px sans-serif';
        ctx.fillText('🎭', it.x, it.y + Math.sin(performance.now() / 150) * 6);
      }
    }

    // Rita den enorma stenbumlingen bakom Crash
    const bx = this.player.x - this.boulderDist;
    const by = 408;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(this.boulderAngle);
    ctx.fillStyle = '#7f8c8d';
    ctx.strokeStyle = '#2c3e50';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, 0, 92, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#5d6d7e';
    ctx.beginPath(); ctx.arc(-28, -22, 18, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(32, 18, 22, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Rita Crash (blinkar kort efter träff)
    const blink = this.invulnT > 0 && Math.floor(performance.now() / 80) % 2 === 0;
    if (!blink) {
      ctx.save();
      ctx.translate(this.player.x, this.player.y);
      if (this.player.spinT > 0) ctx.scale(Math.sin(performance.now() / 25) * 1.15, 1);
      ctx.font = '56px sans-serif';
      ctx.fillText('🦊', 0, -4);
      ctx.restore();
    }

    // Aku Aku-mask svävande bredvid Crash om aktiv!
    if (this.hasMask) {
      ctx.font = '38px sans-serif';
      ctx.fillText('🎭', this.player.x - 42, this.player.y - 38 + Math.sin(performance.now() / 140) * 6);
    }

    // HUD: Crash-liv, Maskstatus & 30-sekundersmätare
    ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
    ctx.strokeStyle = '#ffca28'; ctx.lineWidth = 3;
    ctx.fillRect(34, 72, 260, 56); ctx.strokeRect(34, 72, 260, 56);
    ctx.fillStyle = '#ffeb3b'; ctx.font = 'bold 22px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(`LIV: ${'🦊'.repeat(this.lives)}`, 52, 100);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
    ctx.fillRect(W - 314, 72, 280, 56); ctx.strokeRect(W - 314, 72, 280, 56);
    ctx.fillStyle = '#39ff14'; ctx.font = 'bold 22px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(`KVAR: ${this.timeLeft.toFixed(1)}s / 30s`, W - 174, 100);

    ctx.fillStyle = '#fff'; ctx.font = '20px Bangers';
    ctx.fillText('SPACE/W = HOPPA  |  X/SHIFT = SNURRA BORT FIENDER  |  A/D = FART', W / 2, H - 24);
  }
};

/* === NYTT MIKROSPEL: BALANSERA BOMBERNA (JÄMN VIKT PÅ 2 PLATTFORMAR) === */
const smallBombImg = new Image();
smallBombImg.src = 'bomb.jfif';

const bigBombImg = new Image();
bigBombImg.src = 'big_bomb.jfif';

const gameBombBalance = {
  id: 'bombBalance',
  command: 'BALANSERA BOMBERNA (JÄMN VIKT)!',
  baseTime: 11.5,
  defaultCursor: 'grab',
  bombs: [],
  draggingBomb: null,
  dragOffsetX: 0,
  dragOffsetY: 0,
  cpuTimer: 2.2,
  cpuFlashT: 0,
  cpuMsg: '',
  exploded: false,
  leftTilt: 0,
  rightTilt: 0,

  start() {
    this.exploded = false;
    this.draggingBomb = null;
    this.cpuTimer = 2.0 + Math.random() * 1.4;
    this.cpuFlashT = 0;
    this.cpuMsg = '';
    this.bombs = [];

    // Skapa en jämn totalvikt så det alltid går att lösa (t.ex. 2 stora = 6 kg + 4 små = 4 kg => 10 kg totalt, 5 kg per sida)
    const bigCount = 2;
    const smallCount = SETTINGS.difficulty === 'hard' ? 6 : 4;

    let idCounter = 1;
    for (let i = 0; i < bigCount; i++) {
      this.bombs.push({
        id: idCounter++,
        size: 'big',
        weight: 3,
        r: 44,
        side: i === 0 ? 'left' : (Math.random() < 0.75 ? 'left' : 'right'),
        x: 0, y: 0
      });
    }
    for (let i = 0; i < smallCount; i++) {
      this.bombs.push({
        id: idCounter++,
        size: 'small',
        weight: 1,
        r: 28,
        // Börja obalanserat så spelaren alltid måste flytta bomber!
        side: i < smallCount - 1 ? 'left' : 'right',
        x: 0, y: 0
      });
    }

    // Säkerställ att det INTE råkar vara balanserat redan vid start
    if (this.getWeights().left === this.getWeights().right) {
      this.bombs[this.bombs.length - 1].side = 'left';
    }

    this.layoutBombs();
  },

  cleanup() {
    this.draggingBomb = null;
    if (typeof CURSOR_MGR !== 'undefined') CURSOR_MGR.set('default');
  },

  getWeights() {
    let left = 0, right = 0;
    for (const b of this.bombs) {
      if (b.side === 'left') left += b.weight;
      else right += b.weight;
    }
    return { left, right };
  },

  layoutBombs() {
    const leftList = this.bombs.filter(b => b.side === 'left' && b !== this.draggingBomb);
    const rightList = this.bombs.filter(b => b.side === 'right' && b !== this.draggingBomb);

    const placeSide = (list, cx, baseY) => {
      const cols = 3;
      list.forEach((b, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const spreadX = 96;
        b.x = cx + (col - 1) * spreadX;
        b.y = baseY - 38 - row * 82;
      });
    };

    const w = this.getWeights();
    const diff = w.left - w.right;
    const leftDrop = Math.max(-35, Math.min(45, diff * 9));
    const rightDrop = -leftDrop;

    placeSide(leftList, 330, 505 + leftDrop);
    placeSide(rightList, 950, 505 + rightDrop);
  },

  cpuMoveBombBack() {
    if (this.exploded || this.bombs.length === 0) return;
    // Välj en bomb på den lättare/tyngre sidan (inte den spelaren håller i just nu)
    const candidates = this.bombs.filter(b => b !== this.draggingBomb);
    if (candidates.length === 0) return;

    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    pick.side = pick.side === 'left' ? 'right' : 'left';
    this.layoutBombs();
    this.cpuFlashT = 1.1;
    this.cpuMsg = '🤖 CPU flyttade tillbaka en bomb!';
    playMicroOnce('cartoon-boing_7vRWDIc.mp3', 0.75);
  },

  onTimeout() {
    const w = this.getWeights();
    if (w.left === w.right) {
      playMicroOnce('ding-sound-effect_1.mp3', 0.9);
      resolveMicrogame(true, 'Godkänt!');
    } else {
      this.exploded = true;
      playMicroOnce('explosion.mp3', 0.98);
      playMicroOnce('fail3.mp3', 0.98);
      if (typeof FX !== 'undefined') {
        for (const b of this.bombs) {
          FX.spawnExplosion(b.x, b.y, 18);
        }
        FX.shake(24, 0.65);
      }
      resolveMicrogame(false, 'UNDERKÄNT!!!');
    }
  },

  update(dt) {
    if (this.exploded) return;

    if (this.cpuFlashT > 0) this.cpuFlashT = Math.max(0, this.cpuFlashT - dt);

    // CPU-motståndare som ibland flyttar tillbaka bomberna
    this.cpuTimer -= dt;
    if (this.cpuTimer <= 0) {
      const freq = SETTINGS.difficulty === 'hard' ? 1.85 : (SETTINGS.difficulty === 'easy' ? 3.5 : 2.55);
      this.cpuTimer = freq + Math.random() * 1.1;
      this.cpuMoveBombBack();
    }

    this.layoutBombs();
  },

  drawBomb(ctx, b) {
    ctx.save();
    ctx.translate(b.x, b.y);

    const img = b.size === 'big' ? bigBombImg : smallBombImg;
    const drawSize = b.r * 2;

    if (img && img.complete && img.naturalWidth > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, b.r, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(img, -b.r, -b.r, drawSize, drawSize);
      ctx.restore();

      ctx.strokeStyle = b.size === 'big' ? '#ff9100' : '#ffeb3b';
      ctx.lineWidth = b.size === 'big' ? 4 : 3;
      ctx.beginPath();
      ctx.arc(0, 0, b.r, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.font = `${Math.round(b.r * 1.7)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('💣', 0, 2);
    }

    // Viktbricka på bomben (1 kg / 3 kg)
    ctx.fillStyle = '#000';
    ctx.strokeStyle = '#ffeb3b';
    ctx.lineWidth = 2;
    ctx.fillRect(-22, b.r - 14, 44, 20);
    ctx.strokeRect(-22, b.r - 14, 44, 20);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${b.weight} kg`, 0, b.r - 4);

    ctx.restore();
  },

  draw(ctx) {
    ctx.fillStyle = '#141e30';
    ctx.fillRect(0, 0, W, H);

    const w = this.getWeights();
    const balanced = w.left === w.right;
    const diff = w.left - w.right;
    const leftY = 505 + Math.max(-35, Math.min(45, diff * 9));
    const rightY = 505 - Math.max(-35, Math.min(45, diff * 9));

    // Våg-balk mellan plattformarna
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(330, leftY + 18);
    ctx.lineTo(950, rightY + 18);
    ctx.stroke();

    // Mittpunkt / stödpunkt
    ctx.fillStyle = balanced ? '#39ff14' : '#ffca28';
    ctx.beginPath();
    ctx.moveTo(W / 2, 520);
    ctx.lineTo(W / 2 - 42, 610);
    ctx.lineTo(W / 2 + 42, 610);
    ctx.closePath();
    ctx.fill();

    // Vänster plattform
    ctx.fillStyle = balanced ? '#15803d' : '#334155';
    ctx.strokeStyle = balanced ? '#39ff14' : '#ffca28';
    ctx.lineWidth = 5;
    ctx.fillRect(150, leftY, 360, 32);
    ctx.strokeRect(150, leftY, 360, 32);

    // Höger plattform
    ctx.fillStyle = balanced ? '#15803d' : '#334155';
    ctx.strokeStyle = balanced ? '#39ff14' : '#ffca28';
    ctx.lineWidth = 5;
    ctx.fillRect(770, rightY, 360, 32);
    ctx.strokeRect(770, rightY, 360, 32);

    // Vikt-displayer upptill
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = balanced ? '#39ff14' : '#ffeb3b';
    ctx.font = 'bold 34px "Russo One", sans-serif';
    ctx.fillText(`VÄNSTER: ${w.left} kg`, 330, 110);
    ctx.fillText(`HÖGER: ${w.right} kg`, 950, 110);

    ctx.fillStyle = balanced ? '#39ff14' : '#ff5252';
    ctx.font = 'bold 30px "Russo One", sans-serif';
    ctx.fillText(balanced ? '⚖️ JÄMN VIKT! HÅLL UT!' : '⚖️ OBALANS!', W / 2, 110);

    // CPU-varning när den flyttar tillbaka en bomb
    if (this.cpuFlashT > 0 && this.cpuMsg) {
      ctx.fillStyle = 'rgba(183, 28, 28, 0.9)';
      ctx.strokeStyle = '#ffeb3b';
      ctx.lineWidth = 3;
      ctx.fillRect(W / 2 - 260, 155, 520, 44);
      ctx.strokeRect(W / 2 - 260, 155, 520, 44);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(this.cpuMsg, W / 2, 177);
    }

    // Rita alla bomber (eller explosioner om tiden tog slut i obalans)
    for (const b of this.bombs) {
      if (this.exploded) {
        ctx.font = `${Math.round(b.r * 2.1)}px sans-serif`;
        ctx.fillText('💥', b.x, b.y);
      } else {
        this.drawBomb(ctx, b);
      }
    }

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('DRA ELLER KLICKA PÅ EN BOMB FÖR ATT FLYTTA DEN TILL ANDRA PLATTFORMEN!', W / 2, H - 24);
  },

  onMouseDown(x, y) {
    if (this.exploded) return;
    for (let i = this.bombs.length - 1; i >= 0; i--) {
      const b = this.bombs[i];
      if (Math.hypot(x - b.x, y - b.y) <= b.r + 10) {
        this.draggingBomb = b;
        this.dragStartX = x;
        this.dragStartY = y;
        this.dragOffsetX = b.x - x;
        this.dragOffsetY = b.y - y;
        SFX.click();
        return;
      }
    }
  },

  onMouseMove(x, y) {
    if (!this.draggingBomb || this.exploded) return;
    this.draggingBomb.x = x + this.dragOffsetX;
    this.draggingBomb.y = y + this.dragOffsetY;
  },

  onMouseUp() {
    if (!this.draggingBomb) return;
    const b = this.draggingBomb;
    // Om spelaren klickade utan att dra långt -> växla sida direkt!
    const moved = Math.hypot(b.x - (this.dragStartX + this.dragOffsetX), b.y - (this.dragStartY + this.dragOffsetY));
    if (moved < 18) {
      b.side = b.side === 'left' ? 'right' : 'left';
    } else {
      b.side = b.x < W / 2 ? 'left' : 'right';
    }
    this.draggingBomb = null;
    playMicroOnce('pling.mp3', 0.6);
    this.layoutBombs();
  }
};

/* === NYTT MIKROSPEL: SKIDSKYTTE (20M, 5 TAVLOR, 1 MISS = FAIL!) === */
const gameBiathlon = {
  id: 'biathlon',
  command: 'SKIDSKYTTE (20M): PRICKA ALLA 5 TAVLOR!',
  baseTime: 16.0,
  targets: [],
  hits: 0,
  mx: W / 2,
  my: H / 2,
  swayT: 0,
  holdingBreath: false,
  snow: [],
  recoilT: 0,
  _kd: null,
  _ku: null,

  start() {
    canvas.style.cursor = 'none';
    this.hits = 0;
    this.swayT = 0;
    this.holdingBreath = false;
    this.recoilT = 0;
    this.mx = W / 2;
    this.my = H / 2;

    // 5 klassiska skidskyttetavlor på 20 m avstånd (liten radie för utmaning!)
    this.targets = [];
    const spacing = 148;
    const startX = W / 2 - ((5 - 1) * spacing) / 2;
    const targetR = SETTINGS.difficulty === 'hard' ? 19 : (SETTINGS.difficulty === 'easy' ? 27 : 23);

    for (let i = 0; i < 5; i++) {
      this.targets.push({
        x: startX + i * spacing,
        y: 355,
        r: targetR,
        hit: false,
        flipT: 0
      });
    }

    // Lätt snöfall i bakgrunden
    this.snow = [];
    for (let i = 0; i < 55; i++) {
      this.snow.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 1.5 + Math.random() * 2.5,
        vy: 35 + Math.random() * 55,
        vx: -15 + Math.random() * 30
      });
    }

    this._kd = (e) => {
      if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        this.holdingBreath = true;
      }
    };
    this._ku = (e) => {
      if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        this.holdingBreath = false;
      }
    };
    window.addEventListener('keydown', this._kd);
    window.addEventListener('keyup', this._ku);
  },

  cleanup() {
    canvas.style.cursor = 'default';
    if (this._kd) window.removeEventListener('keydown', this._kd);
    if (this._ku) window.removeEventListener('keyup', this._ku);
  },

  getAimPos() {
    const diffMult = SETTINGS.difficulty === 'hard' ? 1.35 : (SETTINGS.difficulty === 'easy' ? 0.6 : 1.0);
    const amp = (this.holdingBreath ? 3.5 : 14) * diffMult;
    const sx = Math.sin(this.swayT * 2.1) * amp;
    const sy = Math.cos(this.swayT * 1.6) * (amp * 0.85) - (this.recoilT * 45);
    return { x: this.mx + sx, y: this.my + sy };
  },

  update(dt) {
    this.swayT += dt;
    if (this.recoilT > 0) this.recoilT = Math.max(0, this.recoilT - dt * 5);

    for (const f of this.snow) {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (f.y > H) { f.y = -5; f.x = Math.random() * W; }
      if (f.x < 0) f.x = W;
      if (f.x > W) f.x = 0;
    }

    for (const t of this.targets) {
      if (t.hit && t.flipT < 1) {
        t.flipT = Math.min(1, t.flipT + dt * 8);
      }
    }
  },

  draw(ctx) {
    // Vinterhimmel & snöbacke
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#4a6fa5');
    sky.addColorStop(0.55, '#9bb8d3');
    sky.addColorStop(0.56, '#e8f1f5');
    sky.addColorStop(1, '#cfdce6');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Avståndsskylt: 20 M
    ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
    ctx.strokeStyle = '#ffca28';
    ctx.lineWidth = 3;
    ctx.fillRect(W / 2 - 110, 74, 220, 44);
    ctx.strokeRect(W / 2 - 110, 74, 220, 44);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px "Russo One", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🎯 20 M  •  ' + this.hits + ' / 5', W / 2, 96);

    // Skidskytterampen (stativet för de 5 tavlorna)
    const rackX = this.targets[0].x - 65;
    const rackW = (this.targets[4].x - this.targets[0].x) + 130;
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 5;
    ctx.fillRect(rackX, 310, rackW, 92);
    ctx.strokeRect(rackX, 310, rackW, 92);

    // Ben under stativet
    ctx.fillStyle = '#334155';
    ctx.fillRect(rackX + 24, 402, 16, 48);
    ctx.fillRect(rackX + rackW - 40, 402, 16, 48);

    // Rita de 5 tavlorna
    for (const t of this.targets) {
      // Yttre vit ram runt tavlan
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.r + 7, 0, Math.PI * 2);
      ctx.fill();

      if (t.hit) {
        // Träffad tavla = vit klaff slår ner!
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#39ff14';
        ctx.lineWidth = 3;
        ctx.stroke();
      } else {
        // Oträffad tavla = kolsvart prick
        ctx.fillStyle = '#0a0a0a';
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Snöflingor
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    for (const f of this.snow) {
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Kontrolltips längst ner
    ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
    ctx.fillRect(W / 2 - 330, H - 58, 660, 36);
    ctx.fillStyle = '#ffeb3b';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText('1 MISS = FAIL!  •  KLICKA FÖR ATT SKJUTA  •  HÅLL [SPACE/SHIFT] FÖR ATT HÅLLA ANDAN', W / 2, H - 40);

    // Klassiskt dioptersikte (svart ring med tunna hårkors)
    const aim = this.getAimPos();
    ctx.save();
    ctx.translate(aim.x, aim.y);

    // Yttre tjock diopterring
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.stroke();

    // Tunna svarta hårkors inuti ringen
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-36, 0); ctx.lineTo(-10, 0);
    ctx.moveTo(10, 0);  ctx.lineTo(36, 0);
    ctx.moveTo(0, -36); ctx.lineTo(0, -10);
    ctx.moveTo(0, 10);  ctx.lineTo(0, 36);
    ctx.stroke();

    // Liten röd riktpunkt i mitten
    ctx.fillStyle = this.holdingBreath ? '#39ff14' : '#ff1744';
    ctx.beginPath();
    ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  },

  onMouseMove(x, y) {
    this.mx = x;
    this.my = y;
  },

  onMouseDown(x, y) {
    this.mx = x;
    this.my = y;
    const aim = this.getAimPos();
    this.recoilT = 1.0;

    playMicroOnce('pang.mp3', 0.9);

    let hitAny = false;
    for (const t of this.targets) {
      if (!t.hit && Math.hypot(aim.x - t.x, aim.y - t.y) <= t.r + 3) {
        t.hit = true;
        this.hits++;
        hitAny = true;
        playMicroOnce('pling.mp3', 0.85);
        break;
      }
    }

    if (!hitAny) {
      // EN enda miss = direkt fail!
      playMicroOnce('fail2.mp3', 0.95);
      resolveMicrogame(false, 'BOM! 1 MISS = FAIL! 🎯❌');
      return;
    }

    if (this.hits >= 5) {
      playMicroOnce('applause.mp3', 0.9);
      resolveMicrogame(true, 'FULLT HUS! 5 AV 5 TRÄFF! 🏆');
    }
  }
};

/* === NYTT MIKROSPEL: SUPER MARIO 64 — SECRET SLIDE === */
const mario64SlideBg = new Image();
mario64SlideBg.src = 'secret.jfif';

const gameMario64Slide = {
  id: 'mario64Slide',
  noTimer: true, // Egen progress-/målsträcka för hela rutschkanan!
  command: 'MARIO 64 SLIDER: KLARA BANAN UTAN ATT FALLA AV!',
  baseTime: 99,
  distance: 0,
  targetDistance: 2400, // ~25 sekunders åk beroende på fart
  hp: 100,
  maxHp: 100,
  invulnT: 0,
  // Mario position i sidled relativt banans mitt (-1.0 = vänster kant, +1.0 = höger kant)
  laneX: 0,
  laneVx: 0,
  jumpY: 0,
  jumpVy: 0,
  curveAngle: 0,
  curveTarget: 0,
  curveT: 2.0,
  obstacles: [],
  spawnT: 0.7,
  keys: {},
  _kd: null,
  _ku: null,

  start() {
    this.distance = 0;
    this.targetDistance = SETTINGS.difficulty === 'hard' ? 2800 : (SETTINGS.difficulty === 'easy' ? 2000 : 2400);
    this.hp = 100;
    this.maxHp = 100;
    this.invulnT = 0.5;
    this.laneX = 0;
    this.laneVx = 0;
    this.jumpY = 0;
    this.jumpVy = 0;
    this.curveAngle = 0;
    this.curveTarget = 0;
    this.curveT = 1.8;
    this.obstacles = [];
    this.spawnT = 0.65;
    this.keys = {};

    this._kd = (e) => {
      this.keys[e.code] = true;
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if ((e.code === 'Space' || e.code === 'KeyW' || e.code === 'ArrowUp') && this.jumpY === 0) {
        this.jumpVy = 540;
        playMicroOnce('cartoon-boing_7vRWDIc.mp3', 0.65);
      }
    };
    this._ku = (e) => { this.keys[e.code] = false; };
    window.addEventListener('keydown', this._kd);
    window.addEventListener('keyup', this._ku);

    // Klassiska Super Mario 64 Slider-musiken!
    playMicroLoop('../mario64_slider.mp3', 0.75);
  },

  cleanup() {
    stopMicroAudio();
    if (this._kd) window.removeEventListener('keydown', this._kd);
    if (this._ku) window.removeEventListener('keyup', this._ku);
  },

  hurtMario(dmg, reason) {
    if (this.invulnT > 0 || this.hp <= 0) return;
    this.hp = Math.max(0, this.hp - dmg);
    this.invulnT = 0.85;
    playMicroOnce('08 - 000A - Lose Health.wav', 0.9);
    if (typeof FX !== 'undefined') FX.shake(12, 0.25);

    if (this.hp <= 0) {
      stopMicroAudio();
      playMicroOnce('mario_death_sound.mp3', 0.95);
      resolveMicrogame(false, `${reason} (0% HP)`);
    }
  },

  fallOff(reason) {
    stopMicroAudio();
    playMicroOnce('mario_falling_scream.mp3', 0.95);
    if (typeof FX !== 'undefined') FX.shake(18, 0.4);
    resolveMicrogame(false, reason);
  },

  spawnItem() {
    const r = Math.random();
    const lane = (Math.random() - 0.5) * 1.45;
    if (r < 0.30) {
      this.obstacles.push({ type: 'coin', z: 1.0, lane });
    } else if (r < 0.58) {
      this.obstacles.push({ type: 'goomba', z: 1.0, lane });
    } else if (r < 0.82) {
      this.obstacles.push({ type: 'spike', z: 1.0, lane });
    } else {
      this.obstacles.push({ type: 'ice', z: 1.0, lane }); // Hal is-fläck som knuffar dig i sidled!
    }
  },

  update(dt) {
    if (this.hp <= 0) return;
    if (this.invulnT > 0) this.invulnT = Math.max(0, this.invulnT - dt);

    const diffMult = SETTINGS.difficulty === 'hard' ? 1.25 : (SETTINGS.difficulty === 'easy' ? 0.85 : 1.0);
    const holdingDown = this.keys['KeyS'] || this.keys['ArrowDown'];
    const holdingUp = this.keys['KeyW'] || this.keys['ArrowUp'];
    const slideSpeed = (92 + (holdingDown ? -28 : (holdingUp ? 22 : 0))) * diffMult;

    this.distance += slideSpeed * dt;
    if (this.distance >= this.targetDistance) {
      stopMicroAudio();
      playMicroOnce('08 - 0019 - Yippee.wav', 0.95);
      playMicroOnce('win.mp3', 0.9);
      resolveMicrogame(true, 'SECRET SLIDE KLARAD! ⭐');
      return;
    }

    // Slumpa kurvor som knuffar Mario lite i sidled (likt SM64!)
    this.curveT -= dt;
    if (this.curveT <= 0) {
      this.curveT = 2.0 + Math.random() * 1.8;
      this.curveTarget = (Math.random() - 0.5) * 1.35 * diffMult;
    }
    this.curveAngle += (this.curveTarget - this.curveAngle) * Math.min(1, dt * 1.8);

    // Styrning i sidled (A/D eller Piltangenter)
    const left = this.keys['KeyA'] || this.keys['ArrowLeft'];
    const right = this.keys['KeyD'] || this.keys['ArrowRight'];
    const steerForce = 3.2;

    if (left) this.laneVx -= steerForce * dt;
    if (right) this.laneVx += steerForce * dt;

    // Centrifugalkraft i kurvorna
    this.laneVx -= this.curveAngle * 0.55 * dt;
    // Friktion
    this.laneVx *= Math.pow(0.18, dt);
    this.laneX += this.laneVx * dt;

    // Föll Mario av kanten på rutschkanan?
    if (Math.abs(this.laneX) > 1.08 && this.jumpY < 35) {
      this.fallOff('MARIO FÖLL AV RUTSCHKANAN!');
      return;
    }
    this.laneX = Math.max(-1.35, Math.min(1.35, this.laneX));

    // Hoppfysik
    if (this.jumpY > 0 || this.jumpVy > 0) {
      this.jumpY += this.jumpVy * dt;
      this.jumpVy -= 1550 * dt;
      if (this.jumpY <= 0) {
        this.jumpY = 0;
        this.jumpVy = 0;
      }
    }

    // Spawna hinder & mynt
    this.spawnT -= dt;
    if (this.spawnT <= 0) {
      this.spawnItem();
      this.spawnT = Math.max(0.45, 0.88 / diffMult);
    }

    // Uppdatera objekt som kommer emot Mario
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const ob = this.obstacles[i];
      ob.z -= dt * (0.68 * diffMult);

      if (ob.z <= 0.14 && ob.z >= 0.02) {
        const hitLane = Math.abs(ob.lane - this.laneX) < 0.24;
        if (hitLane) {
          if (ob.type === 'coin') {
            this.hp = Math.min(this.maxHp, this.hp + 10);
            playMicroOnce('pling.mp3', 0.7);
            this.obstacles.splice(i, 1);
            continue;
          } else if (this.jumpY < 36) {
            if (ob.type === 'goomba') {
              this.hurtMario(24, 'TRÄFFAD AV EN GOOMBA!');
            } else if (ob.type === 'spike') {
              this.hurtMario(30, 'TRÄFFAD AV SPIKBOLL!');
            } else if (ob.type === 'ice') {
              this.laneVx += (Math.random() < 0.5 ? -1 : 1) * 1.9;
              playMicroOnce('cartoon-boing_7vRWDIc.mp3', 0.6);
            }
            this.obstacles.splice(i, 1);
            continue;
          }
        }
      }

      if (ob.z <= -0.05) {
        this.obstacles.splice(i, 1);
      }
    }
  },

  draw(ctx) {
    // 1. Bakgrund: secret.jfif
    if (mario64SlideBg.complete && mario64SlideBg.naturalWidth > 0) {
      ctx.drawImage(mario64SlideBg, 0, 0, W, H);
      ctx.fillStyle = 'rgba(10, 6, 28, 0.22)';
      ctx.fillRect(0, 0, W, H);
    } else {
      ctx.fillStyle = '#1b1448';
      ctx.fillRect(0, 0, W, H);
    }

    // 2. Rita den slingrande 3D-trä-rutschkanan (perspektiv från horisonten)
    const horizonY = 195;
    const bottomY = H;
    const curveShift = this.curveAngle * 145;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(W / 2 - 75 + curveShift, horizonY);
    ctx.lineTo(W / 2 + 75 + curveShift, horizonY);
    ctx.lineTo(W / 2 + 440, bottomY);
    ctx.lineTo(W / 2 - 440, bottomY);
    ctx.closePath();

    const trackGrad = ctx.createLinearGradient(0, horizonY, 0, bottomY);
    trackGrad.addColorStop(0, '#5d4037');
    trackGrad.addColorStop(0.5, '#8d6e63');
    trackGrad.addColorStop(1, '#a1887f');
    ctx.fillStyle = trackGrad;
    ctx.fill();

    // Röda/gula sidokanter (SM64-stil)
    ctx.strokeStyle = '#ffca28';
    ctx.lineWidth = 8;
    ctx.stroke();

    // Rörliga träplankor för fartkänsla
    const plankPhase = (this.distance * 0.08) % 1;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const p = (i + plankPhase) / 8;
      const py = horizonY + Math.pow(p, 1.8) * (bottomY - horizonY);
      const halfW = 75 + (440 - 75) * ((py - horizonY) / (bottomY - horizonY));
      const cx = W / 2 + curveShift * (1 - p);
      ctx.beginPath();
      ctx.moveTo(cx - halfW, py);
      ctx.lineTo(cx + halfW, py);
      ctx.stroke();
    }
    ctx.restore();

    // 3. Rita faror, spikbollar, is-fläckar & mynt
    for (const ob of this.obstacles) {
      const p = 1 - ob.z; // 0 = horisonten, 1 = längst ner
      if (p < 0) continue;
      const py = horizonY + Math.pow(p, 1.75) * (bottomY - horizonY);
      const halfW = 75 + (440 - 75) * ((py - horizonY) / (bottomY - horizonY));
      const cx = W / 2 + curveShift * (1 - p);
      const px = cx + ob.lane * halfW * 0.85;
      const size = 20 + p * 52;

      ctx.font = `${Math.round(size)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (ob.type === 'coin') ctx.fillText('🪙', px, py - size * 0.3);
      else if (ob.type === 'goomba') ctx.fillText('🌰', px, py - size * 0.3);
      else if (ob.type === 'spike') ctx.fillText('💣', px, py - size * 0.3);
      else if (ob.type === 'ice') ctx.fillText('🧊', px, py - size * 0.25);
    }

    // 4. Rita Mario (som glider & hoppar!)
    const marioY = 585 - this.jumpY;
    const marioX = W / 2 + this.laneX * 355;
    const blink = this.invulnT > 0 && Math.floor(performance.now() / 70) % 2 === 0;

    if (!blink) {
      // Skugga på rutschkanan
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.beginPath();
      ctx.ellipse(marioX, 608, 34, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(marioX, marioY);
      ctx.rotate(this.laneVx * 0.12);
      ctx.font = '68px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🏃‍♂️', 0, 0);
      ctx.restore();
    }

    // 5. HUD: Marios HP & Progress till stjärnan ⭐
    // HP-mätare (vänster)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
    ctx.strokeStyle = this.hp <= 30 ? '#ff1744' : '#39ff14';
    ctx.lineWidth = 4;
    ctx.fillRect(28, 72, 310, 58);
    ctx.strokeRect(28, 72, 310, 58);
    ctx.fillStyle = '#39ff14';
    ctx.font = 'bold 16px "Russo One", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`MARIO HP: ${this.hp}%`, 42, 88);
    ctx.fillStyle = '#222';
    ctx.fillRect(42, 102, 282, 16);
    ctx.fillStyle = this.hp > 35 ? '#2ecc71' : '#ff1744';
    ctx.fillRect(42, 102, 282 * (this.hp / this.maxHp), 16);

    // Progress till mål (höger)
    const pct = Math.min(1, this.distance / this.targetDistance);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
    ctx.strokeStyle = '#ffca28';
    ctx.fillRect(W - 338, 72, 310, 58);
    ctx.strokeRect(W - 338, 72, 310, 58);
    ctx.fillStyle = '#ffeb3b';
    ctx.textAlign = 'right';
    ctx.fillText(`MÅL: ${Math.round(pct * 100)}% ⭐`, W - 42, 88);
    ctx.fillStyle = '#222';
    ctx.fillRect(W - 324, 102, 282, 16);
    ctx.fillStyle = '#ffca28';
    ctx.fillRect(W - 324, 102, 282 * pct, 16);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('A / D (eller Pilar) = STYR  •  SPACE / W = HOPPA ÖVER FAROR  •  S = BROMSA', W / 2, H - 22);
  }
};

/* === NYTT MIKROSPEL: RING-ARENA 2D (20/30/50 RINGAR, SONIC-TAPP & AWP-BOSS!) === */
const gameSonicRingArena = {
  id: 'sonicRingArena',
  noTimer: true, // Egen mål- & överlevnadsarena
  command: 'SAMLA RINGARNA! (AKTA FIENDER & AWP-BOSS)',
  baseTime: 99,
  timeLeft: 75,
  targetRings: 30,
  ringsCollected: 0,
  player: { x: W / 2, y: H / 2 + 80, r: 22, invulnT: 0 },
  rings: [],
  enemies: [],
  enemySpawnT: 2.0,
  ringSpawnT: 1.5,

  // Bossen i toppen som siktar, låser och skjuter med awp.mp3
  boss: { x: W / 2, y: 118, r: 46, vx: 120, state: 'idle', timer: 2.2, aimX: W / 2, aimY: H / 2 },

  // Mus-sikte för att skjuta bort fiender
  mx: W / 2,
  my: H / 2,
  onEnemy: false,
  keys: {},
  popups: [],
  _kd: null,
  _ku: null,

  start() {
    canvas.style.cursor = 'none';
    const diffId = SETTINGS.difficulty || 'medium';

    // 20 / 30 / 50 ringar beroende på svårighetsgrad
    this.targetRings = diffId === 'hard' ? 50 : (diffId === 'easy' ? 20 : 30);
    this.timeLeft = diffId === 'hard' ? 90 : (diffId === 'easy' ? 65 : 75);
    this.ringsCollected = 0;

    this.player = { x: W / 2, y: H / 2 + 90, r: 22, invulnT: 1.0 };
    this.rings = [];
    this.enemies = [];
    this.popups = [];
    this.keys = {};
    this.mx = W / 2;
    this.my = H / 2;
    this.onEnemy = false;

    this.boss = {
      x: W / 2, y: 118, r: 46,
      vx: diffId === 'hard' ? 165 : (diffId === 'easy' ? 90 : 125),
      state: 'idle', // 'idle' | 'aim' | 'locked'
      timer: diffId === 'hard' ? 1.8 : 2.6,
      aimX: this.player.x,
      aimY: this.player.y
    };

    // Starta med 10 ringar på arenan
    for (let i = 0; i < 10; i++) {
      this.spawnRing();
    }
    // Starta med 2 fiender
    this.spawnEnemy();
    this.spawnEnemy();

    this.enemySpawnT = diffId === 'hard' ? 2.4 : 3.8;
    this.ringSpawnT = 1.4;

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
    canvas.style.cursor = 'default';
    if (this._kd) window.removeEventListener('keydown', this._kd);
    if (this._ku) window.removeEventListener('keyup', this._ku);
  },

  spawnRing(x = null, y = null, vx = 0, vy = 0, dropped = false) {
    this.rings.push({
      x: x !== null ? x : 100 + Math.random() * (W - 200),
      y: y !== null ? y : 190 + Math.random() * (H - 270),
      vx,
      vy,
      r: 16,
      dropped,
      life: dropped ? 6.5 : 999,
      pickupDelay: dropped ? 0.45 : 0
    });
  },

  spawnEnemy() {
    const diffId = SETTINGS.difficulty || 'medium';
    const maxEnemies = diffId === 'hard' ? 7 : (diffId === 'easy' ? 4 : 5);
    if (this.enemies.length >= maxEnemies) return;

    const fromLeft = Math.random() < 0.5;
    const spd = (diffId === 'hard' ? 145 : (diffId === 'easy' ? 90 : 115)) + Math.random() * 45;
    this.enemies.push({
      x: fromLeft ? 50 : W - 50,
      y: 200 + Math.random() * (H - 280),
      r: 24,
      spd,
      icon: Math.random() < 0.5 ? '🤖' : '👾'
    });
  },

  hurtPlayer(reason) {
    const p = this.player;
    if (p.invulnT > 0) return;

    // Om spelaren har ringar -> tappa dem som i Sonic!
    if (this.ringsCollected > 0) {
      const dropCount = Math.min(this.ringsCollected, 16); // Max 16 synliga studsande ringar åt gången
      this.ringsCollected = 0;
      p.invulnT = 1.6;
      playMicroOnce('sonic-rings-drop.mp3', 0.92);
      if (typeof FX !== 'undefined') FX.shake(14, 0.3);

      for (let i = 0; i < dropCount; i++) {
        const ang = (Math.PI * 2 * i) / dropCount + Math.random() * 0.25;
        const spd = 190 + Math.random() * 140;
        this.spawnRing(p.x, p.y, Math.cos(ang) * spd, Math.sin(ang) * spd, true);
      }
      this.popups.push({ x: p.x, y: p.y - 38, text: 'TAPPADE RINGARNA! 💍', color: '#ffeb3b', t: 1.0 });
    } else {
      // 0 ringar + träff = direkt Game Over!
      canvas.style.cursor = 'default';
      playMicroOnce('downer_noise.mp3', 0.92);
      resolveMicrogame(false, `${reason} (0 RINGAR KVAR!)`);
    }
  },

  update(dt) {
    const diffId = SETTINGS.difficulty || 'medium';
    const p = this.player;

    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      canvas.style.cursor = 'default';
      playMicroOnce('downer_noise.mp3', 0.9);
      resolveMicrogame(false, `TIDEN TOG SLUT! (${this.ringsCollected}/${this.targetRings} RINGAR)`);
      return;
    }

    if (p.invulnT > 0) p.invulnT = Math.max(0, p.invulnT - dt);

    // 1. Spelarens 2D-rörelse (top-down WASD / Piltangenter)
    let vx = 0, vy = 0;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) vx -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) vx += 1;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) vy -= 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) vy += 1;

    if (vx !== 0 || vy !== 0) {
      const len = Math.hypot(vx, vy);
      const spd = 340;
      p.x += (vx / len) * spd * dt;
      p.y += (vy / len) * spd * dt;
    }
    p.x = Math.max(55, Math.min(W - 55, p.x));
    p.y = Math.max(185, Math.min(H - 55, p.y));

    // 2. Spawna & uppdatera ringar
    this.ringSpawnT -= dt;
    if (this.ringSpawnT <= 0 && this.rings.length < 18) {
      this.ringSpawnT = 1.1;
      this.spawnRing();
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const rg = this.rings[i];
      if (rg.pickupDelay > 0) rg.pickupDelay -= dt;

      if (rg.dropped) {
        rg.x += rg.vx * dt;
        rg.y += rg.vy * dt;
        rg.vx *= Math.pow(0.18, dt);
        rg.vy *= Math.pow(0.18, dt);
        if (rg.x < 50 || rg.x > W - 50) rg.vx *= -0.8;
        if (rg.y < 180 || rg.y > H - 50) rg.vy *= -0.8;
        rg.life -= dt;
        if (rg.life <= 0) {
          this.rings.splice(i, 1);
          continue;
        }
      }

      if (rg.pickupDelay <= 0 && Math.hypot(rg.x - p.x, rg.y - p.y) <= p.r + rg.r + 6) {
        this.rings.splice(i, 1);
        this.ringsCollected++;
        playMicroOnce('ring.mp3', 0.8);

        if (this.ringsCollected >= this.targetRings) {
          canvas.style.cursor = 'default';
          playMicroOnce('win.mp3', 0.9);
          playMicroOnce('applause.mp3', 0.85);
          resolveMicrogame(true, `ALLA ${this.targetRings} RINGAR SAMLADE! 🏆`);
          return;
        }
      }
    }

    // 3. Fiender som jagar spelaren
    this.enemySpawnT -= dt;
    if (this.enemySpawnT <= 0) {
      this.enemySpawnT = diffId === 'hard' ? 2.6 : (diffId === 'easy' ? 4.8 : 3.6);
      this.spawnEnemy();
    }

    for (const en of this.enemies) {
      const ang = Math.atan2(p.y - en.y, p.x - en.x);
      en.x += Math.cos(ang) * en.spd * dt;
      en.y += Math.sin(ang) * en.spd * dt;

      if (Math.hypot(en.x - p.x, en.y - p.y) <= p.r + en.r - 4) {
        this.hurtPlayer('TRÄFFAD AV EN FIENDE!');
        if (this.player.invulnT <= 0) return;
      }
    }

    // 4. Bossen i toppen: siktar -> låser sig -> skjuter med awp.mp3!
    const b = this.boss;
    b.x += b.vx * dt;
    if (b.x < 160 || b.x > W - 160) b.vx *= -1;

    b.timer -= dt;
    if (b.state === 'idle' && b.timer <= 0) {
      b.state = 'aim';
      b.timer = diffId === 'hard' ? 1.15 : 1.55;
      b.aimX = p.x;
      b.aimY = p.y;
    } else if (b.state === 'aim') {
      // Siktet följer spelaren tills det låser sig
      b.aimX += (p.x - b.aimX) * Math.min(1, dt * 4.5);
      b.aimY += (p.y - b.aimY) * Math.min(1, dt * 4.5);
      if (b.timer <= 0) {
        b.state = 'locked';
        b.timer = 0.42; // Kort fönster att hinna kasta sig undan!
        playMicroOnce('beep.mp3', 0.75);
      }
    } else if (b.state === 'locked' && b.timer <= 0) {
      playMicroOnce('awp.mp3', 0.92);
      if (typeof FX !== 'undefined') FX.shake(10, 0.2);

      // Träffar om spelaren står kvar i bossens låsta sikte
      if (Math.hypot(p.x - b.aimX, p.y - b.aimY) <= 44) {
        this.hurtPlayer('TRÄFFAD AV BOSSENS AWP!');
      }
      b.state = 'idle';
      b.timer = diffId === 'hard' ? 1.6 : 2.5;
    }

    // 5. Kolla om spelarens sikte ligger över en fiende (blir rött!)
    this.onEnemy = this.enemies.some(en => Math.hypot(this.mx - en.x, this.my - en.y) <= en.r + 12);

    // 6. Popups
    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].t -= dt;
      this.popups[i].y -= 34 * dt;
      if (this.popups[i].t <= 0) this.popups.splice(i, 1);
    }
  },

  draw(ctx) {
    // 2D-arena sedd uppifrån (grön/blå rutnätsarena)
    ctx.fillStyle = '#0f2027';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 2;
    for (let gx = 0; gx < W; gx += 64) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
    }
    for (let gy = 0; gy < H; gy += 64) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
    }

    // Arenakant
    ctx.strokeStyle = '#ffca28';
    ctx.lineWidth = 5;
    ctx.strokeRect(32, 165, W - 64, H - 195);

    // Rita Bossen i toppen
    const b = this.boss;
    ctx.fillStyle = '#4a148c';
    ctx.strokeStyle = '#ff1744';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.font = '44px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🎯', b.x, b.y + 2);

    // Bossens lasersikte mot spelaren
    if (b.state === 'aim' || b.state === 'locked') {
      const locked = b.state === 'locked';
      ctx.save();
      ctx.strokeStyle = locked ? '#ff1744' : 'rgba(255, 235, 59, 0.75)';
      ctx.lineWidth = locked ? 4 : 2;
      if (!locked) ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.moveTo(b.x, b.y + 30);
      ctx.lineTo(b.aimX, b.aimY);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.beginPath();
      ctx.arc(b.aimX, b.aimY, locked ? 34 : 42, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Rita ringar
    for (const rg of this.rings) {
      const blink = rg.dropped && rg.life < 2.0 && Math.floor(performance.now() / 80) % 2 === 0;
      if (blink) continue;
      ctx.strokeStyle = '#ffeb3b';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rg.r - 3, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Rita fiender
    for (const en of this.enemies) {
      ctx.font = '44px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(en.icon, en.x, en.y + 2);
    }

    // Rita spelaren (blinkar vid invulnT)
    const p = this.player;
    if (p.invulnT <= 0 || Math.floor(performance.now() / 70) % 2 === 0) {
      ctx.fillStyle = '#00e5ff';
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.font = '28px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🦔', p.x, p.y + 1);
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
    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.strokeStyle = '#ffeb3b';
    ctx.lineWidth = 3;
    ctx.fillRect(28, 72, 290, 58);
    ctx.strokeRect(28, 72, 290, 58);
    ctx.fillStyle = '#ffeb3b';
    ctx.font = 'bold 22px "Russo One", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`💍 ${this.ringsCollected} / ${this.targetRings}`, 48, 102);

    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.strokeStyle = this.timeLeft <= 12 ? '#ff1744' : '#39ff14';
    ctx.fillRect(W - 218, 72, 190, 58);
    ctx.strokeRect(W - 218, 72, 190, 58);
    ctx.fillStyle = this.timeLeft <= 12 ? '#ff5252' : '#39ff14';
    ctx.textAlign = 'right';
    ctx.fillText(`${Math.ceil(this.timeLeft)}s`, W - 46, 102);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WASD / PILAR = SPRING  •  KLICKA PÅ FIENDER (RÖTT SIKTE) FÖR ATT SKJUTA BORT DEM!', W / 2, H - 14);

    // Spelarens sikte (blir RÖTT över fiender!)
    const col = this.onEnemy ? '#ff1744' : '#39ff14';
    ctx.save();
    ctx.translate(this.mx, this.my);
    ctx.strokeStyle = col;
    ctx.lineWidth = this.onEnemy ? 5 : 3;
    ctx.beginPath(); ctx.arc(0, 0, this.onEnemy ? 28 : 22, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-34, 0); ctx.lineTo(-10, 0);
    ctx.moveTo(10, 0);  ctx.lineTo(34, 0);
    ctx.moveTo(0, -34); ctx.lineTo(0, -10);
    ctx.moveTo(0, 10);  ctx.lineTo(0, 34);
    ctx.stroke();
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },

  onMouseMove(x, y) {
    this.mx = x;
    this.my = y;
  },

  onMouseDown(x, y) {
    this.mx = x;
    this.my = y;
    playMicroOnce('pang.mp3', 0.72);

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const en = this.enemies[i];
      if (Math.hypot(x - en.x, y - en.y) <= en.r + 14) {
        this.enemies.splice(i, 1);
        playMicroOnce('hit.mp3', 0.85);
        this.popups.push({ x: en.x, y: en.y, text: 'BORTA! 💥', color: '#39ff14', t: 0.55 });
        return;
      }
    }
  }
};

/* === NYTT MIKROSPEL: MÅLA SVERIGES FLAGGA (PENSEL, PÅFYLLNING, FIENDER & FLERA FAILS!) === */
const gamePaintSwedenFlag = {
  id: 'paintSwedenFlag',
  noTimer: true, // Egen 45–60 sek målar-timer
  command: 'MÅLA SVERIGES FLAGGA & KLICKA "KLAR!"',
  baseTime: 99,
  timeLeft: 50,

  // Slumpad färgtyp: 'paint' (Målarfärg) | 'normal' (Vanlig färg)
  paintType: 'paint',
  activeColor: 'blue', // 'blue' | 'yellow'
  blueAmmo: 100,
  yellowAmmo: 100,
  maxAmmo: 100,

  // Rutnät för Sveriges flagga (16 kolumner x 10 rader, klassiska proportioner!)
  cols: 16,
  rows: 10,
  grid: [], // null | 'blue' | 'yellow' | 'ruined'
  targetGrid: [],
  flagRect: { x: 240, y: 155, w: 720, h: 400 },

  // Fiender som kladdar ner flaggan
  enemies: [],
  enemySpawnT: 3.5,
  ruinCount: 0,
  maxRuin: 8,

  // Muspekare & pensel
  mx: W / 2,
  my: H / 2,
  painting: false,
  popups: [],

  start() {
    canvas.style.cursor = 'none';
    const diffId = (typeof SETTINGS !== 'undefined' && SETTINGS.difficulty) ? SETTINGS.difficulty : 'medium';

    this.timeLeft = diffId === 'hard' ? 42 : (diffId === 'easy' ? 62 : 52);
    this.maxRuin  = diffId === 'hard' ? 6  : (diffId === 'easy' ? 12 : 8);

    // Slumpa mellan Målarfärg och Vanlig färg
    this.paintType = Math.random() < 0.5 ? 'paint' : 'normal';
    this.maxAmmo = this.paintType === 'paint' ? 100 : 70;
    this.blueAmmo = this.maxAmmo;
    this.yellowAmmo = this.maxAmmo;
    this.activeColor = 'blue';

    this.enemies = [];
    this.enemySpawnT = diffId === 'hard' ? 2.8 : 4.2;
    this.ruinCount = 0;
    this.painting = false;
    this.popups = [];

    // Bygg Sveriges flagga: gult kors på kolumner 5–6 och rader 4–5
    this.grid = [];
    this.targetGrid = [];
    for (let r = 0; r < this.rows; r++) {
      this.grid[r] = [];
      this.targetGrid[r] = [];
      for (let c = 0; c < this.cols; c++) {
        this.grid[r][c] = null;
        const isYellow = (c === 5 || c === 6 || r === 4 || r === 5);
        this.targetGrid[r][c] = isYellow ? 'yellow' : 'blue';
      }
    }
  },

  cleanup() {
    canvas.style.cursor = 'default';
    this.painting = false;
  },

  spawnEnemy() {
    if (this.enemies.length >= 3) return;
    const fr = this.flagRect;
    this.enemies.push({
      x: fr.x + 60 + Math.random() * (fr.w - 120),
      y: fr.y + 60 + Math.random() * (fr.h - 120),
      r: 30,
      splatT: 2.0,
      icon: Math.random() < 0.5 ? '👾' : '🧙‍♂️'
    });
    playMicroOnce('cartoon-boing_7vRWDIc.mp3', 0.65);
  },

  paintAt(x, y) {
    const fr = this.flagRect;
    if (x < fr.x || x > fr.x + fr.w || y < fr.y || y > fr.y + fr.h) return;

    const cellW = fr.w / this.cols;
    const cellH = fr.h / this.rows;
    const c = Math.floor((x - fr.x) / cellW);
    const r = Math.floor((y - fr.y) / cellH);
    if (r < 0 || r >= this.rows || c < 0 || c >= this.cols) return;

    // Redan målad med samma färg? Gör inget.
    if (this.grid[r][c] === this.activeColor) return;

    // Kolla om färgen räcker
    const cost = this.paintType === 'paint' ? 2.8 : 4.2;
    if (this.activeColor === 'blue') {
      if (this.blueAmmo <= 0) {
        this.popups.push({ x, y: y - 20, text: 'BLÅ FÄRG SLUT! FYLL PÅ!', color: '#38bdf8', t: 0.7 });
        playMicroOnce('click.mp3', 0.6);
        this.painting = false;
        return;
      }
      this.blueAmmo = Math.max(0, this.blueAmmo - cost);
    } else {
      if (this.yellowAmmo <= 0) {
        this.popups.push({ x, y: y - 20, text: 'GUL FÄRG SLUT! FYLL PÅ!', color: '#ffeb3b', t: 0.7 });
        playMicroOnce('click.mp3', 0.6);
        this.painting = false;
        return;
      }
      this.yellowAmmo = Math.max(0, this.yellowAmmo - cost);
    }

    if (this.grid[r][c] === 'ruined') {
      this.ruinCount = Math.max(0, this.ruinCount - 1);
    }
    this.grid[r][c] = this.activeColor;
  },

  evaluateFlag() {
    let correct = 0;
    let wrong = 0;
    const total = this.cols * this.rows;

    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (this.grid[r][c] === this.targetGrid[r][c]) correct++;
        else if (this.grid[r][c] !== null) wrong++;
      }
    }

    if (wrong > 18) {
      playMicroOnce('windows_error.wav', 0.95);
      resolveMicrogame(false, `FEL FÄRGER! (${wrong} felmålade rutor) ❌`);
      return;
    }

    const pct = Math.round((correct / total) * 100);
    if (pct >= 82) {
      playMicroOnce('applause.mp3', 0.9);
      resolveMicrogame(true, `SNYGGT MÅLAT! SVERIGES FLAGGA ${pct}% 🇸🇪`);
    } else {
      playMicroOnce('downer_noise.mp3', 0.92);
      resolveMicrogame(false, `INTE KLAR! Bara ${pct}% rätt målat!`);
    }
  },

  update(dt) {
    // 1. Tidskontroll (Fail 1: Tiden slut)
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      playMicroOnce('downer_noise.mp3', 0.95);
      resolveMicrogame(false, 'TIDEN TOG SLUT! FLAGGAN BLEV INTE KLAR!');
      return;
    }

    // 2. Spawna & uppdatera fiender som förstör flaggan (Fail 2: För mycket förstört)
    this.enemySpawnT -= dt;
    if (this.enemySpawnT <= 0) {
      this.enemySpawnT = SETTINGS.difficulty === 'hard' ? 3.2 : 4.8;
      this.spawnEnemy();
    }

    const fr = this.flagRect;
    const cellW = fr.w / this.cols;
    const cellH = fr.h / this.rows;

    for (const en of this.enemies) {
      en.splatT -= dt;
      if (en.splatT <= 0) {
        en.splatT = SETTINGS.difficulty === 'hard' ? 1.4 : 2.1;
        const c = Math.max(0, Math.min(this.cols - 1, Math.floor((en.x - fr.x) / cellW)));
        const r = Math.max(0, Math.min(this.rows - 1, Math.floor((en.y - fr.y) / cellH)));
        if (this.grid[r][c] !== 'ruined') {
          this.grid[r][c] = 'ruined';
          this.ruinCount++;
          playMicroOnce('nope.mp3', 0.7);
          this.popups.push({ x: en.x, y: en.y - 24, text: 'KLADD! 💩', color: '#ff5252', t: 0.7 });

          if (this.ruinCount >= this.maxRuin) {
            playMicroOnce('explosion_big.mp3', 0.9);
            resolveMicrogame(false, 'FIENDEN FÖRSTÖRDE FLAGGAN! 💥');
            return;
          }
        }
      }
    }

    // 3. Popups
    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].t -= dt;
      this.popups[i].y -= 32 * dt;
      if (this.popups[i].t <= 0) this.popups.splice(i, 1);
    }
  },

  draw(ctx) {
    // Ateljé-bakgrund
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, W, H);

    const fr = this.flagRect;
    const cellW = fr.w / this.cols;
    const cellH = fr.h / this.rows;

    // Ram runt duken
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(fr.x - 10, fr.y - 10, fr.w + 20, fr.h + 20);
    ctx.strokeStyle = '#ffca28';
    ctx.lineWidth = 4;
    ctx.strokeRect(fr.x - 10, fr.y - 10, fr.w + 20, fr.h + 20);

    // Rita flaggans rutor + svag mall i bakgrunden
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const x = fr.x + c * cellW;
        const y = fr.y + r * cellH;
        const val = this.grid[r][c];
        const isYellowTarget = this.targetGrid[r][c] === 'yellow';

        if (val === 'blue') ctx.fillStyle = '#006aa7';
        else if (val === 'yellow') ctx.fillStyle = '#fecc00';
        else if (val === 'ruined') ctx.fillStyle = '#4a1d1f';
        else ctx.fillStyle = isYellowTarget ? 'rgba(254, 204, 0, 0.14)' : 'rgba(0, 106, 167, 0.14)';

        ctx.fillRect(x, y, cellW, cellH);
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, cellW, cellH);

        if (val === 'ruined') {
          ctx.font = '20px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('✖', x + cellW / 2, y + cellH / 2);
        }
      }
    }

    // Rita fiender som förstör flaggan
    for (const en of this.enemies) {
      ctx.font = '48px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(en.icon, en.x, en.y);
      ctx.fillStyle = '#ff5252';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText('KLICKA!', en.x, en.y - 32);
    }

    // Vänster panel: BLÅ & GUL FÄRGBURK (klicka för att välja + fylla på!)
    const drawBucket = (bx, by, colorName, hex, ammo) => {
      const active = this.activeColor === colorName;
      ctx.fillStyle = active ? '#334155' : '#0f172a';
      ctx.strokeStyle = active ? '#39ff14' : '#94a3b8';
      ctx.lineWidth = active ? 5 : 3;
      ctx.fillRect(bx, by, 148, 128);
      ctx.strokeRect(bx, by, 148, 128);

      ctx.fillStyle = hex;
      ctx.fillRect(bx + 24, by + 22, 100, 44);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${colorName === 'blue' ? 'BLÅ' : 'GUL'} (${Math.round((ammo / this.maxAmmo) * 100)}%)`, bx + 74, by + 84);
      ctx.fillStyle = '#ffeb3b';
      ctx.font = '12px sans-serif';
      ctx.fillText('Klicka = Välj / Fyll på', bx + 74, by + 108);
    };

    drawBucket(48, 180, 'blue',   '#006aa7', this.blueAmmo);
    drawBucket(48, 340, 'yellow', '#fecc00', this.yellowAmmo);

    // Höger sida: KLAR!-knapp
    ctx.fillStyle = '#2ecc71';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.fillRect(1010, 290, 210, 96);
    ctx.strokeRect(1010, 290, 210, 96);
    ctx.fillStyle = '#000';
    ctx.font = 'bold 30px "Russo One", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✅ KLAR!', 1115, 338);

    // HUD upptill
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(240, 74, 720, 48);
    ctx.strokeStyle = '#ffca28';
    ctx.lineWidth = 3;
    ctx.strokeRect(240, 74, 720, 48);
    ctx.fillStyle = '#ffeb3b';
    ctx.font = 'bold 18px "Russo One", sans-serif';
    ctx.fillText(
      `${this.paintType === 'paint' ? '🪣 MÅLARFÄRG' : '🖌️ VANLIG FÄRG'}  •  KLADD: ${this.ruinCount}/${this.maxRuin}  •  TID: ${Math.ceil(this.timeLeft)}s`,
      600, 98
    );

    // Popups
    for (const p of this.popups) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.t * 2);
      ctx.font = 'bold 20px "Russo One", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    }

    // Färgpensel som muspekare!
    ctx.save();
    ctx.translate(this.mx, this.my);
    ctx.rotate(-0.6);
    // Skaft
    ctx.fillStyle = '#8d6e63';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.fillRect(-5, -52, 10, 40);
    ctx.strokeRect(-5, -52, 10, 40);
    // Metallhylsa
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(-6, -14, 12, 10);
    // Penselborst med aktiv färg
    ctx.fillStyle = this.activeColor === 'blue' ? '#006aa7' : '#fecc00';
    ctx.beginPath();
    ctx.moveTo(-8, -4);
    ctx.lineTo(8, -4);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  },

  onMouseDown(x, y) {
    this.mx = x;
    this.my = y;

    // 1. Klicka bort fiende direkt!
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const en = this.enemies[i];
      if (Math.hypot(x - en.x, y - en.y) <= en.r + 14) {
        this.enemies.splice(i, 1);
        playMicroOnce('hit.mp3', 0.85);
        this.popups.push({ x: en.x, y: en.y, text: 'BORTA!', color: '#39ff14', t: 0.55 });
        return;
      }
    }

    // 2. Klick på blå färgburk (välj + fyll på till 100%)
    if (x >= 48 && x <= 196 && y >= 180 && y <= 308) {
      this.activeColor = 'blue';
      this.blueAmmo = this.maxAmmo;
      playMicroOnce('pling.mp3', 0.7);
      return;
    }

    // 3. Klick på gul färgburk (välj + fyll på till 100%)
    if (x >= 48 && x <= 196 && y >= 340 && y <= 468) {
      this.activeColor = 'yellow';
      this.yellowAmmo = this.maxAmmo;
      playMicroOnce('pling.mp3', 0.7);
      return;
    }

    // 4. Klick på KLAR!-knappen
    if (x >= 1010 && x <= 1220 && y >= 290 && y <= 386) {
      this.evaluateFlag();
      return;
    }

    // 5. Börja måla på flaggan
    this.painting = true;
    this.paintAt(x, y);
  },

  onMouseMove(x, y) {
    this.mx = x;
    this.my = y;
    if (this.painting) this.paintAt(x, y);
  },

  onMouseUp() {
    this.painting = false;
  }
};

/* === NYTT MIKROSPEL: REBUS-SPEL MED VEKTORRITADE BILDER === */
const gameRebusVector = {
  id: 'rebusVector',
  noTimer: true,
  command: 'LÖS REBUSEN & KLICKA "KOLLA"!',
  baseTime: 99,
  timeLeft: 22,
  typed: '',
  wrongAttempts: 0,
  maxWrong: 2,
  current: null,
  statusMsg: '',
  statusColor: '#ffeb3b',
  checkBtn: { x: W / 2 + 165, y: 455, w: 155, h: 66 },
  _kd: null,

  // Vektorritade ikoner direkt på canvas (0 externa filer krävs!)
  drawVector(ctx, type, cx, cy, s = 1) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (type === 'tegel') {
      ctx.fillStyle = '#c0392b';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 3;
      ctx.fillRect(-46, -24, 92, 48);
      ctx.strokeRect(-46, -24, 92, 48);
      ctx.fillStyle = '#922b21';
      ctx.fillRect(-46, -24, 92, 10);
      ctx.fillStyle = '#ecf0f1';
      ctx.beginPath(); ctx.arc(-24, 4, 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 4, 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(24, 4, 5, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'bat') {
      // Skrov
      ctx.fillStyle = '#8d6e63';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-48, 8); ctx.lineTo(48, 8);
      ctx.lineTo(34, 34); ctx.lineTo(-34, 34);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Mast & segel
      ctx.strokeStyle = '#4e342e';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(0, -40); ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(2, -38); ctx.lineTo(38, 2); ctx.lineTo(2, 2);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else if (type === 'sol') {
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 4;
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 28, Math.sin(a) * 28);
        ctx.lineTo(Math.cos(a) * 44, Math.sin(a) * 44);
        ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (type === 'ros') {
      ctx.strokeStyle = '#16a34a';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 42); ctx.stroke();
      ctx.fillStyle = '#22c55e';
      ctx.beginPath(); ctx.ellipse(-14, 22, 12, 6, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e11d48';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(0, -14, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(-8, -16, 10, 0, Math.PI * 1.4); ctx.stroke();
    } else if (type === 'bil') {
      ctx.fillStyle = '#3b82f6';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 3;
      ctx.fillRect(-48, -6, 96, 30);
      ctx.strokeRect(-48, -6, 96, 30);
      ctx.beginPath();
      ctx.moveTo(-28, -6); ctx.lineTo(-16, -28);
      ctx.lineTo(18, -28); ctx.lineTo(30, -6);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(-14, -22, 28, 14);
      ctx.fillStyle = '#111';
      ctx.beginPath(); ctx.arc(-28, 24, 12, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(28, 24, 12, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'hus') {
      ctx.fillStyle = '#fde68a';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 3;
      ctx.fillRect(-38, -8, 76, 46);
      ctx.strokeRect(-38, -8, 76, 46);
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(-46, -8); ctx.lineTo(0, -44); ctx.lineTo(46, -8);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-10, 10, 20, 28);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-30, 4, 14, 14);
      ctx.fillRect(16, 4, 14, 14);
    } else if (type === 'is') {
      ctx.fillStyle = '#7dd3fc';
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-36, -12); ctx.lineTo(0, -34); ctx.lineTo(36, -12);
      ctx.lineTo(28, 30); ctx.lineTo(-28, 30);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-18, -8); ctx.lineTo(-4, 12); ctx.stroke();
    } else if (type === 'glas') {
      ctx.fillStyle = 'rgba(186, 230, 253, 0.85)';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-24, -36); ctx.lineTo(24, -36);
      ctx.lineTo(16, 36); ctx.lineTo(-16, 36);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.ellipse(0, -36, 24, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (type === 'sko') {
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-38, -22); ctx.lineTo(-14, -22);
      ctx.lineTo(-6, 4); ctx.lineTo(44, 12);
      ctx.lineTo(44, 30); ctx.lineTo(-38, 30);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.fillRect(-38, 22, 82, 8);
    } else if (type === 'ost') {
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-42, 24); ctx.lineTo(42, 24);
      ctx.lineTo(42, -10); ctx.lineTo(-28, -28);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#eab308';
      ctx.beginPath(); ctx.arc(-10, 6, 7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(18, 10, 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(6, -6, 6, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'katt') {
      ctx.fillStyle = '#f97316';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-26, -12); ctx.lineTo(-32, -40); ctx.lineTo(-6, -24); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(26, -12);  ctx.lineTo(32, -40);  ctx.lineTo(6, -24);  ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 4, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#000';
      ctx.beginPath(); ctx.arc(-10, -2, 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(10, -2, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ec4899';
      ctx.beginPath(); ctx.moveTo(-5, 6); ctx.lineTo(5, 6); ctx.lineTo(0, 12); ctx.closePath(); ctx.fill();
    } else if (type === 'tag') {
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 3;
      ctx.fillRect(-44, -22, 88, 44);
      ctx.strokeRect(-44, -22, 88, 44);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-34, -12, 20, 16);
      ctx.fillRect(-6, -12, 20, 16);
      ctx.fillRect(22, -12, 16, 16);
      ctx.fillStyle = '#64748b';
      ctx.beginPath(); ctx.arc(-26, 24, 9, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(26, 24, 9, 0, Math.PI * 2); ctx.fill();
    }

    ctx.restore();
  },

  start() {
    const diffId = (typeof SETTINGS !== 'undefined' && SETTINGS.difficulty) ? SETTINGS.difficulty : 'medium';

    const easyPool = [
      {
        answer: 'SOLROS',
        tokens: [{ t: 'vec', v: 'sol' }, { t: 'op', v: '+' }, { t: 'vec', v: 'ros' }]
      },
      {
        answer: 'BILHUS',
        tokens: [{ t: 'vec', v: 'bil' }, { t: 'op', v: '+' }, { t: 'vec', v: 'hus' }]
      },
      {
        answer: 'ISGLASS',
        tokens: [{ t: 'vec', v: 'is' }, { t: 'op', v: '+' }, { t: 'vec', v: 'glas' }, { t: 'op', v: '+' }, { t: 'txt', v: 'S' }]
      }
    ];

    const mediumPool = [
      {
        answer: 'SEGELBÅT',
        tokens: [
          { t: 'txt', v: 'S' }, { t: 'op', v: '+' },
          { t: 'vec', v: 'tegel' }, { t: 'op', v: '-' },
          { t: 'txt', v: 'T' }, { t: 'op', v: '+' },
          { t: 'vec', v: 'bat' }
        ]
      },
      {
        answer: 'OSTKAKA',
        tokens: [
          { t: 'vec', v: 'ost' }, { t: 'op', v: '+' },
          { t: 'vec', v: 'katt' }, { t: 'op', v: '-' },
          { t: 'txt', v: 'TT' }, { t: 'op', v: '+' },
          { t: 'txt', v: 'KA' }
        ]
      },
      {
        answer: 'SKOHUS',
        tokens: [
          { t: 'vec', v: 'sko' }, { t: 'op', v: '+' },
          { t: 'vec', v: 'hus' }
        ]
      }
    ];

    const hardPool = [
      {
        answer: 'SEGELBÅT',
        tokens: [
          { t: 'txt', v: 'S' }, { t: 'op', v: '+' },
          { t: 'vec', v: 'tegel' }, { t: 'op', v: '-' },
          { t: 'txt', v: 'T' }, { t: 'op', v: '+' },
          { t: 'vec', v: 'bat' }
        ]
      },
      {
        answer: 'SOLGLAS',
        tokens: [
          { t: 'vec', v: 'sol' }, { t: 'op', v: '+' },
          { t: 'vec', v: 'glas' }
        ]
      },
      {
        answer: 'ROSTÅG',
        tokens: [
          { t: 'vec', v: 'ros' }, { t: 'op', v: '+' },
          { t: 'vec', v: 'tag' }
        ]
      },
      {
        answer: 'BILSKO',
        tokens: [
          { t: 'vec', v: 'bil' }, { t: 'op', v: '+' },
          { t: 'vec', v: 'sko' }
        ]
      }
    ];

    const pool = diffId === 'hard' ? hardPool : (diffId === 'easy' ? easyPool : mediumPool);
    this.current = pool[Math.floor(Math.random() * pool.length)];

    this.timeLeft = diffId === 'hard' ? 18 : (diffId === 'easy' ? 28 : 22);
    this.maxWrong = diffId === 'hard' ? 2  : (diffId === 'easy' ? 3  : 2);
    this.wrongAttempts = 0;
    this.typed = '';
    this.statusMsg = 'Skriv ordet och klicka på "KOLLA" (eller Enter)!';
    this.statusColor = '#ffeb3b';

    this._kd = (e) => {
      if (e.key === 'Backspace') {
        this.typed = this.typed.slice(0, -1);
        SFX.click();
      } else if (e.key === 'Enter') {
        this.checkAnswer();
      } else if (/^[a-zA-ZåäöÅÄÖ]$/.test(e.key) && this.typed.length < 16) {
        this.typed += e.key.toUpperCase();
        SFX.click();
      }
    };
    window.addEventListener('keydown', this._kd);
  },

  cleanup() {
    if (this._kd) window.removeEventListener('keydown', this._kd);
  },

  checkAnswer() {
    const clean = this.typed.trim().toUpperCase();
    if (!clean) return;

    if (clean === this.current.answer) {
      playMicroOnce('applause.mp3', 0.9);
      resolveMicrogame(true, `RÄTT! "${this.current.answer}"! 🧠✅`);
    } else {
      this.wrongAttempts++;
      playMicroOnce('windows_error.wav', 0.88);
      if (this.wrongAttempts >= this.maxWrong) {
        resolveMicrogame(false, `FEL! Rätt svar var "${this.current.answer}"!`);
      } else {
        this.statusMsg = `❌ Fel svar! (${this.wrongAttempts}/${this.maxWrong} fel) — försök igen!`;
        this.statusColor = '#ff5252';
      }
    }
  },

  update(dt) {
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      playMicroOnce('downer_noise.mp3', 0.9);
      resolveMicrogame(false, `TIDEN SLUT! Rätt svar var "${this.current.answer}"!`);
    }
  },

  draw(ctx) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, W, H);

    // Rebus-tavla
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#ffca28';
    ctx.lineWidth = 5;
    ctx.fillRect(90, 125, W - 180, 260);
    ctx.strokeRect(90, 125, W - 180, 260);

    // Rita alla tokens (text, vektorbilder & + / -) centrerat
    const tokens = this.current.tokens;
    const stepW = Math.min(132, (W - 260) / Math.max(1, tokens.length));
    const startX = W / 2 - ((tokens.length - 1) * stepW) / 2;
    const midY = 255;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    tokens.forEach((tk, idx) => {
      const tx = startX + idx * stepW;
      if (tk.t === 'vec') {
        this.drawVector(ctx, tk.v, tx, midY, 0.95);
      } else if (tk.t === 'op') {
        ctx.fillStyle = tk.v === '+' ? '#39ff14' : '#ff5252';
        ctx.font = 'bold 54px sans-serif';
        ctx.fillText(tk.v, tx, midY);
      } else {
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 58px "Russo One", sans-serif';
        ctx.fillText(tk.v, tx, midY);
      }
    });

    // Inmatningsruta
    ctx.fillStyle = '#000000';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4;
    ctx.fillRect(W / 2 - 320, 455, 465, 66);
    ctx.strokeRect(W / 2 - 320, 455, 465, 66);

    ctx.fillStyle = this.typed ? '#39ff14' : '#64748b';
    ctx.font = 'bold 34px monospace';
    ctx.fillText(this.typed || 'SKRIV SVAR...', W / 2 - 87, 488);

    // Knapp: "KOLLA"
    const b = this.checkBtn;
    ctx.fillStyle = '#2ecc71';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.strokeRect(b.x, b.y, b.w, b.h);
    ctx.fillStyle = '#000';
    ctx.font = 'bold 26px "Russo One", sans-serif';
    ctx.fillText('KOLLA', b.x + b.w / 2, b.y + b.h / 2 + 1);

    // Status & Timer
    ctx.fillStyle = this.statusColor;
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(this.statusMsg, W / 2, 565);

    ctx.fillStyle = this.timeLeft <= 6 ? '#ff5252' : '#ffeb3b';
    ctx.font = 'bold 22px "Russo One", sans-serif';
    ctx.fillText(`TID: ${Math.ceil(this.timeLeft)}s  •  FEL: ${this.wrongAttempts}/${this.maxWrong}`, W / 2, 86);
  },

  onMouseDown(x, y) {
    const b = this.checkBtn;
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      this.checkAnswer();
    }
  }
};

const ALL_MICROGAMES = [
  gameCount, gameSpell, gameBankLaserMaze, gameSortBalls, gameFriendOrFoeShoot, gameQuickTargetScore, gameBalloon, gamePaintSwedenFlag, gameBiathlon, gameSonicRingArena, gameTopDownElimination, gameSniperRange, gameMario64Slide, gameBombBalance, gameDeviceUnlock, gameHeistStealth, gameProtectToad, gameParkingPay, gameFrogger, gameLevelCrossing, gameBalloonBattle, gameBoomboxFreezeRun, gameLanSeat, gamePantSort, gameVirusCleanupCRT, gameScratchTicket, gameBalloonCourse, gameDontSmile, gameCookieBanner, gamePS2Disc, gameLowerVolume, gameDownload99, gameTrainTransfer,
  gameSequence, gameShoot, gameAirBombDrop, gameCancelSub, gameRebusVector, gameHackAudio, gameWinLogin, gamePhishingMail, gameElevatorVsStairs, gamePipEscape, gamePdfNoExt, gamePuzzleFolder, gameKamekBowserSurvive, gameCloseTabs, gameNoKamek, gameFindCharger, gameRetroDeckStop, gameModernAudioHunt, gameMusicalChairs, gameBoomboxAssault, gameBowserBlast, gameDayAtRaces, gameDestroySpeaker, gameMario1_1,
  gamePopups, gameSpaceGauntlet, gameScroll, gameArcadeScore10k, gameTiming, gameStayIn, gameCarRadioCheckpoint, gameRotaryPhone, gameQuickDraw, gameCatchGlass, gameShellParry, gameAnswerPhone, gameDoubleClickFaces, gameStereoEar, gameScrollPump,
  gameAlarmKaos, gameWinUpdate, gameMuteTab, gameNoMuteButton, gameInverted, gameDuckHunt, gameTugOfWar, gameButtonMash, gameDiceBlock, gameHotRopeJump,
  gameScreamGlass, gameBeQuiet, gameWaveSmoke, gameCapsLock, gameCrashBoulder, gameParking, gamePoliceChase, gameRPS, gameCoinFlip, gameUsbBrake, gameShakeCan,
  gameDice, gameCutWire, gameSlots, gameKamekChests, gameTargetOrCow, gameSecurityDoor, gameToadFence, gameAutoplayAd, gameCaptcha, gameFakeDownload, gameVideoQuality,
  gameDodgeArena, gameArenaFight, gamePuzzleOrder, gamePuzzleOddOne, gamePuzzleLock, gameUsbMash, gameUsbSpin, gameBuzzColor, gameBuzzRed
];

const ALL_BOSSES = [bossKamek, bossPairOfAces, bossNGin, bossBowser, bossNeonOverlord, bossKingBoo, bossEggman, bossCortex];
