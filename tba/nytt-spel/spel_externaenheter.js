
// --- 30. USB-DOSA: HAMRA PÅ A / X! ---
const gameUsbMash = {
  id: 'usbMash',
  requiresGamepad: true,
  command: '🎮 HAMRA PÅ A / X (DOSA)!',
  baseTime: 5.0,
  hits: 0, target: 12,
  start() {
    if (!hasGamepad) { return; }
    this.hits = 0;
  },
  update() { if (!hasGamepad) { return; } },
  draw(ctx) {
    ctx.fillStyle = '#1b2631'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffeb3b'; ctx.font = '44px Bangers'; ctx.textAlign = 'center';
    ctx.fillText('🎮 TRYCK SNABBT PÅ A / X PÅ DIN USB-DOSA!', W / 2, 160);

    ctx.fillStyle = '#111'; ctx.fillRect(290, 320, 700, 70);
    ctx.fillStyle = '#39ff14'; ctx.fillRect(296, 326, (688 * this.hits) / this.target, 58);

    ctx.fillStyle = '#fff'; ctx.font = '48px sans-serif';
    ctx.fillText(`${this.hits} / ${this.target}`, W / 2, 460);
  },
  onGamepadButton(btn) {
    // Knapp 0 = A (Xbox) / Kryss (PS)
    if (btn === 0) {
      SFX.click();
      this.hits++;
      if (this.hits >= this.target) resolveMicrogame(true, 'TURBO-TUMME!');
    }
  }
};

// --- 31. USB-DOSA: SNURRA ANALOG SPAK! ---
const gameUsbSpin = {
  id: 'usbSpin',
  requiresGamepad: true,
  command: '🎮 SNURRA VÄNSTER SPAK!',
  baseTime: 5.5,
  progress: 0, lastAngle: null,
  start() {
    if (!hasGamepad) { return; }
    this.progress = 0;
    this.lastAngle = null;
  },
  update() { if (!hasGamepad) { return; } },
  onGamepadAxes(ax, ay) {
    if (Math.hypot(ax, ay) < 0.5) return;
    const ang = Math.atan2(ay, ax);
    if (this.lastAngle !== null) {
      let diff = Math.abs(ang - this.lastAngle);
      if (diff > Math.PI) diff = Math.PI * 2 - diff;
      this.progress = Math.min(100, this.progress + diff * 4.5);
      if (this.progress >= 100) resolveMicrogame(true, 'FULL LADDNING!');
    }
    this.lastAngle = ang;
  },
  draw(ctx) {
    ctx.fillStyle = '#0d47a1'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffeb3b'; ctx.font = '44px Bangers'; ctx.textAlign = 'center';
    ctx.fillText('🎮 SNURRA VÄNSTER SPAK RUNT, RUNT!', W / 2, 150);

    ctx.strokeStyle = '#fff'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(W / 2, 380, 120, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#39ff14'; ctx.lineWidth = 14;
    ctx.beginPath(); ctx.arc(W / 2, 380, 120, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * this.progress) / 100); ctx.stroke();

    ctx.fillStyle = '#fff'; ctx.font = '54px sans-serif'; ctx.textBaseline = 'middle';
    ctx.fillText(`${Math.round(this.progress)}%`, W / 2, 382);
  }
};

// --- 32. BUZZ!-DOSA: TRYCK RÄTT FÄRGKNAPP! ---
const gameBuzzColor = {
  id: 'buzzColor',
  requiresBuzz: true,
  command: '🔴 BUZZ! TRYCK RÄTT FÄRG!',
  baseTime: 5.0,
  // Standardmappning på Buzz!-dosa per spelare (modulo 5): 0=Röd, 1=Gul, 2=Grön, 3=Orange, 4=Blå
  colors: [
    { btn: 4, name: 'BLÅ',    hex: '#2980b9' },
    { btn: 3, name: 'ORANGE', hex: '#e67e22' },
    { btn: 2, name: 'GRÖN',   hex: '#2ecc71' },
    { btn: 1, name: 'GUL',    hex: '#f1c40f' }
  ],
  target: null,
  start() {
    if (!hasBuzz) { return; }
    this.target = this.colors[Math.floor(Math.random() * this.colors.length)];
  },
  update() { if (!hasBuzz) { return; } },
  draw(ctx) {
    ctx.fillStyle = '#111'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = this.target.hex;
    ctx.fillRect(W / 2 - 260, 210, 520, 240);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 8;
    ctx.strokeRect(W / 2 - 260, 210, 520, 240);

    ctx.fillStyle = '#000'; ctx.font = '76px Luckiest Guy'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(this.target.name, W / 2, 335);

    ctx.fillStyle = '#ffeb3b'; ctx.font = '34px Bangers';
    ctx.fillText('TRYCK PÅ FÄRGKNAPPEN PÅ DIN BUZZ!-DOSA!', W / 2, 530);
  },
  onBuzzPress(btnIdx) {
    const localBtn = btnIdx % 5; // Funkar för alla 4 dosor på samma USB-hubb!
    if (localBtn === 0) return;  // Ignorera stora röda knappen här
    if (localBtn === this.target.btn) {
      playMicroOnce('ding-sound-effect_1.mp3', 0.85);
      resolveMicrogame(true, 'RÄTT FÄRG!');
    } else {
      playMicroOnce('nope.mp3', 0.9);
      resolveMicrogame(false, 'FEL BUZZ-FÄRG!');
    }
  }
};

// --- 33. BUZZ!-DOSA: REAKTION PÅ RÖDA KNAPPEN! ---
const gameBuzzRed = {
  id: 'buzzRed',
  requiresBuzz: true,
  command: '🔴 VÄNTA PÅ GRÖNT – BUZZA!',
  baseTime: 6.0,
  ready: false, waitTimer: 0,
  start() {
    if (!hasBuzz) { return; }
    this.ready = false;
    this.waitTimer = 1.2 + Math.random() * 2.0;
  },
  update(dt) {
    if (!hasBuzz) { return; }
    if (!this.ready) {
      this.waitTimer -= dt;
      if (this.waitTimer <= 0) {
        this.ready = true;
        playMicroOnce('go.mp3', 0.85);
      }
    }
  },
  draw(ctx) {
    ctx.fillStyle = this.ready ? '#1e8449' : '#7b241c';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff'; ctx.font = '82px Bangers'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(this.ready ? '🔴 TRYCK RÖDA BUZZERN NU!!' : 'VÄNTA...', W / 2, H / 2);
  },
  onBuzzPress(btnIdx) {
    if (btnIdx % 5 !== 0) return; // Bara stora röda knappen (0, 5, 10, 15)
    if (this.ready) {
      playMicroOnce('win.mp3', 0.85);
      resolveMicrogame(true, 'BLIXTSNABB BUZZ!');
    } else {
      playMicroOnce('nope.mp3', 0.9);
      resolveMicrogame(false, 'TJUVSTART!');
    }
  }
};


// --- 3. BLÅS UPP BALLONGEN (MIKROFON) ---
const gameBalloon = {
  id: 'balloon',
  requiresMic: true,
  command: 'BLÅS I MIKROFONEN!',
  baseTime: 6.0,
  inflation: 0,
  start() {
    if (!hasMic) { return; } // Säkerhetsspärr
    this.inflation = 0;
  },
  update(dt) {
    if (!hasMic) { return; }
    const vol = getMicVolume();
    if (vol > 0.045) {
      this.inflation += (vol * 180) * dt;
      if (this.inflation >= 100) {
        this.inflation = 100;
        resolveMicrogame(true, 'PANG! FULLT!');
      }
    }
  },
  draw(ctx) {
    ctx.fillStyle = '#0d47a1'; ctx.fillRect(0, 0, W, H);
    const r = 55 + this.inflation * 1.9;
    // Snöre
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(W / 2, H / 2 + r); ctx.lineTo(W / 2, H - 60); ctx.stroke();
    // Ballong
    ctx.fillStyle = '#ff1744'; ctx.strokeStyle = '#000'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(W / 2, H / 2, r * 0.88, r, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#fff'; ctx.font = '36px Luckiest Guy'; ctx.textAlign = 'center';
    ctx.fillText(`🎤 BLÅS! ${Math.round(this.inflation)}%`, W / 2, 130);
  }
};

// --- 4. "LE INTE"-UTMANING (WEBBKAMERA) ---
const gameDontSmile = {
  id: 'dontSmile',
  requiresCam: true,
  command: 'LE INTE! (HÅLL MASKA)',
  baseTime: 6.5,
  jokes: [
    'Varför gick tomaten över vägen? Ketchup!',
    'Kamek försökte laga sin dator med en morot...',
    'Akta dig – skärmen filmar din min just nu! 👀',
    'En katt som kan koda heter en Purr-grammerare.'
  ],
  joke: '', elapsed: 0, baseline: null, diffScore: 0,
  start() {
    if (!hasCam) { return; } // Säkerhetsspärr
    this.joke = this.jokes[Math.floor(Math.random() * this.jokes.length)];
    this.elapsed = 0;
    this.baseline = null;
    this.diffScore = 0;
  },
  update(dt) {
    if (!hasCam) { return; }
    this.elapsed += dt;
    if (camVideo.readyState >= 2) {
      camCtx.drawImage(camVideo, 0, 0, 160, 120);
      // Analysera mitten/nedre delen (ansikte/mun)
      const frame = camCtx.getImageData(45, 45, 70, 55).data;
      if (!this.baseline && this.elapsed > 0.7) {
        this.baseline = new Uint8ClampedArray(frame);
      } else if (this.baseline) {
        let diff = 0;
        for (let i = 0; i < frame.length; i += 4) {
          diff += Math.abs(frame[i] - this.baseline[i]) +
                  Math.abs(frame[i+1] - this.baseline[i+1]) +
                  Math.abs(frame[i+2] - this.baseline[i+2]);
        }
        const avgDiff = diff / (frame.length / 4);
        this.diffScore = Math.min(100, (avgDiff / 36) * 100);
        if (avgDiff > 36) {
          playMicroOnce('downer_noise.mp3', 0.9);
          resolveMicrogame(false, 'DU LOG / RÖRDE DIG!');
        }
      }
    }
  },
  onTimeout() {
    // Överlever man hela tiden utan att le så vinner man!
    resolveMicrogame(true, 'STENNÖJD! KLARAT!');
  },
  draw(ctx) {
    ctx.fillStyle = '#111'; ctx.fillRect(0, 0, W, H);
    // Speglad kamerabild
    ctx.save();
    ctx.translate(W / 2 + 240, 140);
    ctx.scale(-1, 1);
    if (camVideo.readyState >= 2) {
      ctx.drawImage(camVideo, 0, 0, 480, 360);
    }
    ctx.restore();

    ctx.strokeStyle = this.diffScore > 65 ? '#ff1e1e' : '#39ff14';
    ctx.lineWidth = 8;
    ctx.strokeRect(W / 2 - 240, 140, 480, 360);

    // Rörelse-/leendemätare
    ctx.fillStyle = '#333'; ctx.fillRect(W / 2 - 200, 520, 400, 24);
    ctx.fillStyle = this.diffScore > 65 ? '#ff1e1e' : '#ffca28';
    ctx.fillRect(W / 2 - 200, 520, 4 * this.diffScore, 24);

    ctx.fillStyle = '#ffeb3b'; ctx.font = '30px Bangers'; ctx.textAlign = 'center';
    ctx.fillText(this.joke, W / 2, 590);
  }
};

// --- 16. SKRIK SÖNDER GLASET! (MIKROFON) ---
const gameScreamGlass = {
  id: 'screamGlass',
  requiresMic: true,
  command: 'SKRIK SÖNDER GLASET!',
  baseTime: 5.5,
  power: 0,
  start() {
    if (!hasMic) { return; }
    this.power = 0;
  },
  update(dt) {
    if (!hasMic) { return; }
    const vol = getMicVolume();
    if (vol > 0.12) {
      this.power += vol * 240 * dt;
      if (this.power >= 100) {
        playMicroOnce('glass_break.mp3', 0.9);
        resolveMicrogame(true, 'KROSSAT!');
      }
    } else {
      this.power = Math.max(0, this.power - 25 * dt);
    }
  },
  draw(ctx) {
    ctx.fillStyle = '#1b1464'; ctx.fillRect(0, 0, W, H);
    const shake = this.power > 20 ? (Math.random() - 0.5) * (this.power * 0.25) : 0;
    ctx.font = '180px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🍷', W / 2 + shake, H / 2 - 20);

    // Volymmätare
    ctx.fillStyle = '#111'; ctx.fillRect(W / 2 - 220, 520, 440, 36);
    ctx.fillStyle = '#00e5ff'; ctx.fillRect(W / 2 - 216, 524, 4.32 * Math.min(100, this.power), 28);
    ctx.fillStyle = '#ffeb3b'; ctx.font = '32px Bangers';
    ctx.fillText('🎤 SKRIK ELLER KLAPPA HÖGT!', W / 2, 130);
  }
};

// --- 17. VAR KNÄPPTYST! (MIKROFON) ---
const gameBeQuiet = {
  id: 'beQuiet',
  requiresMic: true,
  command: 'VAR KNÄPPTYST!',
  baseTime: 4.5,
  noise: 0,
  grace: 0.6,
  start() {
    if (!hasMic) { return; }
    this.noise = 0;
    this.grace = 0.6;
  },
  update(dt) {
    if (!hasMic) { return; }
    if (this.grace > 0) { this.grace -= dt; return; }
    const vol = getMicVolume();
    this.noise = Math.min(100, (vol / 0.14) * 100);
    if (vol > 0.14) {
      playMicroOnce('joke_drum_effect.mp3', 0.85);
      resolveMicrogame(false, 'DU VÄCKTE VAKTEN!');
    }
  },
  onTimeout() { resolveMicrogame(true, 'TYST SOM EN MUS!'); },
  draw(ctx) {
    ctx.fillStyle = '#0c0c1d'; ctx.fillRect(0, 0, W, H);
    ctx.font = '160px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('😴', W / 2, H / 2 - 20);
    ctx.fillStyle = '#fff'; ctx.font = '36px Bangers';
    ctx.fillText('🤫 SHHH! GÖR INGET LJUD I MIKROFONEN!', W / 2, 130);

    ctx.fillStyle = '#222'; ctx.fillRect(W / 2 - 200, 520, 400, 28);
    ctx.fillStyle = this.noise > 60 ? '#ff1e1e' : '#2ecc71';
    ctx.fillRect(W / 2 - 200, 520, 4 * this.noise, 28);
  }
};

// --- 18. VIFTA BORT RÖKEN! (WEBBKAMERA) ---
const gameWaveSmoke = {
  id: 'waveSmoke',
  requiresCam: true,
  command: 'VIFTA BORT RÖKEN!',
  baseTime: 6.0,
  smoke: 100,
  prevFrame: null,
  start() {
    if (!hasCam) { return; }
    this.smoke = 100;
    this.prevFrame = null;
  },
  update(dt) {
    if (!hasCam) { return; }
    if (camVideo.readyState >= 2) {
      camCtx.drawImage(camVideo, 0, 0, 160, 120);
      const curr = camCtx.getImageData(0, 0, 160, 120).data;
      if (this.prevFrame) {
        let motion = 0;
        for (let i = 0; i < curr.length; i += 16) {
          motion += Math.abs(curr[i] - this.prevFrame[i]);
        }
        const avg = motion / (curr.length / 16);
        if (avg > 14) {
          this.smoke -= avg * 2.2 * dt;
          if (this.smoke <= 0) {
            this.smoke = 0;
            resolveMicrogame(true, 'KLAR SIKT!');
          }
        }
      }
      this.prevFrame = new Uint8ClampedArray(curr);
    }
  },
  draw(ctx) {
    ctx.fillStyle = '#111'; ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.translate(W / 2 + 280, 140); ctx.scale(-1, 1);
    if (camVideo.readyState >= 2) ctx.drawImage(camVideo, 0, 0, 560, 420);
    ctx.restore();

    // Rök-lager över kameran
    ctx.fillStyle = `rgba(180, 180, 190, ${Math.max(0, this.smoke / 100) * 0.92})`;
    ctx.fillRect(W / 2 - 280, 140, 560, 420);

    ctx.fillStyle = '#ffeb3b'; ctx.font = '38px Bangers'; ctx.textAlign = 'center';
    ctx.fillText(`📷 VIFTA FRAMFÖR KAMERAN! (${Math.round(this.smoke)}% RÖK KVAR)`, W / 2, 100);
  }
};