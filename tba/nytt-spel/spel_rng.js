
// --- 67. MARIO PARTY BATTLE: BOWSER'S BIG BLAST! (LUCK / RNG) ---
const gameBowserBlast = {
  id: 'bowserBlast',
  command: 'TRYCK PÅ EN SÄKER DETONATOR!',
  baseTime: 5.5,
  bombIdx: 0,
  pickedIdx: -1,
  colors: ['#e74c3c', '#3498db', '#2ecc71', '#f1c40f', '#9b59b6'],

  start() {
    this.bombIdx = Math.floor(Math.random() * 5);
    this.pickedIdx = -1;
    playMicroOnce("08 - 001A - Let's a go.wav", 0.8);
  },

  update() {},

  draw(ctx) {
    ctx.fillStyle = '#1b1033';
    ctx.fillRect(0, 0, W, H);

    // Stor Bowser-bomb i mitten upptill
    ctx.fillStyle = '#111';
    ctx.strokeStyle = '#ff5252';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(W / 2, 225, 95, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawBowser(ctx, W / 2, 225, 130);

    ctx.fillStyle = '#ffeb3b';
    ctx.font = '36px Bangers';
    ctx.textAlign = 'center';
    ctx.fillText('💣 4 SPAKAR ÄR SÄKRA — 1 SPRÄNGER BOWSER-BOMBEN!', W / 2, 360);

    // 5 detonatorer
    for (let i = 0; i < 5; i++) {
      const x = 240 + i * 200;
      const y = 490;
      const pressed = this.pickedIdx === i;

      // Plunger-handtag
      ctx.fillStyle = '#bdc3c7';
      ctx.fillRect(x - 10, pressed ? y - 35 : y - 75, 20, pressed ? 35 : 75);
      ctx.fillStyle = this.colors[i];
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 4;
      ctx.fillRect(x - 45, pressed ? y - 50 : y - 90, 90, 22);
      ctx.strokeRect(x - 45, pressed ? y - 50 : y - 90, 90, 22);

      // Detonatorlåda
      ctx.fillStyle = this.colors[i];
      ctx.fillRect(x - 55, y, 110, 95);
      ctx.strokeRect(x - 55, y, 110, 95);
      ctx.fillStyle = '#000';
      ctx.font = '38px Luckiest Guy';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1), x, y + 50);
    }
  },

  onMouseDown(x, y) {
    if (this.pickedIdx !== -1) return;
    for (let i = 0; i < 5; i++) {
      const bx = 240 + i * 200;
      if (x >= bx - 60 && x <= bx + 60 && y >= 395 && y <= 590) {
        this.pickedIdx = i;
        if (i === this.bombIdx) {
          playMicroOnce('bowser_roar.mp3', 0.9);
          playMicroOnce('explosion.mp3', 0.95);
          resolveMicrogame(false, 'KABOOM!! DU VALDE BOMBEN!');
        } else {
          playMicroOnce('ding-sound-effect_1.mp3', 0.9);
          resolveMicrogame(true, 'PUH! SÄKER DETONATOR!');
        }
        break;
      }
    }
  }
};

// --- 68. MARIO PARTY BATTLE: DAY AT THE RACES! (LUCK / RNG) ---
const gameDayAtRaces = {
  id: 'dayAtRaces',
  command: 'VÄLJ EN VINNARE I LOPPET!',
  baseTime: 7.0,
  phase: 'pick', // 'pick' | 'race'
  pickedIdx: -1,
  racers: [],

  start() {
    this.phase = 'pick';
    this.pickedIdx = -1;
    const names = [
      { name: 'THWOMP',  icon: '🗿', color: '#7f8c8d' },
      { name: 'BOO',     icon: '👻', color: '#ecf0f1' },
      { name: 'BOB-OMB', icon: '💣', color: '#34495e' },
      { name: 'KOOPA',   icon: '🐢', color: '#2ecc71' }
    ];
    this.racers = names.map((n, i) => ({
      ...n,
      x: 220,
      y: 210 + i * 115,
      speed: 260 + Math.random() * 140
    }));
  },

  update(dt) {
    if (this.phase !== 'race') return;

    for (let i = 0; i < this.racers.length; i++) {
      const r = this.racers[i];
      // Slumpvis fartändring under loppet (äkta Mario Party-kaos!)
      if (Math.random() < 0.08) {
        r.speed = 210 + Math.random() * 340;
      }
      r.x += r.speed * dt * (0.85 + speedMult * 0.15);

      if (r.x >= 1090) {
        if (i === this.pickedIdx) {
          playMicroOnce('08 - 0019 - Yippee.wav', 0.9);
          resolveMicrogame(true, `${r.name} VANN LOPPET!`);
        } else {
          playMicroOnce('fail.mp3', 0.85);
          resolveMicrogame(false, `${r.name} VANN — DU KOM TVÅA!`);
        }
        return;
      }
    }
  },

  draw(ctx) {
    ctx.fillStyle = '#1e8449';
    ctx.fillRect(0, 0, W, H);

    // Mållinje till höger
    ctx.fillStyle = '#fff';
    ctx.fillRect(1090, 150, 24, 465);
    ctx.fillStyle = '#000';
    for (let y = 150; y < 610; y += 40) ctx.fillRect(1090, y, 24, 20);

    ctx.fillStyle = '#ffeb3b';
    ctx.font = '38px Bangers';
    ctx.textAlign = 'center';
    ctx.fillText(
      this.phase === 'pick' ? '🏇 KLICKA PÅ DEN DU TROR VINNER!' : `HEJAR PÅ: ${this.racers[this.pickedIdx].name}!`,
      W / 2, 105
    );

    this.racers.forEach((r, i) => {
      // Löparbana
      ctx.fillStyle = i === this.pickedIdx ? 'rgba(255, 235, 59, 0.25)' : 'rgba(0, 0, 0, 0.35)';
      ctx.fillRect(120, r.y - 44, 1020, 88);

      // Val-knapp till vänster
      if (this.phase === 'pick') {
        ctx.fillStyle = r.color;
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 4;
        ctx.fillRect(130, r.y - 34, 175, 68);
        ctx.strokeRect(130, r.y - 34, 175, 68);
        ctx.fillStyle = i === 1 ? '#000' : '#fff';
        ctx.font = '26px Luckiest Guy';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(r.name, 217, r.y + 2);
      }

      // Löpare
      ctx.font = '68px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(r.icon, this.phase === 'pick' ? 360 : r.x, r.y);
    });
  },

  onMouseDown(x, y) {
    if (this.phase !== 'pick') return;
    this.racers.forEach((r, i) => {
      if (x >= 120 && x <= 420 && y >= r.y - 44 && y <= r.y + 44) {
        this.pickedIdx = i;
        this.phase = 'race';
        playMicroOnce('go.mp3', 0.85);
      }
    });
  }
};

// --- 20. KASTA JÄTTETÄRNINGEN! (RNG) ---
const gameDice = {
  id: 'dice',
  command: 'SLÅ 4, 5 ELLER 6!',
  baseTime: 4.5,
  rolling: true, val: 1, timer: 0,
  start() { this.rolling = true; this.val = 1; this.timer = 0; },
  update(dt) {
    if (this.rolling) {
      this.timer += dt;
      if (this.timer > 0.06) {
        this.timer = 0;
        this.val = 1 + Math.floor(Math.random() * 6);
      }
    }
  },
  draw(ctx) {
    ctx.fillStyle = '#145a32'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 8;
    ctx.fillRect(W / 2 - 110, 220, 220, 220); ctx.strokeRect(W / 2 - 110, 220, 220, 220);
    ctx.fillStyle = this.val >= 4 ? '#2ecc71' : '#e74c3c';
    ctx.font = '130px Luckiest Guy'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(this.val, W / 2, 338);

    ctx.fillStyle = '#ffeb3b'; ctx.font = '36px Bangers';
    ctx.fillText('KLICKA ELLER TRYCK SPACE FÖR ATT STANNA TÄRNINGEN!', W / 2, 520);
  },
  stopDice() {
    if (!this.rolling) return;
    this.rolling = false;
    this.val = 1 + Math.floor(Math.random() * 6);
    SFX.click();
    if (this.val >= 4) resolveMicrogame(true, `DU SLOG ${this.val}! TUR!`);
    else {
      playMicroOnce('sad_trombone.mp3', 0.8);
      resolveMicrogame(false, `DU SLOG ${this.val}! OTUR!`);
    }
  },
  onMouseDown() { this.stopDice(); },
  onKeyDown(e) { if (e.code === 'Space') this.stopDice(); }
};

// --- 21. KLIPP RÄTT SLADD! (MED SAX- & TRÅDKLIPP-ANIMATION!) ---
const gameCutWire = {
  id: 'cutWire',
  command: 'KLIPP RÄTT SLADD!',
  baseTime: 5.0,
  badIdx: 0,
  cutIdx: -1,
  cutAnim: 0,
  colors: ['#e74c3c', '#3498db', '#f1c40f'],
  names: ['RÖD', 'BLÅ', 'GUL'],

  start() {
    this.badIdx = Math.floor(Math.random() * 3);
    this.cutIdx = -1;
    this.cutAnim = 0;
  },

  update(dt) {
    if (this.cutIdx !== -1 && this.cutAnim < 1) {
      this.cutAnim = Math.min(1, this.cutAnim + dt * 5);
    }
  },

  draw(ctx) {
    ctx.fillStyle = '#1c1c1c'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffeb3b'; ctx.font = '38px Bangers'; ctx.textAlign = 'center';
    ctx.fillText('💣 2 SLADDAR DESARMERAR – 1 SPRÄNGER BOMBEN!', W / 2, 130);

    for (let i = 0; i < 3; i++) {
      const y = 250 + i * 130;

      if (this.cutIdx === i) {
        // Avklippt tråd i två halvor som drar isär + gnistor!
        const gap = 35 + this.cutAnim * 75;
        ctx.fillStyle = this.colors[i];
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 5;

        // Vänster trådhalva
        ctx.fillRect(260, y - 24, 380 - gap, 48);
        ctx.strokeRect(260, y - 24, 380 - gap, 48);

        // Höger trådhalva
        ctx.fillRect(W / 2 + gap, y - 24, 380 - gap, 48);
        ctx.strokeRect(W / 2 + gap, y - 24, 380 - gap, 48);

        // Sax & gnistor i mitten
        ctx.font = '68px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('✂️', W / 2, y - 16 - this.cutAnim * 18);
        ctx.font = '44px sans-serif';
        ctx.fillText('✨⚡✨', W / 2, y + 18);
      } else {
        // Hel tråd
        ctx.fillStyle = this.colors[i];
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 6;
        ctx.fillRect(260, y - 32, 760, 64);
        ctx.strokeRect(260, y - 32, 760, 64);

        ctx.fillStyle = '#000';
        ctx.font = '34px Luckiest Guy';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`✂️ KLIPP ${this.names[i]}`, W / 2, y + 4);
      }
    }
  },

  onMouseDown(x, y) {
    if (this.cutIdx !== -1 || x < 260 || x > 1020) return;
    for (let i = 0; i < 3; i++) {
      const cy = 250 + i * 130;
      if (y >= cy - 35 && y <= cy + 35) {
        this.cutIdx = i;
        this.cutAnim = 0.2;
        if (i === this.badIdx) {
          playMicroOnce('explosion_big.mp3', 0.95);
          resolveMicrogame(false, 'KABOOM! FEL SLADD!');
        } else {
          playMicroOnce('ding-sound-effect_1.mp3', 0.9);
          resolveMicrogame(true, 'TRÅD KLIPPT — BOMB DESARMERAD!');
        }
        break;
      }
    }
  }
};

// --- 22. ENARMAD BANDIT (SLOTS) ---
const gameSlots = {
  id: 'slots',
  command: 'STANNA HJULEN (2 LIKA)!',
  baseTime: 6.0,
  syms: ['⭐', '🍄', '🍒', '💎', 'kamek'],
  reels: ['⭐', '🍄', '🍒'],
  stopped: 0, timer: 0,
  start() { this.stopped = 0; this.timer = 0; },
  update(dt) {
    this.timer += dt;
    if (this.timer > 0.08) {
      this.timer = 0;
      for (let i = this.stopped; i < 3; i++) {
        this.reels[i] = this.syms[Math.floor(Math.random() * this.syms.length)];
      }
    }
  },
  draw(ctx) {
    ctx.fillStyle = '#4a148c'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffeb3b'; ctx.font = '36px Bangers'; ctx.textAlign = 'center';
    ctx.fillText('KLICKA / SPACE FÖR ATT STANNA! (UNDVIK KAMEK!)', W / 2, 130);

    for (let i = 0; i < 3; i++) {
      const x = 390 + i * 250;
      ctx.fillStyle = i < this.stopped ? '#fff8e1' : '#e0e0e0';
      ctx.strokeStyle = '#ffca28'; ctx.lineWidth = 8;
      ctx.fillRect(x - 95, 220, 190, 220); ctx.strokeRect(x - 95, 220, 190, 220);

      if (this.reels[i] === 'kamek') {
        drawKamek(ctx, x, 330, 120);
      } else {
        ctx.font = '100px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(this.reels[i], x, 335);
      }
    }
  },
  stopNext() {
    if (this.stopped >= 3) return;
    SFX.click();
    this.stopped++;
    if (this.stopped === 3) {
      if (this.reels.includes('kamek')) {
        playMicroOnce('kamek.mp3', 0.85);
        resolveMicrogame(false, 'KAMEK FÖRSTÖRDE JACKPOTEN!');
      } else if (this.reels[0] === this.reels[1] || this.reels[1] === this.reels[2] || this.reels[0] === this.reels[2]) {
        playMicroOnce('money-soundfx.mp3', 0.85);
        resolveMicrogame(true, 'JACKPOT!');
      } else {
        playMicroOnce('joke_drum_effect.mp3', 0.85);
        resolveMicrogame(false, 'INGA PAR!');
      }
    }
  },
  onMouseDown() { this.stopNext(); },
  onKeyDown(e) { if (e.code === 'Space') this.stopNext(); }
};

// --- 23. KAMEKS 3 KISTOR (MED ÖPPNINGSANIMATION AV LOCKET!) ---
const gameKamekChests = {
  id: 'kamekChests',
  command: 'ÖPPNA EN GULDKISTA!',
  baseTime: 5.0,
  kamekIdx: 0,
  opened: -1,
  openAnim: 0, // 0 = stängd -> 1 = helt öppen

  start() {
    this.kamekIdx = Math.floor(Math.random() * 3);
    this.opened = -1;
    this.openAnim = 0;
  },

  update(dt) {
    if (this.opened !== -1 && this.openAnim < 1) {
      this.openAnim = Math.min(1, this.openAnim + dt * 4.5);
    }
  },

  drawChest(ctx, cx, cy, openP, isKamek) {
    // 1. Kistans underdel
    ctx.fillStyle = '#5d4037';
    ctx.strokeStyle = '#ffca28';
    ctx.lineWidth = 5;
    ctx.fillRect(cx - 95, cy - 10, 190, 95);
    ctx.strokeRect(cx - 95, cy - 10, 190, 95);

    // 2. Innehåll som stiger upp när locket öppnas
    if (openP > 0.1) {
      const rise = openP * 48;
      // Guldglöd eller lila Kamek-glöd
      const glow = ctx.createRadialGradient(cx, cy - rise, 10, cx, cy - rise, 110);
      glow.addColorStop(0, isKamek ? 'rgba(224, 64, 251, 0.85)' : 'rgba(255, 235, 59, 0.85)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(cx, cy - rise, 110, 0, Math.PI * 2); ctx.fill();

      if (isKamek) {
        drawKamek(ctx, cx, cy - rise, 110 * Math.min(1, openP * 1.3));
      } else {
        ctx.font = `${Math.round(86 * Math.min(1, openP * 1.3))}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('💰', cx, cy - rise);
      }
    }

    // 3. Kistans lock (fälls bakåt/uppåt baserat på openP)
    const lidH = 58 * (1 - openP * 0.72);
    const lidY = cy - 10 - lidH - openP * 44;
    ctx.fillStyle = '#795548';
    ctx.strokeStyle = '#ffca28';
    ctx.lineWidth = 5;
    ctx.fillRect(cx - 98, lidY, 196, lidH);
    ctx.strokeRect(cx - 98, lidY, 196, lidH);

    // Guldlås i mitten (när stängd)
    if (openP < 0.3) {
      ctx.fillStyle = '#ffca28';
      ctx.fillRect(cx - 18, cy - 26, 36, 32);
    }
  },

  draw(ctx) {
    drawBgImage(ctx, 'pirate', '#2e1a0b', 0.35);
    ctx.fillStyle = '#ffeb3b'; ctx.font = '38px Bangers'; ctx.textAlign = 'center';
    ctx.fillText('2 KISTOR HAR GULD – 1 GÖMMER KAMEK!', W / 2, 130);

    for (let i = 0; i < 3; i++) {
      const x = 340 + i * 300;
      const openP = this.opened === i ? this.openAnim : 0;
      this.drawChest(ctx, x, 385, openP, i === this.kamekIdx);
    }
  },

  onMouseDown(x, y) {
    if (this.opened !== -1) return;
    for (let i = 0; i < 3; i++) {
      const cx = 340 + i * 300, cy = 370;
      if (x >= cx - 105 && x <= cx + 105 && y >= cy - 95 && y <= cy + 95) {
        this.opened = i;
        this.openAnim = 0.15;
        playMicroOnce('cartoon-boing_7vRWDIc.mp3', 0.65);

        if (i === this.kamekIdx) {
          playMicroOnce('kamek.mp3', 0.9);
          resolveMicrogame(false, 'KAMEK HOPPADE UT!');
        } else {
          playMicroOnce('money-soundfx.mp3', 0.9);
          resolveMicrogame(true, 'GULDSKATT! 💰');
        }
        break;
      }
    }
  }
};


// --- 39. STEN, SAX, PÅSE MOT KAMEK! (RNG) ---
const gameRPS = {
  id: 'rps',
  command: 'SLÅ KAMEK I STEN-SAX-PÅSE!',
  baseTime: 5.0,
  choices: [
    { id: 0, name: 'STEN', icon: '🪨' },
    { id: 1, name: 'SAX',  icon: '✂️' },
    { id: 2, name: 'PÅSE', icon: '📄' }
  ],
  picked: false,
  start() { this.picked = false; },
  update() {},
  draw(ctx) {
    ctx.fillStyle = '#2d0b4e'; ctx.fillRect(0, 0, W, H);
    drawKamek(ctx, W / 2, 190, 125);
    ctx.fillStyle = '#ffeb3b'; ctx.font = '36px Bangers'; ctx.textAlign = 'center';
    ctx.fillText('VÄLJ SNABBT – OAVGJORT = FÖRLUST!', W / 2, 300);

    this.choices.forEach((ch, i) => {
      const bx = 340 + i * 300, by = 460;
      ctx.fillStyle = '#ffca28'; ctx.strokeStyle = '#000'; ctx.lineWidth = 6;
      ctx.fillRect(bx - 105, by - 85, 210, 170); ctx.strokeRect(bx - 105, by - 85, 210, 170);
      ctx.font = '74px sans-serif'; ctx.textBaseline = 'middle';
      ctx.fillText(ch.icon, bx, by - 16);
      ctx.fillStyle = '#000'; ctx.font = '32px Luckiest Guy';
      ctx.fillText(ch.name, bx, by + 56);
    });
  },
  onMouseDown(x, y) {
    if (this.picked) return;
    this.choices.forEach((ch, i) => {
      const bx = 340 + i * 300, by = 460;
      if (x >= bx - 105 && x <= bx + 105 && y >= by - 85 && y <= by + 85) {
        this.picked = true;
        SFX.click();
        const kamekPick = Math.floor(Math.random() * 3);
        const kName = this.choices[kamekPick].name;
        const win = (ch.id === 0 && kamekPick === 1) || (ch.id === 1 && kamekPick === 2) || (ch.id === 2 && kamekPick === 0);
        if (win) {
          playMicroOnce('win.mp3', 0.85);
          resolveMicrogame(true, `VINST! KAMEK VALDE ${kName}!`);
        } else {
          playMicroOnce('kamek.mp3', 0.85);
          resolveMicrogame(false, `KAMEK VALDE ${kName}!`);
        }
      }
    });
  }
};

// --- 40. SINGLA SLANT (50/50 MED VEKTORRITAD 10-KRONA!) ---
const gameCoinFlip = {
  id: 'coinFlip',
  command: 'KRONA ELLER KLAVE?',
  baseTime: 6.5,
  phase: 'pick', // 'pick' | 'flipping' | 'landed' | 'done'
  pickedKrona: false,
  resultIsKrona: false,
  flipT: 0,
  flipDuration: 1.05,
  landedT: 0,

  start() {
    this.phase = 'pick';
    this.pickedKrona = false;
    this.resultIsKrona = false;
    this.flipT = 0;
    this.landedT = 0;
  },

  update(dt) {
    if (this.phase === 'flipping') {
      this.flipT += dt;
      if (this.flipT >= this.flipDuration) {
        this.flipT = this.flipDuration;
        this.phase = 'landed';
        this.landedT = 0.65;
        playMicroOnce('pling.mp3', 0.85);
      }
    } else if (this.phase === 'landed') {
      this.landedT -= dt;
      if (this.landedT <= 0) {
        this.phase = 'done';
        const won = this.pickedKrona === this.resultIsKrona;
        if (won) {
          playMicroOnce('money-soundfx.mp3', 0.85);
          resolveMicrogame(true, this.resultIsKrona ? 'DET BLEV KRONA! TUR!' : 'DET BLEV KLAVE! TUR!');
        } else {
          playMicroOnce('fail.mp3', 0.85);
          resolveMicrogame(false, this.resultIsKrona ? 'DET BLEV KRONA! OTUR!' : 'DET BLEV KLAVE! OTUR!');
        }
      }
    }
  },

  // Vektorritad svensk 10-krona (Krona-sida eller Klave-sida)
  draw10Krona(ctx, cx, cy, r, isKrona, scaleX = 1) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(Math.max(0.06, Math.abs(scaleX)), 1);

    // Guldmetallic-gradient
    const grad = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
    grad.addColorStop(0, '#fff59d');
    grad.addColorStop(0.55, '#f1c40f');
    grad.addColorStop(1, '#b7860b');

    // Yttre myntkant & räfflad ring
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#5c4004';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#8c6208';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#4a3203';
    ctx.strokeStyle = '#4a3203';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (isKrona) {
      // KRONA-SIDAN: Vektorritad kungakrona + "SVERIGE"
      ctx.font = `bold ${Math.round(r * 0.15)}px sans-serif`;
      ctx.fillText('SVERIGE', 0, -r * 0.56);

      // Kronbas
      ctx.fillStyle = '#5c3d04';
      ctx.fillRect(-r * 0.42, r * 0.14, r * 0.84, r * 0.14);

      // Kronans spetsar
      ctx.beginPath();
      ctx.moveTo(-r * 0.42, r * 0.14);
      ctx.lineTo(-r * 0.50, -r * 0.24);
      ctx.lineTo(-r * 0.20, -r * 0.02);
      ctx.lineTo(0, -r * 0.34);
      ctx.lineTo(r * 0.20, -r * 0.02);
      ctx.lineTo(r * 0.50, -r * 0.24);
      ctx.lineTo(r * 0.42, r * 0.14);
      ctx.closePath();
      ctx.fill();

      // Pärlor på spetsarna
      [[-0.50, -0.27], [0, -0.37], [0.50, -0.27]].forEach(([px, py]) => {
        ctx.beginPath();
        ctx.arc(r * px, r * py, r * 0.06, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.font = `bold ${Math.round(r * 0.18)}px sans-serif`;
      ctx.fillText('KRONA', 0, r * 0.52);
    } else {
      // KLAVE-SIDAN: Stort "10", "KRONOR" & tre små kronor
      ctx.font = `bold ${Math.round(r * 0.68)}px sans-serif, sans-serif`;
      ctx.fillText('10', 0, -r * 0.05);

      ctx.font = `bold ${Math.round(r * 0.17)}px sans-serif`;
      ctx.fillText('KRONOR', 0, r * 0.36);

      // Tre små kronor upptill
      ctx.font = `${Math.round(r * 0.17)}px sans-serif`;
      ctx.fillText('♛  ♛  ♛', 0, -r * 0.52);

      ctx.font = `bold ${Math.round(r * 0.15)}px sans-serif`;
      ctx.fillText('KLAVE', 0, r * 0.60);
    }

    ctx.restore();
  },

  draw(ctx) {
    ctx.fillStyle = '#1a252f';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#ffeb3b';
    ctx.font = '44px Bangers';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (this.phase === 'pick') {
      ctx.fillText('🪙 50 / 50 CHANS — VÄLJ KRONA ELLER KLAVE!', W / 2, 135);

      // Vänster val: Krona
      this.draw10Krona(ctx, 420, 395, 135, true, 1);
      ctx.fillStyle = '#fff';
      ctx.font = '32px Luckiest Guy';
      ctx.fillText('KLICKA FÖR KRONA', 420, 575);

      // Höger val: Klave
      this.draw10Krona(ctx, 860, 395, 135, false, 1);
      ctx.fillStyle = '#fff';
      ctx.fillText('KLICKA FÖR KLAVE', 860, 575);
      return;
    }

    // Kastar & landar myntet i mitten av skärmen
    ctx.fillText(
      `DU VALDE: ${this.pickedKrona ? 'KRONA' : 'KLAVE'}`,
      W / 2,
      125
    );

    const p = Math.min(1, this.flipT / this.flipDuration);
    // Kastbåge upp i luften (0 -> topp vid p=0.5 -> landar vid p=1)
    const arcY = Math.sin(p * Math.PI) * 195;
    const coinY = 410 - arcY;

    // Skugga på bordet under myntet
    const shadowR = 135 * (1 - Math.sin(p * Math.PI) * 0.45);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(W / 2, 565, shadowR, shadowR * 0.25, 0, 0, Math.PI * 2);
    ctx.fill();

    if (this.phase === 'flipping') {
      // Snurrar 4.5 varv och växlar mellan krona och klave i luften
      const spinAngle = p * Math.PI * 9;
      const cosVal = Math.cos(spinAngle);
      const showKronaSide = cosVal >= 0 ? this.resultIsKrona : !this.resultIsKrona;
      this.draw10Krona(ctx, W / 2, coinY, 145, showKronaSide, cosVal);
    } else {
      // Landat platt!
      this.draw10Krona(ctx, W / 2, 410, 155, this.resultIsKrona, 1);
      ctx.fillStyle = '#ffffff';
      ctx.font = '46px Luckiest Guy';
      ctx.fillText(
        this.resultIsKrona ? 'DET BLEV KRONA!' : 'DET BLEV KLAVE!',
        W / 2,
        615
      );
    }
  },

  onMouseDown(x, y) {
    if (this.phase !== 'pick') return;

    const hitKrona = Math.hypot(x - 420, y - 395) <= 145;
    const hitKlave = Math.hypot(x - 860, y - 395) <= 145;
    if (!hitKrona && !hitKlave) return;

    this.pickedKrona = hitKrona;
    this.resultIsKrona = Math.random() < 0.5;
    this.flipT = 0;
    this.phase = 'flipping';

    // Mynt-snurr-ljud vid uppkastet
    playMicroOnce('money-soundfx.mp3', 0.65);
    tone(1400, 'sine', 0.12, 0.18, 2200);
  }
};


// --- 51. MARIO PARTY: SLÅ TÄRNINGSBLOCKET (FÅ 6+)! ---
const gameDiceBlock = {
  id: 'diceBlock',
  command: 'SLÅ TÄRNINGEN — FÅ 6 ELLER HÖGRE!',
  baseTime: 5.5,
  num: 1,
  spinT: 0,
  hit: false,
  jumpY: 0,

  start() {
    this.num = 1;
    this.spinT = 0;
    this.hit = false;
    this.jumpY = 0;
  },

  update(dt) {
    if (!this.hit) {
      this.spinT += dt * (11 * speedMult);
      this.num = (Math.floor(this.spinT) % 10) + 1;
    } else if (this.jumpY > 0) {
      this.jumpY = Math.max(0, this.jumpY - 400 * dt);
    }
  },

  roll() {
    if (this.hit) return;
    this.hit = true;
    this.jumpY = 85;
    playMicroOnce('cartoon-boing_7vRWDIc.mp3', 0.8);

    if (this.num >= 6) {
      playMicroOnce('money-soundfx.mp3', 0.85);
      resolveMicrogame(true, `DU SLOG EN ${this.num}:A! STJÄRNA!`);
    } else {
      playMicroOnce('joke_drum_effect.mp3', 0.85);
      resolveMicrogame(false, `BARFOTA! DU SLOG BARA ${this.num}...`);
    }
  },

  draw(ctx) {
    ctx.fillStyle = '#0c2461'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffeb3b'; ctx.font = '40px Bangers'; ctx.textAlign = 'center';
    ctx.fillText('🎲 TRYCK [SPACE] ELLER KLICKA PÅ 6, 7, 8, 9 ELLER 10!', W / 2, 115);

    // Tärningsblocket
    const by = 290 - this.jumpY * 0.4;
    ctx.fillStyle = this.num >= 6 ? '#2ecc71' : '#e74c3c';
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 8;
    ctx.fillRect(W / 2 - 90, by - 90, 180, 180);
    ctx.strokeRect(W / 2 - 90, by - 90, 180, 180);

    ctx.fillStyle = '#fff'; ctx.font = '105px Luckiest Guy'; ctx.textBaseline = 'middle';
    ctx.fillText(String(this.num), W / 2, by + 8);

    // Spelaren nedanför
    ctx.font = '90px sans-serif';
    ctx.fillText('🍄', W / 2, 520 - this.jumpY);
  },

  onKeyDown(e) { if (e.code === 'Space') this.roll(); },
  onMouseDown() { this.roll(); }
};


// --- 92. SKRAPA LOTTEN! (TURSPEL: MAX 3 LOTTER, SKRAPA EXTRACHANSEN, EJ KONTROLLRUTAN!) ---
const gameScratchTicket = {
  id: 'scratchTicket',
  isLuck: true,
  noTimer: true, // Egen tidlös skrap-runda så man hinner skrapa hela lotten + extrachansen
  command: 'SKRAPA LOTTEN & EXTRACHANSEN (EJ KONTROLLRUTAN)!',
  baseTime: 99,
  attempt: 1,
  maxAttempts: 3,
  isWinTicket: false,
  symbols: [],
  extraSymbol: '0 kr',
  mainScratchPct: 0,
  extraScratchPct: 0,
  scratching: false,
  lastX: null,
  lastY: null,
  statePhase: 'scratch', // 'scratch' | 'nitPause' | 'done'
  pauseT: 0,
  maskCanvas: null,
  maskCtx: null,
  ticketRect: { x: 260, y: 125, w: 760, h: 525 },
  mainRect:   { x: 300, y: 235, w: 460, h: 270 },
  extraRect:  { x: 785, y: 235, w: 195, h: 170 },
  ctrlRect:   { x: 785, y: 425, w: 195, h: 80 },

  start() {
    this.attempt = 1;
    this.maxAttempts = 3;
    if (!this.maskCanvas) {
      this.maskCanvas = document.createElement('canvas');
      this.maskCanvas.width = W;
      this.maskCanvas.height = H;
      this.maskCtx = this.maskCanvas.getContext('2d', { willReadFrequently: true });
    }
    this.setupNewTicket();
  },

  setupNewTicket() {
    this.scratching = false;
    this.lastX = null;
    this.lastY = null;
    this.statePhase = 'scratch';
    this.pauseT = 0;
    this.mainScratchPct = 0;
    this.extraScratchPct = 0;

    // Turbaserad vinstchans (ca 45% per lott -> ~83% chans på 3 lotter)
    const winChance = SETTINGS.difficulty === 'hard' ? 0.05 : (SETTINGS.difficulty === 'easy' ? 0.25 : 0.10);
    this.isWinTicket = Math.random() < winChance;

    const prizes = ['30 kr', '60 kr', '100 kr', '500 kr', '1 000 kr', '10 000 kr'];
    const winPrize = prizes[Math.floor(Math.random() * prizes.length)];

    if (this.isWinTicket) {
      // Vinstlott: antingen 3 lika i stora rutan ELLER vinst i extrachansen!
      const winViaExtra = Math.random() < 0.25;
      if (winViaExtra) {
        this.symbols = this.buildNonMatchingGrid(prizes);
        this.extraSymbol = '★ VINST ' + winPrize;
      } else {
        const grid = this.buildNonMatchingGrid(prizes);
        const idxs = [0, 1, 2, 3, 4, 5, 6, 7, 8].sort(() => Math.random() - 0.5).slice(0, 3);
        idxs.forEach(i => { grid[i] = winPrize; });
        this.symbols = grid;
        this.extraSymbol = 'x2';
      }
    } else {
      // Nitlott: högst 2 av varje belopp + NIT i extrachansrutan
      this.symbols = this.buildNonMatchingGrid(prizes);
      this.extraSymbol = 'x1';
    }

    // Rita silvergrå skrapyta över både stora rutan, extrachansrutan OCH kontrollrutan!
    const m = this.maskCtx;
    m.globalCompositeOperation = 'source-over';
    m.clearRect(0, 0, W, H);

    // 1. Stora 3x3-skraprutan
    const mr = this.mainRect;
    m.fillStyle = '#b0bec5';
    m.fillRect(mr.x, mr.y, mr.w, mr.h);
    m.fillStyle = '#546e7a';
    m.font = 'bold 26px sans-serif';
    m.textAlign = 'center';
    m.textBaseline = 'middle';
    m.fillText('🪙 SKRAPA HÄR (3 LIKA VINNER)', mr.x + mr.w / 2, mr.y + mr.h / 2);

    // 2. Extrachansrutan
    const er = this.extraRect;
    m.fillStyle = '#ffd54f';
    m.fillRect(er.x, er.y, er.w, er.h);
    m.fillStyle = '#4e342e';
    m.font = 'bold 20px sans-serif';
    m.fillText('⭐ EXTRA-', er.x + er.w / 2, er.y + er.h / 2 - 14);
    m.fillText('CHANS', er.x + er.w / 2, er.y + er.h / 2 + 14);

    // 3. Kontrollrutan ("SKRAPAS EJ" — FÄLLA!)
    const cr = this.ctrlRect;
    m.fillStyle = '#90a4ae';
    m.fillRect(cr.x, cr.y, cr.w, cr.h);
    m.fillStyle = '#b71c1c';
    m.font = 'bold 16px sans-serif';
    m.fillText('🚫 KONTROLLRUTA', cr.x + cr.w / 2, cr.y + 28);
    m.fillStyle = '#111';
    m.font = 'bold 14px sans-serif';
    m.fillText('SKRAPAS EJ!', cr.x + cr.w / 2, cr.y + 52);
  },

  buildNonMatchingGrid(prizes) {
    const pool = [];
    prizes.forEach(p => { pool.push(p, p); }); // Max 2 av varje = garanterat ingen 3-i-rad!
    return pool.sort(() => Math.random() - 0.5).slice(0, 9);
  },

  measureAreaScratched(rect) {
    const img = this.maskCtx.getImageData(rect.x, rect.y, rect.w, rect.h).data;
    let cleared = 0;
    let total = 0;
    // Sampla var 16:e pixel för blixtsnabb prestanda
    for (let i = 3; i < img.length; i += 64) {
      total++;
      if (img[i] < 40) cleared++;
    }
    return total > 0 ? (cleared / total) * 100 : 0;
  },

  scratchAt(x, y) {
    if (this.statePhase !== 'scratch') return;

    // 1. FÄLLA: Om spelaren skrapar på KONTROLLRUTAN ("SKRAPAS EJ") -> OGILTIG LOTT & DIREKT FAIL!
    const cr = this.ctrlRect;
    if (x >= cr.x + 8 && x <= cr.x + cr.w - 8 && y >= cr.y + 8 && y <= cr.y + cr.h - 8) {
      this.statePhase = 'done';
      this.scratching = false;
      playMicroOnce('windows_error.wav', 0.95);
      playMicroOnce('kaos_laugh.mp3', 0.85);
      resolveMicrogame(false, 'DU SKRAPADE KONTROLLRUTAN! LOTTEN OGILTIG! 🚫');
      return;
    }

    // 2. Sudda bort skrapytan med ett 10-kronorsmynt
    const m = this.maskCtx;
    m.save();
    m.globalCompositeOperation = 'destination-out';
    m.lineCap = 'round';
    m.lineJoin = 'round';
    m.lineWidth = 48;
    m.beginPath();
    if (this.lastX !== null && this.lastY !== null) {
      m.moveTo(this.lastX, this.lastY);
      m.lineTo(x, y);
    } else {
      m.arc(x, y, 24, 0, Math.PI * 2);
    }
    m.stroke();
    m.restore();

    this.lastX = x;
    this.lastY = y;

    if (Math.random() < 0.35) {
      tone(900 + Math.random() * 500, 'sawtooth', 0.03, 0.05 * SETTINGS.volume);
    }

    // 3. Mät hur mycket av BÅDE stora rutan och extrachansrutan som är avskrapat
    this.mainScratchPct = this.measureAreaScratched(this.mainRect);
    this.extraScratchPct = this.measureAreaScratched(this.extraRect);

    if (this.mainScratchPct >= 82 && this.extraScratchPct >= 78) {
      this.scratching = false;
      if (this.isWinTicket) {
        this.statePhase = 'done';
        playMicroOnce('money-soundfx.mp3', 0.95);
        resolveMicrogame(true, `VINSTLOTT PÅ FÖRSÖK ${this.attempt} / ${this.maxAttempts}! 💰🎉`);
      } else if (this.attempt < this.maxAttempts) {
        // Nitlott! Ge spelaren en ny lott (upp till 3 försök)
        this.statePhase = 'nitPause';
        this.pauseT = 1.15;
        playMicroOnce('joke_drum_effect.mp3', 0.8);
      } else {
        // Alla 3 lotterna var nitlotter!
        this.statePhase = 'done';
        playMicroOnce('downer_noise.mp3', 0.9);
        resolveMicrogame(false, '3 NITLOTTER I RAD! INGEN VINST! 🎫💔');
      }
    }
  },

  update(dt) {
    if (this.statePhase === 'nitPause') {
      this.pauseT -= dt;
      if (this.pauseT <= 0) {
        this.attempt++;
        this.setupNewTicket();
        SFX.click();
      }
    }
  },

  draw(ctx) {
    ctx.fillStyle = '#0f291e';
    ctx.fillRect(0, 0, W, H);

    // Lott-kortet
    const tr = this.ticketRect;
    ctx.fillStyle = '#fff8e1';
    ctx.strokeStyle = '#ffca28';
    ctx.lineWidth = 7;
    ctx.fillRect(tr.x, tr.y, tr.w, tr.h);
    ctx.strokeRect(tr.x, tr.y, tr.w, tr.h);

    // Triss / LAN-lott header
    ctx.fillStyle = '#d32f2f';
    ctx.fillRect(tr.x, tr.y, tr.w, 82);
    ctx.fillStyle = '#ffeb3b';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('🎫 KAOS-LOTTEN (3 LIKA = VINST)', tr.x + 24, tr.y + 42);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`LOTT ${this.attempt} / ${this.maxAttempts}`, tr.x + tr.w - 24, tr.y + 42);

    // 1. Underliggande 3x3-belopp under stora skraprutan
    const mr = this.mainRect;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 3;
    ctx.fillRect(mr.x, mr.y, mr.w, mr.h);
    ctx.strokeRect(mr.x, mr.y, mr.w, mr.h);

    const cellW = mr.w / 3;
    const cellH = mr.h / 3;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < 9; i++) {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const cx = mr.x + col * cellW + cellW / 2;
      const cy = mr.y + row * cellH + cellH / 2;
      ctx.strokeStyle = '#e0e0e0';
      ctx.strokeRect(mr.x + col * cellW, mr.y + row * cellH, cellW, cellH);
      ctx.fillStyle = '#1b5e20';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText(this.symbols[i] || '', cx, cy);
    }

    // 2. Underliggande Extrachansruta
    const er = this.extraRect;
    ctx.fillStyle = '#fffde7';
    ctx.strokeStyle = '#f57f17';
    ctx.lineWidth = 3;
    ctx.fillRect(er.x, er.y, er.w, er.h);
    ctx.strokeRect(er.x, er.y, er.w, er.h);
    ctx.fillStyle = this.extraSymbol === 'NIT' ? '#b71c1c' : '#1b5e20';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(this.extraSymbol, er.x + er.w / 2, er.y + er.h / 2);

    // 3. Underliggande Kontrollruta (om man skrapat på den)
    const cr = this.ctrlRect;
    ctx.fillStyle = '#ffebee';
    ctx.strokeStyle = '#b71c1c';
    ctx.lineWidth = 3;
    ctx.fillRect(cr.x, cr.y, cr.w, cr.h);
    ctx.strokeRect(cr.x, cr.y, cr.w, cr.h);
    ctx.fillStyle = '#b71c1c';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('OGILTIG VID SKRAP!', cr.x + cr.w / 2, cr.y + cr.h / 2);

    // Rita skrap-masken ovanpå alla tre rutorna!
    if (this.maskCanvas) {
      ctx.drawImage(this.maskCanvas, 0, 0);
    }

    // Statusrad längst ner på lotten
    ctx.fillStyle = '#222';
    ctx.font = 'bold 19px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      `Skrapat: Huvudruta ${Math.min(100, Math.round(this.mainScratchPct))}%  |  Extrachans ${Math.min(100, Math.round(this.extraScratchPct))}%  (Rör EJ Kontrollrutan!)`,
      W / 2,
      tr.y + tr.h - 58
    );

    if (this.statePhase === 'nitPause') {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
      ctx.fillRect(tr.x + 80, tr.y + 190, tr.w - 160, 120);
      ctx.strokeStyle = '#ff5252';
      ctx.lineWidth = 4;
      ctx.strokeRect(tr.x + 80, tr.y + 190, tr.w - 160, 120);
      ctx.fillStyle = '#ff5252';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText(`NITLOTT! TAR FRAM LOTT ${this.attempt + 1} AV ${this.maxAttempts}...`, W / 2, tr.y + 250);
    }
  },

  onMouseDown(x, y) {
    if (this.statePhase !== 'scratch') return;
    this.scratching = true;
    this.lastX = x;
    this.lastY = y;
    this.scratchAt(x, y);
  },

  onMouseMove(x, y) {
    if (!this.scratching || this.statePhase !== 'scratch') return;
    this.scratchAt(x, y);
  },

  onMouseUp() {
    this.scratching = false;
    this.lastX = null;
    this.lastY = null;
  }
};