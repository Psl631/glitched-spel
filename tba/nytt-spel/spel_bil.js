
// --- 100. PARKERA PÅ BLÅ RUTA + KLASSISK P-AUTOMAT (MYNT, SEDELVÄXLARE, MYNTRETUR, KORT & P-BOT) ---
const pbotImg = new Image();
pbotImg.src = 'pbot.jfif';

const gameParkingPay = {
  id: 'parkingPay',
  noTimer: true,
  command: 'Parkera & betala i P-automaten!',
  baseTime: 99,
  timeLeft: 55.0,
  step: 'park', // 'park' | 'pay' | 'confirmCar' | 'pbot'
  car: { x: 160, y: 360, ang: 0, speed: 0, w: 96, h: 48 },
  blueSpot: { x: 830, y: 120, w: 136, h: 160 },
  parkedCars: [],
  keys: {},
  parkHoldT: 0,

  // Steg 2: P-automat
  hours: 2,
  fee: 20,
  paid: 0,
  notEnoughCoinsScenario: false,
  coins: [],
  bills: [],
  card: { x: 965, y: 515, w: 155, h: 92, homeX: 965, homeY: 515, dragging: false },
  draggingCoinIdx: -1,
  draggingBillIdx: -1,
  statusMsg: '',
  slotRect: { x: 375, y: 270, w: 54, h: 92 },
  cardReaderRect: { x: 355, y: 405, w: 112, h: 82 },
  changerRect: { x: 755, y: 240, w: 145, h: 110 },
  btnReturnRect: { x: 540, y: 365, w: 145, h: 52 },
  btnCancelRect: { x: 540, y: 432, w: 145, h: 52 },
  btnOkRect: { x: 540, y: 499, w: 145, h: 56 },
  ticketPrinted: false,
  cardDeclined: false, cardDeclineT: 0, cardAttempts: 0,
  _kd: null,
  _ku: null,

  start() {
    this.timeLeft = 55.0;
    this.step = 'park';
    this.keys = {};
    this.parkHoldT = 0;
    this.car = { x: 155, y: 370, ang: 0, speed: 0, w: 96, h: 48 };

    // Slumpa parkeringstid & avgift som visas tydligt i instruktionerna
    const options = [
      { hours: 1, fee: 10 },
      { hours: 2, fee: 20 },
      { hours: 3, fee: 30 }
    ];
    const pick = options[Math.floor(Math.random() * options.length)];
    this.hours = pick.hours;
    this.fee = pick.fee;
    this.paid = 0;
    this.ticketPrinted = false;
    this.draggingCoinIdx = -1;
    this.draggingBillIdx = -1;

    // 40% chans att spelaren har FÖR LITE mynt & ingen sedel -> måste trycka MYNT RETUR och betala med kort!
    this.notEnoughCoinsScenario = (this.fee >= 20 && Math.random() < 0.40);

    // Uppdatera kommandobannern med exakt tid & belopp
    this.command = `Stå ${this.hours} tim (${this.fee} kr) — Parkera & betala!`;

    const spots = [
      { x: 520, y: 120, w: 136, h: 160 },
      { x: 830, y: 120, w: 136, h: 160 },
      { x: 675, y: 465, w: 136, h: 160 }
    ];
    this.blueSpot = spots[Math.floor(Math.random() * spots.length)];

    const allSlots = [
      { x: 360, y: 120, w: 136, h: 160, color: '#ef5350' },
      { x: 520, y: 120, w: 136, h: 160, color: '#ab47bc' },
      { x: 675, y: 120, w: 136, h: 160, color: '#ff9800' },
      { x: 830, y: 120, w: 136, h: 160, color: '#26a69a' },
      { x: 985, y: 120, w: 136, h: 160, color: '#78909c' },
      { x: 360, y: 465, w: 136, h: 160, color: '#ec407a' },
      { x: 520, y: 465, w: 136, h: 160, color: '#66bb6a' },
      { x: 675, y: 465, w: 136, h: 160, color: '#ffee58' },
      { x: 830, y: 465, w: 136, h: 160, color: '#8d6e63' },
      { x: 985, y: 465, w: 136, h: 160, color: '#5c6bc0' }
    ];
    this.parkedCars = allSlots
      .filter(s => !(s.x === this.blueSpot.x && s.y === this.blueSpot.y))
      .map(s => ({ x: s.x + 26, y: s.y + 18, w: 84, h: 124, color: s.color }));

    this.cardDeclined = false;
    this.cardDeclineT = 0;
    this.cardAttempts = 0;

    // Bygg mynt (10 kr, 5 kr och 1 kr) & sedlar beroende på scenario
    this.coins = [];
    this.bills = [];
    if (this.notEnoughCoinsScenario) {
      // För lite mynt -> lägg in 1×10 kr + 1×5 kr + 2×1 kr så man måste trycka MYNT RETUR & ta kort!
      this.coins.push({ val: 10, x: 965,  y: 230, homeX: 965,  homeY: 230, r: 28, used: false });
      this.coins.push({ val: 5,  x: 1035, y: 230, homeX: 1035, homeY: 230, r: 24, used: false });
      this.coins.push({ val: 1,  x: 965,  y: 295, homeX: 965,  homeY: 295, r: 20, used: false });
      this.coins.push({ val: 1,  x: 1020, y: 295, homeX: 1020, homeY: 295, r: 20, used: false });
      this.statusMsg = `Stå ${this.hours} tim (${this.fee} kr). Dra in mynt eller använd kort!`;
    } else {
      // Normalt: blandade mynt (10 kr, 5 kr, 1 kr) + 1×20 kr sedel
      this.coins.push({ val: 10, x: 965,  y: 230, homeX: 965,  homeY: 230, r: 28, used: false });
      this.coins.push({ val: 5,  x: 1035, y: 230, homeX: 1035, homeY: 230, r: 24, used: false });
      this.coins.push({ val: 5,  x: 1100, y: 230, homeX: 1100, homeY: 230, r: 24, used: false });
      this.coins.push({ val: 1,  x: 965,  y: 295, homeX: 965,  homeY: 295, r: 20, used: false });
      this.coins.push({ val: 1,  x: 1018, y: 295, homeX: 1018, homeY: 295, r: 20, used: false });
      this.coins.push({ val: 1,  x: 1071, y: 295, homeX: 1071, homeY: 295, r: 20, used: false });
      this.bills.push({ val: 20, x: 965,  y: 380, homeX: 965,  homeY: 380, w: 145, h: 72, used: false });
      this.statusMsg = `Stå ${this.hours} tim (${this.fee} kr). Mynt (10/5/1 kr), växla sedel eller kort!`;
    }

    this.card = { x: 965, y: 515, w: 155, h: 92, homeX: 965, homeY: 515, dragging: false };

    this._kd = (e) => { this.keys[e.code] = true; };
    this._ku = (e) => { this.keys[e.code] = false; };
    window.addEventListener('keydown', this._kd);
    window.addEventListener('keyup', this._ku);
  },

  cleanup() {
    this.draggingCoinIdx = -1;
    this.draggingBillIdx = -1;
    this.card.dragging = false;
    if (this._kd) window.removeEventListener('keydown', this._kd);
    if (this._ku) window.removeEventListener('keyup', this._ku);
  },

  update(dt) {
    if (this.step === 'pbot') return;
    if (this.cardDeclineT > 0) {
      this.cardDeclineT = Math.max(0, this.cardDeclineT - dt);
      if (this.cardDeclineT <= 0) this.cardDeclined = false;
    }

    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.triggerPbot('Tiden tog slut! Du fick en parkeringsbot pga du betalade ej avgiften!');
      return;
    }

    if (this.step !== 'park') return;

    const c = this.car;
    const up = this.keys['KeyW'] || this.keys['ArrowUp'];
    const down = this.keys['KeyS'] || this.keys['ArrowDown'];
    const left = this.keys['KeyA'] || this.keys['ArrowLeft'];
    const right = this.keys['KeyD'] || this.keys['ArrowRight'];

    if (up) c.speed += 320 * dt;
    else if (down) c.speed -= 260 * dt;
    else c.speed *= Math.pow(0.06, dt);

    c.speed = Math.max(-180, Math.min(260, c.speed));

    if (Math.abs(c.speed) > 8) {
      const dir = c.speed >= 0 ? 1 : -1;
      if (left) c.ang -= 2.5 * dt * dir;
      if (right) c.ang += 2.5 * dt * dir;
    }

    c.x += Math.cos(c.ang) * c.speed * dt;
    c.y += Math.sin(c.ang) * c.speed * dt;

    if (c.x < 46 || c.x > W - 46 || c.y < 105 || c.y > H - 46) {
      playMicroOnce('car_crash_loud.wav', 0.9);
      resolveMicrogame(false, 'Du krockade med trottoarkanten! 💥🚗');
      return;
    }

    for (const o of this.parkedCars) {
      if (c.x + 28 > o.x && c.x - 28 < o.x + o.w && c.y + 28 > o.y && c.y - 28 < o.y + o.h) {
        playMicroOnce('car_crash_loud.wav', 0.95);
        resolveMicrogame(false, 'Krock med en parkerad bil! 💥');
        return;
      }
    }

    const bs = this.blueSpot;
    const inBlue = (c.x > bs.x + 12 && c.x < bs.x + bs.w - 12 && c.y > bs.y + 12 && c.y < bs.y + bs.h - 12);
    if (inBlue && Math.abs(c.speed) < 35) {
      this.parkHoldT += dt;
      if (this.parkHoldT >= 0.4) {
        this.step = 'pay';
        playMicroOnce('ding-sound-effect_1.mp3', 0.85);
      }
    } else {
      this.parkHoldT = 0;
    }
  },

  triggerPbot(msg) {
    this.step = 'pbot';
    playMicroOnce('windows_error.wav', 0.95);
    playMicroOnce('downer_noise.mp3', 0.9);
    setTimeout(() => {
      resolveMicrogame(false, msg || 'Du fick en parkeringsbot pga du betalade ej avgiften');
    }, 900);
  },

  completePayment() {
    if (this.ticketPrinted) return;
    this.ticketPrinted = true;
    this.paid = this.fee;
    this.statusMsg = 'BETALT! BILJETT UTSKRIVEN ✅';
    playMicroOnce('money-soundfx.mp3', 0.88);
    setTimeout(() => {
      if (this.step === 'pay') this.step = 'confirmCar';
    }, 450);
  },

  drawParkingLot(ctx) {
    ctx.fillStyle = '#2d3436';
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 4;
    ctx.setLineDash([28, 22]);
    ctx.beginPath();
    ctx.moveTo(40, 370);
    ctx.lineTo(W - 40, 370);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    [360, 520, 675, 830, 985].forEach(sx => {
      ctx.strokeRect(sx, 120, 136, 160);
      ctx.strokeRect(sx, 465, 136, 160);
    });

    const bs = this.blueSpot;
    ctx.fillStyle = this.step === 'confirmCar' ? 'rgba(0, 230, 118, 0.35)' : 'rgba(33, 150, 243, 0.38)';
    ctx.strokeStyle = this.step === 'confirmCar' ? '#00e676' : '#29b6f6';
    ctx.lineWidth = 6;
    ctx.fillRect(bs.x, bs.y, bs.w, bs.h);
    ctx.strokeRect(bs.x, bs.y, bs.w, bs.h);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 42px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('P', bs.x + bs.w / 2, bs.y + bs.h / 2);

    this.parkedCars.forEach(o => {
      ctx.fillStyle = o.color;
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 4;
      ctx.fillRect(o.x, o.y, o.w, o.h);
      ctx.strokeRect(o.x, o.y, o.w, o.h);
      ctx.fillStyle = '#1e272e';
      ctx.fillRect(o.x + 12, o.y + 22, o.w - 24, 30);
    });

    const c = this.car;
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.ang);
    ctx.fillStyle = '#00b0ff';
    ctx.strokeStyle = this.step === 'confirmCar' ? '#ffeb3b' : '#000';
    ctx.lineWidth = this.step === 'confirmCar' ? 6 : 4;
    ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
    ctx.strokeRect(-c.w / 2, -c.h / 2, c.w, c.h);
    ctx.fillStyle = '#e1f5fe';
    ctx.fillRect(8, -17, 24, 34);
    ctx.fillStyle = '#ffeb3b';
    ctx.fillRect(c.w / 2 - 6, -18, 6, 10);
    ctx.fillRect(c.w / 2 - 6, 8, 6, 10);
    if (this.step === 'confirmCar') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(12, -10, 14, 10);
    }
    ctx.restore();

    ctx.fillStyle = 'rgba(0,0,0,0.82)';
    ctx.fillRect(W / 2 - 410, 56, 820, 44);
    ctx.font = 'bold 19px sans-serif';
    ctx.textAlign = 'center';
    if (this.step === 'park') {
      ctx.fillStyle = '#ffeb3b';
      ctx.fillText(`STEG 1/3: Stå ${this.hours} tim (${this.fee} kr) — Parkera i BLÅ rutan!  •  ${Math.ceil(this.timeLeft)}s`, W / 2, 78);
    } else if (this.step === 'confirmCar') {
      ctx.fillStyle = '#69f0ae';
      ctx.fillText('STEG 3/3: Biljett betald! KLICKA PÅ DIN BIL för "KLAR!" ✅', W / 2, 78);
    }
  },

  drawPayMachine(ctx) {
    ctx.fillStyle = 'rgba(10, 14, 24, 0.90)';
    ctx.fillRect(0, 0, W, H);

    // Klassisk grön/grå svensk P-automat
    ctx.fillStyle = '#d9dde2';
    ctx.strokeStyle = '#1f402e';
    ctx.lineWidth = 10;
    ctx.fillRect(300, 96, 420, 500);
    ctx.strokeRect(300, 96, 420, 500);

    // Gul OBS!!-remsa upptill
    ctx.fillStyle = '#ffeb3b';
    ctx.fillRect(310, 104, 400, 32);
    ctx.fillStyle = '#000';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`OBS!! STÅ ${this.hours} TIM — AVGIFT: ${this.fee} KR`, 510, 120);

    ctx.fillStyle = this.cardDeclined ? '#ff1744' : '#76ff03';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(this.cardDeclined ? 'KORT: MEDGES EJ!' : `BETALT: ${this.paid} / ${this.fee} KR`, 510, 178);
    ctx.font = 'bold 14px monospace';
    ctx.fillText(
      this.cardDeclined
        ? 'FÖRSÖK IGEN ELLER BETALA MED MYNT'
        : (this.ticketPrinted ? 'BILJETT UTSKRIVEN' : `KVAR: ${Math.max(0, this.fee - this.paid)} KR`),
      510, 206
    );

    // Myntinkast (10 kr)
    const sr = this.slotRect;
    ctx.fillStyle = '#546e7a';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 3;
    ctx.fillRect(sr.x, sr.y, sr.w, sr.h);
    ctx.strokeRect(sr.x, sr.y, sr.w, sr.h);
    ctx.fillStyle = '#000';
    ctx.fillRect(sr.x + 23, sr.y + 12, 8, 68);
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('MYNTINKAST', sr.x + sr.w / 2, sr.y - 12);

    // Kortläsare
    const cr = this.cardReaderRect;
    ctx.fillStyle = '#263238';
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 4;
    ctx.fillRect(cr.x, cr.y, cr.w, cr.h);
    ctx.strokeRect(cr.x, cr.y, cr.w, cr.h);
    ctx.fillStyle = '#00e5ff';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('💳 BLIPP /', cr.x + cr.w / 2, cr.y + 30);
    ctx.fillText('KORTLÄSARE', cr.x + cr.w / 2, cr.y + 52);

    // Knappar på automaten: MYNT RETUR, AVBRYT, OK/BILJETT
    const br = this.btnReturnRect;
    ctx.fillStyle = '#ff9800';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 3;
    ctx.fillRect(br.x, br.y, br.w, br.h);
    ctx.strokeRect(br.x, br.y, br.w, br.h);
    ctx.fillStyle = '#000';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('↩️ MYNT RETUR', br.x + br.w / 2, br.y + br.h / 2);

    const bc = this.btnCancelRect;
    ctx.fillStyle = '#e53935';
    ctx.fillRect(bc.x, bc.y, bc.w, bc.h);
    ctx.strokeRect(bc.x, bc.y, bc.w, bc.h);
    ctx.fillStyle = '#fff';
    ctx.fillText('✖ AVBRYT', bc.x + bc.w / 2, bc.y + bc.h / 2);

    const bo = this.btnOkRect;
    ctx.fillStyle = this.paid >= this.fee ? '#2ecc71' : '#78909c';
    ctx.fillRect(bo.x, bo.y, bo.w, bo.h);
    ctx.strokeRect(bo.x, bo.y, bo.w, bo.h);
    ctx.fillStyle = '#000';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('✅ BILJETT', bo.x + bo.w / 2, bo.y + bo.h / 2);

    // Sedelväxlare bredvid automaten
    const ch = this.changerRect;
    ctx.fillStyle = '#37474f';
    ctx.strokeStyle = '#ffca28';
    ctx.lineWidth = 4;
    ctx.fillRect(ch.x, ch.y, ch.w, ch.h);
    ctx.strokeRect(ch.x, ch.y, ch.w, ch.h);
    ctx.fillStyle = '#ffca28';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('SEDELVÄXLARE', ch.x + ch.w / 2, ch.y + 30);
    ctx.fillStyle = '#fff';
    ctx.font = '12px sans-serif';
    ctx.fillText('Dra 20 kr-sedel hit', ch.x + ch.w / 2, ch.y + 52);
    ctx.fillText('→ ger 2×10 kr mynt', ch.x + ch.w / 2, ch.y + 72);

    // Statustext under automaten
    ctx.fillStyle = '#ffeb3b';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(this.statusMsg, W / 2, 632);

    // Höger sida: Mynt, Sedlar & Bankkort
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('DINA BETALMEDEL:', 1045, 175);

    this.coins.forEach(cn => {
      if (cn.used) return;
      ctx.fillStyle = '#ffd54f';
      ctx.strokeStyle = '#8d6e63';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cn.x, cn.y, cn.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#4e342e';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText(`${cn.val}kr`, cn.x, cn.y + 1);
    });

    this.bills.forEach(bl => {
      if (bl.used) return;
      ctx.fillStyle = '#64b5f6';
      ctx.strokeStyle = '#1565c0';
      ctx.lineWidth = 4;
      ctx.fillRect(bl.x, bl.y, bl.w, bl.h);
      ctx.strokeRect(bl.x, bl.y, bl.w, bl.h);
      ctx.fillStyle = '#0d47a1';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('20 KR', bl.x + bl.w / 2, bl.y + bl.h / 2);
    });

    const cd = this.card;
    ctx.fillStyle = '#1976d2';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.fillRect(cd.x, cd.y, cd.w, cd.h);
    ctx.strokeRect(cd.x, cd.y, cd.w, cd.h);
    ctx.fillStyle = '#ffeb3b';
    ctx.fillRect(cd.x + 16, cd.y + 28, 28, 20);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('BANKKORT 💳', cd.x + cd.w / 2, cd.y + 68);
  },

  drawPbot(ctx) {
    ctx.fillStyle = '#1a0a0a';
    ctx.fillRect(0, 0, W, H);
    if (pbotImg.complete && pbotImg.naturalWidth > 0) {
      const h = 440;
      const w = Math.min(820, (pbotImg.naturalWidth / pbotImg.naturalHeight) * h);
      ctx.drawImage(pbotImg, W / 2 - w / 2, 110, w, h);
    } else {
      ctx.fillStyle = '#ffeb3b';
      ctx.fillRect(W / 2 - 220, 140, 440, 320);
      ctx.fillStyle = '#000';
      ctx.font = 'bold 34px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PARKERINGSBOT!', W / 2, 290);
    }
    ctx.fillStyle = '#ff5252';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Du fick en parkeringsbot pga du betalade ej avgiften!', W / 2, 610);
  },

  draw(ctx) {
    if (this.step === 'pbot') {
      this.drawPbot(ctx);
      return;
    }
    this.drawParkingLot(ctx);
    if (this.step === 'pay') this.drawPayMachine(ctx);
  },

  onMouseDown(x, y) {
    if (this.step === 'pay' && !this.ticketPrinted) {
      // Knappen MYNT RETUR
      const br = this.btnReturnRect;
      if (x >= br.x && x <= br.x + br.w && y >= br.y && y <= br.y + br.h) {
        if (this.paid > 0) {
          this.paid = 0;
          this.coins.forEach(c => { c.used = false; c.x = c.homeX; c.y = c.homeY; });
          this.statusMsg = 'Mynt returnerade! Betala nu med BANKKORT 💳';
          playMicroOnce('money-soundfx.mp3', 0.8);
        } else {
          this.statusMsg = 'Inga mynt att returnera! Använd bankkortet.';
        }
        return;
      }

      // Knappen AVBRYT -> pbot.jfif & FAIL!
      const bc = this.btnCancelRect;
      if (x >= bc.x && x <= bc.x + bc.w && y >= bc.y && y <= bc.y + bc.h) {
        this.triggerPbot('Du fick en parkeringsbot pga du betalade ej avgiften');
        return;
      }

      // Knappen BILJETT / OK
      const bo = this.btnOkRect;
      if (x >= bo.x && x <= bo.x + bo.w && y >= bo.y && y <= bo.y + bo.h) {
        if (this.paid >= this.fee) this.completePayment();
        else {
          playMicroOnce('windows_error.wav', 0.8);
          this.statusMsg = `Det saknas ${this.fee - this.paid} kr! Betala eller tryck MYNT RETUR.`;
        }
        return;
      }

      // Dra mynt
      for (let i = 0; i < this.coins.length; i++) {
        const cn = this.coins[i];
        if (!cn.used && Math.hypot(x - cn.x, y - cn.y) <= cn.r + 8) {
          this.draggingCoinIdx = i;
          return;
        }
      }
      // Dra sedel till växlaren
      for (let i = 0; i < this.bills.length; i++) {
        const bl = this.bills[i];
        if (!bl.used && x >= bl.x && x <= bl.x + bl.w && y >= bl.y && y <= bl.y + bl.h) {
          this.draggingBillIdx = i;
          return;
        }
      }
      // Dra bankkort
      const cd = this.card;
      if (x >= cd.x && x <= cd.x + cd.w && y >= cd.y && y <= cd.y + cd.h) {
        cd.dragging = true;
      }
      return;
    }

    if (this.step === 'confirmCar') {
      const c = this.car;
      if (Math.hypot(x - c.x, y - c.y) <= 72) {
        playMicroOnce('ding-sound-effect_1.mp3', 0.95);
        resolveMicrogame(true, 'KLAR! Snyggt parkerat & betalt! 🅿️✅');
      }
    }
  },

  onMouseMove(x, y) {
    if (this.step !== 'pay') return;
    if (this.draggingCoinIdx >= 0) {
      const cn = this.coins[this.draggingCoinIdx];
      cn.x = x; cn.y = y;
    } else if (this.draggingBillIdx >= 0) {
      const bl = this.bills[this.draggingBillIdx];
      bl.x = x - bl.w / 2; bl.y = y - bl.h / 2;
    } else if (this.card.dragging) {
      this.card.x = x - this.card.w / 2;
      this.card.y = y - this.card.h / 2;
    }
  },

  onMouseUp() {
    if (this.step !== 'pay') return;

    if (this.draggingCoinIdx >= 0) {
      const cn = this.coins[this.draggingCoinIdx];
      const sr = this.slotRect;
      if (cn.x >= sr.x - 30 && cn.x <= sr.x + sr.w + 30 && cn.y >= sr.y - 30 && cn.y <= sr.y + sr.h + 30) {
        cn.used = true;
        this.paid += cn.val;
        if (this.paid > this.fee) {
          this.triggerPbot(`Du stoppade i för mycket (${this.paid}/${this.fee} kr)! Automaten åt upp pengarna!`);
          this.draggingCoinIdx = -1;
          return;
        }
        playMicroOnce('pling.mp3', 0.85);
        if (this.paid >= this.fee) this.completePayment();
        else if (this.notEnoughCoinsScenario) {
          this.statusMsg = `Bara ${this.paid}/${this.fee} kr! Inte nog med mynt — tryck MYNT RETUR & ta kort!`;
        }
      } else {
        cn.x = cn.homeX; cn.y = cn.homeY;
      }
      this.draggingCoinIdx = -1;
    }

    if (this.draggingBillIdx >= 0) {
      const bl = this.bills[this.draggingBillIdx];
      const ch = this.changerRect;
      const bx = bl.x + bl.w / 2;
      const by = bl.y + bl.h / 2;
      if (bx >= ch.x - 20 && bx <= ch.x + ch.w + 20 && by >= ch.y - 20 && by <= ch.y + ch.h + 20) {
        bl.used = true;
        playMicroOnce('money-soundfx.mp3', 0.9);
        // Växla 20 kr-sedeln till 2×10 kr mynt!
        this.coins.push({ val: 10, x: 980, y: 315, homeX: 980, homeY: 315, r: 28, used: false });
        this.coins.push({ val: 10, x: 1060, y: 315, homeX: 1060, homeY: 315, r: 28, used: false });
        this.statusMsg = '20 kr-sedeln växlad! Dra in mynten i myntinkastet.';
      } else {
        bl.x = bl.homeX; bl.y = bl.homeY;
      }
      this.draggingBillIdx = -1;
    }

    if (this.card.dragging) {
      const cd = this.card;
      const cr = this.cardReaderRect;
      const cx = cd.x + cd.w / 2;
      const cy = cd.y + cd.h / 2;
      if (cx >= cr.x - 35 && cx <= cr.x + cr.w + 35 && cy >= cr.y - 35 && cy <= cr.y + cr.h + 35) {
        this.cardAttempts++;
        // 45% chans att kortet säger "Medges ej" (om det inte redan misslyckats 2 ggr)
        const declined = this.cardAttempts <= 2 && Math.random() < 0.45;
        if (declined) {
          this.cardDeclined = true;
          this.cardDeclineT = 1.6;
          playMicroOnce('beep.mp3', 0.92);
          this.statusMsg = '❌ MEDGES EJ! Testa igen eller använd mynten (10/5/1 kr)!';
          cd.x = cd.homeX; cd.y = cd.homeY;
        } else {
          this.completePayment();
        }
      } else {
        cd.x = cd.homeX; cd.y = cd.homeY;
      }
      cd.dragging = false;
    }
  }
};


const trainCrashVideoEl = document.createElement('video');
trainCrashVideoEl.loop = false;
trainCrashVideoEl.playsInline = true;
trainCrashVideoEl.muted = false;

// --- 93. JÄRNVÄGSÖVERGÅNG: GASA ELLER BROMSA FÖR SVENSKT X2000! ---
const gameLevelCrossing = {
  id: 'levelCrossing',
  noTimer: true, // Egen tidlös tåg-sekvens tills X2000 passerat eller du kört över!
  command: 'JÄRNVÄGSÖVERGÅNG! GASA ELLER BROMSA!',
  baseTime: 99,
  scenario: 'brake', // 'brake' (stanna före bommen) | 'gas' (hinn över spåret!)
  carX: 140,
  carSpeed: 240,
  trackX: 830,
  trainY: -620,
  trainSpeed: 980,
  trainPassed: false,
  // Lägg till/uppdatera dessa variabler överst i gameLevelCrossing:
  elapsed: 0,
  totalDriveTime: 10.0,     // Ca 10 sekunders bilfärd fram till & förbi plankorsningen
  crossingTriggerAt: 5.0,   // Efter 5 sek (5 sek kvar!) börjar blinkljus, klocka & bommar!
  trainTriggerAt: 7.4,      // Vid ~7.4 sek kommer X2000-tåget i full fart!
  crossingDist: 2350,       // Plankorsningens position längs vägen (px)
  carDist: 0,               // Bilens körda sträcka längs vägen (px)
  crossingActive: false,
  trainLaunched: false,
  crashed: false,
  gateAngle: 0, // 0 = uppfälld, Math.PI/2 = nerfälld
  lightPhase: 0,
  bellSynthT: 0,
  // Lägg till bland egenskaperna överst i gameLevelCrossing:
  crashPhase: 'none', // 'none' | 'boom' | 'video'
  crashT: 0,
  videoEnded: false,
  hornPlayed: false,
  gasHeld: false,
  brakeHeld: false,
  _kd: null,
  _ku: null,

  start() {
    const d = getDiff();
    this.scenario = Math.random() < 0.5 ? 'brake' : 'gas';
    this.elapsed = 0;
    this.totalDriveTime = 10.0;
    this.crossingTriggerAt = 5.0; // När 5 sek återstår aktiveras ljussignal & bommar!
    this.trainTriggerAt = 7.4;

    this.carDist = 0;
    this.crossingDist = 2350;
    this.carSpeed = 290;

    this.crossingActive = false;
    this.trainLaunched = false;
    this.trainY = -750;
    this.trainSpeed = 1080 * d.enemySpeed;

    this.gateAngle = 0; // Uppfällda bommar från början!
    this.lightPhase = 0;
    this.bellSynthT = 0;
    this.hornPlayed = false;
    this.gasHeld = false;
    this.brakeHeld = false;

    this.crashPhase = 'none';
    this.crashT = 0;
    this.videoEnded = false;
    trainCrashVideoEl.pause();
    trainCrashVideoEl.removeAttribute('src');
    trainCrashVideoEl.load();

    this._kd = (e) => {
      if (e.code === 'KeyW' || e.code === 'ArrowUp' || e.code === 'KeyD' || e.code === 'ArrowRight') {
        this.gasHeld = true;
      }
      if (e.code === 'KeyS' || e.code === 'ArrowDown' || e.code === 'KeyA' || e.code === 'ArrowLeft' || e.code === 'Space') {
        this.brakeHeld = true;
      }
    };
    this._ku = (e) => {
      if (e.code === 'KeyW' || e.code === 'ArrowUp' || e.code === 'KeyD' || e.code === 'ArrowRight') {
        this.gasHeld = false;
      }
      if (e.code === 'KeyS' || e.code === 'ArrowDown' || e.code === 'KeyA' || e.code === 'ArrowLeft' || e.code === 'Space') {
        this.brakeHeld = false;
      }
    };
    window.addEventListener('keydown', this._kd);
    window.addEventListener('keyup', this._ku);
  },

  cleanup() {
    stopMicroAudio();
    this.gasHeld = false;
    this.brakeHeld = false;
    trainCrashVideoEl.pause();
    trainCrashVideoEl.removeAttribute('src');
    trainCrashVideoEl.load();
    if (this._kd) window.removeEventListener('keydown', this._kd);
    if (this._ku) window.removeEventListener('keyup', this._ku);
  },

  startTrainCrashSequence() {
    if (this.crashed) return;
    this.crashed = true;
    this.crashPhase = 'boom';
    this.crashT = 0.55; // 0.55 sek bilkrasch + explosion innan "gta_tåg.mp4" drar igång!
    this.videoEnded = false;

    stopMicroAudio();
    playMicroOnce('car_crash_loud.wav', 0.95);
    if (typeof FX !== 'undefined') FX.spawnExplosion(this.trackX, 475, 52);
  },

  playCrashVideo() {
    this.crashPhase = 'video';
    this.crashT = 8.0; // Max-fallback om videon inte kan laddas
    trainCrashVideoEl.muted = false;
    trainCrashVideoEl.volume = Math.min(1, 0.92 * (typeof SETTINGS !== 'undefined' ? SETTINGS.volume : 0.85));
    trainCrashVideoEl.src = 'gta_tåg.mp4';

    trainCrashVideoEl.onended = () => {
      this.videoEnded = true;
    };
    trainCrashVideoEl.onerror = () => {
      this.videoEnded = true;
    };
    trainCrashVideoEl.play().catch(() => {
      // Om ljuduppspelning blockeras, testa ljudlös fallback
      trainCrashVideoEl.muted = true;
      trainCrashVideoEl.play().catch(() => { this.videoEnded = true; });
    });
  },

  update(dt) {
    // Hantera kraschsekvens -> gta_tåg.mp4 -> Fail & minus liv
    if (this.crashed) {
      if (this.crashPhase === 'boom') {
        this.crashT -= dt;
        if (this.crashT <= 0) this.playCrashVideo();
      } else if (this.crashPhase === 'video') {
        this.crashT -= dt;
        if (this.videoEnded || this.crashT <= 0) {
          this.crashPhase = 'done';
          trainCrashVideoEl.pause();
          resolveMicrogame(false, 'KRASCH! DU BLEV PÅKÖRD AV X2000! 🚄💥');
        }
      }
      return;
    }

    this.elapsed += dt;

    // 1. Bilens fart (W/D = gasa, S/A/Space = bromsa, annars normal marschfart)
    if (this.gasHeld) {
      this.carSpeed = Math.min(480, this.carSpeed + 340 * dt);
    } else if (this.brakeHeld) {
      this.carSpeed = Math.max(0, this.carSpeed - 520 * dt);
    } else {
      // Håller normal landsvägsfart (~100 km/h) innan bommarna, rullar framåt
      const cruise = this.crossingActive ? 140 : 285;
      if (this.carSpeed > cruise) this.carSpeed = Math.max(cruise, this.carSpeed - 120 * dt);
      else this.carSpeed = Math.min(cruise, this.carSpeed + 140 * dt);
    }

    this.carDist += this.carSpeed * dt;

    // 2. Efter ca 5 sekunder (ca 5 sek kvar!): plankorsningen aktiveras & bommarna stängs!
    if (!this.crossingActive && (this.elapsed >= this.crossingTriggerAt || this.crossingDist - this.carDist <= 880)) {
      this.crossingActive = true;
      playMicroLoop('level_crossing.mp3', 0.85);
    }

    if (this.crossingActive) {
      this.lightPhase += dt * 9;
      this.gateAngle = Math.min(Math.PI / 2, this.gateAngle + dt * 0.85);

      // Klock-synth som backup om level_crossing.mp3 saknas
      if (!activeMicroAudio || activeMicroAudio.error) {
        this.bellSynthT -= dt;
        if (this.bellSynthT <= 0) {
          this.bellSynthT = 0.34;
          tone(1180, 'sine', 0.14, 0.08 * SETTINGS.volume, 1140);
        }
      }
    }

    // 3. Strax efter bommarna fällts (~7.4 sek) kommer X2000-tåget!
    if (!this.trainLaunched && this.elapsed >= this.trainTriggerAt) {
      this.trainLaunched = true;
      this.trainY = -580;
    }

    if (this.trainLaunched) {
      this.trainY += this.trainSpeed * dt;
      if (!this.hornPlayed && this.trainY > -240) {
        this.hornPlayed = true;
        playMicroOnce('train_horn.mp3', 0.9);
        tone(440, 'sawtooth', 0.35, 0.12 * SETTINGS.volume, 420);
        setTimeout(() => tone(349, 'sawtooth', 0.45, 0.12 * SETTINGS.volume, 335), 180);
      }
    }

    // 4. Kollisionskontroll på spåret
    const roadY = 475;
    const distToTrack = this.crossingDist - this.carDist; // 0 = bilen är mitt på spåret
    const carOnTrack = Math.abs(distToTrack) < 76;
    const trainFrontY = this.trainY + 540;
    const trainBackY = this.trainY;
    const trainOnRoad = this.trainLaunched && (trainFrontY > roadY - 34) && (trainBackY < roadY + 34);

    if (carOnTrack && trainOnRoad) {
      this.startTrainCrashSequence();
      return;
    }

    // 5. Vinst 1: Du hann säkert över på andra sidan av spåret!
    if (distToTrack < -140) {
      stopMicroAudio();
      playMicroOnce('ding-sound-effect_1.mp3', 0.9);
      resolveMicrogame(true, 'DU HANN ÖVER FÖRE X2000! 🚗💨');
      return;
    }

    // 6. Vinst 2: Du bromsade i tid och X2000 har passerat helt!
    if (this.trainLaunched && trainBackY > roadY + 60 && distToTrack >= 76) {
      stopMicroAudio();
      playMicroOnce('ding-sound-effect_1.mp3', 0.9);
      resolveMicrogame(true, 'SNYGGT STOPP! X2000 PASSERADE SÄKERT! 🛑🚄');
    }
  },

  drawSwedishCrossingSignal(ctx, sx, sy) {
    // Stolpe
    ctx.fillStyle = '#7f8c8d';
    ctx.fillRect(sx - 6, sy, 12, 165);

    // Svenskt rött/gult kryssmärke (Andreaskors)
    ctx.save();
    ctx.translate(sx, sy + 28);
    for (const ang of [Math.PI / 4, -Math.PI / 4]) {
      ctx.save();
      ctx.rotate(ang);
      ctx.fillStyle = '#ffeb3b';
      ctx.strokeStyle = '#d50000';
      ctx.lineWidth = 4;
      ctx.fillRect(-42, -9, 84, 18);
      ctx.strokeRect(-42, -9, 84, 18);
      ctx.restore();
    }
    ctx.restore();

    // Svart ljussignaltavla med 2 röda växelblinkande lampor nertill + 1 vit upptill
    ctx.fillStyle = '#111';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx, sy + 56);
    ctx.lineTo(sx + 34, sy + 114);
    ctx.lineTo(sx - 34, sy + 114);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const leftRedOn = Math.floor(this.lightPhase) % 2 === 0;
    // Vänster rött blinkljus
    ctx.fillStyle = leftRedOn ? '#ff1744' : '#4a0000';
    ctx.beginPath();
    ctx.arc(sx - 15, sy + 101, 10, 0, Math.PI * 2);
    ctx.fill();
    if (leftRedOn) {
      ctx.fillStyle = 'rgba(255, 23, 68, 0.38)';
      ctx.beginPath();
      ctx.arc(sx - 15, sy + 101, 24, 0, Math.PI * 2);
      ctx.fill();
    }

    // Höger rött blinkljus
    ctx.fillStyle = !leftRedOn ? '#ff1744' : '#4a0000';
    ctx.beginPath();
    ctx.arc(sx + 15, sy + 101, 10, 0, Math.PI * 2);
    ctx.fill();
    if (!leftRedOn) {
      ctx.fillStyle = 'rgba(255, 23, 68, 0.38)';
      ctx.beginPath();
      ctx.arc(sx + 15, sy + 101, 24, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  drawX2000Train(ctx, tx, topY) {
    const trainW = 68;
    const trainH = 540;
    const x = tx - trainW / 2;

    // Skugga
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.fillRect(x + 8, topY + 6, trainW, trainH);

    // SJ X2000 vagnkropp (silvergrå & mörkgrå med svart fönsterband)
    ctx.fillStyle = '#cfd8dc';
    ctx.strokeStyle = '#263238';
    ctx.lineWidth = 4;
    ctx.fillRect(x, topY, trainW, trainH - 55);
    ctx.strokeRect(x, topY, trainW, trainH - 55);

    // Mörkgrått tak & strömavtagare på drivenheten
    ctx.fillStyle = '#455a64';
    ctx.fillRect(x + 14, topY + 10, trainW - 28, trainH - 75);
    ctx.strokeStyle = '#ff9100';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 18, topY + 35, trainW - 36, 40);

    // Svarta sidofönsterband & SJ-rand
    ctx.fillStyle = '#111';
    ctx.fillRect(x + 4, topY + 20, 8, trainH - 95);
    ctx.fillRect(x + trainW - 12, topY + 20, 8, trainH - 95);

    // Aerodynamisk lutande X2000-nos längst fram!
    ctx.fillStyle = '#90a4ae';
    ctx.beginPath();
    ctx.moveTo(x, topY + trainH - 55);
    ctx.lineTo(x + trainW, topY + trainH - 55);
    ctx.lineTo(x + trainW - 14, topY + trainH);
    ctx.lineTo(x + 14, topY + trainH);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Svart frontruta + 3 strålkastare (svensk tågfront!)
    ctx.fillStyle = '#000';
    ctx.fillRect(x + 12, topY + trainH - 48, trainW - 24, 18);

    ctx.fillStyle = '#fff9c4';
    ctx.beginPath(); ctx.arc(tx, topY + trainH - 56, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 16, topY + trainH - 12, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + trainW - 16, topY + trainH - 12, 5, 0, Math.PI * 2); ctx.fill();
  },

  draw(ctx) {
    if (this.crashed && this.crashPhase === 'video') {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, W, H);
      if (trainCrashVideoEl.readyState >= 2 && trainCrashVideoEl.videoWidth > 0) {
        ctx.drawImage(trainCrashVideoEl, 0, 0, W, H);
      }
      return;
    }

    // Kameraposition: bilen ligger vid x = 320 tills den kör förbi korsningen
    const carScreenX = 320;
    const trackScreenX = carScreenX + (this.crossingDist - this.carDist);

    // Grönt svenskt landskap & rullande träd längs vägen
    ctx.fillStyle = '#2e7d32';
    ctx.fillRect(0, 0, W, H);

    ctx.font = '56px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < 6; i++) {
      const treeX = ((i * 260 - (this.carDist * 0.85)) % 1560 + 1560) % 1560 - 120;
      ctx.fillText('🌲', treeX, 345);
      ctx.fillText('🌲', treeX + 90, 610);
    }

    // Svenska avståndsmärken inför plankorsning (3-streck, 2-streck, 1-streck)
    [650, 430, 220].forEach((offset, idx) => {
      const signX = trackScreenX - offset;
      if (signX > -40 && signX < W + 40) {
        ctx.fillStyle = '#7f8c8d';
        ctx.fillRect(signX - 3, 355, 6, 65);
        ctx.fillStyle = '#ffeb3b';
        ctx.strokeStyle = '#d50000';
        ctx.lineWidth = 3;
        ctx.fillRect(signX - 12, 345, 24, 44);
        ctx.strokeRect(signX - 12, 345, 24, 44);
        ctx.fillStyle = '#d50000';
        const bars = 3 - idx;
        for (let b = 0; b < bars; b++) {
          ctx.fillRect(signX - 9, 351 + b * 12, 18, 5);
        }
      }
    });

    // Järnvägsbank, slipers & räls (när korsningen är inom synhåll)
    if (trackScreenX > -120 && trackScreenX < W + 120) {
      ctx.fillStyle = '#5d4037';
      ctx.fillRect(trackScreenX - 52, 0, 104, H);
      ctx.fillStyle = '#3e2723';
      for (let y = 0; y < H; y += 26) {
        ctx.fillRect(trackScreenX - 42, y, 84, 12);
      }
      ctx.fillStyle = '#cfd8dc';
      ctx.fillRect(trackScreenX - 26, 0, 7, H);
      ctx.fillRect(trackScreenX + 19, 0, 7, H);
    }

    // Asfaltväg & rullande mittlinjer
    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(0, 420, W, 110);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.setLineDash([32, 24]);
    ctx.lineDashOffset = this.carDist % 56;
    ctx.beginPath();
    ctx.moveTo(0, 475);
    ctx.lineTo(W, 475);
    ctx.stroke();
    ctx.setLineDash([]);

    if (trackScreenX > -150 && trackScreenX < W + 150) {
      // Vit stopplinje före spåret
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(trackScreenX - 95, 424, 12, 102);

      // Svensk ljussignal + röd/gul fällbom
      this.drawSwedishCrossingSignal(ctx, trackScreenX - 115, 245);

      ctx.save();
      ctx.translate(trackScreenX - 115, 405);
      ctx.rotate(this.gateAngle);
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#d50000' : '#ffeb3b';
        ctx.fillRect(-5, -i * 22 - 22, 10, 22);
      }
      ctx.restore();
    }

    // Spelarens bil
    ctx.save();
    ctx.translate(carScreenX, 475);
    ctx.fillStyle = '#2980b9';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 4;
    ctx.fillRect(-48, -24, 96, 48);
    ctx.strokeRect(-48, -24, 96, 48);
    ctx.fillStyle = '#85c1e9';
    ctx.fillRect(8, -18, 24, 36);
    if (this.brakeHeld) {
      ctx.fillStyle = '#ff1744';
      ctx.fillRect(-52, -20, 6, 12);
      ctx.fillRect(-52, 8, 6, 12);
    }
    ctx.restore();

    // Svenska X2000-tåget!
    if (this.trainLaunched && trackScreenX > -150 && trackScreenX < W + 150) {
      this.drawX2000Train(ctx, trackScreenX, this.trainY);
    }

    // Topp-HUD: Visar först landsvägskörning, sedan röd varning när bommarna går ner vid ~5 sek kvar!
    const metersLeft = Math.max(0, Math.round((this.crossingDist - this.carDist) / 6));
    ctx.fillStyle = 'rgba(0, 0, 0, 0.84)';
    ctx.strokeStyle = this.crossingActive ? '#ff1744' : '#00e5ff';
    ctx.lineWidth = 4;
    ctx.fillRect(180, 76, 620, 84);
    ctx.strokeRect(180, 76, 620, 84);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (!this.crossingActive) {
      ctx.fillStyle = '#00e5ff';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText(`🛣️ KÖR MOT PLANKORSNINGEN (${metersLeft} m kvar)`, 490, 105);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 17px sans-serif';
      ctx.fillText(`Fart: ${Math.round(this.carSpeed * 0.35)} km/h  |  Håll koll på signalerna längre fram!`, 490, 139);
    } else {
      ctx.fillStyle = '#ff5252';
      ctx.font = 'bold 27px sans-serif';
      ctx.fillText('🚨 BOMMARNA STÄNGS! BROMSA ELLER GASA ÖVER NU!', 490, 105);
      ctx.fillStyle = '#ffeb3b';
      ctx.font = 'bold 17px sans-serif';
      ctx.fillText(`Fart: ${Math.round(this.carSpeed * 0.35)} km/h  |  W/D = Gasa  •  S/A/Space = Bromsa`, 490, 139);
    }

    // Stora klickbara pedaler nere till vänster
    ctx.fillStyle = this.brakeHeld ? '#b71c1c' : '#e53935';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 4;
    ctx.fillRect(60, 575, 210, 95);
    ctx.strokeRect(60, 575, 210, 95);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('🛑 BROMSA', 165, 623);

    ctx.fillStyle = this.gasHeld ? '#1b5e20' : '#2ecc71';
    ctx.fillRect(300, 575, 210, 95);
    ctx.strokeRect(300, 575, 210, 95);
    ctx.fillStyle = '#000';
    ctx.fillText('⚡ GASA', 405, 623);
  },

  onMouseDown(x, y) {
    if (x >= 60 && x <= 270 && y >= 575 && y <= 670) {
      this.brakeHeld = true;
      this.gasHeld = false;
    } else if (x >= 300 && x <= 510 && y >= 575 && y <= 670) {
      this.gasHeld = true;
      this.brakeHeld = false;
    }
  },

  onMouseUp() {
    this.brakeHeld = false;
    this.gasHeld = false;
  }
};


// --- 90. STARTA BILEN, RATTA IN BILRADION & KÖR CHECKPOINT-RACE! ---
const gameCarRadioCheckpoint = {
  id: 'carRadioCheckpoint',
  noTimer: true, // Använder egen OutRun-style arkadklocka + Checkpoints!
  command: 'STARTA BILEN, STÄLL IN RADION & NÅ MÅL!',
  baseTime: 99,
  phase: 'ignition', // 'ignition' | 'radio' | 'race' | 'crashed'
  raceClock: 32.0,

  // Byt ut Steg 1 & 2-variablerna överst i gameCarRadioCheckpoint:
  carBrand: 'VOLVO',
  keysList: [], // [{ brand, works, tried }]
  selectedKeyIdx: -1,
  crankProgress: 0,
  cranking: false,
  engineStarted: false,
  handbrakeReleased: false,
  keyStatusMsg: '',
  targetFreq: 104.3,
  currentFreq: 92.0,
  radioLockedT: 0,

  start() {
    this.phase = 'ignition';
    this.raceClock = SETTINGS.difficulty === 'hard' ? 15.0 : (SETTINGS.difficulty === 'easy' ? 22.0 : 18.0);

    // Slumpa bilens märke + 3 nycklar (endast 1 matchar & funkar!)
    const brands = ['VOLVO', 'SAAB', 'KOENIGSEGG', 'SCANIA', 'TOYOTA'];
    const shuffled = [...brands].sort(() => Math.random() - 0.5);
    this.carBrand = shuffled[0];
    this.keysList = [
      { brand: shuffled[0], works: true,  tried: false },
      { brand: shuffled[1], works: false, tried: false },
      { brand: shuffled[2], works: false, tried: false }
    ].sort(() => Math.random() - 0.5);

    this.selectedKeyIdx = -1;
    this.crankProgress = 0;
    this.cranking = false;
    this.engineStarted = false;
    this.handbrakeReleased = false;
    this.keyStatusMsg = `Välj rätt nyckel (${this.carBrand}) & vrid om!`;

    const tenths = Math.floor(Math.random() * 190) + 885;
    this.targetFreq = +(tenths / 10).toFixed(1);
    this.currentFreq = +(this.targetFreq > 98 ? 90.2 : 105.6).toFixed(1);
    this.radioLockedT = 0;

    this.carX = 0; this.speed = 0; this.distance = 0;
    this.goalDist = SETTINGS.difficulty === 'hard' ? 3600 : 3000;
    this.checkpointStep = Math.round(this.goalDist / 3.2);
    this.nextCheckpoint = this.checkpointStep;
    this.checkpointBannerT = 0;
    this.roadCurve = 0; this.roadAnim = 0;
    this.traffic = []; this.spawnT = 0.5; this.keys = {};

    if (typeof jukeboxAudio !== 'undefined' && jukeboxAudio) jukeboxAudio.pause();

    this._kd = (e) => {
      this.keys[e.code] = true;
      if (this.phase === 'ignition' && e.code === 'Space' && this.selectedKeyIdx !== -1) this.cranking = true;
      if (this.phase === 'radio') {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.tuneRadio(-0.1);
        if (e.code === 'ArrowRight' || e.code === 'KeyD') this.tuneRadio(0.1);
      }
    };
    this._ku = (e) => {
      this.keys[e.code] = false;
      if (e.code === 'Space') this.cranking = false;
    };
    window.addEventListener('keydown', this._kd);
    window.addEventListener('keyup', this._ku);
  },

  cleanup() {
    stopMicroAudio();
    this.cranking = false;
    if (this._kd) window.removeEventListener('keydown', this._kd);
    if (this._ku) window.removeEventListener('keyup', this._ku);
    if (typeof startJukebox === 'function') startJukebox();
  },

  tuneRadio(delta) {
    if (this.phase !== 'radio') return;
    this.currentFreq = +Math.max(88.0, Math.min(108.0, this.currentFreq + delta)).toFixed(1);
    SFX.tick();
  },

  update(dt) {
    if (this.phase === 'crashed') return;

    // Gemensam arkadklocka under hela spelet!
    this.raceClock -= dt;
    if (this.raceClock <= 0) {
      this.raceClock = 0;
      stopMicroAudio();
      playMicroOnce('sad_trombone.mp3', 0.9);
      resolveMicrogame(false, 'TIME OVER! DU HANN INTE I MÅL! ⏱️');
      return;
    }

    // === STEG 1: PROVA NYCKLAR (1 FUNKAR, FEL NYCKEL = car-fail.mp3) ===
    if (this.phase === 'ignition') {
      if (this.cranking && !this.engineStarted && this.selectedKeyIdx !== -1) {
        const k = this.keysList[this.selectedKeyIdx];
        this.crankProgress = Math.min(100, this.crankProgress + 85 * dt);

        if (this.crankProgress >= 100) {
          this.cranking = false;
          k.tried = true;

          if (k.works) {
            this.engineStarted = true;
            this.keyStatusMsg = `✅ ${k.brand}-NYCKELN STARTADE BILEN!`;
            playMicroOnce('car-engine.mp3', 0.85);
          } else {
            this.crankProgress = 0;
            this.selectedKeyIdx = -1;
            playMicroOnce('car-fail.mp3', 0.92);
            this.keyStatusMsg = `❌ FEL MÄRKE (${k.brand}) — BILEN STARTAR INTE!`;

            if (this.keysList.every(item => item.tried)) {
              resolveMicrogame(false, 'INGEN NYCKEL STARTADE BILEN! 🔑💀');
              return;
            }
          }
        }
      } else if (!this.engineStarted) {
        this.crankProgress = Math.max(0, this.crankProgress - 45 * dt);
      }

      if (this.engineStarted && this.handbrakeReleased) {
        this.phase = 'radio';
        playMicroLoop('static.mp3', 0.72); // Brus spelas tills rätt kanal hittas!
      }
      return;
    }

    // === STEG 2: RATTA IN RÄTT FM-FREKVENS (STOPPAR static.mp3 VID TRÄFF) ===
    if (this.phase === 'radio') {
      const diff = Math.abs(this.currentFreq - this.targetFreq);
      if (diff <= 0.15) {
        this.radioLockedT += dt;
        if (this.radioLockedT >= 0.45) {
          stopMicroAudio(); // Stoppar static.mp3!
          this.phase = 'race';
          if (typeof CHORUS_TRACKS !== 'undefined' && CHORUS_TRACKS.length > 0) {
            const pick = CHORUS_TRACKS[Math.floor(Math.random() * CHORUS_TRACKS.length)];
            playMicroLoop(pick.file, 0.75, pick.chorusAt || 0);
          }
          playMicroOnce('go.mp3', 0.85);
        }
      } else {
        this.radioLockedT = 0;
      }
      return;
    }

    // === STEG 3: CHECKPOINT-RACE LÄNGS LANDSVÄGEN ===
    if (this.checkpointBannerT > 0) this.checkpointBannerT = Math.max(0, this.checkpointBannerT - dt);

    const gas   = this.keys['KeyW'] || this.keys['ArrowUp'];
    const brake = this.keys['KeyS'] || this.keys['ArrowDown'];
    const left  = this.keys['KeyA'] || this.keys['ArrowLeft'];
    const right = this.keys['KeyD'] || this.keys['ArrowRight'];

    if (gas) this.speed = Math.min(220, this.speed + 145 * dt);
    else if (brake) this.speed = Math.max(0, this.speed - 240 * dt);
    else this.speed = Math.max(45, this.speed - 55 * dt); // Rullar framåt

    const steerRate = 1.65 * (0.4 + this.speed / 220);
    if (left)  this.carX -= steerRate * dt;
    if (right) this.carX += steerRate * dt;

    // Kurva som drar bilen lätt åt sidan
    this.roadCurve = Math.sin(this.distance / 420) * 0.45;
    this.carX -= this.roadCurve * (this.speed / 260) * 0.45 * dt;

    // Utanför asfalten (grus) bromsar bilen ner rejält
    if (Math.abs(this.carX) > 1.05) {
      this.speed = Math.max(40, this.speed - 190 * dt);
      this.carX = Math.max(-1.35, Math.min(1.35, this.carX));
    }

    const forwardUnits = this.speed * 2.4 * dt;
    this.distance += forwardUnits;
    this.roadAnim += forwardUnits;

    // Checkpoints (+3.5 sek bonus på klockan!)
    if (this.distance >= this.nextCheckpoint && this.nextCheckpoint < this.goalDist) {
      this.raceClock += 3.5;
      this.checkpointBannerT = 1.3;
      this.nextCheckpoint += this.checkpointStep;
      playMicroOnce('ding-sound-effect_1.mp3', 0.9);
    }

    // Spawna mötande / långsammare bilar
    this.spawnT -= dt;
    if (this.spawnT <= 0 && this.distance < this.goalDist - 350) {
      this.spawnT = Math.max(0.55, 1.15 / getDiff().enemySpeed);
      const lanes = [-0.62, 0, 0.62];
      const lane = lanes[Math.floor(Math.random() * lanes.length)];
      this.traffic.push({
        lane,
        z: 1.0, // 1.0 = horisonten -> 0.0 = framme vid spelarens bil
        color: ['#e74c3c', '#3498db', '#f1c40f', '#9b59b6'][Math.floor(Math.random() * 4)]
      });
    }

    for (let i = this.traffic.length - 1; i >= 0; i--) {
      const t = this.traffic[i];
      t.z -= (0.42 + (this.speed / 220) * 0.65) * dt;

      // Kollision framme vid spelaren (z runt 0.08 - 0.18)
      if (t.z <= 0.16 && t.z >= 0.04 && Math.abs(t.lane - this.carX) < 0.34) {
        this.phase = 'crashed';
        stopMicroAudio();
        playMicroOnce('car_crash_loud.wav', 0.95);
        if (typeof FX !== 'undefined') FX.spawnExplosion(W / 2, H - 150, 40);
        resolveMicrogame(false, 'KROCK MITT PÅ LANDSVÄGEN! 💥');
        return;
      }

      if (t.z < -0.05) this.traffic.splice(i, 1);
    }

    // Mållinje!
    if (this.distance >= this.goalDist) {
      stopMicroAudio();
      playMicroOnce('win.mp3', 0.9);
      resolveMicrogame(true, `I MÅL MED ${this.raceClock.toFixed(1)}s KVAR! 🏁🎶`);
    }
  },

  drawClockHUD(ctx) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.82)';
    ctx.strokeStyle = this.raceClock <= 5 ? '#ff1744' : '#ffca28';
    ctx.lineWidth = 4;
    ctx.fillRect(W / 2 - 110, 74, 220, 66);
    ctx.strokeRect(W / 2 - 110, 74, 220, 66);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('⏱️ CHECKPOINT-TID', W / 2, 92);

    ctx.fillStyle = this.raceClock <= 5 ? '#ff5252' : '#39ff14';
    ctx.font = 'bold 32px monospace';
    ctx.fillText(`${this.raceClock.toFixed(1)}s`, W / 2, 121);
  },

  draw(ctx) {
    // Inuti draw(ctx), ersätt enbart if (this.phase === 'ignition') { ... return; }:
    if (this.phase === 'ignition') {
      ctx.fillStyle = '#141824'; ctx.fillRect(0, 0, W, H);
      this.drawClockHUD(ctx);

      ctx.fillStyle = '#1e272e'; ctx.strokeStyle = '#ffca28'; ctx.lineWidth = 6;
      ctx.fillRect(190, 155, 900, 500); ctx.strokeRect(190, 155, 900, 500);

      ctx.fillStyle = '#00e5ff'; ctx.font = 'bold 26px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(`🚗 BILMÄRKE: ${this.carBrand} — HITTA RÄTT NYCKEL & LOSSA HANDBROMS!`, W / 2, 195);

      ctx.fillStyle = this.keyStatusMsg.startsWith('❌') ? '#ff5252' : '#ffeb3b';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(this.keyStatusMsg, W / 2, 232);

      // 3 startnycklar upptill
      this.keysList.forEach((k, idx) => {
        const bx = 250 + idx * 270, by = 262;
        const selected = this.selectedKeyIdx === idx;
        ctx.fillStyle = k.tried && !k.works ? '#4a1c1c' : (selected ? '#2ecc71' : '#37474f');
        ctx.strokeStyle = selected ? '#ffffff' : '#ffca28';
        ctx.lineWidth = 4;
        ctx.fillRect(bx, by, 240, 74); ctx.strokeRect(bx, by, 240, 74);

        ctx.fillStyle = k.tried && !k.works ? '#ff8a80' : (selected ? '#000' : '#fff');
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText(`🔑 ${k.brand}`, bx + 120, by + 28);
        ctx.font = '14px sans-serif';
        ctx.fillText(k.tried && !k.works ? 'FUNKAR EJ' : (selected ? 'VALD (VRID OM!)' : 'Klicka för att välja'), bx + 120, by + 54);
      });

      // Tändningslås (vänster)
      const kx = 430, ky = 475;
      ctx.fillStyle = this.engineStarted ? '#2ecc71' : (this.selectedKeyIdx !== -1 ? '#f39c12' : '#37474f');
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(kx, ky, 82, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.save();
      ctx.translate(kx, ky);
      ctx.rotate((this.crankProgress / 100) * 1.1);
      ctx.fillStyle = '#111'; ctx.fillRect(-12, -48, 24, 96);
      ctx.restore();

      ctx.fillStyle = '#fff'; ctx.font = 'bold 18px sans-serif';
      ctx.fillText(
        this.engineStarted ? '✅ MOTORN IGÅNG!' : `HÅLL INNE TÄNDNING (${Math.round(this.crankProgress)}%)`,
        kx, ky + 115
      );

      // Handbroms (höger)
      const hx = 850, hy = 475;
      ctx.fillStyle = this.handbrakeReleased ? '#2ecc71' : '#e74c3c';
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 5;
      ctx.fillRect(hx - 115, hy - 75, 230, 150); ctx.strokeRect(hx - 115, hy - 75, 230, 150);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 22px sans-serif';
      ctx.fillText(this.handbrakeReleased ? '✅ BROMS LOSSAD' : '🅿️ HANDBROMS PÅ', hx, hy - 12);
      ctx.font = '16px sans-serif';
      ctx.fillText(this.handbrakeReleased ? 'Redo!' : '(Klicka för att lossa)', hx, hy + 24);
      return;
    }

    // === RITA STEG 2: BILRADIO — RATTA IN RÄTT FM-FREKVENS ===
    if (this.phase === 'radio') {
      ctx.fillStyle = '#10141d';
      ctx.fillRect(0, 0, W, H);
      this.drawClockHUD(ctx);

      // Bilstereo-chassi
      ctx.fillStyle = '#222831';
      ctx.strokeStyle = '#00e5ff';
      ctx.lineWidth = 6;
      ctx.fillRect(220, 170, 840, 450);
      ctx.strokeRect(220, 170, 840, 450);

      ctx.fillStyle = '#ffeb3b';
      ctx.font = 'bold 26px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`STEG 2 / 3: RATTA IN KANALEN ${this.targetFreq.toFixed(1)} MHz!`, W / 2, 215);

      // Digital FM-display
      const locked = Math.abs(this.currentFreq - this.targetFreq) <= 0.15;
      ctx.fillStyle = '#05080c';
      ctx.strokeStyle = locked ? '#39ff14' : '#555';
      ctx.lineWidth = 4;
      ctx.fillRect(340, 255, 600, 120);
      ctx.strokeRect(340, 255, 600, 120);

      ctx.fillStyle = locked ? '#39ff14' : '#ff9100';
      ctx.font = 'bold 58px monospace';
      ctx.fillText(`${this.currentFreq.toFixed(1)} MHz`, W / 2, 315);

      ctx.fillStyle = locked ? '#39ff14' : '#aaa';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText(locked ? '● STEREO LÅST — STARTAR LOPP...' : '○ BRUS / SÖKER SIGNAL...', W / 2, 355);

      // Frekvensskala (88.0 - 108.0)
      ctx.fillStyle = '#111';
      ctx.fillRect(310, 405, 660, 28);
      const targetPct = (this.targetFreq - 88.0) / 20.0;
      const currPct = (this.currentFreq - 88.0) / 20.0;
      ctx.fillStyle = '#39ff14';
      ctx.fillRect(310 + targetPct * 660 - 6, 400, 12, 38);
      ctx.fillStyle = '#ff1744';
      ctx.fillRect(310 + currPct * 660 - 4, 398, 8, 42);

      // Sök-knappar (< -0.1 MHz och +0.1 MHz >)
      ctx.fillStyle = '#00a8ff';
      ctx.fillRect(330, 475, 220, 88);
      ctx.fillRect(730, 475, 220, 88);
      ctx.fillStyle = '#000';
      ctx.font = 'bold 30px sans-serif';
      ctx.fillText('◀ -0.1 MHz', 440, 520);
      ctx.fillText('+0.1 MHz ▶', 840, 520);

      ctx.fillStyle = '#ddd';
      ctx.font = '18px sans-serif';
      ctx.fillText('Tips: Du kan även snurra på mushjulet eller använda A/D!', W / 2, 592);
      return;
    }

    // === RITA STEG 3: RETRO 3D-PERSPEKTIV LANDSVÄG (OUTRUN-STIL) ===
    // Himmel & berg
    ctx.fillStyle = '#1e3799';
    ctx.fillRect(0, 0, W, 330);
    ctx.fillStyle = '#f39c12';
    ctx.beginPath();
    ctx.arc(W / 2, 330, 110, Math.PI, 0);
    ctx.fill();

    // Gräsmark
    ctx.fillStyle = '#27ae60';
    ctx.fillRect(0, 330, W, H - 330);

    // Perspektiv-väg i skivor från horisonten (y=330) ner till y=720
    const slices = 36;
    for (let i = 0; i < slices; i++) {
      const p1 = i / slices;
      const p2 = (i + 1) / slices;
      const y1 = 330 + p1 * (H - 330);
      const y2 = 330 + p2 * (H - 330);

      const curveOff1 = Math.pow(1 - p1, 2) * this.roadCurve * 260;
      const curveOff2 = Math.pow(1 - p2, 2) * this.roadCurve * 260;
      const roadW1 = 120 + p1 * 760;
      const roadW2 = 120 + p2 * 760;

      const stripe = Math.floor((this.roadAnim * 0.05) + (1 - p1) * 14) % 2 === 0;

      // Röd/vita kantstenar
      ctx.fillStyle = stripe ? '#e74c3c' : '#ffffff';
      ctx.beginPath();
      ctx.moveTo(W / 2 + curveOff1 - roadW1 / 2 - 18 * p1, y1);
      ctx.lineTo(W / 2 + curveOff1 + roadW1 / 2 + 18 * p1, y1);
      ctx.lineTo(W / 2 + curveOff2 + roadW2 / 2 + 18 * p2, y2);
      ctx.lineTo(W / 2 + curveOff2 - roadW2 / 2 - 18 * p2, y2);
      ctx.closePath();
      ctx.fill();

      // Asfalt
      ctx.fillStyle = stripe ? '#34495e' : '#2c3e50';
      ctx.beginPath();
      ctx.moveTo(W / 2 + curveOff1 - roadW1 / 2, y1);
      ctx.lineTo(W / 2 + curveOff1 + roadW1 / 2, y1);
      ctx.lineTo(W / 2 + curveOff2 + roadW2 / 2, y2);
      ctx.lineTo(W / 2 + curveOff2 - roadW2 / 2, y2);
      ctx.closePath();
      ctx.fill();

      // Mittlinjer
      if (stripe) {
        ctx.fillStyle = '#ffeb3b';
        ctx.fillRect(W / 2 + (curveOff1 + curveOff2) / 2 - 4 * p2, y1, 8 * p2, y2 - y1 + 1);
      }
    }

    // Rita trafikbilar sorterade från horisonten framåt
    const sortedTraffic = [...this.traffic].sort((a, b) => b.z - a.z);
    for (const t of sortedTraffic) {
      const p = 1 - Math.max(0, Math.min(1, t.z));
      const ty = 335 + p * (H - 350);
      const curveOff = Math.pow(1 - p, 2) * this.roadCurve * 260;
      const roadW = 120 + p * 760;
      const tx = W / 2 + curveOff + t.lane * (roadW * 0.36);
      const scale = 0.22 + p * 0.95;

      ctx.save();
      ctx.translate(tx, ty);
      ctx.scale(scale, scale);
      ctx.fillStyle = t.color;
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 4;
      ctx.fillRect(-55, -36, 110, 48);
      ctx.strokeRect(-55, -36, 110, 48);
      ctx.fillStyle = '#111';
      ctx.fillRect(-38, -56, 76, 24);
      ctx.restore();
    }

    // Spelarens sportbil längst ner
    const px = W / 2 + this.carX * 310;
    const py = H - 78;
    ctx.fillStyle = '#ff1744';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 5;
    ctx.fillRect(px - 68, py - 34, 136, 52);
    ctx.strokeRect(px - 68, py - 34, 136, 52);
    ctx.fillStyle = '#00e5ff';
    ctx.fillRect(px - 46, py - 56, 92, 24);
    ctx.fillStyle = '#ffeb3b';
    ctx.fillRect(px - 58, py - 12, 22, 12);
    ctx.fillRect(px + 36, py - 12, 22, 12);

    // HUD: Arkadklocka + Hastighet + Framsteg till mål
    this.drawClockHUD(ctx);

    const pct = Math.min(1, this.distance / this.goalDist);
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(30, 74, 270, 66);
    ctx.fillStyle = '#00e5ff';
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`🏎️ ${Math.round(this.speed)} km/h`, 46, 97);
    ctx.fillStyle = '#ffeb3b';
    ctx.fillText(`🏁 MÅL: ${Math.round(pct * 100)}%`, 46, 123);

    if (this.checkpointBannerT > 0) {
      ctx.fillStyle = '#39ff14';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 6;
      ctx.font = 'bold 46px sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeText('CHECKPOINT! +3.5s ⏱️', W / 2, 220);
      ctx.fillText('CHECKPOINT! +3.5s ⏱️', W / 2, 220);
    }
  },

  onWheel(e) {
    if (this.phase === 'radio') {
      this.tuneRadio(e.deltaY < 0 ? 0.1 : -0.1);
    }
  },

  onMouseDown(x, y) {
    if (this.phase === 'ignition') {
      // Välj en av de 3 nycklarna
      for (let idx = 0; idx < this.keysList.length; idx++) {
        const bx = 250 + idx * 270, by = 262;
        if (x >= bx && x <= bx + 240 && y >= by && y <= by + 74 && !this.keysList[idx].tried && !this.engineStarted) {
          this.selectedKeyIdx = idx;
          this.crankProgress = 0;
          this.keyStatusMsg = `Nyckel vald (${this.keysList[idx].brand}) — håll inne tändningen!`;
          SFX.click();
          return;
        }
      }
      // Håll inne tändningslåset
      if (Math.hypot(x - 430, y - 475) <= 92 && !this.engineStarted) {
        if (this.selectedKeyIdx === -1) {
          playMicroOnce('windows_error.wav', 0.75);
          this.keyStatusMsg = '⚠️ Välj en av de 3 nycklarna först!';
        } else {
          this.cranking = true;
        }
        return;
      }
      // Lossa handbromsen
      if (x >= 735 && x <= 965 && y >= 400 && y <= 550 && !this.handbrakeReleased) {
        this.handbrakeReleased = true;
        SFX.click();
        return;
      }
    } else if (this.phase === 'radio') {
      if (x >= 330 && x <= 550 && y >= 475 && y <= 563) this.tuneRadio(-0.1);
      if (x >= 730 && x <= 950 && y >= 475 && y <= 563) this.tuneRadio(0.1);
    }
  },

  onMouseUp() {
    this.cranking = false;
  }
};


// --- 74. TÅGBYTE: ÖPPNA DÖRREN, SPRING TILL RÄTT VAGN & PLATS INNAN DÖRRARNA STÄNGS! ---
const gameTrainTransfer = {
  id: 'trainTransfer',
  noTimer: true, // Använder egen lotto-avgång & dörrstängnings-timer!
  command: 'Byt tåg innan dörrarna stängs!',
  baseTime: 99,
  phase: 'insideDoor', // 'insideDoor' | 'platform' | 'boarded' | 'missed'
  insideDoorOpen: 0,
  targetCar: 3,
  targetSeat: 42,
  cars: [],
  playerX: 160,
  camX: 0,
  keys: {},
  _kd: null, _ku: null,
  // Lotto-timer för avgång
  openTimeLeft: 3.0,
  closingActive: false,
  doorClosePct: 0, // 0 = helt öppen -> 1 = helt stängd
  beepTimer: 0,
  // Animation vid vinst/förlust
  trainDepartX: 0,
  failSoundsPlayed: false,

  playTrainHorn() {
    playMicroOnce('train_horn.mp3', 0.9);
    // Inbyggd tvåtonig tågtuta som alltid hörs även utan mp3-fil
    initAudio();
    if (!audioCtx) return;
    const v = 0.22 * (typeof SETTINGS !== 'undefined' ? SETTINGS.volume : 0.85);
    [311.1, 392.0].forEach(freq => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(v, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.75);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.75);
    });
  },

  playDoorBeep() {
    initAudio();
    if (!audioCtx) return;
    const v = 0.24 * (typeof SETTINGS !== 'undefined' ? SETTINGS.volume : 0.85);
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1480, audioCtx.currentTime);
    gain.gain.setValueAtTime(v, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.085);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.085);
  },

  start() {
    this.phase = 'insideDoor';
    this.insideDoorOpen = 0;
    this.playerX = 180;
    this.camX = 0;
    this.trainDepartX = 0;
    this.failSoundsPlayed = false;

    // Slumpa målvagn (1-5) och platsnummer (11-68)
    this.targetCar = 1 + Math.floor(Math.random() * 5);
    this.targetSeat = 11 + Math.floor(Math.random() * 58);

    // Bygg 5 vagnar längs perrongen med slumpade platsintervall
    this.cars = [];
    for (let c = 1; c <= 5; c++) {
      const carX = 280 + (c - 1) * 520;
      const seatStart = (c - 1) * 15 + 1;
      const seatEnd = c * 15;
      // Se till att rätt vagn visar just targetSeat på skylten!
      const displaySeat = c === this.targetCar
        ? this.targetSeat
        : seatStart + Math.floor(Math.random() * 14);

      this.cars.push({
        carNum: c,
        x: carX,
        w: 470,
        doorX: carX + 235,
        seatRange: `${seatStart}–${seatEnd}`,
        displaySeat
      });
    }

    // LOTTO: Slumpa hur lång tid dörrarna står öppna innan varningspipet startar!
    // Ibland snålt (1.8s), ibland gott om tid (4.4s)
    const dTime = getDiff().timeMult;
  const lottoRoll = Math.random();
  if (lottoRoll < 0.30) {
    this.openTimeLeft = (1.9 + Math.random() * 0.6) * dTime;
  } else if (lottoRoll < 0.75) {
    this.openTimeLeft = (2.8 + Math.random() * 0.9) * dTime;
  } else {
    this.openTimeLeft = (3.8 + Math.random() * 0.9) * dTime;
  }

    this.closingActive = false;
    this.doorClosePct = 0;
    this.beepTimer = 0;
    this.keys = {};

    this._kd = (e) => {
      this.keys[e.code] = true;
      // Snabb-kliv in i vagnen med W / Upp / Space när man står vid en dörr!
      if ((e.code === 'KeyW' || e.code === 'ArrowUp' || e.code === 'Space') && this.phase === 'platform') {
        this.tryBoardAtPlayer();
      }
    };
    this._ku = (e) => { this.keys[e.code] = false; };
    window.addEventListener('keydown', this._kd);
    window.addEventListener('keyup', this._ku);
  },

 cleanup() {
    this.keys = {};
    if (this._kd) window.removeEventListener('keydown', this._kd);
    if (this._ku) window.removeEventListener('keyup', this._ku);
  },
  openInsideDoor() {
    if (this.phase !== 'insideDoor') return;
    SFX.click();
    this.insideDoorOpen = 0.05;
  },

  triggerMissedTrain(reasonText) {
    if (this.phase === 'missed' || this.phase === 'boarded') return;
    this.phase = 'missed';
    this.doorClosePct = 1;
    this.trainDepartX = 0;

    // Förlusteffekt: tåget rullar iväg, därefter "bööööp" + "oooh"!
    setTimeout(() => {
      if (!this.failSoundsPlayed) {
        this.failSoundsPlayed = true;
        playMicroOnce('boooop.mp3', 0.95);
        setTimeout(() => playMicroOnce('crowd_ohh.mp3', 0.9), 320);
      }
    }, 350);

    resolveMicrogame(false, reasonText);
  },

  tryBoardAtPlayer() {
    if (this.phase !== 'platform' || this.doorClosePct >= 1) return;

    // Kolla vilken vagnsdörr spelaren står vid
    const nearCar = this.cars.find(c => Math.abs(this.playerX - c.doorX) <= 68);
    if (!nearCar) return;

    if (nearCar.carNum === this.targetCar) {
      this.phase = 'boarded';
      this.playTrainHorn();
      resolveMicrogame(true, `OMBORD! VAGN ${this.targetCar}, PLATS ${this.targetSeat}! 🚆`);
    } else {
      playMicroOnce('windows_error.wav', 0.9);
      this.triggerMissedTrain(`FEL VAGN! DU SKULLE TILL VAGN ${this.targetCar}!`);
    }
  },

  update(dt) {
    // FAS 1: Dörrarna inne på första tåget öppnas efter klick på "ÖPPNA"
    if (this.phase === 'insideDoor') {
      if (this.insideDoorOpen > 0) {
        this.insideDoorOpen = Math.min(1, this.insideDoorOpen + dt * 3.2);
        if (this.insideDoorOpen >= 1) {
          this.phase = 'platform';
        }
      }
      return;
    }

    // Vid förlust: tåget rullar iväg åt höger ut ur stationen!
    if (this.phase === 'missed') {
      this.trainDepartX += 680 * dt;
      return;
    }

    if (this.phase !== 'platform') return;

    // Spelaren springer längs perrongen (A/D eller Piltangenter eller mus-håll)
    const left = this.keys['KeyA'] || this.keys['ArrowLeft'];
    const right = this.keys['KeyD'] || this.keys['ArrowRight'] || this.keys['MouseRight'];
    const runSpeed = 520;

    if (left) this.playerX = Math.max(120, this.playerX - runSpeed * dt);
    if (right) this.playerX = Math.min(2720, this.playerX + runSpeed * dt);

    // Kamera följer spelaren längs perrongen
    this.camX = Math.max(0, Math.min(1680, this.playerX - 360));

    // Lotto-nedräkning innan dörrarna börjar stängas
    if (!this.closingActive) {
      this.openTimeLeft -= dt;
      if (this.openTimeLeft <= 0) {
        this.closingActive = true;
        this.beepTimer = 0;
      }
    } else {
      // Varnings-"pip-pip-pip-pip-pip" medan dörrarna stängs!
      this.beepTimer -= dt;
      if (this.beepTimer <= 0) {
        this.beepTimer = 0.21;
        this.playDoorBeep();
      }

      this.doorClosePct = Math.min(1, this.doorClosePct + dt * 0.78);
      if (this.doorClosePct >= 1) {
        this.triggerMissedTrain('DÖRRARNA STÄNGDES! TÅGET ÅKTE!');
      }
    }
  },

  draw(ctx) {
    // === FAS 1: INNE PÅ FÖRSTA TÅGET (TRYCK PÅ ÖPPNA-KNAPPEN!) ===
    if (this.phase === 'insideDoor') {
      ctx.fillStyle = '#1e272e';
      ctx.fillRect(0, 0, W, H);

      // Tågvägg
      ctx.fillStyle = '#37474f';
      ctx.fillRect(140, 90, W - 280, H - 140);

      // Perrongen som syns när dörrbladen glider isär
      ctx.fillStyle = '#81d4fa';
      ctx.fillRect(430, 150, 420, 460);
      ctx.fillStyle = '#7f8c8d';
      ctx.fillRect(430, 500, 420, 110);
      ctx.fillStyle = '#111';
      ctx.font = 'bold 26px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('SPÅR 2 — NÄSTA TÅG VÄNTAR!', W / 2, 340);

      // Dubbeldörrar som glider isär
      const slide = this.insideDoorOpen * 195;
      ctx.fillStyle = '#b0bec5';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 5;
      ctx.fillRect(430 - slide, 150, 210, 460);
      ctx.strokeRect(430 - slide, 150, 210, 460);
      ctx.fillRect(640 + slide, 150, 210, 460);
      ctx.strokeRect(640 + slide, 150, 210, 460);

      // Dörrfönster
      ctx.fillStyle = '#263238';
      ctx.fillRect(475 - slide, 200, 120, 180);
      ctx.fillRect(685 + slide, 200, 120, 180);

      // Skylt över dörren
      ctx.fillStyle = '#000';
      ctx.fillRect(W / 2 - 260, 92, 520, 48);
      ctx.fillStyle = '#ffeb3b';
      ctx.font = '32px Bangers';
      ctx.fillText('TRYCK PÅ DÖRRKNAPPEN FÖR ATT GÅ AV!', W / 2, 118);

      // Knappsats till höger om dörren: GRÖN "ÖPPNA" & RÖD "STÄNG" (FÄLLA!)
      ctx.fillStyle = '#212121';
      ctx.strokeStyle = '#ffca28';
      ctx.lineWidth = 4;
      ctx.fillRect(910, 250, 180, 240);
      ctx.strokeRect(910, 250, 180, 240);

      // Grön ÖPPNA-knapp
      ctx.fillStyle = '#2ecc71';
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(1000, 315, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#000';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText('ÖPPNA', 1000, 316);

      // Röd STÄNG-knapp (Fälla!)
      ctx.fillStyle = '#e74c3c';
      ctx.beginPath();
      ctx.arc(1000, 425, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.fillText('STÄNG', 1000, 426);
      return;
    }

    // === FAS 2: PÅ TÅGSTATIONEN — HITTA RÄTT VAGN & PLATS! ===
    ctx.fillStyle = '#1a2530';
    ctx.fillRect(0, 0, W, H);

    // Stationsskylt högst upp (fast i skärmen så man alltid ser Vagn & Plats)
    ctx.fillStyle = '#0a192f';
    ctx.strokeStyle = '#ffca28';
    ctx.lineWidth = 4;
    ctx.fillRect(W / 2 - 390, 74, 780, 76);
    ctx.strokeRect(W / 2 - 390, 74, 780, 76);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('DIN BILJETT:', W / 2 - 220, 112);

    ctx.fillStyle = '#39ff14';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(`VAGN ${this.targetCar}  •  PLATS ${this.targetSeat}`, W / 2 + 85, 113);

    // Varningsindikator när pip-pip-pip-pip-pip startat
    if (this.closingActive && this.phase === 'platform') {
      const blink = Math.floor(performance.now() / 100) % 2 === 0;
      ctx.fillStyle = blink ? '#ff1744' : '#ff9100';
      ctx.fillRect(W / 2 - 270, 158, 540, 38);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('⚠️ PIP-PIP-PIP-PIP-PIP! DÖRRARNA STÄNGS!!', W / 2, 178);
    }

    ctx.save();
    ctx.translate(-this.camX, 0);

    // Perronggolv & gul säkerhetslinje
    ctx.fillStyle = '#546e7a';
    ctx.fillRect(0, 505, 3100, 215);
    ctx.fillStyle = '#ffeb3b';
    ctx.fillRect(0, 505, 3100, 12);

    // Tåget (rullar iväg åt höger med this.trainDepartX om man missar det!)
    ctx.save();
    ctx.translate(this.trainDepartX, 0);

    for (const car of this.cars) {
      const isRightCar = car.carNum === this.targetCar;

      // Vagnkropp (modern nordisk snabbtågsdesign)
      ctx.fillStyle = '#eceff1';
      ctx.strokeStyle = '#263238';
      ctx.lineWidth = 5;
      ctx.fillRect(car.x, 225, car.w, 275);
      ctx.strokeRect(car.x, 225, car.w, 275);

      // Röd/blå dekorrand längs tåget
      ctx.fillStyle = '#c62828';
      ctx.fillRect(car.x + 3, 395, car.w - 6, 26);

      const pal = typeof TIME_OF_DAY !== 'undefined' ? TIME_OF_DAY.getSkyPalette() : { lightsOn: false };

      // Fönster på vagnen (varmt upplysta på kvällen/natten!)
      ctx.fillStyle = pal.lightsOn ? '#ffe082' : '#263238';
      ctx.fillRect(car.x + 28, 265, 130, 95);
      ctx.fillRect(car.x + 312, 265, 130, 95);

      // Digital destinations- & vagnsskylt bredvid dörren
      ctx.fillStyle = '#000';
      ctx.fillRect(car.x + 30, 430, 145, 52);
      ctx.fillStyle = '#ffca28';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`VAGN ${car.carNum}`, car.x + 102, 447);
      ctx.fillStyle = '#39ff14';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(`Plats ${car.seatRange}`, car.x + 102, 468);

      // Dörröppning i mitten av vagnen (x + 185 till x + 285)
      const dx = car.x + 185;
      const dw = 100;
      ctx.fillStyle = '#111';
      ctx.fillRect(dx, 255, dw, 240);

      // Dörrblad som stängs baserat på this.doorClosePct (0 -> 1)
      const leafW = (dw / 2) * this.doorClosePct;
      if (leafW > 0) {
        ctx.fillStyle = '#90a4ae';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 3;
        ctx.fillRect(dx, 255, leafW, 240);
        ctx.strokeRect(dx, 255, leafW, 240);
        ctx.fillRect(dx + dw - leafW, 255, leafW, 240);
        ctx.strokeRect(dx + dw - leafW, 255, leafW, 240);
      }

      // Grön/röd dörrlampa ovanför dörren
      ctx.fillStyle = this.closingActive ? '#ff1744' : '#39ff14';
      ctx.beginPath();
      ctx.arc(car.doorX, 240, 9, 0, Math.PI * 2);
      ctx.fill();

      // Visa "KLIV IN!"-skylt när spelaren står vid vagnen och dörrarna inte är stängda
      if (this.phase === 'platform' && this.doorClosePct < 1 && Math.abs(this.playerX - car.doorX) <= 68) {
        ctx.fillStyle = isRightCar ? '#2ecc71' : '#ffca28';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 4;
        ctx.fillRect(car.doorX - 85, 195, 170, 42);
        ctx.strokeRect(car.doorX - 85, 195, 170, 42);
        ctx.fillStyle = '#000';
        ctx.font = 'bold 18px sans-serif';
        ctx.fillText('⬆️ KLIV OMBORD!', car.doorX, 217);
      }
    }
    ctx.restore();

    // Spelaren på perrongen (om inte redan ombord)
    if (this.phase !== 'boarded') {
      ctx.font = '74px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.phase === 'missed' ? '😱' : '🏃‍♂️', this.playerX, 468);
    }

    ctx.restore();

    // Kontrollhjälp längst ner
    ctx.fillStyle = '#ffeb3b';
    ctx.font = '24px Bangers';
    ctx.textAlign = 'center';
    ctx.fillText('D / PIL HÖGER (ELLER HÅLL MUS) = SPRING  |  W / UPP / SPACE / KLICKA DÖRR = KLIV OMBORD!', W / 2, H - 24);
  },

  onMouseDown(x, y) {
    if (this.phase === 'insideDoor') {
      // Grön ÖPPNA-knapp
      if (Math.hypot(x - 1000, y - 315) <= 46) {
        this.openInsideDoor();
        return;
      }
      // Röd STÄNG-knapp (Fälla!)
      if (Math.hypot(x - 1000, y - 425) <= 46) {
        playMicroOnce('windows_error.wav', 0.9);
        resolveMicrogame(false, 'DU TRYCKTE STÄNG ISTÄLLET FÖR ÖPPNA!');
        return;
      }
    } else if (this.phase === 'platform') {
      // Klicka på en dörr för att kliva ombord, annars spring åt höger!
      const worldX = x + this.camX;
      const clickedCar = this.cars.find(c => Math.abs(worldX - c.doorX) <= 65 && y >= 230 && y <= 500);
      if (clickedCar && Math.abs(this.playerX - clickedCar.doorX) <= 85) {
        this.tryBoardAtPlayer();
      } else {
        this.keys['MouseRight'] = true;
      }
    }
  },

  onMouseUp() {
    this.keys['MouseRight'] = false;
  }
};


// --- 37. FICKPARKERING (WASD, KROCK = KROCKAD BIL + FAIL!) ---
const gameParking = {
  id: 'parking',
  command: 'FICKPARKERA BILEN (WASD)!',
  baseTime: 13.0,
  car: { x: 260, y: 240, ang: 0, speed: 0 },
  crashed: false,
  keys: {},
  parkedTime: 0,
  _kd: null, _ku: null,

  obstacles: [
    { x: 180, y: 460, w: 220, h: 100, color: '#3498db' },
    { x: 760, y: 460, w: 220, h: 100, color: '#9b59b6' }
  ],
  zone: { x: 430, y: 455, w: 300, h: 115 },

  start() {
    this.car = { x: 240, y: 240, ang: 0, speed: 0 };
    this.crashed = false;
    this.keys = {};
    this.parkedTime = 0;
    this._kd = (e) => { this.keys[e.code] = true; };
    this._ku = (e) => { this.keys[e.code] = false; };
    window.addEventListener('keydown', this._kd);
    window.addEventListener('keyup', this._ku);
  },

  cleanup() {
    if (this._kd) window.removeEventListener('keydown', this._kd);
    if (this._ku) window.removeEventListener('keyup', this._ku);
  },

  update(dt) {
    if (this.crashed) return;
    const c = this.car;
    const up = this.keys['KeyW'] || this.keys['ArrowUp'];
    const down = this.keys['KeyS'] || this.keys['ArrowDown'];
    const left = this.keys['KeyA'] || this.keys['ArrowLeft'];
    const right = this.keys['KeyD'] || this.keys['ArrowRight'];

    if (up) c.speed += 280 * dt;
    else if (down) c.speed -= 240 * dt;
    else c.speed *= Math.pow(0.08, dt);

    c.speed = Math.max(-160, Math.min(220, c.speed));

    if (Math.abs(c.speed) > 8) {
      const dir = c.speed >= 0 ? 1 : -1;
      if (left) c.ang -= 2.3 * dt * dir;
      if (right) c.ang += 2.3 * dt * dir;
    }

    c.x += Math.cos(c.ang) * c.speed * dt;
    c.y += Math.sin(c.ang) * c.speed * dt;

    if (c.x < 55 || c.x > W - 55 || c.y < 115 || c.y > 575) {
      this.crashed = true;
      playMicroOnce('car_crash_loud.wav', 0.9);
      resolveMicrogame(false, 'DU KROCKADE MED TROTTOAREN!');
      return;
    }

    for (const o of this.obstacles) {
      if (c.x + 48 > o.x && c.x - 48 < o.x + o.w && c.y + 26 > o.y && c.y - 26 < o.y + o.h) {
        this.crashed = true;
        playMicroOnce('car_crash_loud.wav', 0.95);
        resolveMicrogame(false, 'KROCK! FÖRSÄKRINGSÄRENDE!');
        return;
      }
    }

    const z = this.zone;
    const inZone = (c.x - 50 >= z.x && c.x + 50 <= z.x + z.w && c.y - 26 >= z.y && c.y + 26 <= z.y + z.h);
    const straight = Math.abs(Math.sin(c.ang)) < 0.25;
    if (inZone && straight && Math.abs(c.speed) < 35) {
      this.parkedTime += dt;
      if (this.parkedTime >= 0.45) {
        playMicroOnce('yay.mp3', 0.85);
        resolveMicrogame(true, 'PERFEKT FICKPARKERING!');
      }
    } else {
      this.parkedTime = 0;
    }
  },

  draw(ctx) {
    ctx.fillStyle = '#2c3e50'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#7f8c8d'; ctx.fillRect(0, 600, W, 120);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.setLineDash([28, 22]);
    ctx.beginPath(); ctx.moveTo(0, 360); ctx.lineTo(W, 360); ctx.stroke();
    ctx.setLineDash([]);

    const z = this.zone;
    ctx.fillStyle = this.parkedTime > 0 ? 'rgba(46, 204, 113, 0.45)' : 'rgba(255, 235, 59, 0.2)';
    ctx.strokeStyle = '#39ff14'; ctx.lineWidth = 5;
    ctx.fillRect(z.x, z.y, z.w, z.h); ctx.strokeRect(z.x, z.y, z.w, z.h);
    ctx.fillStyle = '#39ff14'; ctx.font = '32px Bangers'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('P — PARKERA HÄR', z.x + z.w / 2, z.y + z.h / 2);

    for (const o of this.obstacles) {
      ctx.fillStyle = o.color; ctx.strokeStyle = '#000'; ctx.lineWidth = 5;
      ctx.fillRect(o.x, o.y, o.w, o.h); ctx.strokeRect(o.x, o.y, o.w, o.h);
      ctx.fillStyle = '#111'; ctx.fillRect(o.x + 35, o.y + 12, 130, 76);
    }

    // Spelarens bil (bucklig, krossad ruta & rök vid krock!)
    const c = this.car;
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.ang + (this.crashed ? 0.18 : 0));

    if (this.crashed) {
      // Bucklig, intryckt kaross
      ctx.fillStyle = '#922b21';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-54, -28);
      ctx.lineTo(28, -28);
      ctx.lineTo(42, -14);
      ctx.lineTo(34, 0);
      ctx.lineTo(44, 16);
      ctx.lineTo(26, 28);
      ctx.lineTo(-54, 28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Sprucken vindruta + sneda hjul + eld/rök
      ctx.fillStyle = '#2c3e50';
      ctx.fillRect(6, -18, 22, 36);
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(8, -16); ctx.lineTo(25, 12);
      ctx.moveTo(24, -14); ctx.lineTo(10, 14);
      ctx.stroke();

      ctx.font = '48px sans-serif';
      ctx.fillText('💥💨', 38, -22);
    } else {
      ctx.fillStyle = '#e74c3c'; ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
      ctx.fillRect(-54, -28, 108, 56); ctx.strokeRect(-54, -28, 108, 56);
      ctx.fillStyle = '#85c1e9'; ctx.fillRect(10, -20, 26, 40);
      ctx.fillStyle = '#ffeb3b'; ctx.fillRect(48, -22, 6, 12); ctx.fillRect(48, 10, 6, 12);
    }
    ctx.restore();

    ctx.fillStyle = '#ffeb3b'; ctx.font = '28px Bangers'; ctx.textAlign = 'center';
    ctx.fillText('W/S = GAS/BACK  |  A/D = STYR  |  KROCK = FAIL!', W / 2, 100);
  }
};

// --- 41. USB-DOSA / RATT: NÖDBROMS FRAMFÖR BOWSER! ---
const gameUsbBrake = {
  id: 'usbBrake',
  requiresGamepad: true,
  command: '🎮 NÖDBROMSA I GRÖNA ZONEN!',
  baseTime: 5.5,
  carX: 120,
  stopped: false,

  start() {
    if (!hasGamepad) { return; }
    this.carX = 120;
    this.stopped = false;
  },

  update(dt) {
    if (!hasGamepad || this.stopped) return;
    this.carX += (360 * speedMult) * dt;
    if (this.carX >= 960) {
      this.stopped = true;
      playMicroOnce('bowser_roar.mp3', 0.85);
      resolveMicrogame(false, 'DU KÖRDE RAKT IN I BOWSER!');
    }
  },

  draw(ctx) {
    ctx.fillStyle = '#222f3e'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#576574'; ctx.fillRect(0, 380, W, 140);

    // Grön bromszon
    ctx.fillStyle = 'rgba(46, 204, 113, 0.5)';
    ctx.fillRect(670, 380, 210, 140);
    ctx.strokeStyle = '#39ff14'; ctx.lineWidth = 5;
    ctx.strokeRect(670, 380, 210, 140);

    // Bowser vid väggen
    drawBowser(ctx, 1050, 420, 160);

    // Bilen
    ctx.fillStyle = '#e74c3c'; ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
    ctx.fillRect(this.carX - 55, 420, 110, 54); ctx.strokeRect(this.carX - 55, 420, 110, 54);

    ctx.fillStyle = '#ffeb3b'; ctx.font = '38px Bangers'; ctx.textAlign = 'center';
    ctx.fillText('🎮 TRYCK VALFRI KNAPP / BROMSPEDAL PÅ DOSAN I GRÖNT!', W / 2, 160);
  },

  onGamepadButton() {
    if (this.stopped) return;
    this.stopped = true;
    SFX.click();
    if (this.carX >= 670 && this.carX <= 880) {
      playMicroOnce('win.mp3', 0.85);
      resolveMicrogame(true, 'SNYGG NÖDBROMS!');
    } else {
      resolveMicrogame(false, 'BROMSADE FÖR TIDIGT!');
    }
  }
};
/* === NYTT MIKROSPEL: 2D TOP-DOWN RACING — "BLI INTE SIST!" (topDownElimination) === */
const gameTopDownElimination = {
  id: 'topDownElimination',
  noTimer: true, // Egen 2-varvs race-loop!
  command: 'BLI INTE SIST! (2 VARV)',
  baseTime: 99,
  totalLaps: 2,
  cars: [],
  oils: [],
  tires: [],
  spikes: [],
  waypoints: [],
  keys: {},
  _kd: null,
  _ku: null,
  camX: W / 2,
  camY: H / 2,
  raceOver: false,

  // Banan är en oval/slingrig arena med asfalt, gruszon & genväg
  trackOuter: { x: 110, y: 120, w: 1060, h: 490 },
  trackInner: { x: 310, y: 270, w: 660, h: 190 },

  start() {
    this.raceOver = false;
    this.keys = {};
    this.camX = W / 2;
    this.camY = H / 2;

    const diffId = (typeof SETTINGS !== 'undefined' && SETTINGS.difficulty) ? SETTINGS.difficulty : 'medium';
    const aiBase = diffId === 'hard' ? 255 : (diffId === 'easy' ? 195 : 225);

    // Waypoints moturs runt banan
    this.waypoints = [
      { x: 960, y: 535 },
      { x: 1085, y: 365 },
      { x: 960, y: 195 },
      { x: 640, y: 185 },
      { x: 310, y: 195 },
      { x: 195, y: 365 },
      { x: 310, y: 535 },
      { x: 640, y: 545 }
    ];

    // 4 bilar på startlinjen (nere i mitten, riktning åt höger)
    this.cars = [
      {
        id: 0, name: 'DU', isPlayer: true, color: '#39ff14',
        x: 560, y: 525, angle: 0, speed: 0,
        spinT: 0, slowT: 0, lap: 1, nextWp: 0, progress: 0,
        oilStuckT: 0, resetHoldT: 0,
        hp: 100, maxHp: 100, invulnT: 0, wreckT: 0
      },
      {
        id: 1, name: 'AI-RÖD', isPlayer: false, color: '#ff1744',
        x: 590, y: 560, angle: 0, speed: 0, baseMaxSpd: aiBase + 14, maxSpd: aiBase + 14,
        spinT: 0, slowT: 0, lap: 1, nextWp: 0, progress: 0.02,
        oilStuckT: 0, hp: 100, maxHp: 100, invulnT: 0, wreckT: 0
      },
      {
        id: 2, name: 'AI-BLÅ', isPlayer: false, color: '#00e5ff',
        x: 620, y: 520, angle: 0, speed: 0, baseMaxSpd: aiBase + 4, maxSpd: aiBase + 4,
        spinT: 0, slowT: 0, lap: 1, nextWp: 0, progress: 0.04,
        oilStuckT: 0, hp: 100, maxHp: 100, invulnT: 0, wreckT: 0
      },
      {
        id: 3, name: 'AI-GUL', isPlayer: false, color: '#ffca28',
        x: 650, y: 565, angle: 0, speed: 0, baseMaxSpd: aiBase - 8, maxSpd: aiBase - 8,
        spinT: 0, slowT: 0, lap: 1, nextWp: 0, progress: 0.06,
        oilStuckT: 0, hp: 100, maxHp: 100, invulnT: 0, wreckT: 0
      }
    ];

    // Dynamiskt antal fällor beroende på svårighetsgrad
    this.oils = [
      { x: 840, y: 545, r: 28 },
      { x: 470, y: 195, r: 28 }
    ];
    if (diffId !== 'easy') {
      this.oils.push({ x: 1085, y: 295, r: 26 });
      this.oils.push({ x: 205, y: 425, r: 25 });
    }
    if (diffId === 'hard') {
      this.oils.push({ x: 740, y: 185, r: 27 });
      this.oils.push({ x: 380, y: 535, r: 26 });
    }

    // Däcktravar (studsar tillbaka bilen + ger skada vid krock)
    this.tires = [
      { x: 640, y: 365, r: 26 } // Mitt i genvägen
    ];
    if (diffId !== 'easy') {
      this.tires.push({ x: 350, y: 295, r: 22 });
      this.tires.push({ x: 930, y: 435, r: 22 });
    }
    if (diffId === 'hard') {
      this.tires.push({ x: 930, y: 260, r: 22 });
      this.tires.push({ x: 360, y: 445, r: 22 });
    }

    // Spikmattor (saktar ner + ger lite skada — endast på Mellan & Svår)
    this.spikes = [];
    if (diffId === 'medium') {
      this.spikes.push({ x: 640, y: 185, w: 68, h: 20 });
    } else if (diffId === 'hard') {
      this.spikes.push({ x: 640, y: 185, w: 74, h: 22 });
      this.spikes.push({ x: 1085, y: 425, w: 22, h: 74 });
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
    playMicroOnce('go.mp3', 0.85);
  },

  cleanup() {
    if (this._kd) window.removeEventListener('keydown', this._kd);
    if (this._ku) window.removeEventListener('keyup', this._ku);
  },

  isOnGravel(x, y) {
    const o = this.trackOuter;
    const inn = this.trackInner;
    const outside = x < o.x + 25 || x > o.x + o.w - 25 || y < o.y + 25 || y > o.y + o.h - 25;
    const inShortcut = x > inn.x && x < inn.x + inn.w && y > inn.y && y < inn.y + inn.h;
    return outside || inShortcut;
  },

  getRankings() {
    return [...this.cars].sort((a, b) => b.progress - a.progress);
  },

  respawnCar(c) {
    const wp = this.waypoints[c.nextWp];
    c.x = wp.x + (Math.random() - 0.5) * 35;
    c.y = wp.y + (Math.random() - 0.5) * 35;
    c.speed = 0;
    c.spinT = 0;
    c.slowT = 0;
    c.hp = c.maxHp;
    c.wreckT = 0;
    c.invulnT = 1.4; // Kort odödlighet så den inte krockar direkt vid respawn
    if (c.isPlayer) {
      c.oilStuckT = 0;
      c.resetHoldT = 0;
    }
  },

  update(dt) {
    if (this.raceOver) return;

    const pCar = this.cars[0];
    const ranking = this.getRankings();
    const leader = ranking[0];

    // Uppdatera kameran mjukt mot ledaren
    const targetCamX = leader.x * 0.45 + pCar.x * 0.55;
    const targetCamY = leader.y * 0.45 + pCar.y * 0.55;
    this.camX += (targetCamX - this.camX) * Math.min(1, dt * 3.5);
    this.camY += (targetCamY - this.camY) * Math.min(1, dt * 3.5);

    for (const c of this.cars) {
      if (c.invulnT > 0) c.invulnT = Math.max(0, c.invulnT - dt);
      if (c.slowT > 0) c.slowT = Math.max(0, c.slowT - dt);

      // Om en CPU-bil har havererat -> vänta 2.2 sek och respawna automatiskt!
      if (c.wreckT > 0) {
        c.wreckT -= dt;
        c.speed *= Math.pow(0.1, dt);
        if (c.wreckT <= 0 && !c.isPlayer) {
          this.respawnCar(c);
        }
        continue;
      }

      const slowFactor = c.slowT > 0 ? 0.52 : 1.0;

      if (c.spinT > 0) {
        c.spinT -= dt;
        c.angle += dt * 11;
        c.speed *= Math.pow(0.25, dt);
      } else if (c.isPlayer) {
        const up = this.keys['KeyW'] || this.keys['ArrowUp'];
        const down = this.keys['KeyS'] || this.keys['ArrowDown'];
        const left = this.keys['KeyA'] || this.keys['ArrowLeft'];
        const right = this.keys['KeyD'] || this.keys['ArrowRight'];

        const maxSpd = (this.isOnGravel(c.x, c.y) ? 185 : 295) * slowFactor;
        if (up) c.speed = Math.min(maxSpd, c.speed + 360 * dt);
        else if (down) c.speed = Math.max(-130, c.speed - 320 * dt);
        else c.speed *= Math.pow(0.22, dt);

        const steerDir = c.speed >= 0 ? 1 : -1;
        if (Math.abs(c.speed) > 15) {
          if (left) c.angle -= 3.6 * dt * steerDir;
          if (right) c.angle += 3.6 * dt * steerDir;
        }
      } else {
        // Dynamisk svårighetsgrad (rubberbanding) mot spelaren
        const progDiff = pCar.progress - c.progress;
        const dynamicBoost = Math.max(-28, Math.min(34, progDiff * 14));
        c.maxSpd = Math.max(150, c.baseMaxSpd + dynamicBoost);

        // AI-styrning mot nästa waypoint
        const wp = this.waypoints[c.nextWp];
        const targetAng = Math.atan2(wp.y - c.y, wp.x - c.x);
        let diff = targetAng - c.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        c.angle += Math.max(-3.4 * dt, Math.min(3.4 * dt, diff * 4.5 * dt));

        const maxSpd = (this.isOnGravel(c.x, c.y) ? c.maxSpd * 0.72 : c.maxSpd) * slowFactor;
        c.speed = Math.min(maxSpd, c.speed + 260 * dt);
      }

      // Flytta bilen
      c.x += Math.cos(c.angle) * c.speed * dt;
      c.y += Math.sin(c.angle) * c.speed * dt;

      // Håll inne i stora arenan
      c.x = Math.max(40, Math.min(W - 40, c.x));
      c.y = Math.max(70, Math.min(H - 35, c.y));

      // Auto-respawn eller manuell reset (håll R / Space i 3 sek)
      if (c.isPlayer) {
        const holdingReset = this.keys['KeyR'] || this.keys['Space'];
        if (holdingReset) c.resetHoldT += dt;
        else c.resetHoldT = 0;

        if (c.resetHoldT >= 3.0 || c.oilStuckT >= 2.5) {
          const wp = this.waypoints[c.nextWp];
          c.x = wp.x;
          c.y = wp.y;
          c.speed = 0;
          c.spinT = 0;
          c.slowT = 0;
          c.oilStuckT = 0;
          c.resetHoldT = 0;
          playMicroOnce('pling.mp3', 0.7);
        }
      }

      // Oljefläckar -> sladda runt!
      if (c.spinT <= 0) {
        let onOil = false;
        for (const o of this.oils) {
          if (Math.hypot(c.x - o.x, c.y - o.y) < o.r + 12) {
            c.spinT = 0.65;
            onOil = true;
            if (c.isPlayer) playMicroOnce('tire_deflate.wav', 0.6);
            break;
          }
        }
        if (c.isPlayer) {
          if (onOil) c.oilStuckT += 0.65;
          else c.oilStuckT = Math.max(0, c.oilStuckT - dt);
        }
      } else if (c.isPlayer) {
        c.oilStuckT += dt;
      }

      // Spikmattor -> punktering (långsammare) + lätt skada
      for (const sp of this.spikes) {
        if (Math.abs(c.x - sp.x) < sp.w / 2 + 12 && Math.abs(c.y - sp.y) < sp.h / 2 + 12) {
          if (c.slowT <= 0) {
            c.slowT = 1.6;
            if (c.isPlayer) playMicroOnce('tire_deflate.wav', 0.8);
          }
          if (c.invulnT <= 0) {
            c.hp = Math.max(0, c.hp - 10);
            c.invulnT = 0.7;
            if (c.hp <= 0) {
              if (c.isPlayer) {
                this.raceOver = true;
                playMicroOnce('car_crash_loud.wav', 0.95);
                if (typeof FX !== 'undefined') FX.spawnExplosion(c.x, c.y, 48);
                resolveMicrogame(false, 'DIN BIL KVADDADES AV SPIKMATTAN! 💥');
                return;
              } else {
                c.wreckT = 2.2;
                playMicroOnce('car_crash_loud.wav', 0.65);
              }
            }
          }
        }
      }

      // Däcktravar -> studsa tillbaka + ge skada BARA vid krock!
      for (const tr of this.tires) {
        const dist = Math.hypot(c.x - tr.x, c.y - tr.y);
        if (dist < tr.r + 18) {
          const pushAng = Math.atan2(c.y - tr.y, c.x - tr.x);
          c.x = tr.x + Math.cos(pushAng) * (tr.r + 20);
          c.y = tr.y + Math.sin(pushAng) * (tr.r + 20);
          c.speed *= -0.4;
          if (c.isPlayer) playMicroOnce('car_crash_loud.wav', 0.75);

          if (c.invulnT <= 0) {
            c.hp = Math.max(0, c.hp - 22);
            c.invulnT = 0.55;
            if (c.isPlayer && typeof FX !== 'undefined') FX.shake(10, 0.2);

            if (c.hp <= 0) {
              if (c.isPlayer) {
                this.raceOver = true;
                playMicroOnce('car_crash_loud.wav', 0.95);
                if (typeof FX !== 'undefined') FX.spawnExplosion(c.x, c.y, 48);
                resolveMicrogame(false, 'DIN BIL KVADDADES! (0% HP) 💥');
                return;
              } else {
                c.wreckT = 2.2;
                playMicroOnce('car_crash_loud.wav', 0.65);
              }
            }
          }
        }
      }

      // Bil-mot-bil-krockar
      for (const other of this.cars) {
        if (other === c || other.wreckT > 0) continue;
        if (Math.hypot(c.x - other.x, c.y - other.y) < 30 && c.invulnT <= 0) {
          c.hp = Math.max(0, c.hp - 12);
          c.invulnT = 0.6;
          if (c.isPlayer) playMicroOnce('car_crash_loud.wav', 0.8);
          if (c.hp <= 0) {
            if (c.isPlayer) {
              this.raceOver = true;
              playMicroOnce('car_crash_loud.wav', 0.95);
              if (typeof FX !== 'undefined') FX.spawnExplosion(c.x, c.y, 48);
              resolveMicrogame(false, 'DIN BIL KVADDADES I KROCK! 💥');
              return;
            } else {
              c.wreckT = 2.2;
              playMicroOnce('car_crash_loud.wav', 0.65);
            }
          }
        }
      }

      // Waypoint- & varvräkning
      const wp = this.waypoints[c.nextWp];
      if (Math.hypot(c.x - wp.x, c.y - wp.y) < 105) {
        c.nextWp++;
        if (c.nextWp >= this.waypoints.length) {
          c.nextWp = 0;
          c.lap++;
        }
      }
      c.progress = (c.lap - 1) * this.waypoints.length + c.nextWp + (1 - Math.min(1, Math.hypot(c.x - wp.x, c.y - wp.y) / 400));
    }

    // Kolla om spelaren halkat för långt bakom ledaren
    const distToLeader = Math.hypot(pCar.x - leader.x, pCar.y - leader.y);
    if (distToLeader > 620 && leader.id !== pCar.id) {
      this.raceOver = true;
      playMicroOnce('car_crash_loud.wav', 0.95);
      if (typeof FX !== 'undefined') FX.spawnExplosion(pCar.x, pCar.y, 48);
      resolveMicrogame(false, 'DU HALKADE AV SKÄRMEN! BILEN SPRÄNGDES! 💥');
      return;
    }

    // Kolla målgång (2 varv klara)
    if (pCar.lap > this.totalLaps) {
      this.raceOver = true;
      const place = ranking.findIndex(c => c.id === pCar.id) + 1;
      if (place < 4) {
        playMicroOnce('applause.mp3', 0.9);
        resolveMicrogame(true, `MÅL! DU KOM ${place}:A — DU ÖVERLEVDE! 🏁`);
      } else {
        playMicroOnce('mk64_loser.wav', 0.95);
        resolveMicrogame(false, '4:E PLATS! ELIMINERAD! 💥');
      }
    }
  },

  draw(ctx) {
    // Grusbakgrund utanför banan
    ctx.fillStyle = '#6d4c41';
    ctx.fillRect(0, 0, W, H);

    // Asfaltsbana
    const o = this.trackOuter;
    const inn = this.trackInner;
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#ffca28';
    ctx.lineWidth = 6;
    ctx.fillRect(o.x, o.y, o.w, o.h);
    ctx.strokeRect(o.x, o.y, o.w, o.h);

    // Inre grus- & genvägsö
    ctx.fillStyle = '#8d6e63';
    ctx.fillRect(inn.x, inn.y, inn.w, inn.h);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.setLineDash([14, 10]);
    ctx.strokeRect(inn.x, inn.y, inn.w, inn.h);
    ctx.setLineDash([]);

    // Text i genvägen
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GRUS-GENVÄG (AKTA DÄCKEN)', W / 2, 315);

    // Mållinje (schackrutig)
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#000000';
      ctx.fillRect(635, 460 + i * 25, 18, 25);
      ctx.fillStyle = i % 2 === 1 ? '#ffffff' : '#000000';
      ctx.fillRect(653, 460 + i * 25, 18, 25);
    }

    // Oljefläckar
    for (const oil of this.oils) {
      ctx.fillStyle = '#09090b';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(oil.x, oil.y, oil.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Spikmattor
    for (const sp of this.spikes) {
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3;
      ctx.fillRect(sp.x - sp.w / 2, sp.y - sp.h / 2, sp.w, sp.h);
      ctx.strokeRect(sp.x - sp.w / 2, sp.y - sp.h / 2, sp.w, sp.h);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText('⚡', sp.x, sp.y + 1);
    }

    // Däcktravar
    for (const tr of this.tires) {
      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(tr.x, tr.y, tr.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Rita bilarna
    for (const c of this.cars) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.angle);

      ctx.fillStyle = c.color;
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 3;
      ctx.fillRect(-20, -12, 40, 24);
      ctx.strokeRect(-20, -12, 40, 24);

      // Vindruta
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(2, -9, 10, 18);

      ctx.restore();

      if (c.wreckT > 0) {
        ctx.font = '32px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🔥', c.x, c.y - 6);
      }

      if (c.isPlayer) {
        ctx.fillStyle = '#39ff14';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('DU', c.x, c.y - 22);
      }
    }

    // Deklarera pCar, ranking och place INNAN HUD:en ritas!
    const pCar = this.cars[0];
    const ranking = this.getRankings();
    const place = ranking.findIndex(c => c.id === pCar.id) + 1;

    // HUD: Spelarens hälsomätare (höger)
    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.strokeStyle = pCar.hp <= 30 ? '#ff1744' : '#39ff14';
    ctx.lineWidth = 3;
    ctx.fillRect(W - 268, 70, 240, 46);
    ctx.strokeRect(W - 268, 70, 240, 46);

    ctx.fillStyle = '#222';
    ctx.fillRect(W - 256, 94, 216, 12);
    ctx.fillStyle = pCar.hp > 40 ? '#2ecc71' : '#ff1744';
    ctx.fillRect(W - 256, 94, 216 * (pCar.hp / pCar.maxHp), 12);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px "Russo One", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`BIL-HP: ${pCar.hp}%`, W - 40, 84);

    // HUD: Placering & Varv (vänster)
    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.strokeStyle = '#ffca28';
    ctx.lineWidth = 3;
    ctx.fillRect(28, 70, 320, 46);
    ctx.strokeRect(28, 70, 320, 46);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px "Russo One", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`PLATS: ${place}/4  •  VARV: ${Math.min(this.totalLaps, pCar.lap)}/${this.totalLaps}`, 44, 93);

    // Blinkande "ELIMINATION RISK!" om spelaren ligger 4:a på sista varvet!
    if (pCar.lap >= this.totalLaps && place === 4) {
      const blink = Math.floor(performance.now() / 160) % 2 === 0;
      if (blink) {
        ctx.fillStyle = 'rgba(183, 28, 28, 0.92)';
        ctx.strokeStyle = '#ffeb3b';
        ctx.lineWidth = 4;
        ctx.fillRect(W / 2 - 220, 70, 440, 48);
        ctx.strokeRect(W / 2 - 220, 70, 440, 48);
        ctx.fillStyle = '#ffeb3b';
        ctx.font = 'bold 26px "Russo One", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('⚠️ ELIMINATION RISK! ⚠️', W / 2, 94);
      }
    }

    ctx.fillStyle = '#ffeb3b';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WASD / PILAR = KÖR  •  AKTA OLJA, DÄCK & SPIKMATTOR  •  KOM INTE 4:A!', W / 2, H - 14);

    if (pCar.resetHoldT > 0.1 || pCar.oilStuckT > 0.8) {
      ctx.fillStyle = 'rgba(0,0,0,0.8)';
      ctx.fillRect(W / 2 - 200, H - 64, 400, 32);
      ctx.fillStyle = '#ffeb3b';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        pCar.resetHoldT > 0.1
          ? `RESETTAR BIL... ${pCar.resetHoldT.toFixed(1)} / 3.0s`
          : 'PÅ OLJA! HÅLL [R]/[SPACE] 3s FÖR RESET',
        W / 2, H - 48
      );
    }
  }
};