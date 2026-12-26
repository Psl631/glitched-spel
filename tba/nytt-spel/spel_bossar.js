
// --- 8. SLUTBOSS: KAMEK (ENERGISKÖLDAR, HÄLSOREGENERERING, MUS-SABOTAGE & HÅN!) ---
const bossKamek = {
  id: 'boss_kamek',
  isBoss: true,
  noTimer: true,
  command: 'BOSS: BESEGRA MAGIKERN KAMEK!',
  baseTime: 99,
  timeLeft: 50,
  kamekHp: 100,
  kamekMaxHp: 100,
  playerHp: 100,
  playerMaxHp: 100,
  kx: W / 2,
  ky: 245,
  kvx: 230,
  kvy: 120,
  hitFlash: 0,
  // Energisköldar som måste förstöras innan Kamek kan skadas
  shields: [],
  shieldAngle: 0,
  shieldRespawnT: 0,
  // Hälsoregenerering (startar om Kamek inte tar skada på 1.8 sek)
  noDamageT: 0,
  isRegenerating: false,
  // Kamek-attacker (projektiler mot skärmen/spelaren)
  spells: [],
  spellT: 1.4,
  // Mus-sabotage ('none' | 'jammed' | 'inverted' | 'shaky')
  curse: 'none',
  curseT: 0,
  nextCurseT: 4.5,
  // Hånfulla repliker + skrattljud
  tauntText: '',
  tauntT: 0,
  tauntPool: [
    'HA-HA-HA! VARFÖR LAGGAR DIN MUS?! 🧙‍♂️',
    'MINA ENERGISKÖLDAR ÄR OSÅRBARA!',
    'JAG LÄKER SNABBARE ÄN DU SKJUTER! 💚',
    'UPS! VÄNSTER BLEV VISST HÖGER! 🔄',
    'SLUTA KLICKA SOM EN NOOB! HA-HA-HA!'
  ],
  // Sikte & skott-popups
  rawMx: W / 2,
  rawMy: H / 2,
  aimX: W / 2,
  aimY: H / 2,
  onTarget: false,
  popups: [],

  start() {
    canvas.style.cursor = 'none';
    const d = getDiff();
    this.timeLeft = SETTINGS.difficulty === 'hard' ? 45 : (SETTINGS.difficulty === 'easy' ? 60 : 50);
    this.kamekMaxHp = Math.round(100 * d.bossHpMult);
    this.kamekHp = this.kamekMaxHp;
    this.playerMaxHp = 100;
    this.playerHp = 100;

    this.kx = W / 2;
    this.ky = 245;
    this.kvx = 230 * d.bossAggro;
    this.kvy = 120 * d.bossAggro;
    this.hitFlash = 0;

    this.shieldAngle = 0;
    this.shieldRespawnT = 0;
    this.spawnShields();

    this.noDamageT = 0;
    this.isRegenerating = false;

    this.spells = [];
    this.spellT = 1.3 / d.bossAggro;

    this.curse = 'none';
    this.curseT = 0;
    this.nextCurseT = 4.0;

    this.tauntText = 'DU SLÅR ALDRIG MIN MAGI! HA-HA-HA!';
    this.tauntT = 2.6;
    this.popups = [];

    playMicroOnce('kamek.mp3', 0.9);
  },

  cleanup() {
    canvas.style.cursor = 'default';
    stopMicroAudio();
  },

  spawnShields() {
    const count = SETTINGS.difficulty === 'hard' ? 4 : 3;
    this.shields = [];
    for (let i = 0; i < count; i++) {
      this.shields.push({
        offset: (i * Math.PI * 2) / count,
        hp: 2,
        maxHp: 2,
        alive: true,
        flash: 0
      });
    }
  },

  triggerTaunt(customLine = null) {
    this.tauntText = customLine || this.tauntPool[Math.floor(Math.random() * this.tauntPool.length)];
    this.tauntT = 2.6;
    playMicroOnce(Math.random() < 0.5 ? 'kamek.mp3' : 'ai_kamek.mp3', 0.85);
  },

  castMouseCurse() {
    const types = ['jammed', 'inverted', 'shaky'];
    this.curse = types[Math.floor(Math.random() * types.length)];
    this.curseT = SETTINGS.difficulty === 'hard' ? 3.8 : 3.0;
    this.nextCurseT = 6.5 + Math.random() * 2.5;
    playMicroOnce('magic.mp3', 0.85);

    if (this.curse === 'jammed') {
      this.triggerTaunt('🧲 MUSEN JAMMADE! SITTE FAST I SIRAP!');
    } else if (this.curse === 'inverted') {
      this.triggerTaunt('🔄 SPEGELVÄND MUS! HA-HA-HA!');
    } else {
      this.triggerTaunt('⚡ ELCHOCK I MUSPEKAREN! HA-HA!');
    }
  },

  hurtPlayer(dmg) {
    if (this.playerHp <= 0) return;
    this.playerHp = Math.max(0, this.playerHp - dmg);
    playMicroOnce('08 - 000A - Lose Health.wav', 0.9);
    if (typeof FX !== 'undefined') {
      FX.shake(14, 0.35);
      FX.flash('rgba(224, 64, 251, 0.38)', 0.3);
    }

    if (this.playerHp <= 0) {
      canvas.style.cursor = 'default';
      playMicroOnce('kamek.mp3', 0.95);
      resolveMicrogame(false, 'KAMEK FÖRVANDLADE DIG TILL ASKA!');
    } else if (Math.random() < 0.45) {
      this.triggerTaunt('HA-HA-HA! DEN SATT RÄTT I PRICK!');
    }
  },

  update(dt) {
    const d = getDiff();

    // 1. Nedräkning
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      canvas.style.cursor = 'default';
      playMicroOnce('kamek.mp3', 0.95);
      resolveMicrogame(false, 'TIDEN TOG SLUT! KAMEK HÅNSKRATTAR!');
      return;
    }

    if (this.hitFlash > 0) this.hitFlash = Math.max(0, this.hitFlash - dt);
    if (this.tauntT > 0) this.tauntT = Math.max(0, this.tauntT - dt);

    // 2. Uppdatera popups
    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].t -= dt;
      this.popups[i].y -= 42 * dt;
      if (this.popups[i].t <= 0) this.popups.splice(i, 1);
    }

    // 3. Kameks rörelse & energisköldar
    this.kx += this.kvx * dt;
    this.ky += this.kvy * dt + Math.sin(performance.now() / 190) * 95 * dt;
    if (this.kx < 190) { this.kx = 190; this.kvx = Math.abs(this.kvx); }
    if (this.kx > W - 190) { this.kx = W - 190; this.kvx = -Math.abs(this.kvx); }
    if (this.ky < 185) { this.ky = 185; this.kvy = Math.abs(this.kvy); }
    if (this.ky > 440) { this.ky = 440; this.kvy = -Math.abs(this.kvy); }
    if (Math.random() < 0.025 * d.bossAggro) this.kvx *= -1;

    this.shieldAngle += dt * (2.4 * d.bossAggro);
    for (const sh of this.shields) {
      if (sh.flash > 0) sh.flash = Math.max(0, sh.flash - dt);
    }

    const activeShields = this.shields.filter(s => s.alive).length;
    if (activeShields === 0) {
      this.shieldRespawnT -= dt;
      if (this.shieldRespawnT <= 0) {
        this.spawnShields();
        playMicroOnce('magic.mp3', 0.8);
        this.triggerTaunt('NYA ENERGISKÖLDAR! HA-HA-HA!');
      }
    }

    // 4. Snabb hälsoregenerering om Kamek inte tagit skada på 1.8 sek
    this.noDamageT += dt;
    if (this.noDamageT >= 1.8 && this.kamekHp < this.kamekMaxHp) {
      if (!this.isRegenerating) {
        this.isRegenerating = true;
        if (Math.random() < 0.65) this.triggerTaunt('💚 HEAL-MAGI! MIN HÄLSA GÅR UPP IGEN!');
      }
      const regenRate = 12 * d.bossAggro;
      this.kamekHp = Math.min(this.kamekMaxHp, this.kamekHp + regenRate * dt);
    } else {
      this.isRegenerating = false;
    }

    // 5. Kameks magiska attacker (kan skjutas ner i luften innan de träffar dig!)
    this.spellT -= dt;
    if (this.spellT <= 0) {
      this.spellT = Math.max(0.75, 1.55 / d.bossAggro);
      playMicroOnce('magic.mp3', 0.65);
      const icons = ['🔮', '🔥', '⚡'];
      this.spells.push({
        x: this.kx + (Math.random() - 0.5) * 60,
        y: this.ky + 40,
        vx: (Math.random() - 0.5) * 140 * d.bossAggro,
        vy: (130 + Math.random() * 60) * d.bossAggro,
        r: 22,
        grow: 0,
        maxGrow: Math.max(1.45, 2.05 / d.bossAggro),
        icon: icons[Math.floor(Math.random() * icons.length)]
      });
    }

    for (let i = this.spells.length - 1; i >= 0; i--) {
      const sp = this.spells[i];
      sp.grow += dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.r = 20 + sp.grow * 26;

      if (sp.grow >= sp.maxGrow) {
        this.spells.splice(i, 1);
        this.hurtPlayer(18);
        if (this.playerHp <= 0) return;
      }
    }

    // 6. Mus-sabotage (jamma, invertera eller skaka muspekaren!)
    if (this.curse !== 'none') {
      this.curseT -= dt;
      if (this.curseT <= 0) {
        this.curse = 'none';
      }
    } else {
      this.nextCurseT -= dt;
      if (this.nextCurseT <= 0) {
        this.castMouseCurse();
      }
    }

    // Beräkna siktets position utifrån aktiv förbannelse
    if (this.curse === 'jammed') {
      // Sitter fast i trög sirap och släpar extremt långsamt efter musen
      this.aimX += (this.rawMx - this.aimX) * Math.min(1, dt * 1.4);
      this.aimY += (this.rawMy - this.aimY) * Math.min(1, dt * 1.4);
    } else if (this.curse === 'inverted') {
      // Spegelvänd X och Y
      this.aimX = W - this.rawMx;
      this.aimY = H - this.rawMy;
    } else if (this.curse === 'shaky') {
      // Hoppar och vibrerar vilt runt musen
      this.aimX = this.rawMx + Math.sin(performance.now() / 22) * 58 + (Math.random() - 0.5) * 35;
      this.aimY = this.rawMy + Math.cos(performance.now() / 19) * 58 + (Math.random() - 0.5) * 35;
    } else {
      this.aimX = this.rawMx;
      this.aimY = this.rawMy;
    }

    // Kolla om siktet ligger på Kamek eller en aktiv sköld
    const hitShield = this.shields.some(sh => {
      if (!sh.alive) return false;
      const sx = this.kx + Math.cos(this.shieldAngle + sh.offset) * 145;
      const sy = this.ky + Math.sin(this.shieldAngle + sh.offset) * 145;
      return Math.hypot(this.aimX - sx, this.aimY - sy) <= 38;
    });
    const hitBody = Math.hypot(this.aimX - this.kx, this.aimY - this.ky) <= 78;
    this.onTarget = hitShield || hitBody;
  },

  draw(ctx) {
    // Bakgrund (skiftar färg vid mus-sabotage!)
    if (this.curse === 'inverted') ctx.fillStyle = '#311042';
    else if (this.curse === 'jammed') ctx.fillStyle = '#2b1d0e';
    else if (this.curse === 'shaky') ctx.fillStyle = '#3b0918';
    else ctx.fillStyle = '#1b0836';
    drawBgImage(ctx, 'cyberpunk', '#1b0836', 0.45);

    // Magisk runcirkel i bakgrunden
    ctx.save();
    ctx.translate(this.kx, this.ky);
    ctx.rotate(this.shieldAngle * 0.4);
    ctx.strokeStyle = this.isRegenerating ? 'rgba(57, 255, 20, 0.35)' : 'rgba(224, 64, 251, 0.25)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, 145, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 1. Kameks HP-mätare uppe till vänster
    ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
    ctx.strokeStyle = this.isRegenerating ? '#39ff14' : '#e040fb';
    ctx.lineWidth = 4;
    ctx.fillRect(28, 72, 370, 68);
    ctx.strokeRect(28, 72, 370, 68);

    ctx.fillStyle = this.isRegenerating ? '#39ff14' : '#ffeb3b';
    ctx.font = 'bold 17px Russo One, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      this.isRegenerating ? '🧙‍♂️ KAMEK (LÄKER HÄLSA!! 💚)' : '🧙‍♂️ MAGIKERN KAMEK',
      42, 91
    );

    ctx.fillStyle = '#222';
    ctx.fillRect(42, 108, 342, 20);
    ctx.fillStyle = this.isRegenerating ? '#39ff14' : '#e040fb';
    ctx.fillRect(42, 108, 342 * (this.kamekHp / this.kamekMaxHp), 20);

    // 2. Klocka i mitten
    ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
    ctx.strokeStyle = this.timeLeft <= 10 ? '#ff1744' : '#ffca28';
    ctx.lineWidth = 4;
    ctx.fillRect(W / 2 - 85, 72, 170, 68);
    ctx.strokeRect(W / 2 - 85, 72, 170, 68);
    ctx.fillStyle = this.timeLeft <= 10 ? '#ff5252' : '#39ff14';
    ctx.font = 'bold 36px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.ceil(this.timeLeft)}s`, W / 2, 107);

    // 3. Spelarens HP uppe till höger
    ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
    ctx.strokeStyle = this.playerHp <= 35 ? '#ff1744' : '#39ff14';
    ctx.lineWidth = 4;
    ctx.fillRect(W - 398, 72, 370, 68);
    ctx.strokeRect(W - 398, 72, 370, 68);

    ctx.fillStyle = '#39ff14';
    ctx.font = 'bold 17px Russo One, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`DIN HÄLSA: ${this.playerHp}%`, W - 42, 91);

    ctx.fillStyle = '#222';
    ctx.fillRect(W - 384, 108, 342, 20);
    ctx.fillStyle = this.playerHp > 40 ? '#2ecc71' : '#ff1744';
    ctx.fillRect(W - 384, 108, 342 * (this.playerHp / this.playerMaxHp), 20);

    // --- KAMEK + ENERGISKÖLDAR ---
    const jx = this.hitFlash > 0 ? (Math.random() - 0.5) * 18 : 0;
    const activeShields = this.shields.filter(s => s.alive).length;

    // Helande aura om Kamek regenererar liv
    if (this.isRegenerating) {
      ctx.fillStyle = 'rgba(57, 255, 20, 0.25)';
      ctx.beginPath();
      ctx.arc(this.kx, this.ky, 96 + Math.sin(performance.now() / 80) * 10, 0, Math.PI * 2);
      ctx.fill();
    }

    drawKamek(ctx, this.kx + jx, this.ky, 145);

    // Sköld-bubbla runt Kamek medan energisköldarna lever
    if (activeShields > 0) {
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.75)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(this.kx, this.ky, 86, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Roterande energisköldar som måste förstöras
    for (const sh of this.shields) {
      if (!sh.alive) continue;
      const sx = this.kx + Math.cos(this.shieldAngle + sh.offset) * 145;
      const sy = this.ky + Math.sin(this.shieldAngle + sh.offset) * 145;

      ctx.fillStyle = sh.flash > 0 ? '#ffffff' : (sh.hp === 2 ? '#00e5ff' : '#ff9100');
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(sx, sy, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.font = '32px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🛡️', sx, sy + 2);
    }

    // --- KAMEKS HÅNFULLA PRATBUBBLA ---
    if (this.tauntT > 0 && this.tauntText) {
      ctx.font = 'bold 18px Russo One, sans-serif';
      const bw = Math.max(260, ctx.measureText(this.tauntText).width + 36);
      const bx = Math.max(bw / 2 + 20, Math.min(W - bw / 2 - 20, this.kx));
      const by = Math.max(175, this.ky - 115);

      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(bx - bw / 2, by - 22, bw, 44, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#000000';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.tauntText, bx, by + 1);
    }

    // --- INKLOMMANDE MAGISKA ATTACKER ---
    for (const sp of this.spells) {
      ctx.fillStyle = 'rgba(224, 64, 251, 0.35)';
      ctx.strokeStyle = sp.grow > 1.1 ? '#ff1744' : '#e040fb';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.font = `${Math.round(sp.r * 1.1)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(sp.icon, sp.x, sp.y + 2);
    }

    // --- TRÄFF-POPUPS ---
    for (const p of this.popups) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.t * 2);
      ctx.font = 'bold 26px Russo One, sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 5;
      ctx.strokeText(p.text, p.x, p.y);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    }

    // --- VARNINGSBANNER VID MUS-SABOTAGE ---
    if (this.curse !== 'none') {
      const label = this.curse === 'jammed'
        ? '🧲 VARNING: MUSPEKAREN JAMMAR! (SEG SIRAP)'
        : (this.curse === 'inverted'
          ? '🔄 VARNING: SPEGELVÄND MUS!'
          : '⚡ VARNING: ELCHOCK I MUSEN!');

      ctx.fillStyle = 'rgba(183, 28, 28, 0.9)';
      ctx.strokeStyle = '#ffeb3b';
      ctx.lineWidth = 4;
      ctx.fillRect(W / 2 - 310, H - 64, 620, 44);
      ctx.strokeRect(W / 2 - 310, H - 64, 620, 44);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px Russo One, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, W / 2, H - 42);
    }

    // --- MUSSIKTE ---
    if (typeof lightgunMode === 'undefined' || !lightgunMode) {
      const aimColor = this.curse !== 'none' ? '#e040fb' : (this.onTarget ? '#ff1744' : '#39ff14');
      ctx.save();
      ctx.translate(this.aimX, this.aimY);
      ctx.strokeStyle = aimColor;
      ctx.lineWidth = this.onTarget ? 5 : 3.5;

      ctx.beginPath();
      ctx.arc(0, 0, this.onTarget ? 32 : 25, 0, Math.PI * 2);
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
  },

  onMouseMove(x, y) {
    this.rawMx = x;
    this.rawMy = y;
  },

  onMouseDown(x, y) {
    this.rawMx = x;
    this.rawMy = y;

    // Använd det saboterade siktets koordinater (aimX, aimY) vid skott!
    const sx = this.aimX;
    const sy = this.aimY;
    playMicroOnce('laser.mp3', 0.75);

    // 1. Skjut ner inkommande magiska attacker
    for (let i = this.spells.length - 1; i >= 0; i--) {
      const sp = this.spells[i];
      if (Math.hypot(sx - sp.x, sy - sp.y) <= sp.r + 14) {
        this.spells.splice(i, 1);
        this.popups.push({ x: sx, y: sy, text: 'PARERAD!', color: '#00e5ff', t: 0.55 });
        playMicroOnce('explosion.mp3', 0.6);
        return;
      }
    }

    // 2. Skjut på Kameks roterande energisköldar
    for (const sh of this.shields) {
      if (!sh.alive) continue;
      const shX = this.kx + Math.cos(this.shieldAngle + sh.offset) * 145;
      const shY = this.ky + Math.sin(this.shieldAngle + sh.offset) * 145;
      if (Math.hypot(sx - shX, sy - shY) <= 40) {
        sh.hp--;
        sh.flash = 0.2;
        this.noDamageT = 0; // Stoppar Kameks hälsoregenerering!
        playMicroOnce('hit.mp3', 0.85);
        if (sh.hp <= 0) {
          sh.alive = false;
          this.popups.push({ x: shX, y: shY, text: 'SKÖLD KROSSAD! 💥', color: '#00e5ff', t: 0.7 });
          playMicroOnce('glass_break.mp3', 0.8);
          if (this.shields.every(s => !s.alive)) {
            this.shieldRespawnT = 6.5; // 6.5 sek att skada Kamek innan nya sköldar kommer!
          }
        } else {
          this.popups.push({ x: shX, y: shY, text: 'SKÖLD TRÄFFAD!', color: '#ffca28', t: 0.5 });
        }
        return;
      }
    }

    // 3. Skjut på Kamek själv
    if (Math.hypot(sx - this.kx, sy - this.ky) <= 82) {
      const activeShields = this.shields.filter(s => s.alive).length;
      if (activeShields > 0) {
        // Blockerad av energisköld!
        playMicroOnce('windows_error.wav', 0.75);
        this.popups.push({ x: sx, y: sy, text: 'BLOCKERAD! PAJJA SKÖLDARNA FÖRST!', color: '#00e5ff', t: 0.65 });
        if (Math.random() < 0.35) this.triggerTaunt('HA-HA! DU MÅSTE PAJJA MINA SKÖLDAR FÖRST!');
        return;
      }

      // Kamek tar skada och regenereringen nollställs!
      this.noDamageT = 0;
      this.hitFlash = 0.25;
      const dmg = SETTINGS.difficulty === 'hard' ? 10 : 13;
      this.kamekHp = Math.max(0, this.kamekHp - dmg);
      playMicroOnce('hit.mp3', 0.9);
      this.popups.push({ x: sx, y: sy, text: `-${dmg} HP!`, color: '#ff1744', t: 0.65 });

      if (this.kamekHp <= 0) {
        canvas.style.cursor = 'default';
        playMicroOnce('explosion_big.mp3', 0.95);
        playMicroOnce('08 - 0019 - Yippee.wav', 0.9);
        resolveMicrogame(true, 'KAMEK BESEGRAD! +1 ❤️');
      }
    }
  }
};

// --- BOSS 2: BOWSER (3-FAS ACTION: SKJUT -> GROUND-POUND KLOT -> KASTA BOMBER + MARIO HP!) ---
const bossBowser = {
  id: 'boss_bowser',
  isBoss: true,
  noTimer: true, // Egen HP- och fasbaserad bossfight!
  command: 'BOSS: BESEGRA BOWSER (3 FASER)!',
  baseTime: 99,
  phase: 1, // 1: Skjut Bowser, 2: Ground-Pound klotet (Galaxy 2), 3: Kasta bomber!
  bx: W / 2,
  by: 210,
  vx: 250,
  bowserHp: 100,
  bowserMaxHp: 100,
  hitFlash: 0,

  // Marios hälsa
  playerHp: 100,
  playerMaxHp: 100,
  invulnT: 0,

  // Fas 1: Eldklot
  fireballs: [],
  fbTimer: 1.1,

  // Fas 2: Ground-Pound & Meteor-klot (likt Mario Galaxy 2)
  gpHits: 0,
  gpMaxHits: 3,
  meteor: { x: W / 2, y: 470, flying: false, vx: 0, vy: 0 },
  gpZone: { x: W / 2 - 90, y: 455, w: 180, h: 64 },

  // Fas 3: Kasta bomber
  bombHits: 0,
  bombMaxHits: 3,
  bombs: [],
  bombSpawnT: 0.7,
  heldBomb: false,
  thrownBombs: [],

  // Sikte & popups
  mx: W / 2,
  my: H / 2,
  popups: [],

  start() {
    canvas.style.cursor = 'none';
    const d = getDiff();
    this.phase = 1;
    this.bx = W / 2;
    this.by = 210;
    this.vx = 250 * (Number(speedMult) || 1) * d.bossAggro;
    this.bowserMaxHp = Math.round(100 * d.bossHpMult);
    this.bowserHp = this.bowserMaxHp;
    this.hitFlash = 0;

    this.playerMaxHp = 100;
    this.playerHp = 100;
    this.invulnT = 0.6;

    this.fireballs = [];
    this.fbTimer = 1.0 / d.bossAggro;

    this.gpHits = 0;
    this.meteor = { x: W / 2, y: 470, flying: false, vx: 0, vy: 0 };
    this.gpZone = { x: W / 2 - 95, y: 460, w: 190, h: 66 };

    this.bombHits = 0;
    this.bombs = [];
    this.bombSpawnT = 0.6;
    this.heldBomb = false;
    this.thrownBombs = [];
    this.popups = [];

    playMicroOnce('bowser_roar.mp3', 0.9);
  },

  cleanup() {
    canvas.style.cursor = 'default';
    stopMicroAudio();
  },

  hurtMario(dmg, reason = 'TRÄFFAD AV BOWSER!') {
    if (this.invulnT > 0 || this.playerHp <= 0) return;
    this.playerHp = Math.max(0, this.playerHp - dmg);
    this.invulnT = 0.75;
    playMicroOnce('08 - 000A - Lose Health.wav', 0.9);
    if (typeof FX !== 'undefined') {
      FX.shake(14, 0.35);
      FX.flash('rgba(255, 23, 68, 0.38)', 0.3);
    }
    if (typeof failBonusGoal === 'function') failBonusGoal();

    if (this.playerHp <= 0) {
      canvas.style.cursor = 'default';
      playMicroOnce('mario_death_sound.mp3', 0.95);
      playMicroOnce('bowser_roar.mp3', 0.9);
      resolveMicrogame(false, `GAME OVER! ${reason} (0% HP)`);
    }
  },

  relocateGpZone() {
    const zx = 180 + Math.random() * (W - 560);
    this.gpZone = { x: zx, y: 460, w: 190, h: 66 };
    this.meteor = { x: zx + 95, y: 440, flying: false, vx: 0, vy: 0 };
  },

  triggerGroundPound() {
    if (this.phase !== 2 || this.meteor.flying) return;
    const z = this.gpZone;
    const inZone =
      this.mx >= z.x && this.mx <= z.x + z.w &&
      this.my >= z.y - 45 && this.my <= z.y + z.h + 25;

    if (!inZone) {
      playMicroOnce('windows_error.wav', 0.75);
      this.popups.push({ x: this.mx, y: this.my - 20, text: 'MISSA YTAN!', color: '#ff5252', t: 0.6 });
      return;
    }

    // Skicka iväg meteor-klotet rakt mot Bowser!
    this.meteor.flying = true;
    const ang = Math.atan2(this.by - this.meteor.y, this.bx - this.meteor.x);
    this.meteor.vx = Math.cos(ang) * 950;
    this.meteor.vy = Math.sin(ang) * 950;
    playMicroOnce('explosion.mp3', 0.85);
    if (typeof FX !== 'undefined') FX.shake(12, 0.25);
  },

  update(dt) {
    if (this.playerHp <= 0) return;
    const d = getDiff();

    if (this.invulnT > 0) this.invulnT = Math.max(0, this.invulnT - dt);
    if (this.hitFlash > 0) this.hitFlash = Math.max(0, this.hitFlash - dt);

    // Uppdatera popups
    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].t -= dt;
      this.popups[i].y -= 38 * dt;
      if (this.popups[i].t <= 0) this.popups.splice(i, 1);
    }

    // Bowsers rörelse (blir snabbare i fas 2 & 3!)
    const phaseSpeed = this.phase === 1 ? 1.0 : (this.phase === 2 ? 1.25 : 1.45);
    this.bx += this.vx * phaseSpeed * dt;
    if (this.bx < 165) { this.bx = 165; this.vx = Math.abs(this.vx); }
    if (this.bx > W - 165) { this.bx = W - 165; this.vx = -Math.abs(this.vx); }
    this.by = 205 + Math.sin(performance.now() / 220) * (this.phase === 3 ? 48 : 30);

    // Bowser kastar eldklot i alla faser (kan skjutas bort!)
    this.fbTimer -= dt;
    if (this.fbTimer <= 0) {
      this.fbTimer = Math.max(0.85, (this.phase === 1 ? 1.45 : 1.75) / d.bossAggro);
      this.fireballs.push({
        x: this.bx + (Math.random() - 0.5) * 60,
        y: this.by + 55,
        vy: (210 + this.phase * 25) * d.bossAggro,
        r: 30
      });
    }

    for (let i = this.fireballs.length - 1; i >= 0; i--) {
      const f = this.fireballs[i];
      f.y += f.vy * dt;
      if (f.y > H - 55) {
        this.fireballs.splice(i, 1);
        this.hurtMario(20, 'BRÄND AV BOWSERS ELDKLOT!');
        if (this.playerHp <= 0) return;
      }
    }

    // --- FAS 2: Meteor-klot som flyger mot Bowser efter Ground-Pound ---
    if (this.phase === 2 && this.meteor.flying) {
      this.meteor.x += this.meteor.vx * dt;
      this.meteor.y += this.meteor.vy * dt;

      if (Math.hypot(this.meteor.x - this.bx, this.meteor.y - this.by) <= 105) {
        this.gpHits++;
        this.hitFlash = 0.3;
        playMicroOnce('bowser_roar.mp3', 0.9);
        if (typeof FX !== 'undefined') FX.spawnExplosion(this.bx, this.by, 38);
        this.popups.push({ x: this.bx, y: this.by - 40, text: `💥 SMÄLL ${this.gpHits}/${this.gpMaxHits}!`, color: '#ffeb3b', t: 0.85 });

        if (this.gpHits >= this.gpMaxHits) {
          this.phase = 3;
          this.fireballs = [];
          this.bombs = [];
          this.bombSpawnT = 0.4;
          this.popups.push({ x: W / 2, y: 310, text: 'FAS 3: KASTA BOMBER! 💣', color: '#39ff14', t: 1.4 });
        } else {
          this.relocateGpZone();
        }
      } else if (this.meteor.y < -60 || this.meteor.x < -60 || this.meteor.x > W + 60) {
        this.relocateGpZone();
      }
    }

    // --- FAS 3: Spawna bomber att plocka upp & kasta på Bowser ---
    if (this.phase === 3) {
      if (!this.heldBomb && this.bombs.length < 2) {
        this.bombSpawnT -= dt;
        if (this.bombSpawnT <= 0) {
          this.bombSpawnT = 1.6;
          this.bombs.push({
            x: 180 + Math.random() * (W - 360),
            y: 515,
            r: 34
          });
        }
      }

      for (let i = this.thrownBombs.length - 1; i >= 0; i--) {
        const tb = this.thrownBombs[i];
        tb.x += tb.vx * dt;
        tb.y += tb.vy * dt;
        if (Math.hypot(tb.x - this.bx, tb.y - this.by) <= 100) {
          this.thrownBombs.splice(i, 1);
          this.bombHits++;
          this.hitFlash = 0.35;
          playMicroOnce('explosion.mp3', 0.95);
          if (typeof FX !== 'undefined') FX.spawnExplosion(this.bx, this.by, 48);
          this.popups.push({ x: this.bx, y: this.by - 40, text: `💣 BOMB ${this.bombHits}/${this.bombMaxHits}!`, color: '#ffeb3b', t: 0.9 });

          if (this.bombHits >= this.bombMaxHits) {
            canvas.style.cursor = 'default';
            playMicroOnce('bowser_dead.wav', 0.95);
            resolveMicrogame(true, 'BOWSER TOTALBESEGRAD! +1 ❤️');
            return;
          }
        } else if (tb.y < -60 || tb.x < -60 || tb.x > W + 60) {
          this.thrownBombs.splice(i, 1);
        }
      }
    }
  },

  draw(ctx) {
    // Bakgrund (Slott & Lava)
    drawBgImage(ctx, 'bowsercastle', '#2b0a0a', 0.35);
    ctx.fillStyle = '#ff4500';
    ctx.fillRect(0, H - 82, W, 82);
    ctx.fillStyle = '#6d4c41';
    ctx.fillRect(140, 520, W - 280, 34); // Stenplattform

    // Bowser (skakar & blinkar vid träff)
    const jx = this.hitFlash > 0 ? (Math.random() - 0.5) * 18 : 0;
    drawBowser(ctx, this.bx + jx, this.by, 175);

    // --- FAS 2: Markerad Ground-Pound-yta & Meteor-klot ---
    if (this.phase === 2) {
      const z = this.gpZone;
      const pulse = Math.floor(performance.now() / 160) % 2 === 0;
      ctx.fillStyle = pulse ? 'rgba(57, 255, 20, 0.35)' : 'rgba(255, 235, 59, 0.35)';
      ctx.strokeStyle = pulse ? '#39ff14' : '#ffeb3b';
      ctx.lineWidth = 5;
      ctx.fillRect(z.x, z.y, z.w, z.h);
      ctx.strokeRect(z.x, z.y, z.w, z.h);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 16px Russo One, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('G-POUND HÄR! [KLICK/SPACE]', z.x + z.w / 2, z.y + z.h / 2 + 12);

      // Meteor-klotet
      ctx.font = '68px sans-serif';
      ctx.fillText('☄️', this.meteor.x, this.meteor.y);
    }

    // --- FAS 3: Bomber på marken & kastade bomber ---
    if (this.phase === 3) {
      for (const b of this.bombs) {
        ctx.font = '56px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('💣', b.x, b.y);
      }
      for (const tb of this.thrownBombs) {
        ctx.font = '54px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('💣', tb.x, tb.y);
      }
    }

    // Fallande eldklot
    for (const f of this.fireballs) {
      ctx.font = '54px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🔥', f.x, f.y);
    }

    // Popups
    for (const p of this.popups) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.t * 2);
      ctx.font = 'bold 26px Russo One, sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 4;
      ctx.strokeText(p.text, p.x, p.y);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    }

    // === HUD: BOWSER UPPE VÄNSTER + MARIO HP UPPE HÖGER ===
    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.strokeStyle = '#ff9100';
    ctx.lineWidth = 4;
    ctx.fillRect(28, 72, 380, 62);
    ctx.strokeRect(28, 72, 380, 62);

    ctx.fillStyle = '#ffeb3b';
    ctx.font = 'bold 16px Russo One, sans-serif';
    ctx.textAlign = 'left';
    const bLabel = this.phase === 1
      ? `BOWSER HP: ${this.bowserHp}/${this.bowserMaxHp}`
      : (this.phase === 2 ? `KLOT-TRÄFFAR: ${this.gpHits}/${this.gpMaxHits}` : `BOMB-TRÄFFAR: ${this.bombHits}/${this.bombMaxHits}`);
    ctx.fillText(`FAS ${this.phase}/3  •  ${bLabel}`, 42, 90);

    ctx.fillStyle = '#222';
    ctx.fillRect(42, 106, 352, 16);
    const bPct = this.phase === 1
      ? (this.bowserHp / this.bowserMaxHp)
      : (this.phase === 2 ? (1 - this.gpHits / this.gpMaxHits) : (1 - this.bombHits / this.bombMaxHits));
    ctx.fillStyle = this.phase === 1 ? '#e74c3c' : (this.phase === 2 ? '#ffca28' : '#ff1744');
    ctx.fillRect(42, 106, 352 * Math.max(0, bPct), 16);

    // Marios HP-mätare
    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.strokeStyle = this.playerHp <= 35 ? '#ff1744' : '#39ff14';
    ctx.lineWidth = 4;
    ctx.fillRect(W - 408, 72, 380, 62);
    ctx.strokeRect(W - 408, 72, 380, 62);

    ctx.fillStyle = '#39ff14';
    ctx.textAlign = 'right';
    ctx.fillText(`MARIO HP: ${this.playerHp}%`, W - 42, 90);
    ctx.fillStyle = '#222';
    ctx.fillRect(W - 394, 106, 352, 16);
    ctx.fillStyle = this.playerHp > 40 ? '#2ecc71' : '#ff1744';
    ctx.fillRect(W - 394, 106, 352 * (this.playerHp / this.playerMaxHp), 16);

    // Fas-instruktion upptill
    ctx.fillStyle = '#ffeb3b';
    ctx.font = 'bold 26px Bangers, sans-serif';
    ctx.textAlign = 'center';
    const hint = this.phase === 1
      ? 'FAS 1: SKJUT BOWSER & STOPPA ELDKLOTEN!'
      : (this.phase === 2
        ? 'FAS 2: GROUND-POUNDA DEN MARKERADE YTAN (GALAXY 2-STYLE)!'
        : (this.heldBomb ? 'KLICKA PÅ BOWSER FÖR ATT KASTA BOMBEN! 💣' : 'FAS 3: KLICKA PÅ EN BOMB (💣) PÅ PLATTFORMEN!'));
    ctx.fillText(hint, W / 2, 104);

    // Sikte (visar bombikon om Mario håller en bomb i fas 3!)
    ctx.save();
    ctx.translate(this.mx, this.my);
    if (this.phase === 3 && this.heldBomb) {
      ctx.font = '48px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('💣', 0, 0);
    } else {
      ctx.strokeStyle = '#39ff14';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.moveTo(-34, 0); ctx.lineTo(34, 0);
      ctx.moveTo(0, -34); ctx.lineTo(0, 34);
      ctx.stroke();
    }
    ctx.restore();
  },

  onMouseMove(x, y) { this.mx = x; this.my = y; },

  onKeyDown(e) {
    if (this.phase === 2 && e.code === 'Space') {
      e.preventDefault();
      this.triggerGroundPound();
    }
  },

  onMouseDown(x, y) {
    this.mx = x;
    this.my = y;

    // Skjut alltid bort fallande eldklot först
    for (let i = this.fireballs.length - 1; i >= 0; i--) {
      if (Math.hypot(x - this.fireballs[i].x, y - this.fireballs[i].y) <= 44) {
        this.fireballs.splice(i, 1);
        playMicroOnce('pang.mp3', 0.75);
        return;
      }
    }

    if (this.phase === 1) {
      playMicroOnce('pang.mp3', 0.8);
      if (Math.hypot(x - this.bx, y - this.by) <= 95) {
        const dmg = SETTINGS.difficulty === 'hard' ? 10 : 14;
        this.bowserHp = Math.max(0, this.bowserHp - dmg);
        this.hitFlash = 0.2;
        this.popups.push({ x, y, text: `-${dmg}`, color: '#ffeb3b', t: 0.55 });
        if (this.bowserHp <= 0) {
          this.phase = 2;
          this.fireballs = [];
          this.relocateGpZone();
          playMicroOnce('bowser_roar.mp3', 0.9);
          this.popups.push({ x: W / 2, y: 310, text: 'FAS 2: GROUND-POUND! ☄️', color: '#39ff14', t: 1.4 });
        }
      }
    } else if (this.phase === 2) {
      this.triggerGroundPound();
    } else if (this.phase === 3) {
      if (!this.heldBomb) {
        for (let i = this.bombs.length - 1; i >= 0; i--) {
          const b = this.bombs[i];
          if (Math.hypot(x - b.x, y - b.y) <= b.r + 18) {
            this.bombs.splice(i, 1);
            this.heldBomb = true;
            playMicroOnce('pling.mp3', 0.85);
            return;
          }
        }
      } else {
        // Kasta bomben mot siktet!
        this.heldBomb = false;
        playMicroOnce('gunshot-sound.mp3', 0.85);
        const ang = Math.atan2(y - (H - 120), x - (W / 2));
        this.thrownBombs.push({
          x: W / 2,
          y: H - 120,
          vx: Math.cos(ang) * 920,
          vy: Math.sin(ang) * 920
        });
      }
    }
  }
};
// --- BOSS 3: KING BOO (MODERN LUIGI'S MANSION-STIL: STROBULB, SPIKBOMBER & POLTERGUST!) ---
const kingBooImg = new Image();
kingBooImg.src = 'boo.jfif';

const bossKingBoo = {
  id: 'boss_kingboo',
  isBoss: true,
  noTimer: true,
  command: 'BOSS: KASTA BOMB & SUG IN KING BOO!',
  baseTime: 99,
  timeLeft: 75,

  // Fas: 'fight' (undvik & fånga bomb) | 'stunned' (blixtra + sug in!) | 'slam' (smäller i marken)
  phase: 'fight',
  bx: W / 2,
  by: 225,
  vx: 190,
  hitFlash: 0,

  // King Boos HP & spelarens HP (Luigi)
  booHp: 100,
  booMaxHp: 100,
  playerHp: 100,
  playerMaxHp: 100,
  invulnT: 0,

  // Stun / Poltergust-sugning
  stunTimer: 0,
  suckProgress: 0,
  isSucking: false,
  strobulbFlashT: 0,
  flashedThisStun: false,

  // King Boos attacker & spikbomb (för att stunna honom!)
  attackTimer: 1.8,
  orbs: [],        // Magiklot att skjuta/blixtra bort
  bombs: [],       // Spikbomber (klicka på den som lyser grönt för att kasta tillbaka!)
  heldBomb: false,
  thrownBombs: [],
  tongueSlamT: 0,

  mx: W / 2,
  my: H / 2,
  popups: [],

  start() {
    canvas.style.cursor = 'none';
    const d = getDiff();
    this.timeLeft = SETTINGS.difficulty === 'hard' ? 65 : (SETTINGS.difficulty === 'easy' ? 90 : 75);
    this.phase = 'fight';
    this.bx = W / 2;
    this.by = 225;
    this.vx = 185 * d.bossAggro;
    this.hitFlash = 0;

    this.booMaxHp = Math.round(100 * d.bossHpMult);
    this.booHp = this.booMaxHp;
    this.playerMaxHp = 100;
    this.playerHp = 100;
    this.invulnT = 0.6;

    this.stunTimer = 0;
    this.suckProgress = 0;
    this.isSucking = false;
    this.strobulbFlashT = 0;
    this.flashedThisStun = false;

    this.attackTimer = 1.4 / d.bossAggro;
    this.orbs = [];
    this.bombs = [];
    this.heldBomb = false;
    this.thrownBombs = [];
    this.tongueSlamT = 0;
    this.popups = [];

    playMicroOnce('magic.mp3', 0.85);
  },

  cleanup() {
    canvas.style.cursor = 'default';
    stopMicroAudio();
    this.isSucking = false;
  },

  hurtLuigi(dmg, reason = 'TRÄFFAD AV KING BOO!') {
    if (this.invulnT > 0 || this.playerHp <= 0) return;
    this.playerHp = Math.max(0, this.playerHp - dmg);
    this.invulnT = 0.8;
    playMicroOnce('08 - 000A - Lose Health.wav', 0.9);
    if (typeof FX !== 'undefined') {
      FX.shake(14, 0.35);
      FX.flash('rgba(168, 85, 247, 0.42)', 0.3);
    }
    if (typeof failBonusGoal === 'function') failBonusGoal();

    if (this.playerHp <= 0) {
      canvas.style.cursor = 'default';
      playMicroOnce('mario_death_sound.mp3', 0.95);
      resolveMicrogame(false, `GAME OVER! ${reason} (0% HP)`);
    }
  },

  triggerStrobulb() {
    this.strobulbFlashT = 0.16;
    playMicroOnce('pling.mp3', 0.85);
    if (this.phase === 'stunned' && Math.hypot(this.mx - this.bx, this.my - this.by) <= 135) {
      this.flashedThisStun = true;
      this.hitFlash = 0.25;
      this.popups.push({ x: this.bx, y: this.by - 80, text: 'BLIXTRAD! HÅLL INNE MUSEN! 🔦', color: '#39ff14', t: 0.9 });
    }
  },

  update(dt) {
    if (this.playerHp <= 0 || this.booHp <= 0) return;
    const d = getDiff();

    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      canvas.style.cursor = 'default';
      playMicroOnce('downer_noise.mp3', 0.9);
      resolveMicrogame(false, 'TIDEN TOG SLUT! KING BOO VANN!');
      return;
    }

    if (this.invulnT > 0) this.invulnT = Math.max(0, this.invulnT - dt);
    if (this.hitFlash > 0) this.hitFlash = Math.max(0, this.hitFlash - dt);
    if (this.strobulbFlashT > 0) this.strobulbFlashT = Math.max(0, this.strobulbFlashT - dt);

    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].t -= dt;
      this.popups[i].y -= 36 * dt;
      if (this.popups[i].t <= 0) this.popups.splice(i, 1);
    }

    // --- FAS: STUNNED (Blixtra med Strobulb & sug in med Poltergust!) ---
    if (this.phase === 'stunned') {
      this.stunTimer -= dt;
      const hoveringBoo = Math.hypot(this.mx - this.bx, this.my - this.by) <= 145;

      if (this.isSucking && hoveringBoo) {
        const pullPower = this.flashedThisStun ? 42 : 24;
        this.suckProgress = Math.min(100, this.suckProgress + pullPower * dt);
        this.bx += (this.mx - this.bx) * Math.min(1, dt * 4.5);
        this.by += (this.my - this.by) * Math.min(1, dt * 4.5);

        if (this.suckProgress >= 100) {
          this.suckProgress = 0;
          this.isSucking = false;
          const dmg = SETTINGS.difficulty === 'hard' ? 28 : 34;
          this.booHp = Math.max(0, this.booHp - dmg);
          this.hitFlash = 0.35;
          playMicroOnce('explosion.mp3', 0.85);
          if (typeof FX !== 'undefined') FX.spawnExplosion(this.bx, this.by, 38);
          this.popups.push({ x: this.bx, y: this.by - 40, text: `SLAM! -${dmg} HP! 💥`, color: '#ffeb3b', t: 1.0 });

          if (this.booHp <= 0) {
            canvas.style.cursor = 'default';
            playMicroOnce('win.mp3', 0.95);
            playMicroOnce('08 - 0019 - Yippee.wav', 0.9);
            resolveMicrogame(true, 'KING BOO INSUGEN! +1 ❤️');
            return;
          }
          this.phase = 'fight';
          this.by = 225;
          this.attackTimer = 1.2 / d.bossAggro;
        }
      }

      if (this.stunTimer <= 0 && this.phase === 'stunned') {
        this.phase = 'fight';
        this.isSucking = false;
        this.suckProgress = 0;
        this.by = 225;
        this.popups.push({ x: this.bx, y: this.by - 70, text: 'KING BOO VAKNADE!', color: '#ff5252', t: 0.7 });
      }
      return;
    }

    // --- FAS: FIGHT (King Boo svävar, kastar magiklot & spikbomber) ---
    this.bx += this.vx * dt;
    if (this.bx < 175) { this.bx = 175; this.vx = Math.abs(this.vx); }
    if (this.bx > W - 175) { this.bx = W - 175; this.vx = -Math.abs(this.vx); }
    this.by = 220 + Math.sin(performance.now() / 240) * 32;

    this.attackTimer -= dt;
    if (this.attackTimer <= 0) {
      this.attackTimer = Math.max(1.2, 2.1 / d.bossAggro);
      const roll = Math.random();

      if (roll < 0.45 && this.bombs.length < 2 && !this.heldBomb) {
        // Kasta ner en spikbomb — den grönlysande kan kastas tillbaka!
        this.bombs.push({
          x: 190 + Math.random() * (W - 380),
          y: this.by + 70,
          vy: 155 * d.bossAggro,
          targetY: 505,
          isThrowback: true,
          life: 4.5,
          r: 36
        });
        playMicroOnce('cartoon-boing_7vRWDIc.mp3', 0.65);
      } else {
        // Skjut magiklot som kan förstöras med klick/Strobulb
        this.orbs.push({
          x: this.bx + (Math.random() - 0.5) * 70,
          y: this.by + 55,
          vy: 195 * d.bossAggro,
          r: 28
        });
        playMicroOnce('magic.mp3', 0.6);
      }
    }

    // Uppdatera magiklot
    for (let i = this.orbs.length - 1; i >= 0; i--) {
      const o = this.orbs[i];
      o.y += o.vy * dt;
      if (o.y > H - 60) {
        this.orbs.splice(i, 1);
        this.hurtLuigi(16, 'TRÄFFAD AV KING BOOS MAGIKLOT!');
        if (this.playerHp <= 0) return;
      }
    }

    // Uppdatera bomber på golvet
    for (let i = this.bombs.length - 1; i >= 0; i--) {
      const b = this.bombs[i];
      if (b.y < b.targetY) {
        b.y = Math.min(b.targetY, b.y + b.vy * dt);
      } else {
        b.life -= dt;
        if (b.life <= 0) {
          this.bombs.splice(i, 1);
          playMicroOnce('explosion.mp3', 0.75);
          this.hurtLuigi(14, 'SPIKBOMBEN EXPLODERADE!');
        }
      }
    }

    // Uppdatera kastade bomber mot King Boo
    for (let i = this.thrownBombs.length - 1; i >= 0; i--) {
      const tb = this.thrownBombs[i];
      tb.x += tb.vx * dt;
      tb.y += tb.vy * dt;
      if (Math.hypot(tb.x - this.bx, tb.y - this.by) <= 105) {
        this.thrownBombs.splice(i, 1);
        this.phase = 'stunned';
        this.stunTimer = SETTINGS.difficulty === 'hard' ? 4.8 : 6.0;
        this.flashedThisStun = false;
        this.suckProgress = 0;
        this.orbs = [];
        this.hitFlash = 0.35;
        playMicroOnce('explosion_big.mp3', 0.9);
        if (typeof FX !== 'undefined') FX.spawnExplosion(this.bx, this.by, 34);
        this.popups.push({ x: this.bx, y: this.by - 85, text: 'YR! BLIXTRA [SPACE] & HÅLL INNE MUSEN! 🔦', color: '#39ff14', t: 1.5 });
      } else if (tb.y < -60 || tb.x < -60 || tb.x > W + 60) {
        this.thrownBombs.splice(i, 1);
      }
    }
  },

  drawBooSprite(ctx, x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    if (this.phase === 'stunned') {
      ctx.rotate(Math.sin(performance.now() / 60) * 0.22);
    }

    // Spökglow bakom King Boo
    ctx.fillStyle = this.phase === 'stunned' ? 'rgba(57, 255, 20, 0.32)' : 'rgba(168, 85, 247, 0.32)';
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.58, 0, Math.PI * 2);
    ctx.fill();

    if (kingBooImg.complete && kingBooImg.naturalWidth > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.48, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(kingBooImg, -size * 0.48, -size * 0.48, size * 0.96, size * 0.96);
      ctx.restore();
      ctx.strokeStyle = this.phase === 'stunned' ? '#39ff14' : '#e040fb';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.48, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.font = `${Math.round(size * 0.78)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('👻', 0, 4);
      ctx.font = '46px sans-serif';
      ctx.fillText('👑', 0, -size * 0.42);
    }

    if (this.phase === 'stunned') {
      ctx.font = '32px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('💫', Math.cos(performance.now() / 120) * 58, -size * 0.48);
    }
    ctx.restore();
  },

  draw(ctx) {
    // Spökhus-bakgrund (tak & lila dimma)
    drawBgImage(ctx, 'castle', '#0f0722', 0.55);
    ctx.fillStyle = '#1e1338';
    ctx.fillRect(0, 520, W, H - 520);
    ctx.strokeStyle = '#7e22ce';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 520); ctx.lineTo(W, 520); ctx.stroke();

    // Ficklamps-ljuskon runt muspekaren (modern mörker-effekt, men King Boo syns alltid svagt!)
    const grad = ctx.createRadialGradient(this.mx, this.my, 20, this.mx, this.my, 210);
    grad.addColorStop(0, 'rgba(255, 255, 220, 0.28)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(this.mx, this.my, 210, 0, Math.PI * 2);
    ctx.fill();

    // Rita King Boo
    const jx = this.hitFlash > 0 ? (Math.random() - 0.5) * 16 : 0;
    this.drawBooSprite(ctx, this.bx + jx, this.by, 156);

    // Poltergust-sugstråle när spelaren håller inne musknappen på en yr King Boo!
    if (this.phase === 'stunned' && this.isSucking) {
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.72)';
      ctx.lineWidth = 10;
      ctx.setLineDash([14, 10]);
      ctx.beginPath();
      ctx.moveTo(this.mx, this.my);
      ctx.lineTo(this.bx, this.by);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Rita Poltergust-mätare under King Boo när han är stunned
    if (this.phase === 'stunned') {
      ctx.fillStyle = '#111';
      ctx.fillRect(this.bx - 90, this.by + 88, 180, 18);
      ctx.fillStyle = '#00e5ff';
      ctx.fillRect(this.bx - 88, this.by + 90, 176 * (this.suckProgress / 100), 14);
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.strokeRect(this.bx - 90, this.by + 88, 180, 18);
    }

    // Magiklot
    for (const o of this.orbs) {
      ctx.font = '46px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🔮', o.x, o.y);
    }

    // Spikbomber på golvet (lyser grönt så man ser att de kan kastas tillbaka!)
    for (const b of this.bombs) {
      ctx.fillStyle = 'rgba(57, 255, 20, 0.25)';
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r + 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '54px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('💣', b.x, b.y);
    }

    // Kastade bomber
    for (const tb of this.thrownBombs) {
      ctx.font = '54px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('💣', tb.x, tb.y);
    }

    // Strobulb-blixt
    if (this.strobulbFlashT > 0) {
      ctx.fillStyle = 'rgba(255, 255, 230, 0.55)';
      ctx.fillRect(0, 0, W, H);
    }

    // Popups
    for (const p of this.popups) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.t * 2);
      ctx.font = 'bold 24px Russo One, sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 4;
      ctx.strokeText(p.text, p.x, p.y);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    }

    // HUD: King Boo HP (vänster), Klocka (mitten), Luigi HP (höger)
    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.strokeStyle = '#e040fb';
    ctx.lineWidth = 4;
    ctx.fillRect(28, 72, 370, 62);
    ctx.strokeRect(28, 72, 370, 62);
    ctx.fillStyle = '#e040fb';
    ctx.font = 'bold 16px Russo One, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`KING BOO: ${this.booHp} / ${this.booMaxHp} HP`, 42, 90);
    ctx.fillStyle = '#222';
    ctx.fillRect(42, 106, 342, 16);
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(42, 106, 342 * (this.booHp / this.booMaxHp), 16);

    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.strokeStyle = this.timeLeft <= 15 ? '#ff1744' : '#ffca28';
    ctx.lineWidth = 4;
    ctx.fillRect(W / 2 - 80, 72, 160, 62);
    ctx.strokeRect(W / 2 - 80, 72, 160, 62);
    ctx.fillStyle = this.timeLeft <= 15 ? '#ff5252' : '#39ff14';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.ceil(this.timeLeft)}s`, W / 2, 104);

    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.strokeStyle = this.playerHp <= 35 ? '#ff1744' : '#39ff14';
    ctx.lineWidth = 4;
    ctx.fillRect(W - 398, 72, 370, 62);
    ctx.strokeRect(W - 398, 72, 370, 62);
    ctx.fillStyle = '#39ff14';
    ctx.font = 'bold 16px Russo One, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`LUIGI HP: ${this.playerHp}%`, W - 42, 90);
    ctx.fillStyle = '#222';
    ctx.fillRect(W - 384, 106, 342, 16);
    ctx.fillStyle = this.playerHp > 40 ? '#2ecc71' : '#ff1744';
    ctx.fillRect(W - 384, 106, 342 * (this.playerHp / this.playerMaxHp), 16);

    // Kort instruktionsrad längst ner
    ctx.fillStyle = '#ffeb3b';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    const tip = this.phase === 'stunned'
      ? 'FLASH [SPACE] + HÅLL INNE MUSEN PÅ KING BOO FÖR ATT SUGA IN HONOM!'
      : (this.heldBomb ? 'KLICKA PÅ KING BOO FÖR ATT KASTA BOMBEN! 💣' : 'SKJUT 🔮  •  PLOCKA UPP GRÖNLYSANDE 💣 & KASTA PÅ KING BOO!');
    ctx.fillText(tip, W / 2, H - 26);

    // Sikte (visar bombikon om Luigi håller en bomb)
    ctx.save();
    ctx.translate(this.mx, this.my);
    if (this.heldBomb) {
      ctx.font = '48px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('💣', 0, 0);
    } else {
      ctx.strokeStyle = this.phase === 'stunned' ? '#00e5ff' : '#39ff14';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.moveTo(-34, 0); ctx.lineTo(34, 0);
      ctx.moveTo(0, -34); ctx.lineTo(0, 34);
      ctx.stroke();
    }
    ctx.restore();
  },

  onMouseMove(x, y) { this.mx = x; this.my = y; },

  onKeyDown(e) {
    if (e.code === 'Space') {
      e.preventDefault();
      this.triggerStrobulb();
    }
  },

  onMouseDown(x, y) {
    this.mx = x;
    this.my = y;

    if (this.phase === 'stunned') {
      this.isSucking = true;
      return;
    }

    // 1. Kasta bort magiklot
    for (let i = this.orbs.length - 1; i >= 0; i--) {
      if (Math.hypot(x - this.orbs[i].x, y - this.orbs[i].y) <= 44) {
        this.orbs.splice(i, 1);
        playMicroOnce('pang.mp3', 0.75);
        return;
      }
    }

    // 2. Plocka upp eller kasta spikbomb
    if (!this.heldBomb) {
      for (let i = this.bombs.length - 1; i >= 0; i--) {
        const b = this.bombs[i];
        if (Math.hypot(x - b.x, y - b.y) <= b.r + 18) {
          this.bombs.splice(i, 1);
          this.heldBomb = true;
          playMicroOnce('pling.mp3', 0.85);
          return;
        }
      }
    } else {
      this.heldBomb = false;
      playMicroOnce('gunshot-sound.mp3', 0.85);
      const ang = Math.atan2(y - (H - 120), x - (W / 2));
      this.thrownBombs.push({
        x: W / 2,
        y: H - 120,
        vx: Math.cos(ang) * 900,
        vy: Math.sin(ang) * 900
      });
    }
  },

  onMouseUp() {
    this.isSucking = false;
  }
};

// --- BOSS 4: DR. EGGMAN (SVINGANDE RIVNINGSKULA) ---
const bossEggman = {
  id: 'boss_eggman',
  isBoss: true,
  command: 'BOSS: BESEGRA DR. EGGMAN!',
  baseTime: 16.0,
  hp: 8, angle: 0, mx: W / 2, my: 600, grace: 0.9,
  start() { this.hp = 8; this.angle = 0; this.grace = 0.9; },
  update(dt) {
    this.angle += dt * (2.6 * speedMult);
    if (this.grace > 0) { this.grace -= dt; return; }
    const ballX = W / 2 + Math.sin(this.angle) * 280;
    const ballY = 230 + Math.cos(this.angle * 2) * 35 + 230;
    if (Math.hypot(this.mx - ballX, this.my - ballY) <= 72) {
      playMicroOnce('explosion.mp3', 0.85);
      resolveMicrogame(false, 'TRÄFFAD AV RIVNINGSKULAN!');
    }
  },
  draw(ctx) {
    ctx.fillStyle = '#1b2631'; ctx.fillRect(0, 0, W, H);
    const cx = W / 2, cy = 220;
    const ballX = cx + Math.sin(this.angle) * 280;
    const ballY = cy + 230 + Math.cos(this.angle * 2) * 35;

    // Kedja & kula
    ctx.strokeStyle = '#bdc3c7'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(cx, cy + 40); ctx.lineTo(ballX, ballY); ctx.stroke();
    ctx.fillStyle = '#2c3e50'; ctx.strokeStyle = '#ffca28'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(ballX, ballY, 68, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Eggman-cockpit
    ctx.fillStyle = '#c0392b'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, 70, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.font = '80px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🥚', cx, cy + 4);

    ctx.fillStyle = '#ffeb3b'; ctx.font = '34px Bangers';
    ctx.fillText(`UNDVIK KULAN MED MUSEN & KLICKA EGGMAN! (HP: ${this.hp})`, W / 2, 100);
  },
  onMouseMove(x, y) { this.mx = x; this.my = y; },
  onMouseDown(x, y) {
    if (Math.hypot(x - W / 2, y - 220) <= 80) {
      SFX.click();
      this.hp--;
      if (this.hp <= 0) {
        playMicroOnce('explosion.mp3', 0.9);
        resolveMicrogame(true, 'EGGMAN KROSSAD! +1 ❤️');
      }
    }
  }
};

// --- BOSS 5: DR. NEO CORTEX (STUDSA GRÖNA MINOR!) ---
const bossCortex = {
  id: 'boss_cortex',
  isBoss: true,
  command: 'BOSS: SKJUT GRÖNA MINOR PÅ CORTEX!',
  baseTime: 17.0,
  hp: 6, mines: [], spawnT: 0.5,
  start() { this.hp = 6; this.mines = []; this.spawnT = 0.4; },
  update(dt) {
    this.spawnT -= dt;
    if (this.spawnT <= 0 && this.mines.length < 5) {
      this.spawnT = Math.max(0.55, 1.05 / speedMult);
      this.mines.push({
        x: 180 + Math.random() * 920,
        y: 250 + Math.random() * 320,
        isGreen: Math.random() < 0.6,
        life: 2.6
      });
    }
    for (let i = this.mines.length - 1; i >= 0; i--) {
      this.mines[i].life -= dt;
      if (this.mines[i].life <= 0) this.mines.splice(i, 1);
    }
  },
  draw(ctx) {
    ctx.fillStyle = '#1f0b2e'; ctx.fillRect(0, 0, W, H);
    ctx.font = '105px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🧪', W / 2, 175);

    ctx.fillStyle = '#ffeb3b'; ctx.font = '34px Bangers';
    ctx.fillText(`KLICKA GRÖNA MINOR (INTE RÖDA!) — CORTEX HP: ${this.hp}`, W / 2, 95);

    for (const m of this.mines) {
      ctx.fillStyle = m.isGreen ? '#2ecc71' : '#e74c3c';
      ctx.strokeStyle = '#000'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(m.x, m.y, 44, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#000'; ctx.font = '34px sans-serif';
      ctx.fillText(m.isGreen ? '🟢' : '💣', m.x, m.y + 2);
    }
  },
  onMouseDown(x, y) {
    for (let i = this.mines.length - 1; i >= 0; i--) {
      const m = this.mines[i];
      if (Math.hypot(x - m.x, y - m.y) <= 50) {
        this.mines.splice(i, 1);
        if (m.isGreen) {
          SFX.click();
          this.hp--;
          if (this.hp <= 0) {
            playMicroOnce('explosion.mp3', 0.9);
            resolveMicrogame(true, 'CORTEX BESEGRAD! +1 ❤️');
          }
        } else {
          playMicroOnce('crash_woah.mp3', 0.9);
          resolveMicrogame(false, 'DU SKÖT EN RÖD MINA!');
        }
        break;
      }
    }
  }
};


// --- BOSS 4: PAIR OF ACES (SKEPPSSTRID, KIKARSIKTE + ZOOM, DEFLECT, MINIONER & NUKE-FÄLLA!) ---
const bowserJrImg = new Image();
bowserJrImg.src = 'bowserjr.jfif';

const bowserJrBgImg = new Image();
bowserJrBgImg.src = 'space.jfif';

const bossPairOfAces = {
  id: 'bossPairOfAces',
  isBoss: true,
  noTimer: true,
  command: 'BOSS: SÄNK BOWSER JR:S FARKOST! (RÖR EJ NUKEN ☢️)',
  baseTime: 99,
  timeLeft: 90,

  // Spelarens stridsskepp
  ship: { x: W / 2, y: 560, vx: 0, vy: 0, r: 28, hp: 100, maxHp: 100, invuln: 0 },
  keys: {},
  _kd: null, _ku: null, _ctxMenu: null,

  // Vapen, omladdning & kikarsikte med zoom
  ammo: 10,
  maxAmmo: 10,
  reloading: false,
  reloadT: 0,
  reloadDuration: 0.85,
  scopeActive: false,
  zoomLevel: 1.0, // 1.0x -> 2.8x med mushjulet!

  // Deflect-sköld (SPACE / E)
  shieldActiveT: 0,
  shieldCooldownT: 0,

  // Bowser Jr:s jättefarkost
  jr: {
    x: W / 2, y: 195,
    vx: 220, vy: 70,
    w: 220, h: 145,
    hp: 340, maxHp: 340,
    hitT: 0,
    shootT: 1.4,
    minionT: 3.8,
    nukeT: 7.5
  },
  enraged: false,

  // Objekt i arenan
  playerShots: [],
  enemyShots: [],
  minions: [],
  nukes: [],
  pickups: [],
  popups: [],

  aimX: W / 2,
  aimY: 260,
  onTarget: false,

  start() {
    canvas.style.cursor = 'none';
    const d = getDiff();
    bowserJrBgImg.src = Math.random() < 0.5 ? 'space.jfif' : 'bowsercastle.jfif';
    playMicroOnce('bowser-jr-scream.mp3', 0.9);

    this.timeLeft = SETTINGS.difficulty === 'hard' ? 85 : (SETTINGS.difficulty === 'easy' ? 110 : 95);

    this.ship = {
      x: W / 2, y: 565,
      vx: 0, vy: 0, r: 28,
      hp: 100, maxHp: 100,
      invuln: 0.6
    };

    const maxJrHp = Math.round(340 * d.bossHpMult);
    this.jr = {
      x: W / 2, y: 195,
      vx: 210 * d.bossAggro,
      vy: 65 * d.bossAggro,
      w: 220, h: 145,
      hp: maxJrHp,
      maxHp: maxJrHp,
      hitT: 0,
      shootT: 1.3 / d.bossAggro,
      minionT: 3.2,
      nukeT: 6.5
    };
    this.enraged = false;

    this.ammo = 10;
    this.maxAmmo = 10;
    this.reloading = false;
    this.reloadT = 0;
    this.scopeActive = false;
    this.zoomLevel = 1.0;

    this.shieldActiveT = 0;
    this.shieldCooldownT = 0;

    this.playerShots = [];
    this.enemyShots = [];
    this.minions = [];
    this.nukes = [];
    this.pickups = [];
    this.popups = [];
    this.keys = {};

    // Starta första minion-vågen direkt
    this.spawnMinionWave();

    // Pausa jukeboxen och spela bossmusiken under hela kampen
    if (typeof jukeboxAudio !== 'undefined' && jukeboxAudio) {
      jukeboxAudio.pause();
    }
    playMicroLoop('../bowsers_galaxy.mp3', 0.78);

    this._kd = (e) => {
      this.keys[e.code] = true;
      if (e.code === 'KeyR' || e.key.toUpperCase() === 'R') {
        this.startReload();
      } else if (e.code === 'Space' || e.code === 'KeyE') {
        e.preventDefault();
        this.activateShield();
      } else if (e.code === 'KeyZ') {
        this.scopeActive = !this.scopeActive;
        this.zoomLevel = this.scopeActive ? 1.8 : 1.0;
      } else if (e.key.toUpperCase() === 'L') {
        toggleLightgun();
      }
    };
    this._ku = (e) => { this.keys[e.code] = false; };
    this._ctxMenu = (e) => { e.preventDefault(); };

    window.addEventListener('keydown', this._kd);
    window.addEventListener('keyup', this._ku);
    canvas.addEventListener('contextmenu', this._ctxMenu);
  },

  cleanup() {
    canvas.style.cursor = 'default';
    stopMicroAudio();
    if (this._kd) window.removeEventListener('keydown', this._kd);
    if (this._ku) window.removeEventListener('keyup', this._ku);
    if (this._ctxMenu) canvas.removeEventListener('contextmenu', this._ctxMenu);
    if (typeof startJukebox === 'function') startJukebox();
  },

  startReload() {
    if (this.reloading || this.ammo >= this.maxAmmo) return;
    this.reloading = true;
    this.reloadT = this.reloadDuration;
    playMicroOnce('reload.mp3', 0.9);
  },

  activateShield() {
    if (this.shieldActiveT > 0 || this.shieldCooldownT > 0) return;
    this.shieldActiveT = 0.75; // Skölden är uppe i 0.75 sek och deflectar allt!
    this.shieldCooldownT = 1.45;
    playMicroOnce('pling.mp3', 0.8);
  },

  spawnMinionWave() {
    const d = getDiff();
    const count = SETTINGS.difficulty === 'hard' ? 4 : (SETTINGS.difficulty === 'easy' ? 2 : 3);
    const types = [
      { icon: '👾', hp: 20, speed: 150, shootRate: 2.2 },
      { icon: '🐢', hp: 30, speed: 120, shootRate: 2.6 },
      { icon: '🤖', hp: 25, speed: 175, shootRate: 1.9 }
    ];

    for (let i = 0; i < count; i++) {
      if (this.minions.length >= 6) break;
      const tpl = types[Math.floor(Math.random() * types.length)];
      this.minions.push({
        x: 160 + Math.random() * (W - 320),
        y: 280 + Math.random() * 140,
        vx: (Math.random() < 0.5 ? 1 : -1) * tpl.speed * d.bossAggro,
        vy: (Math.random() < 0.5 ? 1 : -1) * 70 * d.bossAggro,
        r: 28,
        hp: tpl.hp,
        maxHp: tpl.hp,
        icon: tpl.icon,
        shootT: 1.0 + Math.random() * tpl.shootRate
      });
    }
  },

  spawnHealthPickup(x, y) {
    const roll = Math.random();
    if (roll < 0.48) {
      this.pickups.push({ x, y, vy: 115, type: 'small', heal: 18, icon: '❤️', label: '+18 HP' });
    } else if (roll < 0.80) {
      this.pickups.push({ x, y, vy: 105, type: 'big', heal: 38, icon: '💖', label: '+38 HP' });
    } else {
      this.pickups.push({ x, y, vy: 110, type: 'ammo', heal: 10, icon: '🔋', label: '+10 HP & AMMO' });
    }
  },

  triggerNukeAlarm() {
    canvas.style.cursor = 'default';
    stopMicroAudio();
    playMicroOnce('burglar-alarm.mp3', 0.95);
    playMicroOnce('bowserjr_laugh.wav', 0.95);
    if (typeof FX !== 'undefined') {
      FX.spawnExplosion(W / 2, H / 2, 70);
      FX.startSiren(1.5);
    }
    resolveMicrogame(false, '🚨 DU SKÖT NUKEN!! BURGLAR ALARM!! 🚨');
  },

  hurtPlayer(dmg) {
    const s = this.ship;
    if (s.invuln > 0 || s.hp <= 0) return;

    s.hp = Math.max(0, s.hp - dmg);
    s.invuln = 0.65;
    playMicroOnce('08 - 000A - Lose Health.wav', 0.9);
    if (typeof FX !== 'undefined') {
      FX.shake(14, 0.35);
      FX.flash('rgba(255, 23, 68, 0.35)', 0.3);
    }
    playMicroOnce('bowserjr_laugh.wav', 0.95);
    if (typeof failBonusGoal === 'function') failBonusGoal();

    if (s.hp <= 0) {
      canvas.style.cursor = 'default';
      stopMicroAudio();
      playMicroOnce('mario_falling_scream.mp3', 0.9);
      resolveMicrogame(false, 'DITT SKEPP BLEV NEDSKJUTET!');
    }
  },

  damageJr(dmg, hitX, hitY) {
    const j = this.jr;
    if (j.hp <= 0) return;
    j.hp = Math.max(0, j.hp - dmg);
    j.hitT = 0.22;
    this.popups.push({ x: hitX, y: hitY, text: `-${dmg}`, color: '#ffeb3b', t: 0.55 });
    playMicroOnce('bowserjr_hurt.wav', 0.85);

    if (!this.enraged && j.hp <= j.maxHp * 0.45) {
      this.enraged = true;
      j.vx *= 1.35;
      playMicroOnce('bowser_roar.mp3', 0.95);
      if (typeof FX !== 'undefined') FX.shake(18, 0.45);
    }

    if (j.hp <= 0) {
      canvas.style.cursor = 'default';
      stopMicroAudio();
      playMicroOnce('explosion_big.mp3', 0.95);
      playMicroOnce('bowser-jr-scream.mp3', 0.9);
      if (typeof FX !== 'undefined') FX.spawnExplosion(j.x, j.y, 65);
      resolveMicrogame(true, 'BOWSER JR:S FARKOST TOTALFÖRSTÖRD! +1 ❤️');
    }
  },

  update(dt) {
    const d = getDiff();

    // 1. Tidskontroll
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      canvas.style.cursor = 'default';
      stopMicroAudio();
      playMicroOnce('bowser_roar.mp3', 0.9);
      resolveMicrogame(false, 'TIDEN TOG SLUT! BOWSER JR. FLYDDE!');
      return;
    }

    // 2. Omladdning & sköld-timers
    if (this.reloading) {
      this.reloadT -= dt;
      if (this.reloadT <= 0) {
        this.reloading = false;
        this.ammo = this.maxAmmo;
        playMicroOnce('click.mp3', 0.85);
      }
    }
    if (this.shieldActiveT > 0) this.shieldActiveT = Math.max(0, this.shieldActiveT - dt);
    if (this.shieldCooldownT > 0) this.shieldCooldownT = Math.max(0, this.shieldCooldownT - dt);

    // 3. Styr spelarens skepp med W/A/S/D eller Piltangenter
    const s = this.ship;
    if (s.invuln > 0) s.invuln = Math.max(0, s.invuln - dt);

    const left  = this.keys['KeyA'] || this.keys['ArrowLeft'];
    const right = this.keys['KeyD'] || this.keys['ArrowRight'];
    const up    = this.keys['KeyW'] || this.keys['ArrowUp'];
    const down  = this.keys['KeyS'] || this.keys['ArrowDown'];

    const shipSpeed = 430;
    s.vx = left ? -shipSpeed : (right ? shipSpeed : 0);
    s.vy = up   ? -shipSpeed : (down  ? shipSpeed : 0);
    if (s.vx !== 0 && s.vy !== 0) { s.vx *= 0.707; s.vy *= 0.707; }

    s.x = Math.max(55, Math.min(W - 55, s.x + s.vx * dt));
    s.y = Math.max(250, Math.min(H - 95, s.y + s.vy * dt));

    // 4. Uppdatera Bowser Jr:s farkost
    const j = this.jr;
    if (j.hitT > 0) j.hitT = Math.max(0, j.hitT - dt);

    j.x += j.vx * dt;
    j.y = 195 + Math.sin(performance.now() / 320) * (this.enraged ? 38 : 22);
    if (j.x < 180) { j.x = 180; j.vx = Math.abs(j.vx); }
    if (j.x > W - 180) { j.x = W - 180; j.vx = -Math.abs(j.vx); }

    // Bowser Jr. avfyrar eldklot/kanonskott mot spelarens skepp
    j.shootT -= dt;
    if (j.shootT <= 0) {
      j.shootT = (this.enraged ? 1.05 : 1.55) / d.bossAggro;
      playMicroOnce('cannon.mp3', 0.7);
      const baseAng = Math.atan2(s.y - j.y, s.x - j.x);
      const spreads = this.enraged ? [-0.22, 0, 0.22] : [-0.1, 0.1];
      for (const sp of spreads) {
        const spd = (290 + (this.enraged ? 70 : 0)) * d.bossAggro;
        this.enemyShots.push({
          x: j.x, y: j.y + 50,
          vx: Math.cos(baseAng + sp) * spd,
          vy: Math.sin(baseAng + sp) * spd,
          r: 18,
          icon: this.enraged ? '🔥' : '💣'
        });
      }
    }

    // Spawna nya minion-vågor
    j.minionT -= dt;
    if (j.minionT <= 0) {
      j.minionT = this.enraged ? 5.5 : 7.0;
      this.spawnMinionWave();
    }

    // Släpp ner en Nuke (☢️) som spelaren INTE får skjuta på!
    j.nukeT -= dt;
    if (j.nukeT <= 0) {
      j.nukeT = this.enraged ? 6.5 : 8.5;
      this.nukes.push({
        x: 180 + Math.random() * (W - 360),
        y: 150,
        vy: 135 * d.bossAggro,
        r: 36
      });
    }

    // 5. Uppdatera Nukes (Om spelaren krockar med den = skada, om spelaren SKJUTER den = BURGLAR ALARM!)
    for (let i = this.nukes.length - 1; i >= 0; i--) {
      const nk = this.nukes[i];
      nk.y += nk.vy * dt;
      if (nk.y > H + 50) {
        this.nukes.splice(i, 1);
        continue;
      }
      if (Math.hypot(nk.x - s.x, nk.y - s.y) < nk.r + s.r) {
        this.nukes.splice(i, 1);
        this.hurtPlayer(25);
      }
    }

    // 6. Uppdatera Minioner
    for (const m of this.minions) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.x < 90 || m.x > W - 90) m.vx *= -1;
      if (m.y < 250 || m.y > 460) m.vy *= -1;

      m.shootT -= dt;
      if (m.shootT <= 0) {
        m.shootT = (2.1 + Math.random() * 1.2) / d.bossAggro;
        const ang = Math.atan2(s.y - m.y, s.x - m.x);
        this.enemyShots.push({
          x: m.x, y: m.y + 18,
          vx: Math.cos(ang) * 260 * d.bossAggro,
          vy: Math.sin(ang) * 260 * d.bossAggro,
          r: 13,
          icon: '⚡'
        });
      }
    }

    // 7. Spelarens avlossade skott (inklusive deflectade skott!)
    for (let i = this.playerShots.length - 1; i >= 0; i--) {
      const ps = this.playerShots[i];
      ps.x += ps.vx * dt;
      ps.y += ps.vy * dt;
      if (ps.x < -50 || ps.x > W + 50 || ps.y < -50 || ps.y > H + 50) {
        this.playerShots.splice(i, 1);
        continue;
      }

      // Kolla om skottet träffar en NUKE -> BURGLAR ALARM DIRECT!
      for (const nk of this.nukes) {
        if (Math.hypot(ps.x - nk.x, ps.y - nk.y) <= nk.r + ps.r) {
          this.triggerNukeAlarm();
          return;
        }
      }

      // Kolla träff på minioner
      let hitMinion = false;
      for (let k = this.minions.length - 1; k >= 0; k--) {
        const m = this.minions[k];
        if (Math.hypot(ps.x - m.x, ps.y - m.y) <= m.r + ps.r) {
          m.hp -= ps.dmg;
          hitMinion = true;
          playMicroOnce('hit.mp3', 0.7);
          if (m.hp <= 0) {
            this.minions.splice(k, 1);
            playMicroOnce('explosion.mp3', 0.7);
            this.spawnHealthPickup(m.x, m.y);
          }
          break;
        }
      }
      if (hitMinion) {
        this.playerShots.splice(i, 1);
        continue;
      }

      // Kolla träff på Bowser Jr:s farkost
      if (Math.abs(ps.x - j.x) <= j.w * 0.48 && Math.abs(ps.y - j.y) <= j.h * 0.48) {
        this.playerShots.splice(i, 1);
        this.damageJr(ps.dmg, ps.x, ps.y);
        if (j.hp <= 0) return;
      }
    }

    // 8. Fiendeskott & DEFLECT med energiskölden!
    for (let i = this.enemyShots.length - 1; i >= 0; i--) {
      const es = this.enemyShots[i];
      es.x += es.vx * dt;
      es.y += es.vy * dt;
      if (es.x < -50 || es.x > W + 50 || es.y < -50 || es.y > H + 50) {
        this.enemyShots.splice(i, 1);
        continue;
      }

      const distToShip = Math.hypot(es.x - s.x, es.y - s.y);

      // DEFLECT: Om skölden är aktiv studsar projektilen tillbaka i dubbel fart!
      if (this.shieldActiveT > 0 && distToShip <= s.r + 36) {
        this.enemyShots.splice(i, 1);
        playMicroOnce('pling.mp3', 0.95);
        const backAng = Math.atan2(j.y - s.y, j.x - s.x);
        this.playerShots.push({
          x: es.x, y: es.y,
          vx: Math.cos(backAng) * 820,
          vy: Math.sin(backAng) * 820,
          r: 16,
          dmg: 35, // Deflect gör extra hög skada!
          deflected: true
        });
        this.popups.push({ x: s.x, y: s.y - 45, text: 'DEFLECT! 🛡️⚡', color: '#00e5ff', t: 0.65 });
        continue;
      }

      // Annars tar spelarens skepp skada
      if (distToShip <= s.r + es.r - 4) {
        this.enemyShots.splice(i, 1);
        this.hurtPlayer(14);
        if (s.hp <= 0) return;
      }
    }

    // 9. Hälsopickups som faller ner från besegrade minioner
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const pk = this.pickups[i];
      pk.y += pk.vy * dt;
      if (pk.y > H + 40) {
        this.pickups.splice(i, 1);
        continue;
      }
      if (Math.hypot(pk.x - s.x, pk.y - s.y) <= s.r + 28) {
        this.pickups.splice(i, 1);
        s.hp = Math.min(s.maxHp, s.hp + pk.heal);
        if (pk.type === 'ammo') this.ammo = this.maxAmmo;
        playMicroOnce('08 - 0019 - Yippee.wav', 0.85);
        this.popups.push({ x: s.x, y: s.y - 45, text: pk.label, color: '#39ff14', t: 0.75 });
      }
    }

    // 10. Popups & träffindikator för siktet
    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].t -= dt;
      this.popups[i].y -= 38 * dt;
      if (this.popups[i].t <= 0) this.popups.splice(i, 1);
    }

    const onJr = Math.abs(this.aimX - j.x) <= j.w * 0.48 && Math.abs(this.aimY - j.y) <= j.h * 0.48;
    const onMinion = this.minions.some(m => Math.hypot(this.aimX - m.x, this.aimY - m.y) <= m.r + 10);
    this.onTarget = onJr || onMinion;
  },

  drawJrShip(ctx) {
    const j = this.jr;
    const hpRatio = j.hp / j.maxHp;
    const stage = hpRatio > 0.66 ? 1 : (hpRatio > 0.33 ? 2 : 3);
    const jx = (j.hitT > 0 ? (Math.random() - 0.5) * 18 : 0) + (stage === 3 ? (Math.random() - 0.5) * 6 : 0);

    ctx.save();
    ctx.translate(j.x + jx, j.y);

    // Propeller / jetmotor undertill
    const propW = 45 + Math.sin(performance.now() / 35) * 35;
    ctx.fillStyle = stage === 3 ? '#ff5722' : '#cfd8dc';
    ctx.fillRect(-propW, 64, propW * 2, 10);

    // Själva farkosten (Junior Clown Car)
    ctx.fillStyle = j.hitT > 0 ? '#ff5252' : (this.enraged ? '#ffcdd2' : '#ffffff');
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 12, 86, 0, Math.PI, false);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sidokanoner
    ctx.fillStyle = '#263238';
    ctx.fillRect(-108, 12, 26, 36);
    ctx.fillRect(82, 12, 26, 36);

    // Gröna/röda kanten runt sittbrunnen
    ctx.fillStyle = this.enraged ? '#d50000' : '#2ecc71';
    ctx.fillRect(-88, 2, 176, 20);
    ctx.strokeRect(-88, 2, 176, 20);

    // Bowser Jr. i sittbrunnen
    if (bowserJrImg.complete && bowserJrImg.naturalWidth > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, -24, 56, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(bowserJrImg, -56, -80, 112, 112);
      ctx.restore();
      ctx.strokeStyle = this.enraged ? '#ff1744' : '#ffca28';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, -24, 56, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.font = '80px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🐲', 0, -26);
    }

    // Skadestadium 2 & 3: Sprickor, rök och eld på farkosten!
    if (stage >= 2) {
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-55, 22); ctx.lineTo(-20, 48); ctx.lineTo(-42, 75);
      ctx.moveTo(50, 25);  ctx.lineTo(25, 55);
      ctx.stroke();
      ctx.font = '38px sans-serif';
      ctx.fillText('💨', -65, 45);
    }
    if (stage === 3) {
      ctx.font = '48px sans-serif';
      ctx.fillText('🔥💥🔥', 0, 52);
    }

    ctx.restore();
  },

  draw(ctx) {
    ctx.save();

    // === KIKARSIKTE & ZOOM-KAMERA (HÖGERKLICK + MUSHJUL) ===
    if (this.scopeActive && this.zoomLevel > 1.0) {
      ctx.translate(this.aimX, this.aimY);
      ctx.scale(this.zoomLevel, this.zoomLevel);
      ctx.translate(-this.aimX, -this.aimY);
    }

    // 1. Bakgrundsbild
    if (bowserJrBgImg.complete && bowserJrBgImg.naturalWidth > 0) {
      ctx.drawImage(bowserJrBgImg, 0, 0, W, H);
      ctx.fillStyle = this.enraged ? 'rgba(140, 0, 20, 0.34)' : 'rgba(0, 10, 28, 0.32)';
      ctx.fillRect(0, 0, W, H);
    } else {
      ctx.fillStyle = this.enraged ? '#3b0014' : '#0d1b3e';
      ctx.fillRect(0, 0, W, H);
    }

    // 2. Bowser Jr:s farkost
    this.drawJrShip(ctx);

    // 3. Minioner med egna små HP-mätare
    for (const m of this.minions) {
      ctx.font = '52px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(m.icon, m.x, m.y);

      ctx.fillStyle = '#000';
      ctx.fillRect(m.x - 24, m.y - 36, 48, 7);
      ctx.fillStyle = '#ff5252';
      ctx.fillRect(m.x - 23, m.y - 35, 46 * (m.hp / m.maxHp), 5);
    }

    // 4. Nukes (☢️ — skjut INTE!)
    for (const nk of this.nukes) {
      const pulse = 1 + Math.sin(performance.now() / 70) * 0.08;
      ctx.save();
      ctx.translate(nk.x, nk.y);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = 'rgba(255, 235, 59, 0.25)';
      ctx.beginPath(); ctx.arc(0, 0, nk.r + 8, 0, Math.PI * 2); ctx.fill();
      ctx.font = '58px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('☢️', 0, 0);
      ctx.fillStyle = '#ff1744';
      ctx.font = 'bold 14px Russo One, sans-serif';
      ctx.fillText('SKJUT EJ!', 0, 38);
      ctx.restore();
    }

    // 5. Hälsopickups
    for (const pk of this.pickups) {
      ctx.font = '40px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pk.icon, pk.x, pk.y);
    }

    // 6. Spelarens skott & Fiendeskott
    for (const ps of this.playerShots) {
      ctx.fillStyle = ps.deflected ? '#00e5ff' : '#39ff14';
      ctx.beginPath();
      ctx.arc(ps.x, ps.y, ps.r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const es of this.enemyShots) {
      ctx.font = `${es.r * 2}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(es.icon, es.x, es.y);
    }

    // 7. Spelarens styrbara skepp (W/A/S/D) + Deflect-sköld!
    const s = this.ship;
    if (s.invuln <= 0 || Math.floor(s.invuln * 20) % 2 === 0) {
      ctx.save();
      ctx.translate(s.x, s.y);

      // Energisköld (SPACE / E)
      if (this.shieldActiveT > 0) {
        ctx.fillStyle = 'rgba(0, 229, 255, 0.28)';
        ctx.strokeStyle = '#00e5ff';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(0, 0, s.r + 28, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Skeppsvingar & nos
      ctx.fillStyle = '#e74c3c';
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.lineTo(32, 22);
      ctx.lineTo(0, 12);
      ctx.lineTo(-32, 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cockpit
      ctx.fillStyle = '#00e5ff';
      ctx.beginPath();
      ctx.arc(0, -4, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 8. Popups
    for (const p of this.popups) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.t * 2);
      ctx.font = 'bold 24px Russo One, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    }

    ctx.restore();

    // === FAST HUD OVANPÅ ZOOM-KAMERAN ===
    // A. Bowser Jr:s HP-mätare (uppe till vänster)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
    ctx.strokeStyle = this.enraged ? '#ff1744' : '#ffca28';
    ctx.lineWidth = 4;
    ctx.fillRect(28, 72, 380, 64);
    ctx.strokeRect(28, 72, 380, 64);
    ctx.fillStyle = this.enraged ? '#ff5252' : '#ffeb3b';
    ctx.font = 'bold 16px Russo One, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`BOWSER JR. FARKOST: ${this.jr.hp} / ${this.jr.maxHp} HP`, 42, 90);
    ctx.fillStyle = '#222';
    ctx.fillRect(42, 106, 352, 18);
    ctx.fillStyle = this.enraged ? '#ff1744' : '#ff9100';
    ctx.fillRect(42, 106, 352 * (this.jr.hp / this.jr.maxHp), 18);

    // B. Kamptid i mitten
    ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
    ctx.strokeStyle = this.timeLeft <= 15 ? '#ff1744' : '#ffca28';
    ctx.lineWidth = 4;
    ctx.fillRect(W / 2 - 85, 72, 170, 64);
    ctx.strokeRect(W / 2 - 85, 72, 170, 64);
    ctx.fillStyle = this.timeLeft <= 15 ? '#ff5252' : '#39ff14';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.ceil(this.timeLeft)}s`, W / 2, 105);

    // C. Spelarens HP & Sköldstatus (uppe till höger)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
    ctx.strokeStyle = s.hp <= 30 ? '#ff1744' : '#39ff14';
    ctx.lineWidth = 4;
    ctx.fillRect(W - 408, 72, 380, 64);
    ctx.strokeRect(W - 408, 72, 380, 64);
    ctx.fillStyle = '#39ff14';
    ctx.font = 'bold 16px Russo One, sans-serif';
    ctx.textAlign = 'right';
    const shieldTxt = this.shieldCooldownT > 0 ? `SKÖLD: ${this.shieldCooldownT.toFixed(1)}s` : 'SKÖLD [SPACE]: REDO';
    ctx.fillText(`SKEPP: ${s.hp}%  |  ${shieldTxt}`, W - 42, 90);
    ctx.fillStyle = '#222';
    ctx.fillRect(W - 394, 106, 352, 18);
    ctx.fillStyle = s.hp > 35 ? '#2ecc71' : '#ff1744';
    ctx.fillRect(W - 394, 106, 352 * (s.hp / s.maxHp), 18);

    // D. Magasin & Kontroller längst ner
    drawAmmoBar(ctx, this.ammo, this.maxAmmo);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.68)';
    ctx.fillRect(W / 2 - 430, H - 122, 860, 28);
    ctx.fillStyle = '#ffeb3b';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      `WASD = FLYGA  |  HÖGERKLICK = KIKARSIKTE (${this.scopeActive ? this.zoomLevel.toFixed(1) + 'x' : 'AV'})  |  SCROLL = ZOOM  |  SPACE = DEFLECT-SKÖLD  |  R = LADDA OM`,
      W / 2, H - 108
    );
    // Blinkande "RELOAD!"-varning när skotten är slut
    if (this.ammo <= 0) {
      const blinkOn = Math.floor(performance.now() / 160) % 2 === 0;
      if (blinkOn) {
        ctx.save();
        ctx.fillStyle = 'rgba(183, 28, 28, 0.90)';
        ctx.strokeStyle = '#ffeb3b';
        ctx.lineWidth = 4;
        ctx.fillRect(W / 2 - 220, H - 155, 440, 56);
        ctx.strokeRect(W / 2 - 220, H - 155, 440, 56);

        ctx.fillStyle = '#ffeb3b';
        ctx.font = 'bold 30px "Russo One", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🔄 RELOAD! TRYCK [R] / [X]', W / 2, H - 127);
        ctx.restore();
      }
    }

    // E. Kikarsikte / Vanligt sikte
    ctx.save();
    ctx.translate(this.aimX, this.aimY);
    if (this.scopeActive) {
      // Prickskyttelins med hårkors och zoom-indikator
      ctx.strokeStyle = this.onTarget ? '#ff1744' : '#00e5ff';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, 0, 78, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-95, 0); ctx.lineTo(95, 0);
      ctx.moveTo(0, -95); ctx.lineTo(0, 95);
      ctx.stroke();
      ctx.fillStyle = '#00e5ff';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText(`${this.zoomLevel.toFixed(1)}x`, 0, 96);
    } else {
      const col = (this.reloading || this.ammo <= 0) ? '#9e9e9e' : (this.onTarget ? '#ff1744' : '#39ff14');
      ctx.strokeStyle = col;
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-38, 0); ctx.lineTo(-12, 0);
      ctx.moveTo(12, 0);  ctx.lineTo(38, 0);
      ctx.moveTo(0, -38); ctx.lineTo(0, -12);
      ctx.moveTo(0, 12);  ctx.lineTo(0, 38);
      ctx.stroke();
    }
    ctx.restore();
  },

  onMouseMove(x, y) {
    this.aimX = x;
    this.aimY = y;
  },

  onWheel(e) {
    if (!this.scopeActive) this.scopeActive = true;
    if (e.deltaY < 0) {
      this.zoomLevel = Math.min(2.8, +(this.zoomLevel + 0.25).toFixed(2));
    } else if (e.deltaY > 0) {
      this.zoomLevel = Math.max(1.0, +(this.zoomLevel - 0.25).toFixed(2));
      if (this.zoomLevel <= 1.0) this.scopeActive = false;
    }
  },

  onMouseDown(x, y, button = 0) {
    this.aimX = x;
    this.aimY = y;

    // Högerklick (button === 2) växlar kikarsiktet på/av!
    if (button === 2) {
      this.scopeActive = !this.scopeActive;
      this.zoomLevel = this.scopeActive ? Math.max(1.6, this.zoomLevel) : 1.0;
      SFX.click();
      return;
    }

    if (this.reloading || this.ammo <= 0) {
      playMicroOnce('click.mp3', 0.9);
      return;
    }

    this.ammo--;
    playMicroOnce('gunshot-sound.mp3', 0.85);

    // Avlossa skott från spelarens skepp mot siktet (kikarsikte ger extra skada!)
    const ang = Math.atan2(this.aimY - this.ship.y, this.aimX - this.ship.x);
    const dmg = this.scopeActive ? Math.round(22 * (0.8 + this.zoomLevel * 0.35)) : 18;
    this.playerShots.push({
      x: this.ship.x,
      y: this.ship.y - 24,
      vx: Math.cos(ang) * 980,
      vy: Math.sin(ang) * 980,
      r: this.scopeActive ? 9 : 7,
      dmg,
      deflected: false
    });
  }
};

// --- BOSS 5: DR. N. GIN (SVÅRHETSGRAD, SMÅFIENDER, FLER SKOTT & HJÄRTAN = EXTRALIV!) ---
const nGinImg = new Image();
nGinImg.src = 'ngin.jfif';

const NGIN_BOSS_TRACKS = [
  { file: 'crash3_ngin_boss.mp3', chorusAt: 0 },
  { file: '../forever_young_aw.mp3',  chorusAt: 34 },
  { file: '../headlights.mp3',        chorusAt: 32 },
  { file: '../faded.mp3',             chorusAt: 46 },
  { file: '../alone.mp3',             chorusAt: 36 },
  { file: '../fate.mp3',              chorusAt: 36 },
  { file: '../alone_ii.mp3',          chorusAt: 38 },
  { file: '../darkside.mp3',          chorusAt: 34 },
  { file: '../lonely.mp3',          chorusAt: 34 },
  { file: '../diamond_heart.mp3',     chorusAt: 40 },
  { file: '../ignite.mp3',            chorusAt: 35 }
];

const bossNGin = {
  id: 'bossNGin',
  isBoss: true,
  noTimer: true,
  command: 'BOSS: BESEGRA DR. N. GIN! (SKJUT SMÅFIENDER & PLOCKA BOMBER)',
  baseTime: 99,
  timeLeft: 95,

  // Spelarens rymdskepp + liv
  ship: { x: W / 2, y: 565, r: 28, invuln: 0 },
  lives: 4,
  maxLives: 4,
  hasBomb: false,
  keys: {},
  _kd: null, _ku: null,

  // N. Gins rymdmech (kräver fler bombträffar beroende på svårighetsgrad!)
  ngin: {
    x: W / 2, y: 195,
    vx: 215,
    w: 260, h: 155,
    hitsTaken: 0,
    maxHits: 8,
    hitFlash: 0,
    attackT: 1.8
  },

  // Småfiender & hjärtan (ger extraliv!)
  minions: [],
  minionSpawnT: 3.5,
  healCrates: [],
  healCrateT: 8.5,

  // Projektiler & bomber
  enemyLocks: [],
  enemyShots: [],
  fallingBombs: [],
  bombSpawnT: 1.0,
  playerBombs: [],
  playerShots: [],
  stars: [],
  popups: [],

  aimX: W / 2,
  aimY: 200,
  onTarget: false,

  start() {
    canvas.style.cursor = 'none';
    const d = getDiff();
    const diffId = SETTINGS.difficulty || 'medium';

    // Variera liv, tid och hur många bombträffar N. Gin tål efter svårighetsgrad
    this.maxLives = diffId === 'hard' ? 3 : (diffId === 'easy' ? 5 : 4);
    this.lives = this.maxLives;
    this.timeLeft = diffId === 'hard' ? 85 : (diffId === 'easy' ? 110 : 95);
    const maxHitsByDiff = diffId === 'hard' ? 12 : (diffId === 'easy' ? 6 : 8);

    this.ship = { x: W / 2, y: 565, r: 28, invuln: 0.6 };
    this.hasBomb = false;
    this.keys = {};

    this.ngin = {
      x: W / 2, y: 195,
      vx: (diffId === 'hard' ? 260 : (diffId === 'easy' ? 175 : 215)) * d.bossAggro,
      w: 260, h: 155,
      hitsTaken: 0,
      maxHits: maxHitsByDiff,
      hitFlash: 0,
      attackT: (diffId === 'hard' ? 1.3 : 1.7) / d.bossAggro
    };

    this.minions = [];
    this.minionSpawnT = diffId === 'hard' ? 2.5 : (diffId === 'easy' ? 5.5 : 3.8);
    this.healCrates = [];
    this.healCrateT = diffId === 'hard' ? 11.0 : 7.5;

    this.enemyLocks = [];
    this.enemyShots = [];
    this.fallingBombs = [];
    this.bombSpawnT = 0.7;
    this.playerBombs = [];
    this.playerShots = [];
    this.popups = [];

    this.stars = [];
    for (let i = 0; i < 65; i++) {
      this.stars.push({
        x: Math.random() * W,
        y: Math.random() * H,
        spd: 45 + Math.random() * 110,
        size: 1.5 + Math.random() * 2.5
      });
    }

    if (typeof jukeboxAudio !== 'undefined' && jukeboxAudio) {
      jukeboxAudio.pause();
    }
    const track = NGIN_BOSS_TRACKS[Math.floor(Math.random() * NGIN_BOSS_TRACKS.length)];
    playMicroLoop(track.file, 0.8, track.chorusAt || 0);

    this._kd = (e) => { this.keys[e.code] = true; };
    this._ku = (e) => { this.keys[e.code] = false; };
    window.addEventListener('keydown', this._kd);
    window.addEventListener('keyup', this._ku);
  },

  cleanup() {
    canvas.style.cursor = 'default';
    stopMicroAudio();
    if (this._kd) window.removeEventListener('keydown', this._kd);
    if (this._ku) window.removeEventListener('keyup', this._ku);
    if (typeof startJukebox === 'function') startJukebox();
  },

  spawnMinion() {
    const diffId = SETTINGS.difficulty || 'medium';
    const maxMinions = diffId === 'hard' ? 4 : (diffId === 'easy' ? 2 : 3);
    if (this.minions.length >= maxMinions) return;

    const types = [
      { icon: '👾', hp: 1, spd: 165, rate: 2.3 },
      { icon: '🤖', hp: 2, spd: 130, rate: 2.7 },
      { icon: '🛸', hp: 1, spd: 210, rate: 1.9 }
    ];
    const tpl = types[Math.floor(Math.random() * types.length)];
    this.minions.push({
      x: 120 + Math.random() * (W - 240),
      y: 285 + Math.random() * 145,
      vx: (Math.random() < 0.5 ? 1 : -1) * tpl.spd,
      vy: (Math.random() < 0.5 ? 1 : -1) * 55,
      r: 28,
      hp: tpl.hp,
      icon: tpl.icon,
      shootT: 1.2 + Math.random() * tpl.rate
    });
  },

  grantExtraLife(x, y) {
    // Tillåt upp till maxLives + 1 som bonusliv!
    const cap = this.maxLives + 1;
    if (this.lives < cap) {
      this.lives++;
      this.popups.push({ x, y, text: '+1 EXTRALIV! ❤️', color: '#39ff14', t: 1.0 });
    } else {
      return;
    }
    playMicroOnce('mario-1up.mp3', 0.9);
  },

  hurtPlayer() {
    const s = this.ship;
    if (s.invuln > 0 || this.lives <= 0) return;

    this.lives--;
    s.invuln = 1.05;
    playMicroOnce('crash_woah.mp3', 0.95);
    if (typeof FX !== 'undefined') {
      FX.shake(15, 0.35);
      FX.flash('rgba(255, 23, 68, 0.35)', 0.3);
    }
    if (typeof failBonusGoal === 'function') failBonusGoal();

    if (this.lives <= 0) {
      canvas.style.cursor = 'default';
      stopMicroAudio();
      playMicroOnce('mario_death_sound.mp3', 0.95);
      playMicroOnce('mario_falling_scream.mp3', 0.85);
      resolveMicrogame(false, 'SLUT PÅ LIV! N. GINS RYMDMECH SEGRADE!');
    }
  },

  update(dt) {
    const d = getDiff();
    const diffId = SETTINGS.difficulty || 'medium';

    // 1. Tidskontroll
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      canvas.style.cursor = 'default';
      stopMicroAudio();
      playMicroOnce('mario_death_sound.mp3', 0.95);
      resolveMicrogame(false, 'TIDEN TOG SLUT! N. GIN FLYDDE UT I RYMDEN!');
      return;
    }

    // 2. Rymdstjärnor
    for (const st of this.stars) {
      st.y += st.spd * dt;
      if (st.y > H) { st.y = 0; st.x = Math.random() * W; }
    }

    // 3. Styr spelarens rymdskepp med WASD eller Piltangenter
    const s = this.ship;
    if (s.invuln > 0) s.invuln = Math.max(0, s.invuln - dt);

    const left  = this.keys['KeyA'] || this.keys['ArrowLeft'];
    const right = this.keys['KeyD'] || this.keys['ArrowRight'];
    const up    = this.keys['KeyW'] || this.keys['ArrowUp'];
    const down  = this.keys['KeyS'] || this.keys['ArrowDown'];

    const speed = 445;
    let vx = left ? -speed : (right ? speed : 0);
    let vy = up   ? -speed : (down  ? speed : 0);
    if (vx !== 0 && vy !== 0) { vx *= 0.707; vy *= 0.707; }

    s.x = Math.max(55, Math.min(W - 55, s.x + vx * dt));
    s.y = Math.max(270, Math.min(H - 85, s.y + vy * dt));

    // 4. N. Gins rymdfarkost rör sig & blir snabbare ju mer skadad den blir
    const ng = this.ngin;
    if (ng.hitFlash > 0) ng.hitFlash = Math.max(0, ng.hitFlash - dt);

    const dmgRatio = ng.hitsTaken / ng.maxHits;
    const rageMult = 1 + dmgRatio * 0.65;
    ng.x += ng.vx * rageMult * dt;
    ng.y = 195 + Math.sin(performance.now() / 340) * (18 + dmgRatio * 24);
    if (ng.x < 190) { ng.x = 190; ng.vx = Math.abs(ng.vx); }
    if (ng.x > W - 190) { ng.x = W - 190; ng.vx = -Math.abs(ng.vx); }

    // 5. N. Gin låser målsikten (dubbla sikten tidigare på Svår!)
    ng.attackT -= dt;
    if (ng.attackT <= 0) {
      ng.attackT = Math.max(1.05, (2.25 - dmgRatio * 0.8) / d.bossAggro);
      const lockCount = (diffId === 'hard' && dmgRatio >= 0.35) || dmgRatio >= 0.6 ? 2 : 1;
      for (let i = 0; i < lockCount; i++) {
        this.enemyLocks.push({
          x: Math.max(80, Math.min(W - 80, s.x + (i === 0 ? 0 : (Math.random() - 0.5) * 240))),
          y: Math.max(300, Math.min(H - 95, s.y + (i === 0 ? 0 : (Math.random() - 0.5) * 140))),
          timer: Math.max(0.75, 1.15 / d.bossAggro),
          maxTimer: Math.max(0.75, 1.15 / d.bossAggro)
        });
      }
    }

    for (let i = this.enemyLocks.length - 1; i >= 0; i--) {
      const lk = this.enemyLocks[i];
      if (lk.timer > lk.maxTimer * 0.45) {
        lk.x += (s.x - lk.x) * Math.min(1, dt * 3.2);
        lk.y += (s.y - lk.y) * Math.min(1, dt * 3.2);
      }
      lk.timer -= dt;
      if (lk.timer <= 0) {
        this.enemyLocks.splice(i, 1);
        playMicroOnce('laser.mp3', 0.7);
        const ang = Math.atan2(lk.y - ng.y, lk.x - ng.x);
        const shotSpd = 680 * d.bossAggro;
        this.enemyShots.push({
          x: ng.x, y: ng.y + 45,
          vx: Math.cos(ang) * shotSpd,
          vy: Math.sin(ang) * shotSpd,
          r: 18
        });
      }
    }

    // 6. Småfiender som flyger runt & skjuter
    this.minionSpawnT -= dt;
    if (this.minionSpawnT <= 0) {
      this.minionSpawnT = diffId === 'hard' ? 4.2 : (diffId === 'easy' ? 7.5 : 5.5);
      this.spawnMinion();
    }

    for (const m of this.minions) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.x < 70 || m.x > W - 70) m.vx *= -1;
      if (m.y < 260 || m.y > 460) m.vy *= -1;

      m.shootT -= dt;
      if (m.shootT <= 0) {
        m.shootT = (diffId === 'hard' ? 1.9 : 2.8) + Math.random() * 1.2;
        const ang = Math.atan2(s.y - m.y, s.x - m.x);
        this.enemyShots.push({
          x: m.x, y: m.y + 18,
          vx: Math.cos(ang) * 320 * d.bossAggro,
          vy: Math.sin(ang) * 320 * d.bossAggro,
          r: 14
        });
      }
    }

    // 7. Hjärt-lådor (ger extraliv!)
    this.healCrateT -= dt;
    if (this.healCrateT <= 0 && this.healCrates.length === 0) {
      this.healCrateT = (diffId === 'hard' ? 13.0 : 9.0) + Math.random() * 4.0;
      this.healCrates.push({
        x: 160 + Math.random() * (W - 320),
        y: 180 + Math.random() * (H - 360),
        r: 32,
        life: 5.5
      });
    }

    for (let i = this.healCrates.length - 1; i >= 0; i--) {
      const c = this.healCrates[i];
      c.life -= dt;
      // Går också att plocka upp direkt med skeppet!
      if (Math.hypot(c.x - s.x, c.y - s.y) <= s.r + c.r) {
        this.healCrates.splice(i, 1);
        this.grantExtraLife(s.x, s.y - 45);
        continue;
      }
      if (c.life <= 0) this.healCrates.splice(i, 1);
    }

    // 8. Fiendeskott
    for (let i = this.enemyShots.length - 1; i >= 0; i--) {
      const es = this.enemyShots[i];
      es.x += es.vx * dt;
      es.y += es.vy * dt;
      if (es.y > H + 50 || es.x < -50 || es.x > W + 50) {
        this.enemyShots.splice(i, 1);
        continue;
      }
      if (Math.hypot(es.x - s.x, es.y - s.y) <= s.r + es.r - 4) {
        this.enemyShots.splice(i, 1);
        this.hurtPlayer();
        if (this.lives <= 0) return;
      }
    }

    // 9. Fallande bomber från himlen
    if (!this.hasBomb && this.fallingBombs.length === 0 && this.playerBombs.length === 0) {
      this.bombSpawnT -= dt;
      if (this.bombSpawnT <= 0) {
        this.bombSpawnT = 1.25;
        this.fallingBombs.push({
          x: 150 + Math.random() * (W - 300),
          y: 90,
          vy: 120,
          sway: Math.random() * Math.PI * 2
        });
      }
    }

    for (let i = this.fallingBombs.length - 1; i >= 0; i--) {
      const fb = this.fallingBombs[i];
      fb.sway += dt * 3;
      fb.x += Math.sin(fb.sway) * 45 * dt;
      fb.y += fb.vy * dt;

      if (Math.hypot(fb.x - s.x, fb.y - s.y) <= s.r + 36) {
        this.fallingBombs.splice(i, 1);
        this.hasBomb = true;
        playMicroOnce('pling.mp3', 0.9);
        this.popups.push({ x: s.x, y: s.y - 45, text: '💣 BOMB REDO! SIKTA PÅ N. GIN!', color: '#39ff14', t: 0.95 });
        continue;
      }

      if (fb.y > H + 40) {
        this.fallingBombs.splice(i, 1);
        this.bombSpawnT = 0.5;
      }
    }

    // 10. Spelarens avfyrade bomber mot N. Gins farkost
    for (let i = this.playerBombs.length - 1; i >= 0; i--) {
      const pb = this.playerBombs[i];
      pb.x += pb.vx * dt;
      pb.y += pb.vy * dt;
      pb.rot += dt * 9;

      if (pb.x < -60 || pb.x > W + 60 || pb.y < -60 || pb.y > H + 60) {
        this.playerBombs.splice(i, 1);
        this.bombSpawnT = 0.6;
        continue;
      }

      if (Math.abs(pb.x - ng.x) <= ng.w * 0.48 && Math.abs(pb.y - ng.y) <= ng.h * 0.48) {
        this.playerBombs.splice(i, 1);
        ng.hitsTaken++;
        ng.hitFlash = 0.3;
        playMicroOnce('explosion.mp3', 0.95);
        if (typeof FX !== 'undefined') {
          FX.shake(18, 0.4);
          FX.spawnExplosion(pb.x, pb.y, 40);
        }
        this.popups.push({
          x: pb.x, y: pb.y,
          text: `💥 TRÄFF ${ng.hitsTaken} / ${ng.maxHits}!`,
          color: '#ffeb3b',
          t: 0.85
        });

        if (ng.hitsTaken >= ng.maxHits) {
          canvas.style.cursor = 'default';
          stopMicroAudio();
          playMicroOnce('explosion_big.mp3', 0.95);
          playMicroOnce('yay.mp3', 0.9);
          if (typeof FX !== 'undefined') FX.spawnExplosion(ng.x, ng.y, 85);
          resolveMicrogame(true, `DR. N. GIN FÖRSTÖRD! (${ng.maxHits}/${ng.maxHits} TRÄFF) +1 ❤️`);
          return;
        }
      }
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].t -= dt;
      this.popups[i].y -= 36 * dt;
      if (this.popups[i].t <= 0) this.popups.splice(i, 1);
    }

    this.onTarget =
      Math.abs(this.aimX - ng.x) <= ng.w * 0.48 &&
      Math.abs(this.aimY - ng.y) <= ng.h * 0.48;
  },

  drawNGinShip(ctx) {
    const ng = this.ngin;
    const dmgRatio = ng.hitsTaken / ng.maxHits;
    const jx = (ng.hitFlash > 0 ? (Math.random() - 0.5) * 20 : 0) + (dmgRatio >= 0.6 ? (Math.random() - 0.5) * 6 : 0);

    ctx.save();
    ctx.translate(ng.x + jx, ng.y);

    ctx.fillStyle = '#455a64';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 4;
    if (dmgRatio < 0.6) {
      ctx.fillRect(-155, -18, 45, 58);
      ctx.strokeRect(-155, -18, 45, 58);
    }
    if (dmgRatio < 0.8) {
      ctx.fillRect(110, -18, 45, 58);
      ctx.strokeRect(110, -18, 45, 58);
    }

    ctx.fillStyle = ng.hitFlash > 0 ? '#ffffff' : (dmgRatio >= 0.6 ? '#b71c1c' : '#37474f');
    ctx.strokeStyle = '#ffca28';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(-115, -62, 230, 128, 28);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#111';
    ctx.fillRect(-75, 58, 28, 24);
    ctx.fillRect(47, 58, 28, 24);

    if (nGinImg.complete && nGinImg.naturalWidth > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, -10, 50, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(nGinImg, -50, -60, 100, 100);
      ctx.restore();
      ctx.strokeStyle = '#ff5252';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, -10, 50, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#ffcc80';
      ctx.beginPath(); ctx.arc(0, -8, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e53935';
      ctx.fillRect(10, -48, 16, 28);
      ctx.font = 'bold 14px Russo One, sans-serif';
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.fillText('DR. N. GIN', 0, 38);
    }

    if (dmgRatio >= 0.25) {
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-95, -40); ctx.lineTo(-65, -10); ctx.lineTo(-85, 25);
      ctx.stroke();
    }
    if (dmgRatio >= 0.5) {
      ctx.font = '32px sans-serif';
      ctx.fillText('⚡', -85, -35);
    }
    if (dmgRatio >= 0.75) {
      ctx.font = '44px sans-serif';
      ctx.fillText('💨', -120, 10);
      ctx.font = '50px sans-serif';
      ctx.fillText('🔥💥🔥', 0, 48);
    }

    ctx.restore();
  },

  draw(ctx) {
    if (typeof drawBgImage === 'function') {
      drawBgImage(ctx, 'space', '#060918', 0.28);
    } else {
      ctx.fillStyle = '#060918';
      ctx.fillRect(0, 0, W, H);
    }

    ctx.fillStyle = '#ffffff';
    for (const st of this.stars) {
      ctx.fillRect(st.x, st.y, st.size, st.size);
    }

    this.drawNGinShip(ctx);

    // Småfiender
    for (const m of this.minions) {
      ctx.font = '46px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(m.icon, m.x, m.y);
    }

    // Fallande bomber
    for (const fb of this.fallingBombs) {
      ctx.fillStyle = '#ffeb3b';
      ctx.beginPath();
      ctx.arc(fb.x, fb.y - 34, 26, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(fb.x - 24, fb.y - 34); ctx.lineTo(fb.x, fb.y - 6);
      ctx.moveTo(fb.x + 24, fb.y - 34); ctx.lineTo(fb.x, fb.y - 6);
      ctx.stroke();

      ctx.font = '44px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('💣', fb.x, fb.y);
    }

    if (this.fallingBombs.length > 0 && !this.hasBomb) {
      const blink = Math.floor(performance.now() / 160) % 2 === 0;
      ctx.fillStyle = blink ? '#ffeb3b' : '#39ff14';
      ctx.font = 'bold 28px Russo One, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⬇️💣 PLOCKA UPP BOMB! 💣⬇️', W / 2, 335);
    }

    // N. Gins målsikten
    for (const lk of this.enemyLocks) {
      const ratio = lk.timer / lk.maxTimer;
      const rad = 22 + ratio * 36;
      ctx.strokeStyle = ratio < 0.35 ? '#ff1744' : '#ff9100';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(lk.x, lk.y, rad, 0, Math.PI * 2);
      ctx.moveTo(lk.x - rad - 10, lk.y); ctx.lineTo(lk.x + rad + 10, lk.y);
      ctx.moveTo(lk.x, lk.y - rad - 10); ctx.lineTo(lk.x, lk.y + rad + 10);
      ctx.stroke();
    }

    for (const es of this.enemyShots) {
      ctx.font = '34px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🚀', es.x, es.y);
    }

    for (const pb of this.playerBombs) {
      ctx.save();
      ctx.translate(pb.x, pb.y);
      ctx.rotate(pb.rot);
      ctx.font = '42px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('💣', 0, 0);
      ctx.restore();
    }

    // Hjärt-lådor (extraliv)
    for (const c of this.healCrates) {
      ctx.save();
      ctx.fillStyle = '#2ecc71';
      ctx.strokeStyle = '#ffeb3b';
      ctx.lineWidth = 4;
      ctx.fillRect(c.x - 28, c.y - 28, 56, 56);
      ctx.strokeRect(c.x - 28, c.y - 28, 56, 56);
      ctx.font = '32px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('❤️', c.x, c.y + 1);
      ctx.restore();
    }

    // Spelarens rymdskepp
    const s = this.ship;
    if (s.invuln <= 0 || Math.floor(s.invuln * 20) % 2 === 0) {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.fillStyle = '#00e5ff';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.lineTo(32, 22);
      ctx.lineTo(0, 12);
      ctx.lineTo(-32, 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (this.hasBomb) {
        ctx.font = '30px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('💣', 0, -40);
      }
      ctx.restore();
    }

    // Popups
    for (const p of this.popups) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.t * 2);
      ctx.font = 'bold 26px Russo One, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    }

    // HUD
    ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
    ctx.strokeStyle = '#ffca28';
    ctx.lineWidth = 4;
    ctx.fillRect(28, 72, 380, 64);
    ctx.strokeRect(28, 72, 380, 64);
    ctx.fillStyle = '#ffeb3b';
    ctx.font = 'bold 16px Russo One, sans-serif';
    ctx.textAlign = 'left';
    const remHits = this.ngin.maxHits - this.ngin.hitsTaken;
    ctx.fillText(`DR. N. GIN: ${remHits} / ${this.ngin.maxHits} BOMBER KVAR`, 42, 90);
    ctx.fillStyle = '#222';
    ctx.fillRect(42, 106, 352, 18);
    ctx.fillStyle = remHits > 2 ? '#ff9100' : '#ff1744';
    ctx.fillRect(42, 106, 352 * (remHits / this.ngin.maxHits), 18);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
    ctx.strokeStyle = this.timeLeft <= 15 ? '#ff1744' : '#ffca28';
    ctx.lineWidth = 4;
    ctx.fillRect(W / 2 - 85, 72, 170, 64);
    ctx.strokeRect(W / 2 - 85, 72, 170, 64);
    ctx.fillStyle = this.timeLeft <= 15 ? '#ff5252' : '#39ff14';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.ceil(this.timeLeft)}s`, W / 2, 105);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
    ctx.strokeStyle = this.lives <= 1 ? '#ff1744' : '#39ff14';
    ctx.lineWidth = 4;
    ctx.fillRect(W - 408, 72, 380, 64);
    ctx.strokeRect(W - 408, 72, 380, 64);
    ctx.fillStyle = '#39ff14';
    ctx.font = 'bold 15px Russo One, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(this.hasBomb ? 'BOMB: 💣 REDO ATT AVFYRAS!' : 'BOMB: VÄNTAR PÅ DROPP...', W - 42, 88);

    const drawCount = Math.max(this.maxLives, this.lives);
    for (let i = 0; i < drawCount; i++) {
      const mode = i < this.lives ? 'alive' : 'dead';
      const iconX = W - 58 - (drawCount - 1 - i) * 34;
      drawLifeIcon(ctx, iconX, 114, mode, 'crash');
    }

    ctx.fillStyle = '#ffeb3b';
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      'WASD / PILAR = FLYGA  |  KLICKA SMÅFIENDER & ❤️-LÅDOR  |  PLOCKA UPP 💣 & SIKTA PÅ N. GIN!',
      W / 2, H - 24
    );

    // Sikte
    const aimColor = this.onTarget ? '#ff1744' : (this.hasBomb ? '#39ff14' : '#90a4ae');
    ctx.save();
    ctx.translate(this.aimX, this.aimY);
    ctx.strokeStyle = aimColor;
    ctx.lineWidth = this.onTarget ? 5 : 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, this.onTarget ? 32 : 25, 0, Math.PI * 2);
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
  },

  onMouseMove(x, y) {
    this.aimX = x;
    this.aimY = y;
  },

  onMouseDown(x, y) {
    this.aimX = x;
    this.aimY = y;

    // 1. Alltid möjligt att skjuta hjärt-lådor (ger extraliv!)
    for (let i = this.healCrates.length - 1; i >= 0; i--) {
      const c = this.healCrates[i];
      if (Math.hypot(x - c.x, y - c.y) <= c.r + 14) {
        this.healCrates.splice(i, 1);
        this.grantExtraLife(c.x, c.y);
        return;
      }
    }

    // 2. Alltid möjligt att skjuta ner småfiender (liten chans att de tappar ett hjärta!)
    for (let i = this.minions.length - 1; i >= 0; i--) {
      const m = this.minions[i];
      if (Math.hypot(x - m.x, y - m.y) <= m.r + 12) {
        m.hp--;
        playMicroOnce('hit.mp3', 0.8);
        if (m.hp <= 0) {
          this.minions.splice(i, 1);
          playMicroOnce('explosion.mp3', 0.65);
          if (Math.random() < 0.25) {
            this.healCrates.push({ x: m.x, y: m.y, r: 32, life: 5.0 });
          }
        }
        return;
      }
    }

    if (!this.hasBomb) {
      playMicroOnce('click.mp3', 0.8);
      this.popups.push({ x: this.ship.x, y: this.ship.y - 45, text: 'PLOCKA UPP EN BOMB FÖRST!', color: '#ff5252', t: 0.7 });
      return;
    }

    // 3. Avfyra bomben mot siktet!
    this.hasBomb = false;
    playMicroOnce('gunshot-sound.mp3', 0.9);
    const ang = Math.atan2(this.aimY - this.ship.y, this.aimX - this.ship.x);
    this.playerBombs.push({
      x: this.ship.x,
      y: this.ship.y - 30,
      vx: Math.cos(ang) * 780,
      vy: Math.sin(ang) * 780,
      rot: 0
    });
  }
};



// --- 95. SUPERSVÅR BOSSFIGHT: NEON-OVERLORD & PRICKSKYTTAR (HP + 3 LIV + MODERN MUSIK) ---
const bossNeonOverlord = {
  id: 'neonOverlordBoss',
  isBoss: true,
  noTimer: true, // Egen HP- och boss-HP-strid utan vanlig 8-sekundersklocka!
  command: 'AKTA DIG FÖR BOSSEN & PRICKSKYTTARNA (3 LIV)!',
  baseTime: 99,
  defaultCursor: 'crosshair',
  player: { x: 640, y: 560, r: 16, hp: 100, maxHp: 100, lives: 3, invulnT: 0 },
  boss: { x: 640, y: 155, r: 58, hp: 1200, maxHp: 1200, moveT: 0, spiralAngle: 0, fireT: 0.5, beamT: 3.4, beamState: 'idle', beamAngle: Math.PI / 2 },
  snipers: [],
  sniperSpawnT: 1.4,
  enemyBullets: [],
  playerBullets: [],
  playerFireT: 0,
  keys: {},
  mouseX: 640,
  mouseY: 560,
  mouseDown: false,
  synthBeatT: 0,
  _kd: null,
  _ku: null,

  start() {
    const d = getDiff();
    const diffMult = SETTINGS.difficulty === 'hard' ? 1.22 : (SETTINGS.difficulty === 'easy' ? 0.88 : 1.05);

    this.player = {
      x: W / 2,
      y: 575,
      r: 15,
      hp: 100,
      maxHp: 100,
      lives: 3,
      invulnT: 1.0
    };

    const bossMaxHp = Math.round(1150 * diffMult);
    this.boss = {
      x: W / 2,
      y: 155,
      r: 58,
      hp: bossMaxHp,
      maxHp: bossMaxHp,
      moveT: 0,
      spiralAngle: 0,
      fireT: 0.45,
      beamT: 3.0,
      beamState: 'idle', // 'idle' | 'warn' | 'fire'
      beamAngle: Math.PI / 2
    };

    this.snipers = [];
    this.sniperSpawnT = 1.1;
    this.enemyBullets = [];
    this.playerBullets = [];
    this.playerFireT = 0;
    this.keys = {};
    this.mouseDown = false;
    this.synthBeatT = 0;

    // Starta modern musik från refränglistan (Stream-Safe-kompatibel)
    if (typeof jukeboxAudio !== 'undefined' && jukeboxAudio) jukeboxAudio.pause();
    playRandomChorus(0.84);

    // Spawna 2 prickskyttar direkt för maxad svårighetsgrad!
    this.spawnSniper();
    this.spawnSniper();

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

  spawnSniper() {
    if (this.snipers.length >= 4) return;
    const spots = [
      { x: 95, y: 140 },
      { x: W - 95, y: 140 },
      { x: 95, y: 340 },
      { x: W - 95, y: 340 },
      { x: 240, y: 95 },
      { x: W - 240, y: 95 }
    ];
    const free = spots.filter(s => !this.snipers.some(sn => Math.hypot(sn.x - s.x, sn.y - s.y) < 40));
    if (free.length === 0) return;
    const pick = free[Math.floor(Math.random() * free.length)];

    this.snipers.push({
      x: pick.x,
      y: pick.y,
      r: 22,
      hp: 90,
      aimT: 1.05, // Siktar med röd laser i 1.05 sek innan skott!
      aimAngle: Math.atan2(this.player.y - pick.y, this.player.x - pick.x),
      locked: false
    });
  },

  damagePlayer(dmg) {
    if (this.player.invulnT > 0 || this.player.lives <= 0) return;
    this.player.hp -= dmg;
    this.player.invulnT = 0.65;
    playMicroOnce('oof.mp3', 0.9);
    if (typeof FX !== 'undefined') FX.shake(12, 0.25);

    if (this.player.hp <= 0) {
      this.player.lives--;
      if (this.player.lives > 0) {
        // Tappade 1 liv -> återställ 100 HP och rensa kulor precis runt spelaren
        this.player.hp = this.player.maxHp;
        this.player.invulnT = 1.5;
        this.enemyBullets = this.enemyBullets.filter(b => Math.hypot(b.x - this.player.x, b.y - this.player.y) > 220);
        playMicroOnce('sonic-rings-drop.mp3', 0.92);
        if (typeof FX !== 'undefined') FX.spawnExplosion(this.player.x, this.player.y, 32);
      } else {
        // Alla 3 liven slut -> DÖD!
        this.player.hp = 0;
        stopMicroAudio();
        playMicroOnce('gta_wasted.mp3', 0.95);
        playMicroOnce('death.wav', 0.95);
        if (typeof FX !== 'undefined') FX.triggerDeath(1.45);
        resolveMicrogame(false, 'ALLA 3 LIV SLUT! NEON-OVERLORD KROSSADE DIG! 💀🔫');
      }
    }
  },

  update(dt) {
    if (this.player.lives <= 0 || this.boss.hp <= 0) return;

    const diffMult = SETTINGS.difficulty === 'hard' ? 1.2 : (SETTINGS.difficulty === 'easy' ? 0.88 : 1.05);

    // Om Stream-Safe är aktivt: kör modern elektronisk synth-bassline så tempot känns!
    if (SETTINGS.streamSafe) {
      this.synthBeatT -= dt;
      if (this.synthBeatT <= 0) {
        this.synthBeatT = 0.24;
        const bassNotes = [110, 110, 146.8, 130.8, 110, 164.8, 146.8, 98];
        const note = bassNotes[Math.floor(performance.now() / 240) % bassNotes.length];
        tone(note, 'sawtooth', 0.13, 0.08 * SETTINGS.volume);
      }
    }

    if (this.player.invulnT > 0) this.player.invulnT -= dt;

    // 1. Spelarens rörelse (WASD / Piltangenter)
    let vx = 0, vy = 0;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) vx -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) vx += 1;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) vy -= 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) vy += 1;

    const pSpeed = 385;
    if (vx !== 0 || vy !== 0) {
      const len = Math.hypot(vx, vy);
      this.player.x += (vx / len) * pSpeed * dt;
      this.player.y += (vy / len) * pSpeed * dt;
    }
    this.player.x = Math.max(40, Math.min(W - 40, this.player.x));
    this.player.y = Math.max(85, Math.min(H - 40, this.player.y));

    // Spelarens snabba plasmapistol (siktar mot muspekaren eller rakt upp mot bossen)
    this.playerFireT -= dt;
    if (this.mouseDown && this.playerFireT <= 0) {
      this.playerFireT = 0.14;
      const aimAng = Math.atan2(this.mouseY - this.player.y, this.mouseX - this.player.x);
      this.playerBullets.push({
        x: this.player.x,
        y: this.player.y,
        vx: Math.cos(aimAng) * 860,
        vy: Math.sin(aimAng) * 860
      });
      tone(740, 'square', 0.04, 0.05 * SETTINGS.volume, 520);
    }

    // 2. Bossens rörelse & supersvåra bullet-hell-mönster
    this.boss.moveT += dt * 1.45 * diffMult;
    this.boss.x = W / 2 + Math.sin(this.boss.moveT) * 340;
    this.boss.y = 155 + Math.cos(this.boss.moveT * 1.7) * 42;

    // Spiral-skur + målsökande skott från bossen
    this.boss.fireT -= dt;
    if (this.boss.fireT <= 0) {
      this.boss.fireT = Math.max(0.16, 0.24 / diffMult);
      this.boss.spiralAngle += 0.42;

      // 3-vägs roterande energiklot
      for (let k = 0; k < 3; k++) {
        const ang = this.boss.spiralAngle + (k * Math.PI * 2) / 3;
        const spd = 290 * diffMult;
        this.enemyBullets.push({
          x: this.boss.x,
          y: this.boss.y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: 9,
          color: '#ff1744',
          dmg: 35
        });
      }

      // Vart 4:e skott: extra snabbt målsökande skott rakt mot spelaren!
      if (Math.random() < 0.35) {
        const toP = Math.atan2(this.player.y - this.boss.y, this.player.x - this.boss.x);
        this.enemyBullets.push({
          x: this.boss.x,
          y: this.boss.y,
          vx: Math.cos(toP) * 410 * diffMult,
          vy: Math.sin(toP) * 410 * diffMult,
          r: 11,
          color: '#ffea00',
          dmg: 45
        });
      }
    }

    // Bossens jättelaser (varnar i 0.9 sek med röd linje, bränner sedan i 0.65 sek!)
    this.boss.beamT -= dt;
    if (this.boss.beamState === 'idle' && this.boss.beamT <= 0) {
      this.boss.beamState = 'warn';
      this.boss.beamT = 0.9;
      this.boss.beamAngle = Math.atan2(this.player.y - this.boss.y, this.player.x - this.boss.x);
      tone(980, 'sawtooth', 0.2, 0.08 * SETTINGS.volume, 1320);
    } else if (this.boss.beamState === 'warn' && this.boss.beamT <= 0) {
      this.boss.beamState = 'fire';
      this.boss.beamT = 0.65;
      playMicroOnce('laser.mp3', 0.85);
    } else if (this.boss.beamState === 'fire') {
      // Kolla avstånd från spelaren till bossens laserstråle
      const dx = Math.cos(this.boss.beamAngle);
      const dy = Math.sin(this.boss.beamAngle);
      const px = this.player.x - this.boss.x;
      const py = this.player.y - this.boss.y;
      const proj = px * dx + py * dy;
      if (proj > 0) {
        const perpDist = Math.abs(px * dy - py * dx);
        if (perpDist < this.player.r + 22) {
          this.damagePlayer(50);
        }
      }
      if (this.boss.beamT <= 0) {
        this.boss.beamState = 'idle';
        this.boss.beamT = Math.max(2.3, 3.3 / diffMult);
      }
    }

    // 3. Prickskytt-fiender runt arenan som siktar med röd laser och skjuter!
    this.sniperSpawnT -= dt;
    if (this.sniperSpawnT <= 0) {
      this.sniperSpawnT = Math.max(2.2, 3.4 / diffMult);
      this.spawnSniper();
    }

    for (let i = this.snipers.length - 1; i >= 0; i--) {
      const sn = this.snipers[i];
      sn.aimT -= dt * diffMult;
      // Följ spelaren tills sista 0.28 sekunderna då siktet låses fast!
      if (sn.aimT > 0.28) {
        sn.aimAngle = Math.atan2(this.player.y - sn.y, this.player.x - sn.x);
        sn.locked = false;
      } else {
        sn.locked = true;
      }

      if (sn.aimT <= 0) {
        // Avfyra ultrasnabbt prickskyttskott!
        const spd = 620 * diffMult;
        this.enemyBullets.push({
          x: sn.x,
          y: sn.y,
          vx: Math.cos(sn.aimAngle) * spd,
          vy: Math.sin(sn.aimAngle) * spd,
          r: 8,
          color: '#00e5ff',
          dmg: 40
        });
        playMicroOnce('pang.mp3', 0.72);
        sn.aimT = Math.max(1.35, 1.85 / diffMult);
        sn.locked = false;
      }
    }

    // 4. Uppdatera fiendekulor & träff på spelaren (Kraschsäker!)
    for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
      const b = this.enemyBullets[i];
      if (!b || !this.player) continue; // Skyddskoll FÖRE b.x!

      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.x < -30 || b.x > W + 30 || b.y < -30 || b.y > H + 30) {
        this.enemyBullets.splice(i, 1);
        continue;
      }

      if (Math.hypot(b.x - this.player.x, b.y - this.player.y) < 20) {
        const dmg = b.dmg;
        this.enemyBullets.splice(i, 1);
        this.damagePlayer(dmg);
        break; // AVBRYT loopen direkt så vi inte kraschar om damagePlayer rensar/filtrerar arrayen!
      }
    }

    // 5. Uppdatera spelarens skott -> träffa prickskyttar eller bossen!
    for (let i = this.playerBullets.length - 1; i >= 0; i--) {
      const pb = this.playerBullets[i];
      if (!pb) continue;
      pb.x += pb.vx * dt;
      pb.y += pb.vy * dt;
      if (pb.x < -20 || pb.x > W + 20 || pb.y < -20 || pb.y > H + 20) {
        this.playerBullets.splice(i, 1);
        continue;
      }

      let hit = false;
      // Träffa prickskytt
      for (let j = this.snipers.length - 1; j >= 0; j--) {
        const sn = this.snipers[j];
        if (Math.hypot(pb.x - sn.x, pb.y - sn.y) < sn.r + 8) {
          sn.hp -= 30;
          hit = true;
          if (sn.hp <= 0) {
            this.snipers.splice(j, 1);
            playMicroOnce('hit.mp3', 0.8);
            if (typeof FX !== 'undefined') FX.spawnExplosion(sn.x, sn.y, 18);
          }
          break;
        }
      }

      // Träffa bossen
      if (!hit && Math.hypot(pb.x - this.boss.x, pb.y - this.boss.y) < this.boss.r + 6) {
        this.boss.hp -= 22;
        hit = true;
        if (this.boss.hp <= 0) {
          this.boss.hp = 0;
          stopMicroAudio();
          playMicroOnce('explosion_big.mp3', 0.95);
          if (typeof FX !== 'undefined') FX.spawnExplosion(this.boss.x, this.boss.y, 55);
          resolveMicrogame(true, 'NEON-OVERLORD BESEGRAD! LEGENDARISK SEGER! 🏆🔥');
          return;
        }
      }

      if (hit) this.playerBullets.splice(i, 1);
    }
  },

  draw(ctx) {
    // Neon-cyber-arena bakgrund med pulserande rutnät
    ctx.fillStyle = '#090b16';
    ctx.fillRect(0, 0, W, H);

    const pulse = 0.14 + Math.abs(Math.sin(performance.now() / 220)) * 0.12;
    ctx.strokeStyle = `rgba(0, 229, 255, ${pulse.toFixed(2)})`;
    ctx.lineWidth = 2;
    for (let gx = 0; gx < W; gx += 64) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
    }
    for (let gy = 0; gy < H; gy += 64) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
    }

    // Bossens jättelaser (varning eller aktiv stråle)
    if (this.boss.beamState !== 'idle') {
      const endX = this.boss.x + Math.cos(this.boss.beamAngle) * 1500;
      const endY = this.boss.y + Math.sin(this.boss.beamAngle) * 1500;
      ctx.save();
      if (this.boss.beamState === 'warn') {
        ctx.strokeStyle = 'rgba(255, 23, 68, 0.65)';
        ctx.lineWidth = 5;
        ctx.setLineDash([16, 12]);
      } else {
        ctx.strokeStyle = '#ff1744';
        ctx.lineWidth = 44;
      }
      ctx.beginPath();
      ctx.moveTo(this.boss.x, this.boss.y);
      ctx.lineTo(endX, endY);
      ctx.stroke();

      if (this.boss.beamState === 'fire') {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.moveTo(this.boss.x, this.boss.y);
        ctx.lineTo(endX, endY);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Prickskytt-fiender + deras röda lasersikten mot spelaren!
    this.snipers.forEach((sn) => {
      const endX = sn.x + Math.cos(sn.aimAngle) * 1400;
      const endY = sn.y + Math.sin(sn.aimAngle) * 1400;
      ctx.save();
      ctx.strokeStyle = sn.locked ? '#ff1744' : 'rgba(255, 82, 82, 0.45)';
      ctx.lineWidth = sn.locked ? 4 : 2;
      if (!sn.locked) ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.moveTo(sn.x, sn.y);
      ctx.lineTo(endX, endY);
      ctx.stroke();
      ctx.restore();

      // Själva fienden
      ctx.fillStyle = '#d500f9';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sn.x, sn.y, sn.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fff';
      ctx.font = 'bold 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🎯', sn.x, sn.y + 1);
    });

    // Bossen: NEON-OVERLORD
    ctx.save();
    ctx.fillStyle = '#311b92';
    ctx.strokeStyle = '#ff1744';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(this.boss.x, this.boss.y, this.boss.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.font = '56px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🤖', this.boss.x, this.boss.y + 2);
    ctx.restore();

    // Fiendekulor
    this.enemyBullets.forEach((b) => {
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * 0.42, 0, Math.PI * 2);
      ctx.fill();
    });

    // Spelarens plasmaprojektiler
    ctx.fillStyle = '#39ff14';
    this.playerBullets.forEach((pb) => {
      ctx.beginPath();
      ctx.arc(pb.x, pb.y, 6, 0, Math.PI * 2);
      ctx.fill();
    });

    // Spelaren (blinkar vid invulnT)
    if (this.player.invulnT <= 0 || Math.floor(performance.now() / 60) % 2 === 0) {
      ctx.fillStyle = '#00e5ff';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(this.player.x, this.player.y, this.player.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Liten vit hitbox-kärna i mitten (klassisk bullet-hell-precision!)
      ctx.fillStyle = '#ff1744';
      ctx.beginPath();
      ctx.arc(this.player.x, this.player.y, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // === HUD: BOSS HP UPPTILL + SPELARENS HP & 3 LIV NERTILL ===
    // Boss HP-bar
    ctx.fillStyle = 'rgba(0, 0, 0, 0.82)';
    ctx.fillRect(320, 68, 640, 28);
    ctx.fillStyle = '#ff1744';
    ctx.fillRect(322, 70, (636 * this.boss.hp) / this.boss.maxHp, 24);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.strokeRect(320, 68, 640, 28);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`BOSS: NEON-OVERLORD (${this.boss.hp} / ${this.boss.maxHp} HP)`, W / 2, 82);

    // Spelarens 3 Liv + HP-mätare nere till vänster
    ctx.fillStyle = 'rgba(10, 14, 24, 0.88)';
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 3;
    ctx.fillRect(28, H - 88, 360, 64);
    ctx.strokeRect(28, H - 88, 360, 64);

    const hearts = '❤️'.repeat(this.player.lives) + '🖤'.repeat(Math.max(0, 3 - this.player.lives));
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(`LIV: ${hearts}`, 44, H - 64);

    // Spelarens HP-bar
    ctx.fillStyle = '#222';
    ctx.fillRect(44, H - 46, 326, 14);
    ctx.fillStyle = this.player.hp > 40 ? '#00e676' : '#ff1744';
    ctx.fillRect(44, H - 46, (326 * Math.max(0, this.player.hp)) / this.player.maxHp, 14);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`HP: ${Math.max(0, this.player.hp)} / 100`, 207, H - 39);

    // Kontrolltips nere i mitten
    ctx.fillStyle = '#90caf9';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WASD / Piltangenter = Rör dig  •  Vänsterklick / SPACE = Skjut tillbaka!', W / 2 + 120, H - 30);
  },

  onMouseMove(x, y) {
    this.mouseX = x;
    this.mouseY = y;
  },

  onMouseDown(x, y) {
    this.mouseX = x;
    this.mouseY = y;
    this.mouseDown = true;
  },

  onMouseUp() {
    this.mouseDown = false;
  }
};