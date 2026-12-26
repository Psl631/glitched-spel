
/* === NYTT MIKROSPEL: LOGGA IN PÅ DATORN (WINDOWS LÅSSKÄRM) === */
const gameWinLogin = {
  id: 'winLogin',
  baseTime: 8.5,
  TXT: {
    sv: {
      command: 'LOGGA IN PÅ DATORN!',
      lockHint: 'Klicka eller tryck SPACE för att låsa upp',
      user: 'LAN-Deltagare',
      loginBtn: 'Logga in',
      pwPlaceholder: 'Ange lösenord...',
      noteTitle: 'LÖSENORD:',
      resetMsg: 'PLING! Låsskärmen återställdes!',
      wrongPw: 'FEL LÖSENORD!',
      win: 'INLOGGAD!'
    },
    en: {
      command: 'LOG IN TO THE PC!',
      lockHint: 'Click or press SPACE to unlock',
      user: 'LAN Participant',
      loginBtn: 'Sign in',
      pwPlaceholder: 'Enter password...',
      noteTitle: 'PASSWORD:',
      resetMsg: 'DING! Lock screen reset!',
      wrongPw: 'WRONG PASSWORD!',
      win: 'SIGNED IN!'
    }
  },
  t() {
    const lang = (typeof SETTINGS !== 'undefined' && SETTINGS.lang === 'en') || document.documentElement.lang === 'en' ? 'en' : 'sv';
    return this.TXT[lang];
  },
  get command() { return this.t().command; },

  start() {
    this.phase = 'lock'; // 'lock' | 'login'
    this.needPassword = Math.random() < 0.65;
    this.password = this.makePassword(10);
    this.typed = '';
    this.resetTimer = 5.2;
    this.msg = '';
    this.msgTimer = 0;
  },

  makePassword(len) {
    const chars = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!#';
    let out = '';
    for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  },

  update(dt) {
    if (this.msgTimer > 0) this.msgTimer -= dt;
    if (this.phase === 'login') {
      this.resetTimer -= dt;
      if (this.resetTimer <= 0) {
        this.phase = 'lock';
        this.typed = '';
        this.resetTimer = 5.2;
        this.msg = this.t().resetMsg;
        this.msgTimer = 1.6;
        if (typeof playMicroOnce === 'function') playMicroOnce('pling.mp3', 0.85);
      }
    }
  },

  onMouseDown(x, y) {
    if (this.phase === 'lock') {
      this.phase = 'login';
      if (typeof SFX !== 'undefined') SFX.click();
      return;
    }
    // Logga in-knapp
    if (x >= W / 2 - 110 && x <= W / 2 + 110 && y >= 430 && y <= 490) {
      if (!this.needPassword || this.typed === this.password) {
        resolveMicrogame(true, this.t().win);
      } else {
        this.msg = this.t().wrongPw;
        this.msgTimer = 1.2;
        if (typeof playMicroOnce === 'function') playMicroOnce('windows_error.wav', 0.8);
      }
    }
  },

  onKeyDown(e) {
    if (this.phase === 'lock') {
      if (e.code === 'Space' || e.code === 'Enter') {
        this.phase = 'login';
        if (typeof SFX !== 'undefined') SFX.click();
      }
      return;
    }
    if (e.key === 'Backspace') {
      this.typed = this.typed.slice(0, -1);
      return;
    }
    if (e.key === 'Enter') {
      if (!this.needPassword || this.typed === this.password) {
        resolveMicrogame(true, this.t().win);
      } else {
        this.msg = this.t().wrongPw;
        this.msgTimer = 1.2;
        if (typeof playMicroOnce === 'function') playMicroOnce('windows_error.wav', 0.8);
      }
      return;
    }
    if (this.needPassword && e.key.length === 1 && this.typed.length < 10) {
      this.typed += e.key;
    }
  },

  draw(ctx) {
    const tr = this.t();
    // Bakgrund (Windows-blå gradient)
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#0f2027');
    g.addColorStop(0.5, '#203a43');
    g.addColorStop(1, '#2c5364');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    if (this.phase === 'lock') {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 120px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${hh}:${mm}`, W / 2, 260);
      ctx.font = 'bold 28px sans-serif';
      ctx.fillStyle = '#ffeb3b';
      ctx.fillText(tr.lockHint, W / 2, 360);
    } else {
      // Användarikon
      ctx.fillStyle = '#475569';
      ctx.beginPath(); ctx.arc(W / 2, 210, 62, 0, Math.PI * 2); ctx.fill();
      ctx.font = '62px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('👤', W / 2, 212);

      ctx.fillStyle = '#fff'; ctx.font = 'bold 34px sans-serif';
      ctx.fillText(tr.user, W / 2, 305);

      if (this.needPassword) {
        // Lösenordsfält
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.fillRect(W / 2 - 190, 345, 380, 56);
        ctx.strokeRect(W / 2 - 190, 345, 380, 56);
        ctx.fillStyle = this.typed ? '#fff' : '#94a3b8';
        ctx.font = 'bold 26px monospace';
        ctx.fillText(this.typed || tr.pwPlaceholder, W / 2, 375);

        // Gul Post-it-lapp med lösenord
        ctx.fillStyle = '#fef08a';
        ctx.strokeStyle = '#ca8a04';
        ctx.lineWidth = 3;
        ctx.fillRect(W - 310, 110, 260, 110);
        ctx.strokeRect(W - 310, 110, 260, 110);
        ctx.fillStyle = '#1e293b';
        ctx.font = 'bold 18px sans-serif';
        ctx.fillText(tr.noteTitle, W - 180, 145);
        ctx.font = 'bold 26px monospace';
        ctx.fillText(this.password, W - 180, 185);
      }

      // Logga in-knapp
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(W / 2 - 110, 430, 220, 60);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
      ctx.strokeRect(W / 2 - 110, 430, 220, 60);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 26px sans-serif';
      ctx.fillText(tr.loginBtn, W / 2, 462);

      // Liten återställningsmätare
      ctx.fillStyle = '#ffeb3b';
      ctx.font = 'bold 18px monospace';
      ctx.fillText(`⏳ ${Math.max(0, this.resetTimer).toFixed(1)}s`, W / 2, 535);
    }

    if (this.msgTimer > 0) {
      ctx.fillStyle = '#ff5252';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText(this.msg, W / 2, 600);
    }
  }
};

/* === NYTT MIKROSPEL: ÖPPNA RÄTT MAIL (UNDVIK PHISHING) === */
const gamePhishingMail = {
  id: 'phishingMail',
  baseTime: 6.5,
  TXT: {
    sv: {
      command: 'ÖPPNA DET RIKTIGA MAILET!',
      inbox: 'INKORG (4 olästa)',
      win: 'RÄTT MAIL ÖPPNAT!',
      lose: 'PHISHING-FÄLLA! DATORN HACKAD!',
      legit: [
        { from: 'Beacon LAN Crew', subj: 'Schema för Mario Kart-turneringen' },
        { from: 'SJ Biljett', subj: 'Din bokningsbekräftelse för avgång 10:15' },
        { from: 'Mamma', subj: 'Glöm inte pannkakorna i kylen!' }
      ],
      scam: [
        { from: 'admin@bank-sakerhet.xyz', subj: 'AKUT: Ditt konto låses om 2 min! Klicka här' },
        { from: 'vinst@gratis-ps5-nu.ru', subj: 'GRATTIS! Du har vunnit 10 gratis PS5!' },
        { from: 'support@paypa1-verify.net', subj: 'Uppdatera ditt lösenord OMEDELBART' },
        { from: 'prince@guld-arv.biz', subj: 'Hej vän, vill du dela på 50 miljoner kr?' }
      ]
    },
    en: {
      command: 'OPEN THE LEGITIMATE EMAIL!',
      inbox: 'INBOX (4 unread)',
      win: 'LEGIT EMAIL OPENED!',
      lose: 'PHISHING TRAP! PC HACKED!',
      legit: [
        { from: 'Beacon LAN Crew', subj: 'Schedule for the Mario Kart tournament' },
        { from: 'SJ Tickets', subj: 'Your booking confirmation for 10:15 departure' },
        { from: 'Mom', subj: 'Don’t forget the pancakes in the fridge!' }
      ],
      scam: [
        { from: 'admin@bank-security.xyz', subj: 'URGENT: Account locked in 2 mins! Click here' },
        { from: 'prize@free-ps5-now.ru', subj: 'CONGRATS! You won 10 free PS5 consoles!' },
        { from: 'support@paypa1-verify.net', subj: 'Update your password IMMEDIATELY' },
        { from: 'prince@gold-heir.biz', subj: 'Hello friend, share $5 million with me?' }
      ]
    }
  },
  t() {
    const lang = (typeof SETTINGS !== 'undefined' && SETTINGS.lang === 'en') || document.documentElement.lang === 'en' ? 'en' : 'sv';
    return this.TXT[lang];
  },
  get command() { return this.t().command; },

  start() {
    const tr = this.t();
    const legit = { ...tr.legit[Math.floor(Math.random() * tr.legit.length)], isLegit: true };
    const scams = [...tr.scam].sort(() => Math.random() - 0.5).slice(0, 3).map(m => ({ ...m, isLegit: false }));
    this.mails = [legit, ...scams].sort(() => Math.random() - 0.5);
    this.hovered = -1;
  },

  update() {},

  onMouseMove(x, y) {
    this.hovered = -1;
    this.mails.forEach((_, i) => {
      const my = 180 + i * 112;
      if (x >= 160 && x <= W - 160 && y >= my && y <= my + 94) this.hovered = i;
    });
  },

  onMouseDown(x, y) {
    this.mails.forEach((m, i) => {
      const my = 180 + i * 112;
      if (x >= 160 && x <= W - 160 && y >= my && y <= my + 94) {
        if (m.isLegit) {
          if (typeof playMicroOnce === 'function') playMicroOnce('ding-sound-effect_1.mp3', 0.85);
          resolveMicrogame(true, this.t().win);
        } else {
          if (typeof playMicroOnce === 'function') playMicroOnce('wrong.mp3', 0.9);
          resolveMicrogame(false, this.t().lose);
        }
      }
    });
  },

  draw(ctx) {
    const tr = this.t();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, W, H);

    // Mail-fönster
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(140, 100, W - 280, H - 150);
    ctx.strokeStyle = '#64748b'; ctx.lineWidth = 4;
    ctx.strokeRect(140, 100, W - 280, H - 150);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`📧 ${tr.inbox}`, 175, 148);

    this.mails.forEach((m, i) => {
      const my = 180 + i * 112;
      ctx.fillStyle = this.hovered === i ? '#334155' : '#0f172a';
      ctx.fillRect(160, my, W - 320, 94);
      ctx.strokeStyle = this.hovered === i ? '#ffeb3b' : '#475569';
      ctx.lineWidth = 3;
      ctx.strokeRect(160, my, W - 320, 94);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText(m.from, 190, my + 34);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '20px sans-serif';
      ctx.fillText(m.subj, 190, my + 68);
    });
  }
};


// --- 8. STÄNG ALLA REKLAMPOPUPS! ---
const gamePopups = {
  id: 'popups',
  command: 'STÄNG ALLA POPUPS!',
  baseTime: 5.5,
  wins: [],
  titles: ['GRATTIS! DU VANN!', 'VIRUS.EXE', 'UPPDATERA NU!', 'KAMEK VILL CHATTA', 'LADDA NER RAM!'],
  start() {
    this.wins = [];
    for (let i = 0; i < 5; i++) {
      this.wins.push({
        x: 180 + Math.random() * 680,
        y: 130 + Math.random() * 340,
        w: 320, h: 170,
        title: this.titles[i % this.titles.length]
      });
    }
  },
  update() {},
  draw(ctx) {
    ctx.fillStyle = '#008080'; // Klassisk retro-skrivbordsfärg
    ctx.fillRect(0, 0, W, H);
    for (const w of this.wins) {
      // Fönsterkropp
      ctx.fillStyle = '#d4d0c8'; ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
      ctx.fillRect(w.x, w.y, w.w, w.h); ctx.strokeRect(w.x, w.y, w.w, w.h);
      // Blå titelrad
      ctx.fillStyle = '#0a246a'; ctx.fillRect(w.x + 4, w.y + 4, w.w - 8, 36);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(w.title, w.x + 12, w.y + 22);
      // Röd X-knapp
      ctx.fillStyle = '#e74c3c'; ctx.fillRect(w.x + w.w - 40, w.y + 6, 32, 32);
      ctx.strokeRect(w.x + w.w - 40, w.y + 6, 32, 32);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 22px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('X', w.x + w.w - 24, w.y + 23);
      // Innehåll
      ctx.fillStyle = '#111'; ctx.font = '24px Bangers';
      ctx.fillText('KLICKA [X] FÖR ATT STÄNGA!', w.x + w.w / 2, w.y + 105);
    }
  },
  onMouseDown(x, y) {
    // Kolla översta fönstret först (baklänges)
    for (let i = this.wins.length - 1; i >= 0; i--) {
      const w = this.wins[i];
      if (x >= w.x + w.w - 44 && x <= w.x + w.w && y >= w.y && y <= w.y + 44) {
        SFX.click();
        this.wins.splice(i, 1);
        if (this.wins.length === 0) resolveMicrogame(true, 'DATORN REN!');
        break;
      }
    }
  }
};

// --- 9. PSN ANVÄNDARVILLKOR (RIKTIGA 17-SIDORS TOS-2026-SV + FÄLLA) ---
const gameScroll = {
  id: 'scroll',
  command: 'SCROLLA IGENOM PSN-VILLKOREN (17 SIDOR)!',
  baseTime: 12.5,
  progress: 0,
  readChecked: false,
  marketingChecked: true, // Fälla: Förbockad reklamruta som måste bockas UR!
  wrapped: [],
  rawSections: [
    'PEGI ONLINE | TJÄNSTEVILLKOR FÖR PLAYSTATION (Version 12, senast uppdaterad: april 2026)',
    'VIKTIGT: PlayStations onlinetjänster är inte avsedda för barn under 7 år. Om du är mellan 7 och 17 år gammal måste din förälder eller vårdnadshavare ("Målsman") läsa igenom och godkänna tjänstevillkoren för PlayStation ("Villkor") för din räkning.',
    'SOM KONSUMENT KAN DU HA RÄTTIGHETER ENLIGT GÄLLANDE LOKALA LAGAR SOM INTE KAN UTESLUTAS, BEGRÄNSAS ELLER ÄNDRAS. DESSA RÄTTIGHETER HAR FÖRETRÄDE FRAMFÖR ALLT I DESSA VILLKOR.',
    'INNAN DU BÖRJAR ANVÄNDA DITT KONTO: Läs igenom dessa villkor. Vi kan stänga av ett konto för PlayStation om kontoinnehavaren bryter mot dessa villkor.',
    '1. Vilka är vi? 1.1 Vi är Sony Interactive Entertainment Network Europe Limited (org.nr 06020283), registrerat i England och Wales ("SIENE"). 1.2 Inom EES agerar vi genom vår filial i Nederländerna på Olympia 1, 1213NS Hilversum (org.nr 000051647869).',
    '2. När gäller dessa villkor? 2.1 Ett konto för PlayStation krävs för att använda PlayStations onlinetjänster. 2.5 Det kostar inget att skapa ett konto, men vissa tjänster kan vara belagda med avgifter.',
    '3. Definition av ord och fraser: "Auktoriserade system", "Barnkonto", "Digitala produkter", "Familjeöverhuvud", "Föräldrakontroller", "PlayStation Store-plånboken" och "Användarskapat innehåll" (UGC).',
    '4. Vem kan skapa ett konto? 4.1 Bara personer äldre än 7 år kan ha ett konto. 4.3 Om du är 18 år eller äldre kan du själv skapa ett konto och separata barnkonton.',
    '5. Vad händer om du bryter mot dessa villkor? 5.1 Vi kan stänga av ditt konto enligt avsnitt 22. Det innebär att du inte kan använda vissa digitala produkter även om du har betalat för dem.',
    '6. Ditt åtagande gentemot oss: 6.1 Du måste vara ärlig mot oss och ange korrekta personuppgifter inklusive var du bor och ditt födelsedatum.',
    '7. Vilka andra villkor gäller? 7.1 PlayStations uppförandekod, Sekretesspolicyn, Licensavtal för systemprogramvara, Licensavtal för slutanvändare, PlayStation Stars, PlayStation Plus samt Köpvillkor för fysiska artiklar.',
    '8. Säkerhet för ditt konto: 8.2 Du ansvarar för all användning av ditt konto. 8.3 Logga ut när du spelat färdigt, använd starkt lösenord och lämna aldrig ut dina kontouppgifter till någon annan.',
    '9. Dina barn: 9.1 Skapa separat barnkonto och ställ in köpgräns per månad (standardvärdet är noll). 9.4 Övervaka barnens användning av PlayStations onlinetjänster.',
    '10. Föräldrakontroller: 10.2 Vårdnadshavare kan ändra föräldrakontroller utan att vi meddelar dig. Utse bara vårdnadshavare som du litar på.',
    '11. Spårar vi vad du gör online? 11.1 Ja, men vi kan inte spåra all aktivitet. 11.3 Informationen kan omfatta röst- och textkommunikation, spelvideor, online-ID och IP-adress. 11.6 Vi kan använda automatiserade verktyg som hash-matchning.',
    '12. PlayStation Store: 12.1 Allt du köper i PlayStation Store köper du från oss. 12.3 Priset inkluderar moms, men valutaväxling och kortavgifter kan tillkomma.',
    '13. Handla på PlayStation Store: 13.5 Du köper en personlig licens för privat bruk – du äger inte den digitala produkten. Om kontot tas bort eller stängs av kan du förlora åtkomsten.',
    '14. Kan jag avbryta mina köp bara för att jag ångrar mig? 14.4.1 Du kan inte ångra köp av digitalt material efter att du börjat hämta eller strömma materialet. Abonnemang har 14 dagars ångerrätt med avdrag för använd tid.',
    '15. PlayStation Store-plånboken: 15.1 Vi är inte en bank och PlayStation Store-plånboken är inte ett bankkonto. Pengar i plånboken ger ingen ränteavkastning.',
    '16. Betalningssätt: 16.1 Vi lagrar kreditkort, betalkort och PayPal för framtida köp om du inte tar bort dem. 16.2 Vi sparar inte kortets 3-siffriga säkerhetsnummer.',
    '17. Återbetalningar (Chargebacks): 17.1 En återbetalning via bank/PayPal skapar en skuld till oss. 17.2 Vi stänger av kontot eller konsolen tills skulden är betald.',
    '18. Särskilda villkor: 18.6 Onlinespel för flera spelare kräver aktivt PlayStation Plus-abonnemang. 18.7 Abonnemang löper tills vidare och debiteras automatiskt. 18.12 Prishöjningar meddelas via e-post minst 60 dagar i förväg. 18.17 Virtuell valuta (VC) får inte säljas eller växlas mot pengar.',
    '19. Material som du skapar och delar (UGC): 19.2 Du äger ditt innehåll men får inte utnyttja det kommersiellt utan tillstånd. 19.3–19.4 Vi och våra dotterbolag får använda, ändra och marknadsföra med ditt UGC utan att betala dig.',
    '20. Ändrar vi onlinetjänster eller digitala produkter efter köp? 20.1 Ja, för buggfixar, säkerhet, nya system eller för att uppdatera spelobjekt, nivåer och belöningar.',
    '21. Avsluta kontot: 21.2 Om kontot inte använts på 36 månader kan vi avsluta det efter 6 månaders förvarning. 21.3 Ett avslutat konto kan inte återställas.',
    '22. Överträdelser & intrång: 22.3 Vi kan återställa lösenord, pausa abonnemang, upphäva åtkomst, stänga av konton, blockera konsoler från PlayStations onlinetjänster och inleda rättsliga åtgärder.',
    '23. Vårt ansvar när saker går fel: 23.3 Obegränsat ansvar vid dödsfall, personskada eller grov vårdslöshet. 23.4.11 I övriga fall överskrider vårt ansvar inte 100 GBP eller oanvända pengar i plånboken.',
    '24. Immateriella rättigheter ("IP"): 24.6 Du får INTE emulera auktoriserade system, orsaka avbrott, använda ej godkänd maskin-/programvara eller sälja/hyra ut konton. 24.8 Du får inte hacka, dekryptera eller dekompilera.',
    '25. Ändrar vi dessa villkor? 25.3 Vid större ändringar måste du godkänna de nya villkoren innan du loggar in igen.',
    '26. Hur upprätthålls dessa villkor? 26.1 Inom EES gäller lagarna i Nederländerna, men tvingande konsumentlagar i landet där du bor har företräde.',
    '27. Kan någon annan verkställa dessa villkor? 27.1 Nej. Inga rättigheter avsedda för tredje part.',
    '28. Frågor? 28.2 Onlinesupport: www.playstation.com/support/contact-us/ eller post till Sony Interactive Entertainment Network Europe Limited, 10 Great Marlborough Street, London, W1F 7LP, Storbritannien. 28.3 Var artig och respektfull mot vår personal.',
    '--- SLUT PÅ DOKUMENTET (SIDA 17 AV 17) – BOCKA I RÄTT RUTOR NEDAN OCH KLICKA GODKÄNN! ---'
  ],

  buildWrappedLines(ctx) {
    this.wrapped = [];
    ctx.font = '18px sans-serif';
    const maxW = 920;
    for (const para of this.rawSections) {
      const isHeading = /^(\d+\.|PEGI|VIKTIGT|SOM KONSUMENT|INNAN DU|---)/.test(para);
      const words = para.split(' ');
      let line = '';
      for (const w of words) {
        const test = line ? line + ' ' + w : w;
        if (ctx.measureText(test).width > maxW && line) {
          this.wrapped.push({ text: line, bold: isHeading });
          line = w;
        } else {
          line = test;
        }
      }
      if (line) this.wrapped.push({ text: line, bold: isHeading });
      this.wrapped.push({ text: '', bold: false }); // Luft mellan paragrafer
    }
  },

  start() {
    this.progress = 0;
    this.readChecked = false;
    this.marketingChecked = true;
    this.wrapped = [];
  },

  update() {},

  draw(ctx) {
    if (this.wrapped.length === 0) this.buildWrappedLines(ctx);

    // Klassisk PlayStation-blå bakgrund
    ctx.fillStyle = '#003087';
    ctx.fillRect(0, 0, W, H);

    const currentPage = Math.min(17, 1 + Math.floor((this.progress / 100) * 16.99));
    ctx.fillStyle = '#ffffff';
    ctx.font = '30px Bangers';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      `🎮 TJÄNSTEVILLKOR FÖR PLAYSTATION (v12, april 2026) — SIDA ${currentPage} / 17`,
      W / 2,
      88
    );

    // Dokumentruta
    const bx = 140, by = 115, bw = 1000, bh = 325;
    ctx.fillStyle = '#f8f9fa';
    ctx.strokeStyle = '#0070d1';
    ctx.lineWidth = 5;
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeRect(bx, by, bw, bh);

    ctx.save();
    ctx.beginPath();
    ctx.rect(bx + 10, by + 10, bw - 38, bh - 20);
    ctx.clip();

    const lineH = 26;
    const totalHeight = this.wrapped.length * lineH;
    const maxScrollPx = Math.max(1, totalHeight - (bh - 30));
    const offset = (this.progress / 100) * maxScrollPx;

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    for (let i = 0; i < this.wrapped.length; i++) {
      const y = by + 16 + i * lineH - offset;
      if (y < by - lineH || y > by + bh) continue; // Rita bara synliga rader!
      const item = this.wrapped[i];
      ctx.font = item.bold ? 'bold 17px sans-serif' : '17px sans-serif';
      ctx.fillStyle = item.bold ? '#003087' : '#111111';
      ctx.fillText(item.text, bx + 18, y);
    }
    ctx.restore();

    // Scrollbar
    ctx.fillStyle = '#d0d7de';
    ctx.fillRect(bx + bw - 22, by + 8, 14, bh - 16);
    ctx.fillStyle = this.progress >= 100 ? '#2ecc71' : '#0070d1';
    ctx.fillRect(bx + bw - 22, by + 8 + ((bh - 66) * this.progress) / 100, 14, 50);

    // Kryssruta 1: Godkänn PSN-villkor
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
    ctx.fillRect(160, 464, 36, 36); ctx.strokeRect(160, 464, 36, 36);
    if (this.readChecked) {
      ctx.fillStyle = '#0070d1'; ctx.font = 'bold 30px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('✓', 178, 483);
    }
    ctx.fillStyle = '#fff'; ctx.font = 'bold 21px sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('Jag har läst alla 17 sidor och godkänner PSN-villkoren', 210, 482);

    // Kryssruta 2: Reklamfällan
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
    ctx.fillRect(160, 520, 36, 36); ctx.strokeRect(160, 520, 36, 36);
    if (this.marketingChecked) {
      ctx.fillStyle = '#e74c3c'; ctx.font = 'bold 30px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('✓', 178, 539);
    }
    ctx.fillStyle = '#ffeb3b'; ctx.font = 'bold 21px sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('Skicka dagliga PlayStation-reklammail (BOCKA UR!)', 210, 538);

    // GODKÄNN-knapp
    const unlocked = this.progress >= 100;
    ctx.fillStyle = unlocked ? '#0070d1' : '#555';
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 4;
    ctx.fillRect(860, 468, 280, 84); ctx.strokeRect(860, 468, 280, 84);
    ctx.fillStyle = unlocked ? '#fff' : '#aaa';
    ctx.font = '30px Luckiest Guy'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(unlocked ? 'GODKÄNN' : `SCROLLA ${Math.round(this.progress)}%`, 1000, 512);
  },

  onWheel(e) {
    if (e.deltaY > 0) {
      this.progress = Math.min(100, this.progress + 5.5);
    } else if (e.deltaY < 0) {
      this.progress = Math.max(0, this.progress - 3);
    }
  },

  onKeyDown(e) {
    // Extra stöd för Pil-ner / PageDown om man vill hamra tangentbordet
    if (e.key === 'ArrowDown' || e.key === 'PageDown') {
      this.progress = Math.min(100, this.progress + 8);
    }
  },

  onMouseDown(x, y) {
    if (x >= 155 && x <= 820 && y >= 460 && y <= 506) {
      SFX.click();
      this.readChecked = !this.readChecked;
      return;
    }
    if (x >= 155 && x <= 820 && y >= 516 && y <= 562) {
      SFX.click();
      this.marketingChecked = !this.marketingChecked;
      return;
    }
    if (x >= 860 && x <= 1140 && y >= 468 && y <= 552) {
      if (this.progress < 100) {
        playMicroOnce('windows_error.wav', 0.8);
        return;
      }
      if (this.marketingChecked) {
        playMicroOnce('windows_error.wav', 0.9);
        resolveMicrogame(false, 'DU GODKÄNDE REKLAMMAIL!');
      } else if (!this.readChecked) {
        playMicroOnce('windows_error.wav', 0.9);
        resolveMicrogame(false, 'BOCKA I VILLKOREN FÖRST!');
      } else {
        playMicroOnce('win.mp3', 0.85);
        resolveMicrogame(true, 'PSN-VILLKOR GODKÄNDA!');
      }
    }
  }
};


// --- 13. AVBRYT WINDOWS-UPPDATERINGEN! ---
const gameWinUpdate = {
  id: 'winUpdate',
  command: 'AVBRYT UPPDATERINGEN!',
  baseTime: 5.5,
  bx: 640, by: 460, dodges: 2,
  start() {
    this.bx = 640; this.by = 460;
    this.dodges = 2; // Knappen teleporterar iväg 2 gånger!
  },
  update() {},
  draw(ctx) {
    ctx.fillStyle = '#0067b8'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
    ctx.font = 'bold 46px sans-serif';
    ctx.fillText('🔄 Startar om för Windows-uppdatering...', W / 2, 230);
    ctx.font = '28px sans-serif';
    ctx.fillText('Spara ditt arbete – datorn startar om om några sekunder!', W / 2, 295);

    ctx.fillStyle = '#e74c3c'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 5;
    ctx.fillRect(this.bx - 110, this.by - 40, 220, 80);
    ctx.strokeRect(this.bx - 110, this.by - 40, 220, 80);
    ctx.fillStyle = '#fff'; ctx.font = '34px Luckiest Guy';
    ctx.fillText('AVBRYT!', this.bx, this.by + 10);
  },
  onMouseMove(x, y) {
    if (this.dodges > 0 && Math.hypot(x - this.bx, y - this.by) < 115) {
      this.dodges--;
      this.bx = 220 + Math.random() * 840;
      this.by = 340 + Math.random() * 240;
      SFX.click();
    }
  },
  onMouseDown(x, y) {
    if (x >= this.bx - 110 && x <= this.bx + 110 && y >= this.by - 40 && y <= this.by + 40) {
      SFX.click();
      resolveMicrogame(true, 'UPPDATERING AVBRUTEN!');
    }
  }
};

// --- 14. TYSTA RÄTT WEBBLÄSARFLIK! ---
const gameMuteTab = {
  id: 'muteTab',
  command: 'STÄNG FLIKEN SOM LÅTER!',
  baseTime: 5.0,
  loudIdx: 0,
  start() {
    this.loudIdx = Math.floor(Math.random() * 5);
    playMicroLoop(Math.random() < 0.5 ? 'mlg-airhorn.mp3' : 'alarm.mp3', 0.7);
  },
  cleanup() { stopMicroAudio(); },
  update() {},
  draw(ctx) {
    ctx.fillStyle = '#202124'; ctx.fillRect(0, 0, W, H);
    // Webbläsarfönster
    ctx.fillStyle = '#35363a'; ctx.fillRect(60, 150, 1160, 480);
    ctx.fillStyle = '#fff'; ctx.font = '32px Bangers'; ctx.textAlign = 'center';
    ctx.fillText('NÅGON FLIK SPELAR HÖGT LJUD! KLICKA [X] PÅ RÄTT FLIK!', W / 2, 390);

    // 5 flikar upptill
    for (let i = 0; i < 5; i++) {
      const tx = 80 + i * 224, ty = 95;
      const isLoud = i === this.loudIdx;
      ctx.fillStyle = isLoud ? '#5f2727' : '#292a2d';
      ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
      ctx.fillRect(tx, ty, 214, 58); ctx.strokeRect(tx, ty, 214, 58);

      ctx.fillStyle = '#fff'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(isLoud ? `🔊 Flik ${i + 1}` : `📄 Flik ${i + 1}`, tx + 14, ty + 36);

      // X-knapp
      ctx.fillStyle = '#e74c3c'; ctx.fillRect(tx + 170, ty + 12, 34, 34);
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
      ctx.fillText('X', tx + 187, ty + 36);
    }
  },
  onMouseDown(x, y) {
    for (let i = 0; i < 5; i++) {
      const tx = 80 + i * 224, ty = 95;
      if (x >= tx + 165 && x <= tx + 210 && y >= ty && y <= ty + 58) {
        SFX.click();
        resolveMicrogame(i === this.loudIdx, i === this.loudIdx ? 'ÄNTLIGEN TYST!' : 'FEL FLIK!');
        break;
      }
    }
  }
};



// --- 36. AUTOPLAY-VIDEO (SJ, VY, DSB, VR, TELIA + ANNONSFÄLLA) ---
const VIDEO_AD_POOL = [
  {
    id: 'sj',
    src: '../../lanbit_antivirus/sj.mp4',
    url: 'https://www.sj.se',
    text: 'SJ: Signalfel i Hallsberg. Samtliga loktåg är inställda. Ingen prognos finns för tillfället.'
  },
  {
    id: 'vy',
    src: '../../lanbit_antivirus/vy.mp4',
    url: 'https://www.vy.no',
    text: 'Vy: Snabbtåget står strömlöst på fjellet. Sitt kvar i kupén i 14 timmar.'
  },
  {
    id: 'dsb',
    src: '../../lanbit_antivirus/dsb.mp4',
    url: 'https://www.dsb.dk',
    text: 'DSB: Sporarbejde på Sjælland. Toget erstattes af en rutebil som også er forsinket.'
  },
  {
    id: 'vr',
    src: '../../lanbit_antivirus/vrresa.mp4',
    url: 'https://www.vrresa.se',
    text: 'VR: Tåget till Göteborg försenat pga vagnbrist.'
  },
  {
    id: 'telia',
    src: '../../lanbit_antivirus/telia.mp4',
    url: 'https://www.telia.se',
    text: 'TELIA: Linjefel på 56k-modemet. Vänta på Hoppa över-knappen!'
  }
];

const adVideoEl = document.createElement('video');
adVideoEl.loop = true;
adVideoEl.playsInline = true;
adVideoEl.muted = true;

const PSL631_SAFE_VIDEO = {
  id: 'Psl631 (YouTube)',
  src: 'mariokart.mp4',
  url: 'https://www.youtube.com/watch?v=J5oyGJ1Anyk',
  text: 'PSL631 ARCADE STREAM: Vänta på Hoppa över-knappen eller klicka inte på videon!'
};

function getStreamSafeVideo(item) {
  if (typeof SETTINGS !== 'undefined' && SETTINGS.streamSafe) {
    return Object.assign({}, item, PSL631_SAFE_VIDEO);
  }
  return item;
}

const gameAutoplayAd = {
  id: 'autoplayAd',
  command: 'HOPPA ÖVER ANNONSEN!',
  baseTime: 11.0,
  skipWait: 5.0,
  animT: 0,
  ad: null,
  unmuted: false,
  openedAdvertiser: false,
  vid: { x: 180, y: 115, w: 920, h: 515 },
  unmuteBtn: { x: 470, y: 345, w: 340, h: 62 },
  skipBtn: { x: 865, y: 560, w: 220, h: 48 },

  start() {
    this.ad = getStreamSafeVideo(VIDEO_AD_POOL[Math.floor(Math.random() * VIDEO_AD_POOL.length)]);
    // Garanterar att spelaren ALLTID har minst 3 sekunder kvar efter att Skip låses upp!
    const currentDur = (typeof gameDuration === 'number' && gameDuration > 0) ? gameDuration : this.baseTime;
    this.skipWait = Math.min(4.5, Math.max(1.8, currentDur - 3.0));
    this.animT = 0;
    this.unmuted = false;
    this.openedAdvertiser = false;

    adVideoEl.muted = true;
    adVideoEl.src = this.ad.src;
    adVideoEl.onerror = () => { return; };
    adVideoEl.play().catch(() => { return; });
  },

  cleanup() {
    adVideoEl.pause();
    adVideoEl.removeAttribute('src');
    adVideoEl.load();
  },

  update(dt) {
    this.animT += dt;
    if (this.skipWait > 0) this.skipWait = Math.max(0, this.skipWait - dt);
  },

  draw(ctx) {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);

    const v = this.vid;

    // Rita videon om den laddat, annars röd/blå fallback
    if (adVideoEl.readyState >= 2 && adVideoEl.videoWidth > 0) {
      ctx.drawImage(adVideoEl, v.x, v.y, v.w, v.h);
    } else {
      ctx.fillStyle = Math.floor(this.animT * 5) % 2 === 0 ? '#8b0000' : '#00008b';
      ctx.fillRect(v.x, v.y, v.w, v.h);
    }

    ctx.strokeStyle = '#ffca28';
    ctx.lineWidth = 4;
    ctx.strokeRect(v.x, v.y, v.w, v.h);

    // Övre textremsa från annonsen
    ctx.fillStyle = 'rgba(0, 0, 0, 0.88)';
    ctx.fillRect(v.x + 40, v.y + 22, v.w - 80, 68);
    ctx.strokeStyle = '#ffcc00';
    ctx.lineWidth = 3;
    ctx.strokeRect(v.x + 40, v.y + 22, v.w - 80, 68);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.ad.text, W / 2, v.y + 56);

    // Unmute-knapp i mitten (om fortfarande ljudlös)
    if (!this.unmuted) {
      const u = this.unmuteBtn;
      ctx.fillStyle = Math.floor(this.animT * 8) % 2 === 0 ? '#ff0000' : '#b71c1c';
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      ctx.fillRect(u.x, u.y, u.w, u.h);
      ctx.strokeRect(u.x, u.y, u.w, u.h);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText('🔊 SLÅ PÅ LJUDET / UNMUTE', u.x + u.w / 2, u.y + u.h / 2 + 1);
    }

    // Gul framstegslinje längst ner
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(v.x, v.y + v.h - 14, v.w, 14);
    ctx.fillStyle = '#ffcc00';
    ctx.fillRect(v.x, v.y + v.h - 14, v.w * Math.min(1, this.animT / 5), 14);

    // Hoppa över-ruta nere till höger
    const s = this.skipBtn;
    const ready = this.skipWait <= 0;
    ctx.fillStyle = ready ? '#ffffff' : 'rgba(0, 0, 0, 0.9)';
    ctx.strokeStyle = ready ? '#ffffff' : '#777777';
    ctx.lineWidth = 3;
    ctx.fillRect(s.x, s.y, s.w, s.h);
    ctx.strokeRect(s.x, s.y, s.w, s.h);

    ctx.fillStyle = ready ? '#000000' : '#bbbbbb';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(
      ready ? 'Hoppa över annons ➡️' : `Hoppa över om ${Math.ceil(this.skipWait)}...`,
      s.x + s.w / 2,
      s.y + s.h / 2 + 1
    );
  },

  onMouseDown(x, y) {
    if (this.openedAdvertiser) return;
    const s = this.skipBtn;
    const u = this.unmuteBtn;
    const v = this.vid;

    // 1. Klickade på Hoppa över när nedräkningen är klar
    if (this.skipWait <= 0 && x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) {
      SFX.click();
      resolveMicrogame(true, 'ANNONS ÖVERHOPPAD!');
      return;
    }

    // 2. Klickade på Unmute-knappen (slår på ljudet + tuta)
    if (!this.unmuted && x >= u.x && x <= u.x + u.w && y >= u.y && y <= u.y + u.h) {
      this.unmuted = true;
      adVideoEl.muted = false;
      tone(290, 'sawtooth', 0.9, 0.2);
      return;
    }

    // 3. Klickade någon annanstans på videon = öppnar annonsörens sida & fail (utan Anti-Cheat-lockdown)!
    if (x >= v.x && x <= v.x + v.w && y >= v.y && y <= v.y + v.h) {
      this.openedAdvertiser = true;
      this.openedLink = true;
      playMicroOnce('crash_woah.mp3', 0.9);
      resolveMicrogame(false, `ÖPPNADE ${this.ad.id.toUpperCase()}!`);
      window.open(this.ad.url, '_blank');
    }
  }
};


// --- 43. COOKIE-BANNERN FRÅN HELVETET! ---
const gameCookieBanner = {
  id: 'cookieBanner',
  command: 'AVVISA ALLA COOKIES!',
  baseTime: 5.5,
  rejectPos: { x: 0, y: 0, w: 120, h: 28 },

  start() {
    // Slumpa var den pyttelilla "Avvisa alla"-texten gömmer sig
    const spots = [
      { x: 215, y: 170 }, { x: 945, y: 170 },
      { x: 215, y: 515 }, { x: 945, y: 515 }
    ];
    const p = spots[Math.floor(Math.random() * spots.length)];
    this.rejectPos = { x: p.x, y: p.y, w: 125, h: 30 };
  },

  update() {},

  draw(ctx) {
    ctx.fillStyle = '#111827'; ctx.fillRect(0, 0, W, H);

    // Enorm vit cookie-ruta
    ctx.fillStyle = '#f9fafb'; ctx.strokeStyle = '#000'; ctx.lineWidth = 6;
    ctx.fillRect(190, 145, 900, 420); ctx.strokeRect(190, 145, 900, 420);

    ctx.fillStyle = '#111'; ctx.font = 'bold 34px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🍪 Vi bryr oss jättemycket om din integritet!', W / 2, 235);
    ctx.fillStyle = '#555'; ctx.font = '20px sans-serif';
    ctx.fillText('Genom att klicka nedan delar vi din data med 1 482 samarbetspartners.', W / 2, 285);

    // Gigantisk fäll-knapp (ACCEPTERA)
    ctx.fillStyle = '#2ecc71'; ctx.strokeStyle = '#000'; ctx.lineWidth = 5;
    ctx.fillRect(340, 340, 600, 115); ctx.strokeRect(340, 340, 600, 115);
    ctx.fillStyle = '#000'; ctx.font = '46px Luckiest Guy';
    ctx.fillText('ACCEPTERA ALLA COOKIES!', W / 2, 400);

    // Pytteliten ljusgrå "Avvisa alla"-länk
    const r = this.rejectPos;
    ctx.fillStyle = '#9ca3af'; ctx.font = '15px sans-serif';
    ctx.fillText('Avvisa alla', r.x + r.w / 2, r.y + r.h / 2);
  },

  onMouseDown(x, y) {
    const r = this.rejectPos;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      SFX.click();
      resolveMicrogame(true, 'INTEGRITET RÄDDAD!');
      return;
    }
    if (x >= 340 && x <= 940 && y >= 340 && y <= 455) {
      playMicroOnce('nope.mp3', 0.9);
      resolveMicrogame(false, 'DU SÅLDE DIN SJÄL!');
    }
  }
};


// --- 46. FASTNAT PÅ 99%! (BANKA LOSS SISTA PROCENTEN) ---
const gameDownload99 = {
  id: 'download99',
  command: 'SLÅ LOSS SISTA PROCENTEN!',
  baseTime: 5.0,
  hits: 0,
  needed: 9,
  shakeX: 0,

  start() {
    this.hits = 0;
    this.needed = 8 + Math.min(5, Math.floor(round / 5));
    this.shakeX = 0;
  },

  update(dt) {
    this.shakeX *= Math.pow(0.001, dt);
  },

  draw(ctx) {
    ctx.fillStyle = '#1e272e'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffeb3b'; ctx.font = '40px Bangers'; ctx.textAlign = 'center';
    ctx.fillText('⬇️ NEDLADDNINGEN FASTNADE PÅ 99% — BANKA PÅ MÄTAREN!', W / 2, 160);

    const bx = 240 + this.shakeX, by = 300;
    ctx.fillStyle = '#111'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 6;
    ctx.fillRect(bx, by, 800, 95); ctx.strokeRect(bx, by, 800, 95);

    ctx.fillStyle = '#2ecc71';
    ctx.fillRect(bx + 6, by + 6, 780, 83); // 99% full!

    ctx.fillStyle = '#fff'; ctx.font = '52px sans-serif'; ctx.textBaseline = 'middle';
    ctx.fillText('99%', W / 2 + this.shakeX, by + 48);

    ctx.fillStyle = '#90caf9'; ctx.font = '28px sans-serif';
    ctx.fillText(`Klicka på mätaren eller hamra SPACE! (${this.hits} / ${this.needed})`, W / 2, 470);
  },

  bang() {
    SFX.click();
    this.hits++;
    this.shakeX = (Math.random() < 0.5 ? -1 : 1) * 18;
    if (this.hits >= this.needed) {
      playMicroOnce('ding-sound-effect_1.mp3', 0.9);
      resolveMicrogame(true, '100% KLAR!');
    }
  },

  onMouseDown(x, y) {
    if (x >= 220 && x <= 1060 && y >= 280 && y <= 415) this.bang();
  },

  onKeyDown(e) {
    if (e.code === 'Space') this.bang();
  }
};


// --- 57. CAPTCHA: JAG ÄR INTE EN ROBOT! (INGEN TIMER, MAX 3 FÖRSÖK) ---
const gameCaptcha = {
  id: 'captcha',
  noTimer: true,
  command: 'BEVISA ATT DU INTE ÄR EN ROBOT!',
  baseTime: 99,
  step: 'box', // 'box' | 'spinning' | 'grid'
  spinT: 0,
  attemptsLeft: 3,
  targetIcon: '🚦',
  targetName: 'TRAFIKLJUS',
  cells: [],
  wrongMsg: '',

  challenges: [
    { icon: '🚦', name: 'TRAFIKLJUS', decoys: ['🚗', '🚌', '🚲', '🚧', '⛽'] },
    { icon: '🚲', name: 'CYKLAR',     decoys: ['🚗', '🛵', '🚌', '🚦', '🛑'] },
    { icon: '🍄', name: 'SVAMPAR',    decoys: ['⭐', '🔥', '🍒', '💎', '🐢'] },
    { icon: '🚒', name: 'BRANDBILAR', decoys: ['🚓', '🚑', '🚕', '🚌', '🚜'] }
  ],

  start() {
    this.step = 'box';
    this.spinT = 0;
    this.attemptsLeft = 3;
    this.wrongMsg = '';
    this.buildGrid();
  },

  buildGrid() {
    const ch = this.challenges[Math.floor(Math.random() * this.challenges.length)];
    this.targetIcon = ch.icon;
    this.targetName = ch.name;

    // 3 eller 4 rätta rutor i ett 3x3-rutnät
    const correctCount = 3 + Math.floor(Math.random() * 2);
    const list = [];
    for (let i = 0; i < 9; i++) {
      const isMatch = i < correctCount;
      list.push({
        icon: isMatch ? ch.icon : ch.decoys[Math.floor(Math.random() * ch.decoys.length)],
        isMatch,
        selected: false
      });
    }
    this.cells = list.sort(() => Math.random() - 0.5);
  },

  update(dt) {
    if (this.step === 'spinning') {
      this.spinT -= dt;
      if (this.spinT <= 0) {
        this.step = 'grid';
        playMicroOnce('pling.mp3', 0.8);
      }
    }
  },

  draw(ctx) {
    ctx.fillStyle = '#eceff1';
    ctx.fillRect(0, 0, W, H);

    // Webbläsar-topp
    ctx.fillStyle = '#263238';
    ctx.fillRect(0, 0, W, 68);

    if (this.step === 'box' || this.step === 'spinning') {
      // Klassisk reCAPTCHA-ruta i mitten
      const bx = W / 2 - 260, by = H / 2 - 75, bw = 520, bh = 150;
      ctx.fillStyle = '#f9f9f9';
      ctx.strokeStyle = '#d3d3d3';
      ctx.lineWidth = 4;
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeRect(bx, by, bw, bh);

      // Kryssruta / Spinner till vänster
      const cx = bx + 65, cy = by + 75;
      if (this.step === 'box') {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#9e9e9e';
        ctx.lineWidth = 4;
        ctx.fillRect(cx - 26, cy - 26, 52, 52);
        ctx.strokeRect(cx - 26, cy - 26, 52, 52);
      } else {
        ctx.strokeStyle = '#1a73e8';
        ctx.lineWidth = 6;
        const a = performance.now() / 140;
        ctx.beginPath();
        ctx.arc(cx, cy, 22, a, a + Math.PI * 1.4);
        ctx.stroke();
      }

      ctx.fillStyle = '#222';
      ctx.font = 'bold 28px sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('Jag är inte en robot', bx + 115, cy);

      // reCAPTCHA-ikon till höger
      ctx.font = '40px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('♻️', bx + bw - 55, cy - 10);
      ctx.fillStyle = '#777';
      ctx.font = '12px sans-serif';
      ctx.fillText('reCAPTCHA', bx + bw - 55, cy + 28);
      return;
    }

    // STEG 2: 3x3 Bild-CAPTCHA
    const gx = W / 2 - 225, gy = 95, gw = 450;

    // Blå instruktionsheader
    ctx.fillStyle = '#1a73e8';
    ctx.fillRect(gx, gy, gw, 105);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = '20px sans-serif';
    ctx.fillText('Markera alla rutor med', gx + 20, gy + 32);
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(this.targetName, gx + 20, gy + 72);
    ctx.font = '46px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(this.targetIcon, gx + gw - 20, gy + 55);

    // 3x3 rutnät
    const cellSize = 142;
    const gap = 8;
    const startY = gy + 113;

    this.cells.forEach((c, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const x = gx + 4 + col * (cellSize + gap);
      const y = startY + row * (cellSize + gap);

      ctx.fillStyle = c.selected ? '#d2e3fc' : '#ffffff';
      ctx.strokeStyle = c.selected ? '#1a73e8' : '#b0bec5';
      ctx.lineWidth = c.selected ? 6 : 3;
      ctx.fillRect(x, y, cellSize, cellSize);
      ctx.strokeRect(x, y, cellSize, cellSize);

      ctx.font = c.selected ? '62px sans-serif' : '74px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(c.icon, x + cellSize / 2, y + cellSize / 2 + 2);

      if (c.selected) {
        ctx.fillStyle = '#1a73e8';
        ctx.beginPath();
        ctx.arc(x + 24, y + 24, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 18px sans-serif';
        ctx.fillText('✓', x + 24, y + 25);
      }
    });

    // Bottenrad + Försök kvar + VERIFIERA-knapp
    const botY = startY + 3 * (cellSize + gap) + 4;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(gx, botY, gw, 64);

    ctx.textAlign = 'left';
    if (this.wrongMsg) {
      ctx.fillStyle = '#d93025';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText(this.wrongMsg, gx + 14, botY + 22);
      ctx.fillStyle = '#555';
      ctx.font = '14px sans-serif';
      ctx.fillText(`Försök kvar: ${this.attemptsLeft} / 3`, gx + 14, botY + 45);
    } else {
      ctx.fillStyle = '#333';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText(`Försök kvar: ${this.attemptsLeft} / 3`, gx + 14, botY + 33);
    }

    ctx.fillStyle = '#1a73e8';
    ctx.fillRect(gx + gw - 165, botY + 8, 152, 48);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('VERIFIERA', gx + gw - 89, botY + 33);
  },

  onMouseDown(x, y) {
    if (this.step === 'box') {
      const bx = W / 2 - 260, by = H / 2 - 75;
      if (x >= bx && x <= bx + 520 && y >= by && y <= by + 150) {
        SFX.click();
        this.step = 'spinning';
        this.spinT = 0.55;
      }
      return;
    }

    if (this.step !== 'grid') return;

    const gx = W / 2 - 225, gy = 95, gw = 450;
    const cellSize = 142, gap = 8, startY = gy + 113;

    // Klick i 3x3-rutorna
    this.cells.forEach((c, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const cx = gx + 4 + col * (cellSize + gap);
      const cy = startY + row * (cellSize + gap);
      if (x >= cx && x <= cx + cellSize && y >= cy && y <= cy + cellSize) {
        SFX.click();
        c.selected = !c.selected;
      }
    });

    // Klick på VERIFIERA
    const botY = startY + 3 * (cellSize + gap) + 4;
    if (x >= gx + gw - 165 && x <= gx + gw - 13 && y >= botY + 8 && y <= botY + 56) {
      const allCorrect = this.cells.every(c => c.selected === c.isMatch);
      if (allCorrect) {
        playMicroOnce('ding-sound-effect_1.mp3', 0.9);
        resolveMicrogame(true, 'INTE EN ROBOT!');
      } else {
        this.attemptsLeft--;
        if (this.attemptsLeft <= 0) {
          playMicroOnce('windows_error.wav', 0.95);
          playMicroOnce('kaos_laugh.mp3', 0.85);
          resolveMicrogame(false, '3 FEL! DU ÄR EN ROBOT! 🤖');
        } else {
          playMicroOnce('windows_error.wav', 0.85);
          this.wrongMsg = 'Fel! Försök igen...';
          this.buildGrid();
        }
      }
    }
  }
};

// --- 58. HITTA RÄTT NEDLADDNINGSKNAPP! (INGEN TIMER) ---
const gameFakeDownload = {
  id: 'fakeDownload',
  noTimer: true,
  command: 'LADDA NER RÄTT FIL (INTE VIRUS)!',
  baseTime: 99,
  realLink: { x: 0, y: 0, w: 260, h: 28 },
  fakeButtons: [],
  blinkT: 0,

  start() {
    this.blinkT = 0;
    this.fakeButtons = [
      { x: 250, y: 185, w: 340, h: 76, label: '⬇️ DOWNLOAD NOW (FAST)', color: '#2ecc71' },
      { x: 690, y: 185, w: 340, h: 76, label: '▶ START DOWNLOAD',      color: '#27ae60' },
      { x: 250, y: 455, w: 360, h: 82, label: '⚡ FREE DOWNLOAD .EXE',  color: '#00c853' },
      { x: 670, y: 455, w: 360, h: 82, label: '📥 CLICK TO DOWNLOAD',   color: '#2ecc71' }
    ];

    // Slumpa var den riktiga diskreta länken gömmer sig
    const spots = [
      { x: 255, y: 392 },
      { x: 760, y: 392 },
      { x: 510, y: 572 }
    ];
    const p = spots[Math.floor(Math.random() * spots.length)];
    this.realLink = { x: p.x, y: p.y, w: 270, h: 28 };
  },

  update(dt) {
    this.blinkT += dt * 8;
  },

  draw(ctx) {
    ctx.fillStyle = '#e5e7eb';
    ctx.fillRect(0, 0, W, H);

    // Webbsida-kort
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#9ca3af';
    ctx.lineWidth = 4;
    ctx.fillRect(190, 95, 900, 540);
    ctx.strokeRect(190, 95, 900, 540);

    // Header på nedladdningssidan
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(190, 95, 900, 62);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('📁 MegaShare_FreeHost.net — Fil: lanbit_pack_v2.zip (4.2 MB)', 215, 126);

    // Mittenruta med filinfo
    ctx.fillStyle = '#f3f4f6';
    ctx.strokeStyle = '#d1d5db';
    ctx.lineWidth = 2;
    ctx.fillRect(240, 290, 800, 140);
    ctx.strokeRect(240, 290, 800, 140);

    ctx.fillStyle = '#111827';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('Filnamn: lanbit_pack_v2.zip  |  MD5: 9f8a2c1b  |  Status: Redo', 260, 325);
    ctx.fillStyle = '#4b5563';
    ctx.font = '17px sans-serif';
    ctx.fillText('Varning: Klicka inte på reklamknappar som laddar ner Setup_Installer.exe!', 260, 360);

    // Riktig nedladdningslänk (diskret blå/grå textlänk)
    const r = this.realLink;
    ctx.fillStyle = '#2563eb';
    ctx.font = 'underline 18px sans-serif';
    ctx.fillText('🔗 Direktlänk: lanbit_pack_v2.zip', r.x, r.y + 14);
    ctx.fillRect(r.x, r.y + 24, 255, 2);

    // 4 falska blinkande gröna jätteknappar
    const pulse = Math.floor(this.blinkT) % 2 === 0;
    for (const b of this.fakeButtons) {
      ctx.fillStyle = pulse ? b.color : '#16a34a';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 4;
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeRect(b.x, b.y, b.w, b.h);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 24px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
    }
  },

  onMouseDown(x, y) {
    const r = this.realLink;
    if (x >= r.x - 8 && x <= r.x + r.w && y >= r.y - 6 && y <= r.y + r.h + 6) {
      playMicroOnce('ding-sound-effect_1.mp3', 0.9);
      resolveMicrogame(true, 'RÄTT FIL NEDLADDAD!');
      return;
    }

    for (const b of this.fakeButtons) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        playMicroOnce('windows_error.wav', 0.95);
        resolveMicrogame(false, 'DU LADDADE NER VIRUS.EXE!');
        return;
      }
    }
  }
};

// --- 59. VIDEON BUFFRAR! BYT TILL 1080p HD (INGEN TIMER + KLICKFÄLLA) ---
const BUFFER_VIDEO_POOL = [
  { id: 'YouTube', src: 'mariokart.mp4',                     url: 'https://www.youtube.com/watch?v=J5oyGJ1Anyk' },
  { id: 'SJ',      src: '../../lanbit_antivirus/sj.mp4',     url: 'https://www.sj.se' },
  { id: 'Vy',      src: '../../lanbit_antivirus/vy.mp4',     url: 'https://www.vy.no' },
  { id: 'DSB',     src: '../../lanbit_antivirus/dsb.mp4',    url: 'https://www.dsb.dk' },
  { id: 'VR',      src: '../../lanbit_antivirus/vrresa.mp4', url: 'https://www.vrresa.se' },
  { id: 'Telia',   src: '../../lanbit_antivirus/telia.mp4',  url: 'https://www.telia.se' }
];

const bufferVideoEl = document.createElement('video');
bufferVideoEl.loop = true;
bufferVideoEl.playsInline = true;
bufferVideoEl.muted = true;

const lowResCanvas = document.createElement('canvas');
lowResCanvas.width = 64;
lowResCanvas.height = 36;
const lowResCtx = lowResCanvas.getContext('2d');

const gameVideoQuality = {
  id: 'videoQuality',
  noTimer: true,
  command: 'STOPPA BUFFRINGEN! STÄLL IN 1080p!',
  baseTime: 99,
  currentItem: null,
  quality: '144p', // '144p' | '480p' | '1080p'
  menuOpen: false,
  openedLink: false,
  spinAngle: 0,
  stutterT: 0,
  vid: { x: 200, y: 105, w: 880, h: 495 },

  start() {
    this.quality = '144p';
    this.menuOpen = false;
    this.openedLink = false;
    this.spinAngle = 0;
    this.stutterT = 0;

    this.currentItem = getStreamSafeVideo(BUFFER_VIDEO_POOL[Math.floor(Math.random() * BUFFER_VIDEO_POOL.length)]);
    bufferVideoEl.muted = false;
    bufferVideoEl.volume = Math.min(1, 0.65 * (typeof SETTINGS !== 'undefined' ? SETTINGS.volume : 0.85));
    bufferVideoEl.src = this.currentItem.src;
    bufferVideoEl.onerror = () => { return; };
    bufferVideoEl.play().catch(() => {
      bufferVideoEl.muted = true;
      bufferVideoEl.play().catch(() => { return; });
    });
  },

  cleanup() {
    bufferVideoEl.pause();
    bufferVideoEl.removeAttribute('src');
    bufferVideoEl.load();
  },

  update(dt) {
    this.spinAngle += dt * 7;

    if (this.quality !== '1080p') {
      this.stutterT += dt;
      if (this.stutterT > 0.35) {
        this.stutterT = 0;
        if (!bufferVideoEl.paused) bufferVideoEl.pause();
        else bufferVideoEl.play().catch(() => { return; });
      }
    }
  },

  draw(ctx) {
    ctx.fillStyle = '#0f0f0f';
    ctx.fillRect(0, 0, W, H);

    const v = this.vid;

    // Rita video: pixlig 144p eller knivskarp 1080p
    if (bufferVideoEl.readyState >= 2 && bufferVideoEl.videoWidth > 0) {
      if (this.quality === '1080p') {
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(bufferVideoEl, v.x, v.y, v.w, v.h);
      } else {
        lowResCtx.drawImage(bufferVideoEl, 0, 0, 64, 36);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(lowResCanvas, v.x, v.y, v.w, v.h);
        ctx.imageSmoothingEnabled = true;
      }
    } else {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(v.x, v.y, v.w, v.h);
      ctx.fillStyle = '#fff';
      ctx.font = '32px Bangers';
      ctx.textAlign = 'center';
      ctx.fillText(`🎬 ${this.currentItem ? this.currentItem.id : 'VIDEO'} (144p BUFFRAR...)`, W / 2, v.y + 120);
    }

    // Mörk overlay + snurrande buffringscirkel
    if (this.quality !== '1080p') {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.fillRect(v.x, v.y, v.w, v.h);

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(W / 2, v.y + v.h / 2 - 20, 44, this.spinAngle, this.spinAngle + Math.PI * 1.35);
      ctx.stroke();

      ctx.fillStyle = '#ffeb3b';
      ctx.font = 'bold 26px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`Buffrar (${this.quality})... Klicka ⚙️ och välj 1080p HD!`, W / 2, v.y + v.h / 2 + 52);
    }

    // Spelarens bottenlist
    const barY = v.y + v.h - 54;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.88)';
    ctx.fillRect(v.x, barY, v.w, 54);

    ctx.fillStyle = '#ff0000';
    ctx.fillRect(v.x, barY, v.w * 0.35, 5);

    ctx.fillStyle = '#fff';
    ctx.font = '24px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.quality === '1080p' ? '▶  0:14 / 1:30' : '⏸  BUFFRAR...', v.x + 18, barY + 29);

    // Kugghjul ⚙️ nere till höger
    const gearX = v.x + v.w - 110;
    ctx.fillStyle = this.menuOpen ? '#ffca28' : '#333';
    ctx.fillRect(gearX, barY + 8, 96, 38);
    ctx.fillStyle = this.menuOpen ? '#000' : '#fff';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`⚙️ ${this.quality}`, gearX + 48, barY + 28);

    // Kvalitetsmeny ovanför kugghjulet
    if (this.menuOpen) {
      const mx = v.x + v.w - 230;
      const my = barY - 165;
      ctx.fillStyle = 'rgba(20, 20, 20, 0.96)';
      ctx.strokeStyle = '#ffca28';
      ctx.lineWidth = 3;
      ctx.fillRect(mx, my, 220, 158);
      ctx.strokeRect(mx, my, 220, 158);

      const opts = ['1080p HD', '480p', '144p (Auto)'];
      opts.forEach((label, idx) => {
        const oy = my + 12 + idx * 46;
        ctx.fillStyle = idx === 0 ? '#1b5e20' : '#262626';
        ctx.fillRect(mx + 10, oy, 200, 38);
        ctx.fillStyle = idx === 0 ? '#39ff14' : '#ffffff';
        ctx.font = 'bold 20px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(label, mx + 110, oy + 20);
      });
    }
  },

  onMouseDown(x, y) {
    if (this.openedLink) return;
    const v = this.vid;
    const barY = v.y + v.h - 54;
    const gearX = v.x + v.w - 110;

    // 1. Öppna/stäng kugghjulet ⚙️
    if (x >= gearX && x <= gearX + 96 && y >= barY + 8 && y <= barY + 46) {
      SFX.click();
      this.menuOpen = !this.menuOpen;
      return;
    }

    // 2. Klick i kvalitetsmenyn
    if (this.menuOpen) {
      const mx = v.x + v.w - 230;
      const my = barY - 165;
      if (x >= mx + 10 && x <= mx + 210 && y >= my && y <= my + 158) {
        if (y >= my + 12 && y <= my + 50) {
          this.quality = '1080p';
          this.menuOpen = false;
          bufferVideoEl.play().catch(() => { return; });
          playMicroOnce('ding-sound-effect_1.mp3', 0.9);
          resolveMicrogame(true, '1080p HD! SLUT PÅ BUFFRING!');
        } else if (y >= my + 58 && y <= my + 96) {
          SFX.click();
          this.quality = '480p';
          this.menuOpen = false;
        } else if (y >= my + 104 && y <= my + 142) {
          playMicroOnce('windows_error.wav', 0.85);
          this.quality = '144p';
          this.menuOpen = false;
        }
        return;
      }
    }

    // 3. Klickade på själva videoytan (utanför kontrollpanelen) = öppnar YouTube / annonsören & fail!
    if (x >= v.x && x <= v.x + v.w && y >= v.y && y < barY && this.currentItem) {
      this.openedLink = true;
      playMicroOnce('crash_woah.mp3', 0.9);
      resolveMicrogame(false, `ÖPPNADE ${this.currentItem.id.toUpperCase()}!`);
      window.open(this.currentItem.url, '_blank');
    }
  }
};

// --- 80. MODERN MUSIK (BT / TRÅDBUNDEN HÖGTALARE -> MOBIL/PADDA/DATOR -> LOGGA IN (SPARA EJ) -> PAUSA APP -> LOGGA UT!) ---
const MODERN_POP_TRACKS = [
  // 2000-tal (Pop, Eurodance & Klubb)
  { file: '../everytime_we_touch.mp3',      chorusAt: 38 },
  { file: '../infinity_2008.mp3',           chorusAt: 30 },
  { file: '../one_more_time.mp3',           chorusAt: 45 },
  { file: '../god_is_a_dj.mp3',             chorusAt: 35 },
  { file: '../bad_romance.mp3',             chorusAt: 46 },
  { file: '../tik_tok.mp3',                 chorusAt: 32 },
  { file: '../low.mp3',                     chorusAt: 28 },
  { file: '../yeah.mp3',                    chorusAt: 30 },
  { file: '../bring_me_to_life.mp3',        chorusAt: 44 },
  { file: '../in_the_end.mp3',              chorusAt: 38 },
  { file: '../levels.mp3',                  chorusAt: 32 },
  { file: '../dont_you_worry_child.mp3',    chorusAt: 48 },
  { file: '../clarity.mp3',                 chorusAt: 45 },
  { file: '../animals.mp3',                 chorusAt: 30 },
  { file: '../faded.mp3',                   chorusAt: 46 },
  { file: '../titanium.mp3',                chorusAt: 46 },
  { file: '../where_them_girls_at.mp3',     chorusAt: 32 },
  { file: '../on_the_floor.mp3',            chorusAt: 38 },
  { file: '../party_rock_anthem.mp3',       chorusAt: 42 },
  { file: '../gangnam_style.mp3',           chorusAt: 45 },
  { file: '../mr_saxobeat.mp3',             chorusAt: 30 },
  { file: '../stereo_love.mp3',             chorusAt: 32 },
  { file: '../lean_on.mp3',                 chorusAt: 34 },
  { file: '../starships.mp3',               chorusAt: 36 },
  { file: '../beauty_and_a_beat.mp3',       chorusAt: 32 },
  { file: '../counting_stars.mp3',          chorusAt: 38 },
  { file: '../good_feeling.mp3',            chorusAt: 34 },
  { file: '../wild_ones.mp3',               chorusAt: 32 },
  { file: '../where_have_you_been.mp3',     chorusAt: 36 },
  { file: '../miracle.mp3',                 chorusAt: 34 },
  { file: '../rockstar.mp3',                chorusAt: 32 },
  { file: '../old_town_road.mp3',           chorusAt: 24 },
  { file: '../when_we_were_young.mp3',      chorusAt: 48 },
  { file: '../blinding_lights.mp3',         chorusAt: 34 },
  { file: '../levitating.mp3',              chorusAt: 32 },
  { file: '../love_again.mp3',              chorusAt: 36 },
  { file: '../montero.mp3',                 chorusAt: 26 },
  { file: '../rockstar_dababy.mp3',         chorusAt: 28 },
  { file: '../the_business.mp3',            chorusAt: 30 },
  { file: '../headlights.mp3',              chorusAt: 32 },
  { file: '../heartbreak.mp3',              chorusAt: 30 },
  { file: '../forever_young_aw.mp3',        chorusAt: 34 },
  { file: '../tattoo.mp3',                  chorusAt: 38 },
  { file: '../dynamite_bts.mp3',            chorusAt: 32 },
  { file: '../permission_to_dance.mp3',     chorusAt: 34 },
  { file: '../how_you_like_that.mp3',       chorusAt: 30 },
  { file: '../golden.mp3',                  chorusAt: 32 },
  { file: '../ordinary_remix.mp3',          chorusAt: 30 },
  { file: '../sound_of_silence_remix.mp3',  chorusAt: 36 },
  { file: '../popular.mp3',                 chorusAt: 28 },
  { file: '../the_fate_of_ophelia_remix.mp3', chorusAt: 32 },
  { file: '../banan_melon_kiwi_citron.mp3', chorusAt: 26 },
  { file: '../elektrisk.mp3',               chorusAt: 30 },
  { file: '../my_system.mp3',               chorusAt: 30 },
  { file: '../new_religion.mp3',            chorusAt: 32 }
];

// --- 97. DANSSTOPP-BANAN (BT-HÖGTALARE MED MODERNA LÅTAR, MAX 3 FEL, 60 SEK, VALFRI MICK) ---
const gameBoomboxFreezeRun = {
  id: 'boomboxFreezeRun',
  noTimer: true, // Egen 60-sekunderstimer + max 3 fel!
  command: 'DANSSTOPP! RÖR DIG NÄR MUSIKEN SPELAR — FRYS VID PAUS!',
  baseTime: 99,
  timeLeft: 60.0,
  mistakes: 0,
  maxMistakes: 3,
  musicPlaying: true,
  phaseTimer: 11.5, // Första musikperioden: 10-15 sek
  warnFlashT: 0,
  mistakeCooldown: 0,
  player: { x: 110, y: 450, r: 18, vx: 0, vy: 0, moveAmount: 0 },
  goalX: 1155,
  walls: [],
  keys: {},
  mouseDown: false,
  mouseTarget: { x: 110, y: 450 },
  micActive: false,
  micLevel: 0,
  micStream: null,
  micAnalyser: null,
  micData: null,
  synthBeatT: 0,
  trackLabel: 'BT PARTY MIX',
  _kd: null,
  _ku: null,

  start() {
    this.timeLeft = 60.0;
    this.mistakes = 0;
    this.maxMistakes = 3;
    this.musicPlaying = true;
    this.phaseTimer = 10 + Math.random() * 5; // 10–15 sek innan första pausen!
    this.warnFlashT = 0;
    this.mistakeCooldown = 0;
    this.keys = {};
    this.mouseDown = false;
    this.synthBeatT = 0;

    this.player = { x: 110, y: 455, r: 18, vx: 0, vy: 0, moveAmount: 0 };
    this.mouseTarget = { x: 110, y: 455 };
    this.goalX = 1155;

    // 60-sekunders bana med väggar/slalomhinder så man aktivt måste styra runt banan!
    this.walls = [
      { x: 270, y: 265, w: 34, h: 250 },
      { x: 465, y: 415, w: 34, h: 255 },
      { x: 660, y: 265, w: 34, h: 245 },
      { x: 855, y: 420, w: 34, h: 250 },
      { x: 1020, y: 265, w: 34, h: 215 }
    ];

    // Starta HÖG MODERNA LÅT på BT-högtalaren (filtrera bort ev. retro/8-bit-spår!)
    if (typeof jukeboxAudio !== 'undefined' && jukeboxAudio) jukeboxAudio.pause();
    const rawPool = (typeof MODERN_POP_TRACKS !== 'undefined' && MODERN_POP_TRACKS.length > 0)
      ? MODERN_POP_TRACKS
      : (typeof ANNOYING_CHORUS_TRACKS !== 'undefined' ? ANNOYING_CHORUS_TRACKS : []);

    const modernPool = rawPool.filter(t => {
      const f = (typeof t === 'string' ? t : t.file || '').toLowerCase();
      return !f.includes('retro') && !f.includes('8bit') && !f.includes('nes') && !f.includes('snes') && !f.includes('midi');
    });
    const finalPool = modernPool.length > 0 ? modernPool : rawPool;

    if (finalPool.length > 0) {
      const pick = finalPool[Math.floor(Math.random() * finalPool.length)];
      const file = typeof pick === 'string' ? pick : pick.file;
      const startAt = typeof pick === 'object' ? (pick.chorusAt || 0) : 0;
      this.trackLabel = typeof formatTrackLabel === 'function' ? formatTrackLabel(file) : file;
      playMicroLoop(file, 0.92, startAt);
    } else {
      this.trackLabel = 'MODERN CLUB BASS';
      playRandomChorus(0.92);
    }

    // Valfri mikrofon / röststyrning (om spelaren har aktiverat mick i inställningar/startmeny)
    this.micActive = false;
    this.micLevel = 0;
    if (typeof SETTINGS !== 'undefined' && SETTINGS.useMic && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
        this.micStream = stream;
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const ctx = typeof audioCtx !== 'undefined' && audioCtx ? audioCtx : new AudioCtx();
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        src.connect(analyser);
        this.micAnalyser = analyser;
        this.micData = new Uint8Array(analyser.frequencyBinCount);
        this.micActive = true;
      }).catch(() => {
        this.micActive = false;
      });
    }

    this._kd = (e) => { this.keys[e.code] = true; };
    this._ku = (e) => { this.keys[e.code] = false; };
    window.addEventListener('keydown', this._kd);
    window.addEventListener('keyup', this._ku);
  },

  cleanup() {
    stopMicroAudio();
    this.mouseDown = false;
    if (this.micStream) {
      this.micStream.getTracks().forEach(tr => tr.stop());
      this.micStream = null;
    }
    this.micAnalyser = null;
    this.micActive = false;
    if (this._kd) window.removeEventListener('keydown', this._kd);
    if (this._ku) window.removeEventListener('keyup', this._ku);
    if (typeof startJukebox === 'function') startJukebox();
  },

  setMusicState(shouldPlay) {
    this.musicPlaying = shouldPlay;
    if (shouldPlay) {
      // Spela i 10–15 sekunder nästa omgång
      this.phaseTimer = 10.0 + Math.random() * 5.0;
      if (typeof activeMicroAudio !== 'undefined' && activeMicroAudio) {
        activeMicroAudio.play().catch(() => {});
      }
    } else {
      // Pausa musiken i 2.3–3.8 sekunder (DANSSTOPP!)
      this.phaseTimer = 2.3 + Math.random() * 1.5;
      this.mistakeCooldown = 0.22; // 220 ms mänsklig reaktionstid precis när musiken klipps!
      if (typeof activeMicroAudio !== 'undefined' && activeMicroAudio) {
        activeMicroAudio.pause();
      }
      playMicroOnce('record_scratch.mp3', 0.85);
      tone(220, 'sawtooth', 0.16, 0.09 * SETTINGS.volume, 110);
    }
  },

  registerMistake(reason) {
    if (this.mistakeCooldown > 0) return;
    this.mistakes++;
    this.mistakeCooldown = 1.05;
    this.warnFlashT = 0.55;

    // Knuffa tillbaka spelaren lite som straff
    this.player.x = Math.max(95, this.player.x - 95);
    this.mouseDown = false;

    playMicroOnce('wrong.mp3', 0.92);
    if (typeof FX !== 'undefined') FX.shake(12, 0.25);

    if (this.mistakes >= this.maxMistakes) {
      stopMicroAudio();
      playMicroOnce('downer_noise.mp3', 0.9);
      resolveMicrogame(false, `${reason} (3/3 FEL — DU ÅKTE UT)! 🛑🔊`);
    }
  },

  readMicLevel() {
    if (!this.micActive || !this.micAnalyser || !this.micData) return 0;
    this.micAnalyser.getByteTimeDomainData(this.micData);
    let sum = 0;
    for (let i = 0; i < this.micData.length; i++) {
      const v = (this.micData[i] - 128) / 128;
      sum += v * v;
    }
    return Math.sqrt(sum / this.micData.length);
  },

  update(dt) {
    if (this.mistakes >= this.maxMistakes || this.timeLeft <= 0) return;

    // 1. 60-sekunders nedräkning
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      stopMicroAudio();
      playMicroOnce('downer_noise.mp3', 0.9);
      resolveMicrogame(false, 'TIDEN TOG SLUT (60 SEK)! DU HANN INTE I MÅL! ⏱️');
      return;
    }

    if (this.warnFlashT > 0) this.warnFlashT -= dt;
    if (this.mistakeCooldown > 0) this.mistakeCooldown -= dt;

    // 2. Växla mellan Musik PÅ (10–15 sek) och Musik PAUSAD (några sekunder)
    this.phaseTimer -= dt;
    if (this.phaseTimer <= 0) {
      this.setMusicState(!this.musicPlaying);
    }

    // Om Stream-Safe är aktivt: spela modern club-synth när musicPlaying === true
    if (this.musicPlaying && SETTINGS.streamSafe) {
      this.synthBeatT -= dt;
      if (this.synthBeatT <= 0) {
        this.synthBeatT = 0.25;
        const notes = [130.8, 164.8, 196.0, 246.9, 196.0, 164.8];
        const f = notes[Math.floor(performance.now() / 250) % notes.length];
        tone(f, 'sawtooth', 0.13, 0.08 * SETTINGS.volume);
      }
    }

    // 3. Läs av rörelse från Tangentbord, Mus OCH valfri Mikrofon (röststyrning)
    this.micLevel = this.readMicLevel();
    const voiceMoving = this.micActive && this.micLevel > 0.055;

    let vx = 0, vy = 0;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) vx -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) vx += 1;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) vy -= 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) vy += 1;

    // Mus-styrning (håll inne vänster musknapp för att gå mot pekaren)
    if (vx === 0 && vy === 0 && this.mouseDown) {
      const dx = this.mouseTarget.x - this.player.x;
      const dy = this.mouseTarget.y - this.player.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 8) {
        vx = dx / dist;
        vy = dy / dist;
      }
    }

    // Valfri röststyrning: prata/ropa i micken för att springa framåt!
    if (vx === 0 && vy === 0 && voiceMoving) {
      vx = 1;
    }

    const isMoving = Math.hypot(vx, vy) > 0.05;

    // 4. Om musiken är PAUSAD (Rött ljus) och spelaren rör sig eller pratar i micken -> FEL!
    if (!this.musicPlaying) {
      if (isMoving || voiceMoving) {
        this.registerMistake(voiceMoving ? 'DU PRATADE NÄR MUSIKEN PAUSADES!' : 'DU RÖRDE DIG VID DANSSTOPP!');
      }
      return;
    }

    // 5. Flytta spelaren runt banan när BT-högtalaren lyser GRÖNT
    if (isMoving) {
      const len = Math.hypot(vx, vy);
      const speed = 155; // Lagom fart för att klara banan på ~25-45 sek av de 60 sek
      const nextX = Math.max(82, Math.min(W - 82, this.player.x + (vx / len) * speed * dt));
      const nextY = Math.max(275, Math.min(H - 65, this.player.y + (vy / len) * speed * dt));

      // Kollision mot banans slalomväggar (separat X och Y så man glider snyggt längs väggar)
      if (!this.hitsWall(nextX, this.player.y, this.player.r)) this.player.x = nextX;
      if (!this.hitsWall(this.player.x, nextY, this.player.r)) this.player.y = nextY;
    }

    // 6. Vinst när man når mållinjen!
    if (this.player.x + this.player.r >= this.goalX) {
      stopMicroAudio();
      playMicroOnce('ding-sound-effect_1.mp3', 0.95);
      resolveMicrogame(true, `MÅL! KLARAT MED ${this.mistakes}/${this.maxMistakes} FEL & ${Math.ceil(this.timeLeft)}s KVAR! 🎉🕺`);
    }
  },

  hitsWall(cx, cy, r) {
    for (const w of this.walls) {
      const closestX = Math.max(w.x, Math.min(cx, w.x + w.w));
      const closestY = Math.max(w.y, Math.min(cy, w.y + w.h));
      if (Math.hypot(cx - closestX, cy - closestY) < r) return true;
    }
    return false;
  },

  drawBoombox(ctx, bx, by) {
    // Stor Bluetooth-högtalare / modern bandspelare i mitten upptill
    const beat = this.musicPlaying ? Math.abs(Math.sin(performance.now() / 110)) * 6 : 0;

    ctx.save();
    // Bärhandtag
    ctx.strokeStyle = '#90a4ae';
    ctx.lineWidth = 8;
    ctx.strokeRect(bx - 125, by - 58, 250, 26);

    // Högtalarlåda
    ctx.fillStyle = '#1c222d';
    ctx.strokeStyle = this.musicPlaying ? '#00e676' : '#ff1744';
    ctx.lineWidth = 5;
    ctx.fillRect(bx - 185, by - 36, 370, 126);
    ctx.strokeRect(bx - 185, by - 36, 370, 126);

    // Vänster & höger baselement med pulserande LED-ring
    [-125, 125].forEach(offsetX => {
      ctx.fillStyle = '#0d1117';
      ctx.beginPath();
      ctx.arc(bx + offsetX, by + 28, 42 + beat, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = this.musicPlaying ? '#00e676' : '#ff1744';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(bx + offsetX, by + 28, 36 + beat * 0.6, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#37474f';
      ctx.beginPath();
      ctx.arc(bx + offsetX, by + 28, 16, 0, Math.PI * 2);
      ctx.fill();
    });

    // Mittendisplay på BT-högtalaren (GRÖNT = KÖR / RÖTT = DANSSTOPP!)
    ctx.fillStyle = this.musicPlaying ? '#1b5e20' : '#b71c1c';
    ctx.fillRect(bx - 74, by - 22, 148, 98);

    ctx.fillStyle = this.musicPlaying ? '#69f0ae' : '#ffeb3b';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.musicPlaying ? '🟢 SPELAR!' : '🛑 PAUS!', bx, by + 6);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(this.musicPlaying ? 'FLYTTA DIG NU!' : 'STÅ HELT STILLA!', bx, by + 32);

    ctx.fillStyle = '#b0bec5';
    ctx.font = '10px monospace';
    const shortTitle = (SETTINGS.streamSafe ? 'STREAM-SAFE BEAT' : this.trackLabel).slice(0, 20);
    ctx.fillText('BT: ' + shortTitle, bx, by + 56);
    ctx.restore();
  },

  draw(ctx) {
    // Bakgrund (blixtrar rött vid felsteg)
    ctx.fillStyle = this.warnFlashT > 0 ? '#3b0d11' : '#111622';
    ctx.fillRect(0, 0, W, H);

    // Dansgolv / Bana (y = 265 .. H - 45)
    ctx.fillStyle = '#1e2738';
    ctx.strokeStyle = this.musicPlaying ? '#00e676' : '#ff1744';
    ctx.lineWidth = 5;
    ctx.fillRect(65, 265, W - 130, H - 310);
    ctx.strokeRect(65, 265, W - 130, H - 310);

    // Subtilt dansgolvsrutnät
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 2;
    for (let gx = 65; gx < W - 65; gx += 55) {
      ctx.beginPath(); ctx.moveTo(gx, 265); ctx.lineTo(gx, H - 45); ctx.stroke();
    }

    // Målzon till höger
    ctx.fillStyle = 'rgba(0, 230, 118, 0.24)';
    ctx.fillRect(this.goalX, 268, W - 68 - this.goalX, H - 316);
    ctx.fillStyle = '#00e676';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🏁 MÅL', this.goalX + 28, 465);

    // Slalomväggar på banan
    this.walls.forEach(w => {
      ctx.fillStyle = '#37474f';
      ctx.strokeStyle = '#90a4ae';
      ctx.lineWidth = 3;
      ctx.fillRect(w.x, w.y, w.w, w.h);
      ctx.strokeRect(w.x, w.y, w.w, w.h);
    });

    // BT-högtalaren upptill i mitten
    this.drawBoombox(ctx, W / 2, 138);

    // HUD: Tid kvar (60s) & Felräknare (Max 3 fel) till vänster och höger om högtalaren
    ctx.fillStyle = 'rgba(0, 0, 0, 0.82)';
    ctx.strokeStyle = '#ffca28';
    ctx.lineWidth = 3;
    ctx.fillRect(65, 92, 340, 128);
    ctx.strokeRect(65, 92, 340, 128);

    ctx.textAlign = 'left';
    ctx.fillStyle = this.timeLeft <= 10 ? '#ff5252' : '#ffca28';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(`⏱️ TID: ${this.timeLeft.toFixed(1)}s`, 84, 126);

    const crosses = '❌'.repeat(this.mistakes) + '⚪'.repeat(Math.max(0, this.maxMistakes - this.mistakes));
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 21px sans-serif';
    ctx.fillText(`FEL: ${crosses} (${this.mistakes}/3)`, 84, 164);

    ctx.fillStyle = '#90caf9';
    ctx.font = '13px sans-serif';
    ctx.fillText('WASD / Pilar / Håll musknapp = Flytta', 84, 196);

    // Höger HUD-kort: Valfri mikrofon / röststyrning
    ctx.fillStyle = 'rgba(0, 0, 0, 0.82)';
    ctx.strokeStyle = this.micActive ? '#00e5ff' : '#546e7a';
    ctx.lineWidth = 3;
    ctx.fillRect(W - 405, 92, 340, 128);
    ctx.strokeRect(W - 405, 92, 340, 128);

    ctx.fillStyle = this.micActive ? '#00e5ff' : '#b0bec5';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(this.micActive ? '🎤 RÖSTSTYRNING: AKTIV' : '🎤 RÖSTSTYRNING: TILLVAL (AV)', W - 386, 124);
    ctx.fillStyle = '#cfd8dc';
    ctx.font = '13px sans-serif';
    ctx.fillText(
      this.micActive
        ? 'Prata vid GRÖNT för att gå — tyst vid PAUS!'
        : 'Aktivera mick i menyn för röststyrning.',
      W - 386,
      154
    );

    if (this.micActive) {
      ctx.fillStyle = '#222';
      ctx.fillRect(W - 386, 174, 295, 16);
      ctx.fillStyle = this.musicPlaying ? '#00e676' : '#ff1744';
      ctx.fillRect(W - 386, 174, Math.min(295, this.micLevel * 1800), 16);
    }

    // Spelaren på banan
    ctx.fillStyle = this.musicPlaying ? '#00e5ff' : '#ff5252';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(this.player.x, this.player.y, this.player.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.font = '20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(this.musicPlaying ? '🕺' : '🧍', this.player.x, this.player.y + 1);
  },

  onMouseDown(x, y) {
    this.mouseDown = true;
    this.mouseTarget = { x, y };
  },

  onMouseMove(x, y) {
    this.mouseTarget = { x, y };
  },

  onMouseUp() {
    this.mouseDown = false;
  }
};


const gameModernAudioHunt = {
  id: 'modernAudioHunt',
  noTimer: true,
  command: 'STOPPA MUSIKEN VIA MOBIL/PADDA/DATOR & LOGGA UT!',
  baseTime: 99,
  phase: 'findDevice', // 'findDevice' | 'login' | 'savePrompt' | 'apps' | 'logout'
  speakerType: 'bt',   // 'bt' | 'wired'
  targetDevice: 'laptop', // 'phone' | 'tablet' | 'laptop'
  devices: [],
  // Inloggning & lösenord (visas som ****)
  password: '',
  typedPass: '',
  failAttempts: 0,
  peekTimer: 2.6,
  // Musik-app i enheten ('youtube' | 'spotify' | 'webradio')
  musicApp: 'spotify',
  musicPaused: false,
  eqT: 0,
  statusMsg: '',
  timeLimit: 32.0,
  _kd: null,

  start() {
    this.phase = 'findDevice';
    this.speakerType = Math.random() < 0.5 ? 'bt' : 'wired';
    const devTypes = ['phone', 'tablet', 'laptop'];
    this.targetDevice = devTypes[Math.floor(Math.random() * devTypes.length)];
    this.musicApp = ['youtube', 'spotify', 'webradio'][Math.floor(Math.random() * 3)];
    this.musicPaused = false;
    this.failAttempts = 0;
    this.eqT = 0;

    const diffId = SETTINGS.difficulty || 'medium';
    const passLen = diffId === 'hard' ? 6 : (diffId === 'easy' ? 4 : 5);
    this.peekTimer = diffId === 'hard' ? 2.0 : (diffId === 'easy' ? 3.5 : 2.7);
    this.timeLimit = diffId === 'hard' ? 26.0 : (diffId === 'easy' ? 40.0 : 32.0);

    // Slumpa lösenord (siffror + bokstäver)
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let pw = '';
    for (let i = 0; i < passLen; i++) {
      pw += chars[Math.floor(Math.random() * chars.length)];
    }
    this.password = pw;
    this.typedPass = '';

    // Placera ut Mobil, Surfplatta & Dator
    const labels = {
      phone:  { icon: '📱', name: 'MOBIL' },
      tablet: { icon: '📟', name: 'SURFPLATTA' },
      laptop: { icon: '💻', name: 'DATOR' }
    };
    this.devices = devTypes.map((id, idx) => ({
      id,
      icon: labels[id].icon,
      name: labels[id].name,
      x: 270 + idx * 370,
      y: 445,
      isConnected: id === this.targetDevice
    }));

    this.statusMsg = this.speakerType === 'bt'
      ? 'Bluetooth-högtalaren blinkar blått! Klicka på enheten som är ansluten via BT!'
      : 'Trådbunden högtalare spelar! Följ ljudkabeln till rätt enhet!';

    const pick = MODERN_POP_TRACKS[Math.floor(Math.random() * MODERN_POP_TRACKS.length)];
    playMicroLoop(pick.file, 0.78, pick.chorusAt);

    this._kd = (e) => {
      if (this.phase !== 'login') return;
      if (e.key === 'Backspace') {
        this.typedPass = this.typedPass.slice(0, -1);
        SFX.click();
      } else if (e.key === 'Enter') {
        this.submitPassword();
      } else {
        const ch = e.key.toUpperCase();
        if (ch.length === 1 && /[A-Z0-9]/.test(ch) && this.typedPass.length < this.password.length + 2) {
          this.typedPass += ch;
          SFX.click();
        }
      }
    };
    window.addEventListener('keydown', this._kd);
  },

  cleanup() {
    stopMicroAudio();
    if (this._kd) window.removeEventListener('keydown', this._kd);
  },

  submitPassword() {
    if (this.typedPass.toUpperCase() === this.password) {
      SFX.click();
      this.phase = 'savePrompt';
      this.statusMsg = '⚠️ Välj "SPARA EJ" på lösenordsfrågan!';
    } else {
      this.typedPass = '';
      this.failAttempts++;
      if (this.failAttempts >= 3) { 
        playMicroOnce('windows_error.wav', 0.9);
      this.statusMsg = '❌ Åtkomst nekad!';
      playMicroOnce('burglar-alarm.mp3', 0.9);
      resolveMicrogame(false, 'FÖR MÅNGA FELAKTIGA INLOGGNINGSFÖRSÖK!');
       } else {
      playMicroOnce('windows_error.wav', 0.9);
      this.statusMsg = '❌ Fel lösenord! Försök igen!';
      }
    }
  },

  update(dt) {
    this.eqT += dt * 10;
    this.timeLimit -= dt;
    if (this.timeLimit <= 0) {
      stopMicroAudio();
      playMicroOnce('sad_trombone.mp3', 0.9);
      resolveMicrogame(false, 'TIDEN TOG SLUT! HÖGTALAREN SPELAR ÄN!');
      return;
    }

    if (this.phase === 'login' && this.peekTimer > 0) {
      this.peekTimer = Math.max(0, this.peekTimer - dt);
    }
  },

  draw(ctx) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#ffeb3b';
    ctx.font = '30px Russo One, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`🔊 MODERN MUSIK-JAKT (${Math.ceil(this.timeLimit)}s)`, W / 2, 92);

    // === FAS 1: HITTA VILKEN ENHET SOM DRIVER HÖGTALAREN ===
    if (this.phase === 'findDevice') {
      // Högtalaren upptill i mitten
      const sx = W / 2, sy = 215;
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = this.speakerType === 'bt' ? '#00e5ff' : '#ffca28';
      ctx.lineWidth = 5;
      ctx.fillRect(sx - 135, sy - 58, 270, 116);
      ctx.strokeRect(sx - 135, sy - 58, 270, 116);

      ctx.font = '48px sans-serif';
      ctx.fillText('🔊', sx - 75, sy);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(this.speakerType === 'bt' ? 'BLUETOOTH-HÖGTALARE' : 'TRÅDBUNDEN HÖGTALARE', sx + 22, sy - 12);
      ctx.fillStyle = '#39ff14';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText(this.speakerType === 'bt' ? '🔵 Ansluten: BT-AUDIO' : '🔌 Följ kabeln!', sx + 22, sy + 18);

      // Rita kabel eller BT-signal till den anslutna enheten
      const targetDev = this.devices.find(d => d.isConnected);
      if (targetDev) {
        if (this.speakerType === 'wired') {
          ctx.strokeStyle = '#ff5252';
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.moveTo(sx, sy + 58);
          ctx.bezierCurveTo(sx, 330, targetDev.x, 330, targetDev.x, targetDev.y - 80);
          ctx.stroke();
        } else {
          // Pulserande Bluetooth-vågor ovanför rätt enhet
          ctx.strokeStyle = '#00e5ff';
          ctx.lineWidth = 4;
          ctx.setLineDash([10, 8]);
          ctx.beginPath();
          ctx.moveTo(sx, sy + 58);
          ctx.lineTo(targetDev.x, targetDev.y - 85);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }

      // Rita de 3 enheterna (Mobil, Surfplatta, Dator)
      for (const d of this.devices) {
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 5;
        ctx.fillRect(d.x - 125, d.y - 80, 250, 165);
        ctx.strokeRect(d.x - 125, d.y - 80, 250, 165);

        ctx.font = '68px sans-serif';
        ctx.fillText(d.icon, d.x, d.y - 16);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 20px Russo One, sans-serif';
        ctx.fillText(d.name, d.x, d.y + 48);

        if (this.speakerType === 'bt' && d.isConnected) {
          ctx.fillStyle = '#00e5ff';
          ctx.font = 'bold 14px sans-serif';
          ctx.fillText('🔵 BT ANSLUTEN', d.x, d.y - 62);
        }
      }

      ctx.fillStyle = '#ffeb3b';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(this.statusMsg, W / 2, H - 35);
      return;
    }

    // === SKÄRMRAM FÖR MOBIL / SURFPLATTA / DATOR ===
    const scrX = 220, scrY = 135, scrW = 840, scrH = 485;
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 6;
    ctx.fillRect(scrX, scrY, scrW, scrH);
    ctx.strokeRect(scrX, scrY, scrW, scrH);

    // Topp-statuslist i enheten
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(scrX, scrY, scrW, 42);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`📶 ${this.targetDevice.toUpperCase()}  •  🔊 Spelar musik`, scrX + 18, scrY + 22);

    // === FAS 2: LOGGA IN (MEMORERA LÖSENORD + VISAS SOM ****) ===
    if (this.phase === 'login') {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 28px Russo One, sans-serif';
      ctx.fillText('🔒 ENHETEN ÄR LÅST — LOGGA IN!', W / 2, scrY + 100);

      // Post-it-lapp med lösenordet som göms efter peekTimer!
      ctx.fillStyle = '#fff59d';
      ctx.strokeStyle = '#fbc02d';
      ctx.lineWidth = 4;
      ctx.fillRect(W / 2 - 190, scrY + 130, 380, 74);
      ctx.strokeRect(W / 2 - 190, scrY + 130, 380, 74);

      ctx.fillStyle = '#111';
      if (this.peekTimer > 0) {
        ctx.font = 'bold 15px sans-serif';
        ctx.fillText(`MEMORERA LÖSENORDET (${this.peekTimer.toFixed(1)}s):`, W / 2, scrY + 150);
        ctx.font = 'bold 30px sans-serif';
        ctx.fillText(this.password, W / 2, scrY + 180);
      } else {
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText('🙈 LAPPEN GÖMD! SKRIV LÖSENORDET:', W / 2, scrY + 168);
      }

      // Lösenordsfält (visar bara ****!)
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#39ff14';
      ctx.lineWidth = 4;
      ctx.fillRect(W / 2 - 210, scrY + 230, 420, 62);
      ctx.strokeRect(W / 2 - 210, scrY + 230, 420, 62);

      const masked = '*'.repeat(this.typedPass.length) || 'Skriv lösenord...';
      ctx.fillStyle = this.typedPass.length > 0 ? '#39ff14' : '#64748b';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText(masked, W / 2, scrY + 263);

      // LOGGA IN-knapp
      ctx.fillStyle = '#2ecc71';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 4;
      ctx.fillRect(W / 2 - 140, scrY + 320, 280, 64);
      ctx.strokeRect(W / 2 - 140, scrY + 320, 280, 64);
      ctx.fillStyle = '#000';
      ctx.font = 'bold 24px Russo One, sans-serif';
      ctx.fillText('LOGGA IN [ENTER]', W / 2, scrY + 353);

      ctx.fillStyle = '#ffeb3b';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText(this.statusMsg, W / 2, H - 35);
      return;
    }

    // === FAS 3: SPARA LÖSENORD?-POPUP (MÅSTE VÄLJA "SPARA EJ"!) ===
    if (this.phase === 'savePrompt') {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#111827';
      ctx.strokeStyle = '#ffca28';
      ctx.lineWidth = 5;
      ctx.fillRect(W / 2 - 270, scrY + 120, 540, 230);
      ctx.strokeRect(W / 2 - 270, scrY + 120, 540, 230);

      ctx.fillStyle = '#fff';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText('🔑 Vill du spara lösenordet på den här enheten?', W / 2, scrY + 175);

      // Fäll-knapp: SPARA
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(W / 2 - 210, scrY + 240, 180, 64);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 22px Russo One, sans-serif';
      ctx.fillText('SPARA', W / 2 - 120, scrY + 273);

      // Rätt knapp: SPARA EJ
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(W / 2 + 30, scrY + 240, 180, 64);
      ctx.fillStyle = '#fff';
      ctx.fillText('SPARA EJ', W / 2 + 120, scrY + 273);

      ctx.fillStyle = '#ffeb3b';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText(this.statusMsg, W / 2, H - 35);
      return;
    }

    // === FAS 4: HITTA RÄTT MUSIKAPP (YOUTUBE / SPOTIFY / WEBBRADIO), PAUSA & LOGGA UT! ===
    ctx.textAlign = 'center';
    const apps = [
      { id: 'youtube',  name: 'YouTube',   icon: '▶️', color: '#dc2626' },
      { id: 'spotify',  name: 'Spotify',   icon: '🎧', color: '#16a34a' },
      { id: 'webradio', name: 'Webbradio', icon: '📻', color: '#d97706' }
    ];

    apps.forEach((app, idx) => {
      const ax = scrX + 165 + idx * 255;
      const ay = scrY + 215;
      const isPlayingApp = app.id === this.musicApp && !this.musicPaused;

      ctx.fillStyle = isPlayingApp ? app.color : '#334155';
      ctx.strokeStyle = isPlayingApp ? '#ffeb3b' : '#64748b';
      ctx.lineWidth = isPlayingApp ? 5 : 3;
      ctx.fillRect(ax - 105, ay - 110, 210, 225);
      ctx.strokeRect(ax - 105, ay - 110, 210, 225);

      ctx.font = '46px sans-serif';
      ctx.fillText(app.icon, ax, ay - 62);

      ctx.fillStyle = '#fff';
      ctx.font = 'bold 22px Russo One, sans-serif';
      ctx.fillText(app.name, ax, ay - 16);

      // Rörlig equalizer på appen som spelar musik!
      if (isPlayingApp) {
        for (let b = 0; b < 5; b++) {
          const bh = 12 + Math.abs(Math.sin(this.eqT + b * 1.3)) * 26;
          ctx.fillStyle = '#39ff14';
          ctx.fillRect(ax - 44 + b * 18, ay + 42 - bh, 12, bh);
        }
      } else {
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 15px sans-serif';
        ctx.fillText(app.id === this.musicApp ? 'PAUSAD' : 'Tyst app', ax, ay + 26);
      }

      // Pausa / Stopp-knapp i varje appkort
      ctx.fillStyle = isPlayingApp ? '#ffeb3b' : '#1e293b';
      ctx.fillRect(ax - 80, ay + 56, 160, 42);
      ctx.fillStyle = isPlayingApp ? '#000' : '#94a3b8';
      ctx.font = 'bold 17px Russo One, sans-serif';
      ctx.fillText(app.id === 'webradio' ? '⏹️ STOPP' : '⏸️ PAUSA', ax, ay + 78);
    });

    // LOGGA UT-knapp längst ner på skärmen (tänds grön när musiken är pausad!)
    ctx.fillStyle = this.musicPaused ? '#2ecc71' : '#475569';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 4;
    ctx.fillRect(W / 2 - 170, scrY + 375, 340, 74);
    ctx.strokeRect(W / 2 - 170, scrY + 375, 340, 74);
    ctx.fillStyle = this.musicPaused ? '#000' : '#cbd5e1';
    ctx.font = 'bold 26px Russo One, sans-serif';
    ctx.fillText('🚪 LOGGA UT', W / 2, scrY + 413);

    ctx.fillStyle = '#ffeb3b';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(
      this.musicPaused
        ? '✅ Musiken är pausad! Klicka nu på LOGGA UT!'
        : 'Pausa / Stoppa appen som spelar musik (med equalizer) och klicka sedan LOGGA UT!',
      W / 2, H - 35
    );
  },

  onMouseDown(x, y) {
    // 1. Välj ansluten enhet
    if (this.phase === 'findDevice') {
      for (const d of this.devices) {
        if (x >= d.x - 125 && x <= d.x + 125 && y >= d.y - 80 && y <= d.y + 85) {
          if (d.isConnected) {
            SFX.click();
            this.phase = 'login';
            this.statusMsg = 'Skriv in lösenordet på tangentbordet och klicka LOGGA IN!';
          } else {
            playMicroOnce('windows_error.wav', 0.85);
            this.statusMsg = `❌ ${d.name} är inte kopplad till högtalaren!`;
          }
          break;
        }
      }
      return;
    }

    const scrX = 220, scrY = 135;

    // 2. Klick på LOGGA IN
    if (this.phase === 'login') {
      if (x >= W / 2 - 140 && x <= W / 2 + 140 && y >= scrY + 320 && y <= scrY + 384) {
        this.submitPassword();
      }
      return;
    }

    // 3. Klick på SPARA vs SPARA EJ
    if (this.phase === 'savePrompt') {
      if (x >= W / 2 - 210 && x <= W / 2 - 30 && y >= scrY + 240 && y <= scrY + 304) {
        stopMicroAudio();
        playMicroOnce('windows_error.wav', 0.95);
        resolveMicrogame(false, 'DU SPARADE LÖSENORDET PÅ EN PUBLIK ENHET!');
      } else if (x >= W / 2 + 30 && x <= W / 2 + 210 && y >= scrY + 240 && y <= scrY + 304) {
        SFX.click();
        this.phase = 'apps';
      }
      return;
    }

    // 4. Klick i musikappar + LOGGA UT
    if (this.phase === 'apps') {
      const appIds = ['youtube', 'spotify', 'webradio'];
      appIds.forEach((id, idx) => {
        const ax = scrX + 165 + idx * 255;
        const ay = scrY + 215;
        if (x >= ax - 105 && x <= ax + 105 && y >= ay - 110 && y <= ay + 115) {
          if (id === this.musicApp && !this.musicPaused) {
            this.musicPaused = true;
            if (activeMicroAudio) activeMicroAudio.pause();
            currentSongLabel = '';
            if (typeof updateNowPlayingHUD === 'function') updateNowPlayingHUD();
            playMicroOnce('pling.mp3', 0.85);
          } else if (id !== this.musicApp) {
            playMicroOnce('windows_error.wav', 0.8);
          }
        }
      });

      // Klick på LOGGA UT
      if (x >= W / 2 - 170 && x <= W / 2 + 170 && y >= scrY + 375 && y <= scrY + 449) {
        if (!this.musicPaused) {
          stopMicroAudio();
          playMicroOnce('windows_error.wav', 0.9);
          resolveMicrogame(false, 'DU LOGGADE UT UTAN ATT PAUSA MUSIKEN!');
        } else {
          playMicroOnce('ding-sound-effect_1.mp3', 0.9);
          playMicroOnce('08 - 0019 - Yippee.wav', 0.85);
          resolveMicrogame(true, 'MUSIKEN STOPPAD & UTLOGGAD! 🔒');
        }
      }
    }
  }
};


// --- 82. LAN-HALLEN: BLIPPA BILJETTEN, HITTA DATORHALLEN & RÄTT PLATS BLAND 500 PLATSER! ---
const LAN_HALL_TRACKS = [
  { file: '../sandstorm.mp3',            chorusAt: 31 },
  { file: '../levels.mp3',               chorusAt: 32 },
  { file: '../caramelldansen.mp3',       chorusAt: 28 },
  { file: '../everytime_we_touch.mp3',   chorusAt: 38 },
  { file: '../dont_you_worry_child.mp3', chorusAt: 48 },
  { file: '../blinding_lights.mp3',      chorusAt: 34 },
  { file: '../the_business.mp3',         chorusAt: 30 },
  { file: '../faded.mp3',                chorusAt: 46 },
  { file: '../bassiani.mp3',             chorusAt: 30 },
  { file: '../rhythm_is_a_dancer.mp3',   chorusAt: 36 }
];

const gameLanSeat = {
  id: 'lanSeat',
  noTimer: true, // Egen hallklocka så man hinner blippa, navigera & leta bland 500 platser!
  command: 'BLIPPA BILJETTEN & HITTA DIN LAN-PLATS!',
  baseTime: 99,
  phase: 'entrance', // 'entrance' | 'lobby' | 'hall'
  timeLeft: 32,
  targetRow: 'G',
  targetSeat: 14,
  scanned: false,
  gateOpen: 0,
  // Spelarens position i respektive zon
  px: 220,
  py: 470,
  camX: 0,
  camY: 0,
  // 20 rader (A–T) × 25 platser = 500 LAN-platser!
  rows: [],
  occupiedSet: null,
  statusMsg: '',
  statusTimer: 0,
  keys: {},
  _kd: null,
  _ku: null,

  playBeepOk() {
    playMicroOnce('pling.mp3', 0.9);
    initAudio();
    if (!audioCtx) return;
    const v = 0.22 * (typeof SETTINGS !== 'undefined' ? SETTINGS.volume : 0.85);
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1046, audioCtx.currentTime);
    osc.frequency.setValueAtTime(1318, audioCtx.currentTime + 0.08);
    gain.gain.setValueAtTime(v, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.22);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.22);
  },

  start() {
    const diffId = SETTINGS.difficulty || 'medium';
    this.timeLeft = diffId === 'hard' ? 26 : (diffId === 'easy' ? 42 : 34);
    this.phase = 'entrance';
    this.scanned = false;
    this.gateOpen = 0;
    this.px = 230;
    this.py = 470;
    this.camX = 0;
    this.camY = 0;
    this.statusMsg = '';
    this.statusTimer = 0;
    this.keys = {};

    // Skapa 20 rader (A–T) × 25 platser = 500 LAN-platser!
    const letters = 'ABCDEFGHIJKLMNOPQRST'.split('');
    this.rows = letters.map((letter, idx) => ({
      letter,
      idx,
      // 2 rader per bordspar (rygg mot rygg) med bred gång emellan
      pairIdx: Math.floor(idx / 2),
      isTopSide: idx % 2 === 0,
      y: 190 + Math.floor(idx / 2) * 230 + (idx % 2 === 0 ? 0 : 72)
    }));

    // Slumpa målsäte bland alla 500 platser
    this.targetRow = letters[Math.floor(Math.random() * letters.length)];
    this.targetSeat = 1 + Math.floor(Math.random() * 25);

    // Markera ~70% av de övriga 499 platserna som upptagna med gamer-riggar
    this.occupiedSet = new Set();
    for (const l of letters) {
      for (let s = 1; s <= 25; s++) {
        if (l === this.targetRow && s === this.targetSeat) continue;
        if (Math.random() < 0.72) {
          this.occupiedSet.add(`${l}${s}`);
        }
      }
    }

    // Starta LAN-hallsmusik (dämpad i entrén, fullt ös inne i Datorhallen!)
    if (typeof jukeboxAudio !== 'undefined' && jukeboxAudio) {
      jukeboxAudio.pause();
    }
    const track = LAN_HALL_TRACKS[Math.floor(Math.random() * LAN_HALL_TRACKS.length)];
    playMicroLoop(track.file, 0.45, track.chorusAt || 0);

    this._kd = (e) => {
      this.keys[e.code] = true;
      if (e.code === 'Space' || e.code === 'KeyE' || e.code === 'Enter') {
        this.handleAction();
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

  setStatus(msg, isBad = false) {
    this.statusMsg = msg;
    this.statusTimer = 1.6;
    if (isBad) playMicroOnce('windows_error.wav', 0.85);
  },

  scanTicket() {
    if (this.phase !== 'entrance' || this.scanned) return;
    this.scanned = true;
    this.playBeepOk();
    this.setStatus('✅ BILJETT GODKÄND! GÅ IN I ANLÄGGNINGEN!');
  },

  enterLobby() {
    this.phase = 'lobby';
    this.px = W / 2;
    this.py = 565;
    this.setStatus('VÄLJ RÄTT DÖRR: GÅ TILL DATORHALLEN!');
  },

  enterComputerHall() {
    this.phase = 'hall';
    this.px = 140;
    this.py = 360;
    this.camX = 0;
    this.camY = 0;
    // Skruva upp LAN-hallsmusiken när dörrarna till Datorhallen öppnas!
    if (activeMicroAudio) {
      activeMicroAudio.volume = Math.min(1, 0.82 * (typeof SETTINGS !== 'undefined' ? SETTINGS.volume : 0.85));
    }
    playMicroOnce('go.mp3', 0.8);
    this.setStatus(`HITTA RAD ${this.targetRow} — PLATS ${this.targetSeat}!`);
  },

  getNearestSeat() {
    let best = null;
    let bestDist = 78;
    for (const r of this.rows) {
      for (let s = 1; s <= 25; s++) {
        const sx = 240 + (s - 1) * 92;
        const sy = r.y + (r.isTopSide ? -26 : 26);
        const d = Math.hypot(this.px - sx, this.py - sy);
        if (d < bestDist) {
          bestDist = d;
          best = { row: r.letter, seat: s, x: sx, y: sy };
        }
      }
    }
    return best;
  },

  handleAction() {
    if (this.phase === 'entrance') {
      if (Math.hypot(this.px - 560, this.py - 450) <= 135) {
        this.scanTicket();
      }
      return;
    }

    if (this.phase === 'lobby') {
      this.checkLobbyDoors();
      return;
    }

    if (this.phase === 'hall') {
      const near = this.getNearestSeat();
      if (!near) {
        this.setStatus('GÅ NÄRMARE EN DATORPLATS!', true);
        return;
      }
      if (near.row === this.targetRow && near.seat === this.targetSeat) {
        stopMicroAudio();
        playMicroOnce('08 - 0019 - Yippee.wav', 0.9);
        playMicroOnce('win.mp3', 0.85);
        resolveMicrogame(true, `PLATS ${this.targetRow}${this.targetSeat} HITTAD! DAGS FÖR LAN! 🖥️`);
      } else if (this.occupiedSet.has(`${near.row}${near.seat}`)) {
        stopMicroAudio();
        playMicroOnce('windows_error.wav', 0.9);
        resolveMicrogame(false, `PLATS ${near.row}${near.seat} ÄR UPPTAGEN! DU BLEV UTKASTAD!`);
      } else {
        stopMicroAudio();
        playMicroOnce('windows_error.wav', 0.9);
        resolveMicrogame(false, `FEL PLATS (${near.row}${near.seat})! DU SKULLE TILL ${this.targetRow}${this.targetSeat}!`);
      }
    }
  },

  checkLobbyDoors() {
    // 4 korridorer i foajén (y <= 275)
    if (this.py > 285) return;
    if (this.px < 360) {
      stopMicroAudio();
      playMicroOnce('windows_error.wav', 0.9);
      resolveMicrogame(false, 'FEL HALL! DU GICK TILL EXPO / BUTIKER!');
    } else if (this.px < 640) {
      stopMicroAudio();
      playMicroOnce('windows_error.wav', 0.9);
      resolveMicrogame(false, 'FEL HALL! INGEN SPELDATOR I SOVSALEN!');
    } else if (this.px < 920) {
      stopMicroAudio();
      playMicroOnce('windows_error.wav', 0.9);
      resolveMicrogame(false, 'FEL HALL! DU GICK TILL B-HALLEN!');
    } else {
      this.enterComputerHall();
    }
  },

  update(dt) {
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      stopMicroAudio();
      playMicroOnce('crowd_ohh.mp3', 0.9);
      resolveMicrogame(false, `TIDEN TOG SLUT! DU HITTADE INTE ${this.targetRow}${this.targetSeat}!`);
      return;
    }

    if (this.statusTimer > 0) this.statusTimer = Math.max(0, this.statusTimer - dt);

    const left  = this.keys['KeyA'] || this.keys['ArrowLeft'];
    const right = this.keys['KeyD'] || this.keys['ArrowRight'];
    const up    = this.keys['KeyW'] || this.keys['ArrowUp'];
    const down  = this.keys['KeyS'] || this.keys['ArrowDown'];

    let vx = (right ? 1 : 0) - (left ? 1 : 0);
    let vy = (down  ? 1 : 0) - (up   ? 1 : 0);
    if (vx !== 0 && vy !== 0) { vx *= 0.707; vy *= 0.707; }

    // === FAS 1: ENTRÉN ===
    if (this.phase === 'entrance') {
      const spd = 380;
      this.px = Math.max(90, Math.min(1150, this.px + vx * spd * dt));
      this.py = Math.max(330, Math.min(590, this.py + vy * spd * dt));

      if (this.scanned && this.gateOpen < 1) {
        this.gateOpen = Math.min(1, this.gateOpen + dt * 3.0);
      }

      // Spärr vid x = 620 tills man blippat biljetten!
      if (!this.scanned && this.px > 590) {
        this.px = 590;
        if (this.statusTimer <= 0) {
          this.setStatus('🎫 BLIPPA BILJETTEN PÅ LÄSAREN FÖRST!', true);
        }
      } else if (this.scanned && this.gateOpen >= 0.8 && this.px >= 960) {
        this.enterLobby();
      }
      return;
    }

    // === FAS 2: ANLÄGGNINGENS FOAJÉ (VÄLJ DATORHALLEN!) ===
    if (this.phase === 'lobby') {
      const spd = 410;
      this.px = Math.max(120, Math.min(W - 120, this.px + vx * spd * dt));
      this.py = Math.max(240, Math.min(610, this.py + vy * spd * dt));
      this.checkLobbyDoors();
      return;
    }

    // === FAS 3: DATORHALLEN (20 RADER × 25 PLATSER = 500 PLATSER!) ===
    const spd = 470;
    const worldW = 2640;
    const worldH = 2520;
    this.px = Math.max(90, Math.min(worldW - 90, this.px + vx * spd * dt));
    this.py = Math.max(130, Math.min(worldH - 90, this.py + vy * spd * dt));

    this.camX = Math.max(0, Math.min(worldW - W, this.px - W / 2));
    this.camY = Math.max(0, Math.min(worldH - H, this.py - H / 2));
  },

  drawTicketHUD(ctx) {
    // Biljett uppe till vänster
    ctx.fillStyle = '#fff8e1';
    ctx.strokeStyle = '#ffca28';
    ctx.lineWidth = 4;
    ctx.fillRect(26, 72, 315, 76);
    ctx.strokeRect(26, 72, 315, 76);

    ctx.fillStyle = '#000';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('🎫 LAN-BILJETT • DATORHALLEN', 40, 91);

    ctx.fillStyle = '#d50000';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText(`RAD ${this.targetRow}  •  PLATS ${this.targetSeat}`, 40, 124);

    // Klocka uppe till höger
    ctx.fillStyle = 'rgba(0,0,0,0.82)';
    ctx.strokeStyle = this.timeLeft <= 8 ? '#ff1744' : '#39ff14';
    ctx.lineWidth = 4;
    ctx.fillRect(W - 185, 72, 160, 76);
    ctx.strokeRect(W - 185, 72, 160, 76);
    ctx.fillStyle = this.timeLeft <= 8 ? '#ff5252' : '#39ff14';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.ceil(this.timeLeft)}s`, W - 105, 111);

    // Status-banner om man går fel eller blippar
    if (this.statusTimer > 0 && this.statusMsg) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.88)';
      ctx.strokeStyle = '#ffeb3b';
      ctx.lineWidth = 3;
      ctx.fillRect(W / 2 - 310, 76, 620, 48);
      ctx.strokeRect(W / 2 - 310, 76, 620, 48);
      ctx.fillStyle = '#ffeb3b';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(this.statusMsg, W / 2, 100);
    }
  },

  draw(ctx) {
    // === VY 1: ENTRÉN & BILJETTBLIPP ===
    if (this.phase === 'entrance') {
      ctx.fillStyle = '#1c2833';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#34495e';
      ctx.fillRect(0, 310, W, 330);

      // Entrévägg & dörröppning vid x = 960
      ctx.fillStyle = '#2ecc71';
      ctx.fillRect(960, 310, 180, 330);
      ctx.fillStyle = '#000';
      ctx.font = 'bold 26px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('IN TILL', 1050, 445);
      ctx.fillText('HALLEN ➡️', 1050, 480);

      // Biljettläsare & spärrbom vid x = 620
      ctx.fillStyle = '#111';
      ctx.strokeStyle = this.scanned ? '#39ff14' : '#ffca28';
      ctx.lineWidth = 5;
      ctx.fillRect(540, 390, 80, 120);
      ctx.strokeRect(540, 390, 80, 120);
      ctx.font = '38px sans-serif';
      ctx.fillText(this.scanned ? '✅' : '📱', 580, 435);
      ctx.fillStyle = this.scanned ? '#39ff14' : '#ffeb3b';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(this.scanned ? 'OK!' : 'BLIPPA', 580, 482);

      // Spärrbom som fälls upp när biljetten blippats
      ctx.save();
      ctx.translate(620, 450);
      ctx.rotate(-this.gateOpen * (Math.PI / 2));
      ctx.fillStyle = this.scanned ? '#39ff14' : '#ff1744';
      ctx.fillRect(0, -10, 15, 165);
      ctx.restore();

      // Entrévakt
      ctx.font = '68px sans-serif';
      ctx.fillText('🦺', 580, 335);

      // Spelaren (bär på sin speldator!)
      ctx.font = '72px sans-serif';
      ctx.fillText('🏃‍♂️', this.px, this.py);

      this.drawTicketHUD(ctx);

      ctx.fillStyle = '#ffeb3b';
      ctx.font = 'bold 22px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('WASD / PILAR = GÅ  |  KLICKA LÄSAREN / SPACE = BLIPPA BILJETTEN!', W / 2, H - 26);
      return;
    }

    // === VY 2: FOAJÉN PÅ ANLÄGGNINGEN (VÄLJ RÄTT HALL!) ===
    if (this.phase === 'lobby') {
      ctx.fillStyle = '#1b2631';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#455a64';
      ctx.fillRect(80, 250, W - 160, 400);

      const doors = [
        { x: 110,  w: 240, title: '🛍️ EXPO',        sub: 'Butiker & Montrar', color: '#8e44ad' },
        { x: 390,  w: 240, title: '🛌 SOVSAL',      sub: 'Tyst zon / Sängar', color: '#2980b9' },
        { x: 670,  w: 240, title: '🏟️ B-HALLEN',    sub: 'Konsol & Scen',     color: '#d35400' },
        { x: 950,  w: 240, title: '🖥️ DATORHALLEN', sub: '500 LAN-platser',   color: '#27ae60' }
      ];

      for (const d of doors) {
        ctx.fillStyle = d.color;
        ctx.strokeStyle = '#ffca28';
        ctx.lineWidth = 5;
        ctx.fillRect(d.x, 165, d.w, 125);
        ctx.strokeRect(d.x, 165, d.w, 125);

        ctx.fillStyle = '#fff';
        ctx.font = 'bold 22px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(d.title, d.x + d.w / 2, 210);
        ctx.font = '15px sans-serif';
        ctx.fillText(d.sub, d.x + d.w / 2, 245);
      }

      // Spelaren
      ctx.font = '72px sans-serif';
      ctx.fillText('🏃‍♂️', this.px, this.py);

      this.drawTicketHUD(ctx);

      ctx.fillStyle = '#ffeb3b';
      ctx.font = 'bold 22px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('GÅ IN GENOM RÄTT DÖRR (DU SKA TILL DATORHALLEN)!', W / 2, H - 26);
      return;
    }

    // === VY 3: DATORHALLEN (20 RADER × 25 PLATSER = 500 LAN-PLATSER!) ===
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(-this.camX, -this.camY);

    // Hallgolv
    ctx.fillStyle = '#121926';
    ctx.fillRect(40, 80, 2560, 2380);
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 6;
    ctx.strokeRect(40, 80, 2560, 2380);

    // Rita alla 20 rader (A–T) och 25 platser per rad = 500 platser
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (const r of this.rows) {
      // Hoppa över rader långt utanför kameran för max FPS
      if (r.y < this.camY - 140 || r.y > this.camY + H + 140) continue;

      // Bordsskiva för raden
      ctx.fillStyle = r.letter === this.targetRow ? '#263859' : '#1e2738';
      ctx.strokeStyle = r.letter === this.targetRow ? '#ffca28' : '#37474f';
      ctx.lineWidth = 3;
      ctx.fillRect(195, r.y - 16, 2310, 32);
      ctx.strokeRect(195, r.y - 16, 2310, 32);

      // Stor radskylt i början av raden
      ctx.fillStyle = r.letter === this.targetRow ? '#ffca28' : '#00e5ff';
      ctx.fillRect(95, r.y - 20, 82, 40);
      ctx.fillStyle = '#000';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(`RAD ${r.letter}`, 136, r.y + 1);

      // Rita de 25 platserna längs raden
      for (let s = 1; s <= 25; s++) {
        const sx = 240 + (s - 1) * 92;
        if (sx < this.camX - 100 || sx > this.camX + W + 100) continue;

        const key = `${r.letter}${s}`;
        const occupied = this.occupiedSet.has(key);
        const seatY = r.y + (r.isTopSide ? -26 : 26);

        // Platsbricka på bordet
        ctx.fillStyle = occupied ? '#37474f' : '#1b5e20';
        ctx.fillRect(sx - 28, r.y - 12, 56, 24);
        ctx.fillStyle = occupied ? '#b0bec5' : '#39ff14';
        ctx.font = 'bold 13px sans-serif';
        ctx.fillText(`${r.letter}${s}`, sx, r.y + 1);

        // Dator + stol (upptagen = RGB-skärm + spelare, ledig = tom stol!)
        if (occupied) {
          ctx.font = '24px sans-serif';
          ctx.fillText('💻', sx, r.y + (r.isTopSide ? -6 : 6));
          ctx.fillText('🎧', sx, seatY);
        } else {
          ctx.strokeStyle = '#39ff14';
          ctx.lineWidth = 2.5;
          ctx.strokeRect(sx - 14, seatY - 12, 28, 24);
        }
      }
    }

    // Spelaren i Datorhallen
    ctx.font = '44px sans-serif';
    ctx.fillText('🏃‍♂️', this.px, this.py);

    ctx.restore();

    // Minimap nere till höger så man snabbt ser var man är i den 500 platser stora hallen!
    const mmX = W - 185, mmY = H - 175, mmW = 160, mmH = 145;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.82)';
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 3;
    ctx.fillRect(mmX, mmY, mmW, mmH);
    ctx.strokeRect(mmX, mmY, mmW, mmH);
    ctx.fillStyle = '#39ff14';
    ctx.beginPath();
    ctx.arc(mmX + (this.px / 2640) * mmW, mmY + (this.py / 2520) * mmH, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('KARTA (500 PLATSER)', mmX + mmW / 2, mmY - 8);

    this.drawTicketHUD(ctx);

    ctx.fillStyle = '#ffeb3b';
    ctx.font = 'bold 21px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`WASD / PILAR = GÅ  |  SPACE / E / KLICKA PLATS = SÄTT DIG VID ${this.targetRow}${this.targetSeat}!`, W / 2 - 80, H - 24);
  },

  onMouseDown(x, y) {
    if (this.phase === 'entrance') {
      if (Math.hypot(x - 580, y - 450) <= 95 || Math.hypot(this.px - 560, this.py - 450) <= 135) {
        this.scanTicket();
      }
    } else if (this.phase === 'lobby') {
      // Klicka direkt på en dörr så går spelaren dit!
      if (y >= 165 && y <= 290) {
        this.px = x;
        this.py = 265;
        this.checkLobbyDoors();
      }
    } else if (this.phase === 'hall') {
      this.handleAction();
    }
  }
};

// --- 84. AVSLUTA PRENUMERATIONEN! (NETFLIX / DISNEY+ / SPOTIFY / VIASAT DARK PATTERNS) ---
const gameCancelSub = {
  id: 'cancelSub',
  noTimer: true,
  command: 'AVSLUTA PRENUMERATIONEN (DARK PATTERNS)!',
  baseTime: 99,
  service: null,
  step: 0, // 0..3 (4 steg med skiftande knappar + skriva AVSLUTA på sista steget!)
  keepOnLeft: true,
  typed: '',
  services: [
    { name: 'NETFLIX ULTRA HD', price: '229 kr/mån', bg: '#141414', accent: '#e50914', logo: '🎬' },
    { name: 'DISNEY+ PREMIUM',  price: '159 kr/mån', bg: '#040714', accent: '#0063e5', logo: '🏰' },
    { name: 'SPOTIFY DUO+',     price: '169 kr/mån', bg: '#121212', accent: '#1db954', logo: '🎧' },
    { name: 'VIAPLAY TOTAL',    price: '549 kr/mån', bg: '#1b1128', accent: '#ff1e56', logo: '📺' }
  ],

  start() {
    this.service = this.services[Math.floor(Math.random() * this.services.length)];
    this.step = 0;
    this.keepOnLeft = Math.random() < 0.5;
    this.typed = '';
  },

  update() {},

  nextStep() {
    SFX.click();
    this.step++;
    this.keepOnLeft = Math.random() < 0.5; // Byt plats på knapparna varje steg!
    if (this.step >= 4) {
      playMicroOnce('ding-sound-effect_1.mp3', 0.9);
      resolveMicrogame(true, `${this.service.name} AVSLUTAD! PENGAR SPARADE! 💸`);
    }
  },

  failKeep() {
    playMicroOnce('windows_error.wav', 0.95);
    playMicroOnce('money-soundfx.mp3', 0.75);
    resolveMicrogame(false, `DU BEHÖLL ${this.service.name} (${this.service.price})!`);
  },

  draw(ctx) {
    const s = this.service;
    ctx.fillStyle = s.bg;
    ctx.fillRect(0, 0, W, H);

    // Kort i mitten
    const cx = W / 2 - 420, cy = 95, cw = 840, ch = 530;
    ctx.fillStyle = '#1f242d';
    ctx.strokeStyle = s.accent;
    ctx.lineWidth = 6;
    ctx.fillRect(cx, cy, cw, ch);
    ctx.strokeRect(cx, cy, cw, ch);

    // Toppband med tjänstens logga
    ctx.fillStyle = s.accent;
    ctx.fillRect(cx, cy, cw, 68);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${s.logo} ${s.name} — KONTO & FAKTURERING (STEG ${this.step + 1} / 4)`, W / 2, cy + 34);

    const stepPrompts = [
      `Är du säker på att du vill avsluta ${s.name} (${s.price}) och förlora alla dina listor?`,
      `Vänta! Vi bjuder på 5% rabatt i 3 dagar om du stannar kvar. Vill du verkligen säga upp?`,
      `Varning: Om du avslutar nu försvinner ditt konto för alltid! Välj rätt knapp nedan:`,
      `SISTA STEGET: Skriv ordet "AVSLUTA" på tangentbordet och tryck ENTER (eller klicka på grå länk)!`
    ];

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 23px sans-serif';
    ctx.fillText(stepPrompts[this.step], W / 2, cy + 150);

    // Steg 0–2: Två knappar som byter plats + en liten grå avslutningslänk!
    if (this.step < 3) {
      const keepX = this.keepOnLeft ? cx + 90 : cx + 450;
      const decoyX = this.keepOnLeft ? cx + 450 : cx + 90;

      // Fäll-knapp 1: Stor lysande knapp för att behålla prenumerationen
      ctx.fillStyle = '#2ecc71';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.fillRect(keepX, cy + 250, 300, 95);
      ctx.strokeRect(keepX, cy + 250, 300, 95);
      ctx.fillStyle = '#000';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText('BEHÅLL MEDLEMSKAP!', keepX + 150, cy + 298);

      // Fäll-knapp 2: Pausa / Uppgradera istället (räknas också som att du inte avslutade!)
      ctx.fillStyle = s.accent;
      ctx.fillRect(decoyX, cy + 250, 300, 95);
      ctx.strokeRect(decoyX, cy + 250, 300, 95);
      ctx.fillStyle = '#fff';
      ctx.fillText('PAUSA I 1 MÅNAD ISTÄLLET', decoyX + 150, cy + 298);

      // Riktiga valet: Pytteliten grå textlänk längst ner i kortet!
      const linkX = this.keepOnLeft ? cx + 620 : cx + 220;
      ctx.fillStyle = '#9aa0a6';
      ctx.font = 'underline 17px sans-serif';
      ctx.fillText('Nej tack, fortsätt avsluta →', linkX, cy + 445);
    } else {
      // Steg 3: Skriv AVSLUTA i textfältet
      ctx.fillStyle = '#111';
      ctx.strokeStyle = '#ffca28';
      ctx.lineWidth = 4;
      ctx.fillRect(W / 2 - 220, cy + 225, 440, 74);
      ctx.strokeRect(W / 2 - 220, cy + 225, 440, 74);

      ctx.fillStyle = '#39ff14';
      ctx.font = 'bold 38px monospace';
      ctx.fillText(this.typed || '_______', W / 2, cy + 263);

      // Stor fäll-knapp under
      ctx.fillStyle = '#2ecc71';
      ctx.fillRect(W / 2 - 210, cy + 335, 420, 72);
      ctx.fillStyle = '#000';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText('ÅNGRA MIG — BEHÅLL PRENUMERATION', W / 2, cy + 372);

      // Diskret bekräfta-knapp nere till höger
      ctx.fillStyle = this.typed === 'AVSLUTA' ? '#e50914' : '#444';
      ctx.fillRect(cx + cw - 230, cy + 445, 200, 48);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText('Bekräfta uppsägning', cx + cw - 130, cy + 470);
    }
  },

  onKeyDown(e) {
    if (this.step !== 3) return;
    if (e.key === 'Backspace') {
      this.typed = this.typed.slice(0, -1);
      SFX.click();
    } else if (e.key === 'Enter' && this.typed === 'AVSLUTA') {
      this.nextStep();
    } else if (/^[a-zA-ZåäöÅÄÖ]$/.test(e.key) && this.typed.length < 7) {
      this.typed += e.key.toUpperCase();
      SFX.click();
    }
  },

  onMouseDown(x, y) {
    const cx = W / 2 - 420, cy = 95, cw = 840;

    if (this.step < 3) {
      const keepX = this.keepOnLeft ? cx + 90 : cx + 450;
      const decoyX = this.keepOnLeft ? cx + 450 : cx + 90;
      const linkX = this.keepOnLeft ? cx + 620 : cx + 220;

      // Riktiga grå länken
      if (Math.abs(x - linkX) <= 135 && Math.abs(y - (cy + 445)) <= 24) {
        this.nextStep();
        return;
      }
      // Någon av de två stora knapparna = fail
      if ((x >= keepX && x <= keepX + 300 && y >= cy + 250 && y <= cy + 345) ||
          (x >= decoyX && x <= decoyX + 300 && y >= cy + 250 && y <= cy + 345)) {
        this.failKeep();
      }
    } else {
      // Stor grön fäll-knapp
      if (x >= W / 2 - 210 && x <= W / 2 + 210 && y >= cy + 335 && y <= cy + 407) {
        this.failKeep();
        return;
      }
      // Bekräfta uppsägning när AVSLUTA är skrivet
      if (x >= cx + cw - 230 && x <= cx + cw - 30 && y >= cy + 445 && y <= cy + 493) {
        if (this.typed === 'AVSLUTA') {
          this.nextStep();
        } else {
          playMicroOnce('windows_error.wav', 0.85);
        }
      }
    }
  }
};

// --- 85. AUTOPLAY-ARTIKELN: JAGA DEN FLYGANDE MINISPELAREN (PICTURE-IN-PICTURE)! ---
const pipVideoEl = document.createElement('video');
pipVideoEl.loop = true;
pipVideoEl.playsInline = true;
pipVideoEl.muted = false;

const gamePipEscape = {
  id: 'pipEscape',
  command: 'STÄNG DEN FLYGANDE MINISPELAREN!',
  baseTime: 7.5,
  corner: 3, // 0: uppe-vänster, 1: uppe-höger, 2: nere-vänster, 3: nere-höger
  pip: { x: 850, y: 420, w: 340, h: 210 },
  dodgesLeft: 3,
  videoItem: null,

  getCornerCoords(c) {
    if (c === 0) return { x: 95,  y: 95 };
    if (c === 1) return { x: 845, y: 95 };
    if (c === 2) return { x: 95,  y: 435 };
    return { x: 845, y: 435 };
  },

  start() {
    this.dodgesLeft = SETTINGS.difficulty === 'hard' ? 4 : (SETTINGS.difficulty === 'easy' ? 2 : 3);
    this.corner = Math.floor(Math.random() * 4);
    const pos = this.getCornerCoords(this.corner);
    this.pip = { x: pos.x, y: pos.y, w: 340, h: 210 };

    // Använder dina annonsvideor + din YouTube-video (mariokart.mp4)!
    const pool = (typeof BUFFER_VIDEO_POOL !== 'undefined' && BUFFER_VIDEO_POOL.length > 0)
      ? BUFFER_VIDEO_POOL
      : [{ id: 'YouTube', src: 'mariokart.mp4' }];
    const rawPick = pool[Math.floor(Math.random() * pool.length)];
this.videoItem = getStreamSafeVideo(rawPick);

    pipVideoEl.muted = false;
    pipVideoEl.volume = Math.min(1, 0.72 * (typeof SETTINGS !== 'undefined' ? SETTINGS.volume : 0.85));
    pipVideoEl.src = this.videoItem.src;
    pipVideoEl.onerror = () => { return; };
    pipVideoEl.play().catch(() => {
      pipVideoEl.muted = true;
      pipVideoEl.play().catch(() => { return; });
    });
  },

  cleanup() {
    pipVideoEl.pause();
    pipVideoEl.removeAttribute('src');
    pipVideoEl.load();
  },

  update() {},

  onMouseMove(x, y) {
    // När musen närmar sig [X]-krysset hoppar minispelaren till ett annat hörn!
    const closeX = this.pip.x + this.pip.w - 22;
    const closeY = this.pip.y + 20;
    if (this.dodgesLeft > 0 && Math.hypot(x - closeX, y - closeY) <= 58) {
      this.dodgesLeft--;
      const next = (this.corner + 1 + Math.floor(Math.random() * 3)) % 4;
      this.corner = next;
      const pos = this.getCornerCoords(this.corner);
      this.pip.x = pos.x;
      this.pip.y = pos.y;
      playMicroOnce('cartoon-boing_7vRWDIc.mp3', 0.75);
    }
  },

  draw(ctx) {
    // Fejkad nyhetsartikel i bakgrunden
    ctx.fillStyle = '#f5f6fa';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#1e272e';
    ctx.fillRect(0, 0, W, 68);

    ctx.fillStyle = '#111';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('DAGENS NYHETER • LÄS ARTIKELN I LUGN OCH RO...', 140, 105);

    ctx.fillStyle = '#444';
    ctx.font = '20px Georgia, serif';
    for (let i = 0; i < 12; i++) {
      ctx.fillText(
        'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Varför spelar den här videon på maxvolym när du bara vill läsa?',
        140,
        165 + i * 38
      );
    }

    // Flygande Picture-in-Picture-videospelare i hörnet!
    const p = this.pip;
    ctx.fillStyle = '#000';
    ctx.strokeStyle = '#ff1744';
    ctx.lineWidth = 5;
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.strokeRect(p.x, p.y, p.w, p.h);

    if (pipVideoEl.readyState >= 2 && pipVideoEl.videoWidth > 0) {
      ctx.drawImage(pipVideoEl, p.x + 4, p.y + 34, p.w - 8, p.h - 38);
    } else {
      ctx.fillStyle = '#c0392b';
      ctx.fillRect(p.x + 4, p.y + 34, p.w - 8, p.h - 38);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`🔊 AUTOPLAY: ${this.videoItem ? this.videoItem.id : 'VIDEO'}`, p.x + p.w / 2, p.y + p.h / 2 + 12);
    }

    // Topplist på PiP-rutan + Rött [X]-kryss
    ctx.fillStyle = '#111';
    ctx.fillRect(p.x, p.y, p.w, 34);
    ctx.fillStyle = '#ffeb3b';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`🔊 ${this.videoItem ? this.videoItem.id : 'Autoplay'} (PiP)`, p.x + 10, p.y + 17);

    ctx.fillStyle = '#ff1744';
    ctx.fillRect(p.x + p.w - 38, p.y + 3, 34, 28);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('X', p.x + p.w - 21, p.y + 18);
  },

  onMouseDown(x, y) {
    const p = this.pip;
    if (x >= p.x + p.w - 42 && x <= p.x + p.w && y >= p.y && y <= p.y + 36) {
      playMicroOnce('ding-sound-effect_1.mp3', 0.9);
      resolveMicrogame(true, 'MINISPELAREN STÄNGD! ÄNTLIGEN LUGN! 🔇');
    }
  }
};

// --- 86. LADDA NER PDF UTAN "INSTALLERA CHROME-TILLÄGG"-FÄLLAN! ---
const gamePdfNoExt = {
  id: 'pdfNoExt',
  noTimer: true,
  command: 'LADDA NER PDF-FILEN (INSTALLERA INGET TILLÄGG)!',
  baseTime: 99,
  closeSpot: { x: 0, y: 0 },

  start() {
    // Slumpa var det dolda stäng-krysset sitter på popup-rutan
    const spots = [
      { x: 965, y: 175 },
      { x: 315, y: 175 },
      { x: 640, y: 525 }
    ];
    this.closeSpot = spots[Math.floor(Math.random() * spots.length)];
  },

  update() {},

  draw(ctx) {
    // Bakomliggande PDF-sida
    ctx.fillStyle = '#e5e7eb';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(260, 120, 760, 500);
    ctx.fillStyle = '#111';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('📄 turneringsschema_beacon_lan.pdf (Klar!)', W / 2, 230);

    // Mörk skugga över skärmen + "Lägg till i Chrome"-fällan!
    ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#1a73e8';
    ctx.lineWidth = 6;
    ctx.fillRect(290, 150, 700, 410);
    ctx.strokeRect(290, 150, 700, 410);

    ctx.fillStyle = '#1a73e8';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('🧩 Lägg till "PDF_TurboViewer_Pro" i Chrome!', W / 2, 225);

    ctx.fillStyle = '#333';
    ctx.font = '20px sans-serif';
    ctx.fillText('För att visa din PDF-fil rekommenderar vi vårt webbläsartillägg.', W / 2, 280);
    ctx.fillStyle = '#777';
    ctx.font = '15px sans-serif';
    ctx.fillText('(Behörigheter: Läsa och ändra all data på alla webbplatser du besöker)', W / 2, 315);

    // Stor blå fäll-knapp: LÄGG TILL I CHROME
    ctx.fillStyle = '#1a73e8';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 4;
    ctx.fillRect(420, 365, 440, 88);
    ctx.strokeRect(420, 365, 440, 88);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('➕ LÄGG TILL I CHROME', W / 2, 410);

    // Diskret stäng-länk / kryss
    const c = this.closeSpot;
    ctx.fillStyle = '#9aa0a6';
    ctx.font = '16px sans-serif';
    ctx.fillText(c.y > 400 ? 'Nej tack, fortsätt till PDF utan tillägg' : '✕', c.x, c.y);
  },

  onMouseDown(x, y) {
    // 1. Klick på den stora blå Chrome-tilläggsknappen = VIRUS/BLOATWARE FAIL!
    if (x >= 420 && x <= 860 && y >= 365 && y <= 453) {
      playMicroOnce('windows_error.wav', 0.95);
      resolveMicrogame(false, 'DU INSTALLERADE SKRÄPTILLÄGG I CHROME! 🧩💀');
      return;
    }

    // 2. Klick på det diskreta stäng-krysset / länken = VINST!
    const c = this.closeSpot;
    const hitW = c.y > 400 ? 170 : 28;
    if (Math.abs(x - c.x) <= hitW && Math.abs(y - c.y) <= 24) {
      playMicroOnce('ding-sound-effect_1.mp3', 0.9);
      resolveMicrogame(true, 'PDF NEDLADDAD UTAN TILLÄGG! 📄✅');
    }
  }
};

// --- 87. STÄNG ALLA FLIKAR (RAM-PANIK — RÖR INTE SPELFLIKEN)! ---
const gameCloseTabs = {
  id: 'closeTabs',
  command: 'STÄNG ALLA FLIKAR UTOM SPELET!',
  baseTime: 7.0,
  tabs: [],
  gameTabIdx: 0,

  start() {
    const junkNames = [
      '🛒 Amazon (980 MB)',
      '📺 Twitch 4K (1.4 GB)',
      '📰 Aftonbladet (890 MB)',
      '📊 Excel Online (1.1 GB)',
      '🎵 Spotify Web (740 MB)',
      '🤖 AI-chatt (920 MB)',
      '✈️ Flygresor (810 MB)'
    ].sort(() => Math.random() - 0.5);

    const total = SETTINGS.difficulty === 'hard' ? 7 : (SETTINGS.difficulty === 'easy' ? 5 : 6);
    this.gameTabIdx = Math.floor(Math.random() * total);
    this.tabs = [];

    for (let i = 0; i < total; i++) {
      const isGame = i === this.gameTabIdx;
      this.tabs.push({
        title: isGame ? '🎮 MICRO-KAOS PC (SPELET!)' : junkNames[i % junkNames.length],
        isGame,
        closed: false
      });
    }
  },

  update() {},

  draw(ctx) {
    ctx.fillStyle = '#202124';
    ctx.fillRect(0, 0, W, H);

    // Webbläsarfönster
    ctx.fillStyle = '#292a2d';
    ctx.strokeStyle = '#ff5252';
    ctx.lineWidth = 4;
    ctx.fillRect(60, 175, W - 120, H - 220);
    ctx.strokeRect(60, 175, W - 120, H - 220);

    const openJunk = this.tabs.filter(t => !t.isGame && !t.closed).length;
    ctx.fillStyle = '#ff5252';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`🔥 RAM-MINNE 99%! STÄNG DE ${openJunk} TUNGA FLIKARNA!`, W / 2, 340);

    ctx.fillStyle = '#39ff14';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('⚠️ STÄNG INTE FLIKEN "🎮 MICRO-KAOS PC" — DÅ STÄNGS SPELET!', W / 2, 405);

    // Rita flikraden upptill
    const activeTabs = this.tabs.filter(t => !t.closed);
    const tabW = Math.min(240, Math.floor((W - 140) / Math.max(1, activeTabs.length)) - 8);

    activeTabs.forEach((t, idx) => {
      const tx = 70 + idx * (tabW + 8);
      const ty = 112;

      ctx.fillStyle = t.isGame ? '#1b5e20' : '#3c4043';
      ctx.strokeStyle = t.isGame ? '#39ff14' : '#5f6368';
      ctx.lineWidth = 3;
      ctx.fillRect(tx, ty, tabW, 62);
      ctx.strokeRect(tx, ty, tabW, 62);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(t.title.slice(0, 21), tx + 10, ty + 32);

      // Röd X-knapp på varje flik
      ctx.fillStyle = '#e53935';
      ctx.fillRect(tx + tabW - 34, ty + 14, 26, 34);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('X', tx + tabW - 21, ty + 32);
    });
  },

  onMouseDown(x, y) {
    const activeTabs = this.tabs.filter(t => !t.closed);
    const tabW = Math.min(240, Math.floor((W - 140) / Math.max(1, activeTabs.length)) - 8);

    for (let idx = 0; idx < activeTabs.length; idx++) {
      const t = activeTabs[idx];
      const tx = 70 + idx * (tabW + 8);
      const ty = 112;

      if (x >= tx + tabW - 38 && x <= tx + tabW && y >= ty && y <= ty + 62) {
        if (t.isGame) {
          playMicroOnce('windows_error.wav', 0.95);
          resolveMicrogame(false, 'DU STÄNGDE SJÄLVA SPELET! 💀');
          return;
        }
        SFX.click();
        t.closed = true;
        if (this.tabs.every(tab => tab.isGame || tab.closed)) {
          playMicroOnce('ding-sound-effect_1.mp3', 0.9);
          resolveMicrogame(true, 'ALLA SKRÄPFLIKAR STÄNGDA! RAM RÄDDAT! 🚀');
        }
        return;
      }
    }
  }
};

// --- 88. HACKA LAN-SERVERN & BYT UT MUSIKEN MOT PSL631:S YOUTUBE-VIDEO! ---
const hackVideoEl = document.createElement('video');
hackVideoEl.loop = true;
hackVideoEl.playsInline = true;
hackVideoEl.muted = false;

const gameHackAudio = {
  id: 'hackAudio',
  noTimer: true,
  command: 'HACKA DATORN & BYT MUSIKEN MOT PSL631!',
  baseTime: 99,
  step: 'login', // 'login' | 'switch' | 'playingVid' | 'alarm'
  puzzle: null,
  input: '',
  fails: 0,
  maxFails: 3,
  shakeT: 0,
  statusMsg: '',
  winT: 0,

  puzzles: [
    { hint: 'Ledtråd: Online-handlet som styr hela LAN-turneringen? (6 tecken)', pass: 'PSL631' },
    { hint: 'Ledtråd: Vilket år släpptes Super Mario 64 i Japan?', pass: '1996' },
    { hint: 'Ledtråd: Vilket portnummer använder säker HTTPS?', pass: '443' },
    { hint: 'Ledtråd: Vilken svensk stad hålls Beacon LAN i? (A-Z)', pass: 'OREBRO' },
    { hint: 'Ledtråd: Hur många stjärnor finns totalt i Super Mario 64?', pass: '120' },
    { hint: 'Ledtråd: Vad heter Bowsers magiska rådgivare? (5 bokstäver)', pass: 'KAMEK' }
  ],

  start() {
    this.step = 'login';
    this.puzzle = this.puzzles[Math.floor(Math.random() * this.puzzles.length)];
    this.input = '';
    this.fails = 0;
    this.shakeT = 0;
    this.winT = 0;
    this.statusMsg = 'Slå in admin-lösenordet + ENTER (Max 3 fel!)';

    // Spela LAN-hallens vanliga musik tills du hackar dig in och byter!
    if (typeof jukeboxAudio !== 'undefined' && jukeboxAudio) jukeboxAudio.pause();
    playRandomChorus(0.75);
  },

  cleanup() {
    stopMicroAudio();
    hackVideoEl.pause();
    hackVideoEl.removeAttribute('src');
    hackVideoEl.load();
    if (typeof startJukebox === 'function') startJukebox();
  },

  triggerAlarm(reason) {
    this.step = 'alarm';
    stopMicroAudio();
    playMicroOnce('burglar-alarm.mp3', 0.92);
    playMicroOnce('kamek.mp3', 0.85);
    if (typeof FX !== 'undefined') FX.startSiren(1.4);
    resolveMicrogame(false, reason);
  },

  submitPassword() {
    if (this.step !== 'login') return;
    const clean = this.input.trim().toUpperCase();
    if (!clean) {
      this.shakeT = 0.25;
      playMicroOnce('windows_error.wav', 0.75);
      return;
    }

    // Fälla: klassiska standardlösenord utlöser larm direkt!
    if (clean === '1234' || clean === 'ADMIN' || clean === 'PASSWORD') {
      this.triggerAlarm('HONEYPOT-LÖSENORD! INTRÅNGSLARM! 🚨');
      return;
    }

    if (clean === this.puzzle.pass) {
      SFX.win();
      this.step = 'switch';
      this.statusMsg = '✅ ROOT-ÅTKOMST BEVILJAD! BYT LJUDKÄLLA NEDAN!';
    } else {
      this.fails++;
      this.input = '';
      this.shakeT = 0.35;
      playMicroOnce('nope.mp3', 0.9);
      if (this.fails >= this.maxFails) {
        this.triggerAlarm('3 FEL LÖSENORD! SYSTEMET LÅST & LARMAT! 🚨');
      } else {
        const left = this.maxFails - this.fails;
        this.statusMsg = `❌ ÅTKOMST NEKAD! (${left} försök kvar innan larmet går!)`;
      }
    }
  },

  activatePsl631Video() {
    if (this.step !== 'switch') return;
    this.step = 'playingVid';
    this.winT = 1.45;
    stopMicroAudio();

    hackVideoEl.muted = false;
    hackVideoEl.volume = Math.min(1, 0.85 * (typeof SETTINGS !== 'undefined' ? SETTINGS.volume : 0.85));
    hackVideoEl.src = 'mariokart.mp4';
    hackVideoEl.onerror = () => { return; };
    hackVideoEl.play().catch(() => {
      hackVideoEl.muted = true;
      hackVideoEl.play().catch(() => { return; });
    });

    playMicroOnce('ding-sound-effect_1.mp3', 0.9);
  },

  update(dt) {
    if (this.shakeT > 0) this.shakeT = Math.max(0, this.shakeT - dt);
    if (this.step === 'playingVid') {
      this.winT -= dt;
      if (this.winT <= 0) {
        this.step = 'done';
        resolveMicrogame(true, 'HACKAT! PSL631 SPELAS PÅ HELA LAN:ET! 🎬🔥');
      }
    }
  },

  draw(ctx) {
    // Hacker-terminal bakgrund
    ctx.fillStyle = this.step === 'alarm' ? '#3b0000' : '#050b08';
    ctx.fillRect(0, 0, W, H);

    // Dekorativ matrisskrift i bakgrunden
    ctx.fillStyle = 'rgba(57, 255, 20, 0.08)';
    ctx.font = '16px monospace';
    ctx.textAlign = 'left';
    for (let x = 20; x < W; x += 140) {
      ctx.fillText('01010000 01010011 01001100 00110110 00110011 00110001', x, 110);
      ctx.fillText('ROOT@BEACON-LAN-AUDIO:~$ sudo override --playlist', x, 650);
    }

    // Terminalfönster i mitten
    const tx = W / 2 - 430, ty = 92, tw = 860, th = 540;
    ctx.fillStyle = '#0b1410';
    ctx.strokeStyle = this.step === 'alarm' ? '#ff1744' : '#39ff14';
    ctx.lineWidth = 5;
    ctx.fillRect(tx, ty, tw, th);
    ctx.strokeRect(tx, ty, tw, th);

    // Titelrad
    ctx.fillStyle = this.step === 'alarm' ? '#ff1744' : '#39ff14';
    ctx.fillRect(tx, ty, tw, 52);
    ctx.fillStyle = '#000';
    ctx.font = 'bold 22px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('💻 TERMINAL // BEACON_LAN_AUDIO_SERVER (ROOT)', W / 2, ty + 26);

    // 3 säkerhetslampor uppe till höger inuti terminalen
    for (let i = 0; i < this.maxFails; i++) {
      ctx.fillStyle = i < this.fails ? '#ff1744' : '#2ecc71';
      ctx.beginPath();
      ctx.arc(tx + tw - 115 + i * 36, ty + 84, 12, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#aaa';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'right';
    ctx.fillText('INTRÅNGSLARM:', tx + tw - 140, ty + 84);

    if (this.step === 'login' || this.step === 'alarm') {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffeb3b';
      ctx.font = 'bold 22px monospace';
      ctx.fillText(this.puzzle.hint, W / 2, ty + 155);

      ctx.fillStyle = this.fails > 0 ? '#ff5252' : '#00e5ff';
      ctx.font = 'bold 18px monospace';
      ctx.fillText(this.statusMsg, W / 2, ty + 205);

      // Lösenordsruta
      const jx = this.shakeT > 0 ? (Math.random() - 0.5) * 18 : 0;
      ctx.fillStyle = '#000';
      ctx.strokeStyle = this.fails > 0 ? '#ff1744' : '#39ff14';
      ctx.lineWidth = 4;
      ctx.fillRect(W / 2 - 240 + jx, ty + 250, 480, 76);
      ctx.strokeRect(W / 2 - 240 + jx, ty + 250, 480, 76);

      ctx.fillStyle = '#39ff14';
      ctx.font = 'bold 40px monospace';
      ctx.fillText((this.input || '______') + '_', W / 2 + jx, ty + 289);

      // Bekräfta-knapp
      ctx.fillStyle = '#2ecc71';
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      ctx.fillRect(W / 2 - 170, ty + 365, 340, 68);
      ctx.strokeRect(W / 2 - 170, ty + 365, 340, 68);
      ctx.fillStyle = '#000';
      ctx.font = 'bold 24px monospace';
      ctx.fillText('🔓 LOGGA IN (ENTER)', W / 2, ty + 400);

      ctx.fillStyle = '#888';
      ctx.font = '15px monospace';
      ctx.fillText('Tips: Slå INTE in 1234 eller ADMIN – då går larmet direkt!', W / 2, ty + 485);
      return;
    }

    // STEG 2 & 3: INLOGGAD — BYT TILL PSL631 YOUTUBE-VIDEO!
    ctx.textAlign = 'center';
    ctx.fillStyle = '#39ff14';
    ctx.font = 'bold 22px monospace';
    ctx.fillText(
      this.step === 'playingVid'
        ? '🎬 STREAMAR NU: Psl631 — Mario Kart World (YouTube)!'
        : '🔊 AKTIV KÄLLA: LAN_Standard_Mix.mp3 (Kapad!)',
      W / 2, ty + 135
    );

    if (this.step === 'switch') {
      ctx.fillStyle = '#ff1744';
      ctx.strokeStyle = '#ffeb3b';
      ctx.lineWidth = 5;
      ctx.fillRect(W / 2 - 280, ty + 215, 560, 120);
      ctx.strokeRect(W / 2 - 280, ty + 215, 560, 120);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText('▶️ BYT TILL PSL631 YOUTUBE-VIDEO!', W / 2, ty + 275);
    } else {
      // Spelar upp Psl631:s video direkt i terminalen!
      const vx = W / 2 - 240, vy = ty + 175, vw = 480, vh = 270;
      ctx.fillStyle = '#000';
      ctx.fillRect(vx, vy, vw, vh);
      if (hackVideoEl.readyState >= 2 && hackVideoEl.videoWidth > 0) {
        ctx.drawImage(hackVideoEl, vx, vy, vw, vh);
      }
      ctx.strokeStyle = '#ff1744';
      ctx.lineWidth = 4;
      ctx.strokeRect(vx, vy, vw, vh);
    }
  },

  onKeyDown(e) {
    if (this.step !== 'login') return;
    if (e.key === 'Backspace') {
      this.input = this.input.slice(0, -1);
      SFX.click();
    } else if (e.key === 'Enter') {
      this.submitPassword();
    } else if (/^[a-zA-Z0-9åäöÅÄÖ]$/.test(e.key) && this.input.length < 10) {
      this.input += e.key.toUpperCase();
      SFX.click();
    }
  },

  onMouseDown(x, y) {
    const ty = 92;
    if (this.step === 'login') {
      if (x >= W / 2 - 170 && x <= W / 2 + 170 && y >= ty + 365 && y <= ty + 433) {
        this.submitPassword();
      }
    } else if (this.step === 'switch') {
      if (x >= W / 2 - 280 && x <= W / 2 + 280 && y >= ty + 215 && y <= ty + 335) {
        this.activatePsl631Video();
      }
    }
  }
};

// --- 89. LOGGA IN PÅ DATORN / MOBILEN / PADDAN & PAUSA MUSIKEN (3 FEL = LARM!) ---
const gameDeviceUnlock = {
  id: 'deviceUnlock',
  noTimer: true,
  command: 'LÅS UPP ENHETEN & PAUSA MUSIKEN!',
  baseTime: 99,
  device: null,
  pin: '',
  input: '',
  fails: 0,
  maxFails: 3,
  unlocked: false,
  alarmTriggered: false,
  shakeT: 0,
  statusMsg: '',
  devices: [
    { type: 'PC',    title: 'WINDOWS 10 — ADMIN-PC',   icon: '💻', bg: '#0b2545', accent: '#00a8ff', hintPrefix: 'Post-it på skärmen' },
    { type: 'MOBIL', title: 'GALAXY S26 — LÅSSKÄRM',   icon: '📱', bg: '#1a1033', accent: '#e040fb', hintPrefix: 'Anteckning på baksidan' },
    { type: 'PADDA', title: 'IPAD / SURFPLATTA — LAN', icon: '📟', bg: '#0f2922', accent: '#00e676', hintPrefix: 'Klisterlapp på fodralet' }
  ],

  start() {
    this.device = this.devices[Math.floor(Math.random() * this.devices.length)];
    // Slumpa en 4-siffrig kod som aldrig är 1234 eller 0000
    let code = '';
    while (!code || code === '1234' || code === '0000') {
      code = String(1000 + Math.floor(Math.random() * 8999));
    }
    this.pin = code;
    this.input = '';
    this.fails = 0;
    this.unlocked = false;
    this.alarmTriggered = false;
    this.shakeT = 0;
    this.statusMsg = 'Slå in 4-siffrig PIN + OK (Max 3 fel!)';

    // Spela högljudd musik från enheten tills du låser upp och pausar!
    if (typeof jukeboxAudio !== 'undefined' && jukeboxAudio) jukeboxAudio.pause();
    playRandomChorus(0.82);
  },

  cleanup() {
    stopMicroAudio();
    if (typeof startJukebox === 'function') startJukebox();
  },

  triggerLockAlarm(reason) {
    if (this.alarmTriggered) return;
    this.alarmTriggered = true;
    stopMicroAudio();
    playMicroOnce('burglar-alarm.mp3', 0.92);
    playMicroOnce('kamek.mp3', 0.85);
    if (typeof FX !== 'undefined') FX.startSiren(1.45);
    resolveMicrogame(false, reason);
  },

  checkPin() {
    if (this.unlocked || this.alarmTriggered) return;
    if (this.input.length < 4) {
      this.shakeT = 0.25;
      playMicroOnce('windows_error.wav', 0.75);
      return;
    }

    if (this.input === '1234') {
      this.triggerLockAlarm('1234 ÄR SPÄRRAT! INBROTTSLARM! 🚨');
      return;
    }

    if (this.input === this.pin) {
      this.unlocked = true;
      SFX.win();
      this.statusMsg = '✅ UPPLÅST! TRYCK PÅ PAUS (⏸️) NU!';
    } else {
      this.fails++;
      this.input = '';
      this.shakeT = 0.35;
      playMicroOnce('nope.mp3', 0.9);
      if (this.fails >= this.maxFails) {
        this.triggerLockAlarm('3 FEL LÖSENORD! ENHETEN LÅST & LARMAD! 🚨');
      } else {
        const left = this.maxFails - this.fails;
        this.statusMsg = `❌ FEL PIN-KOD! (${left} försök kvar innan larmet går!)`;
      }
    }
  },

  pressDigit(d) {
    if (this.unlocked || this.alarmTriggered) return;
    if (d === 'C') {
      SFX.click();
      this.input = '';
    } else if (d === 'OK') {
      this.checkPin();
    } else if (this.input.length < 4) {
      SFX.click();
      this.input += d;
      // Auto-bekräfta direkt när 4:e siffran slagits in!
      if (this.input.length === 4) {
        this.checkPin();
      }
    }
  },

  pauseMusicWin() {
    if (!this.unlocked || this.alarmTriggered) return;
    stopMicroAudio();
    playMicroOnce('ding-sound-effect_1.mp3', 0.9);
    resolveMicrogame(true, `${this.device.type} UPPLÅST & MUSIKEN PAUSAD! ⏸️🔇`);
  },

  update(dt) {
    if (this.shakeT > 0) this.shakeT = Math.max(0, this.shakeT - dt);
  },

  draw(ctx) {
    const dev = this.device;
    ctx.fillStyle = this.alarmTriggered ? '#4a0000' : dev.bg;
    ctx.fillRect(0, 0, W, H);

    // Enhetsram i mitten (bred för PC/Padda, smalare för Mobil)
    const fw = dev.type === 'MOBIL' ? 420 : (dev.type === 'PADDA' ? 680 : 860);
    const fh = 555;
    const fx = W / 2 - fw / 2;
    const fy = 82;

    ctx.fillStyle = '#111622';
    ctx.strokeStyle = this.alarmTriggered ? '#ff1744' : dev.accent;
    ctx.lineWidth = 7;
    ctx.fillRect(fx, fy, fw, fh);
    ctx.strokeRect(fx, fy, fw, fh);

    // Topplist i enheten
    ctx.fillStyle = dev.accent;
    ctx.fillRect(fx, fy, fw, 46);
    ctx.fillStyle = '#000';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${dev.icon} ${dev.title}`, W / 2, fy + 24);

    // Gul Post-it-lapp uppe till vänster med koden!
    ctx.save();
    ctx.translate(155, 215);
    ctx.rotate(-0.07);
    ctx.fillStyle = '#fff59d';
    ctx.strokeStyle = '#fbc02d';
    ctx.lineWidth = 4;
    ctx.fillRect(-115, -75, 230, 150);
    ctx.strokeRect(-115, -75, 230, 150);
    ctx.fillStyle = '#333';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(`📌 ${dev.hintPrefix}:`, 0, -35);
    ctx.fillStyle = '#d50000';
    ctx.font = 'bold 42px monospace';
    ctx.fillText(this.pin, 0, 18);
    ctx.restore();

    // 3 röda/gröna säkerhetslampor uppe till höger
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(W - 255, 110, 215, 76);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('LARM VID 3 FEL:', W - 148, 130);
    for (let i = 0; i < this.maxFails; i++) {
      ctx.fillStyle = i < this.fails ? '#ff1744' : '#2ecc71';
      ctx.beginPath();
      ctx.arc(W - 188 + i * 40, 160, 13, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!this.unlocked) {
      // LÅSSKÄRM: Status + PIN-ruta + Knappsats
      ctx.fillStyle = this.fails > 0 ? '#ff5252' : '#ffeb3b';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText(this.statusMsg, W / 2, fy + 76);

      const jx = this.shakeT > 0 ? (Math.random() - 0.5) * 16 : 0;
      ctx.fillStyle = '#000';
      ctx.strokeStyle = this.fails > 0 ? '#ff1744' : '#ffffff';
      ctx.lineWidth = 4;
      ctx.fillRect(W / 2 - 145 + jx, fy + 102, 290, 62);
      ctx.strokeRect(W / 2 - 145 + jx, fy + 102, 290, 62);

      ctx.fillStyle = '#39ff14';
      ctx.font = 'bold 38px monospace';
      const masked = this.input.padEnd(4, '•');
      ctx.fillText(masked, W / 2 + jx, fy + 134);

      // 1-9, C, 0, OK knappsats
      const keys = ['1','2','3','4','5','6','7','8','9','C','0','OK'];
      keys.forEach((k, idx) => {
        const col = idx % 3;
        const row = Math.floor(idx / 3);
        const bx = W / 2 - 155 + col * 106;
        const by = fy + 184 + row * 86;

        ctx.fillStyle = k === 'OK' ? '#2ecc71' : (k === 'C' ? '#e74c3c' : '#263238');
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        ctx.fillRect(bx, by, 94, 72);
        ctx.strokeRect(bx, by, 94, 72);

        ctx.fillStyle = '#fff';
        ctx.font = 'bold 30px sans-serif';
        ctx.fillText(k, bx + 47, by + 37);
      });
    } else {
      // UPPLÅST SKÄRM: Mediaspelare som dånar musik -> Klicka PAUS!
      ctx.fillStyle = '#39ff14';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText('🔓 ENHET UPPLÅST! PAUSA MUSIKEN NU!', W / 2, fy + 115);

      // Mediaspelar-kort
      const mw = Math.min(fw - 50, 480);
      const mx = W / 2 - mw / 2;
      const my = fy + 165;
      ctx.fillStyle = '#1e272e';
      ctx.strokeStyle = '#ffca28';
      ctx.lineWidth = 4;
      ctx.fillRect(mx, my, mw, 310);
      ctx.strokeRect(mx, my, mw, 310);

      ctx.font = '68px sans-serif';
      ctx.fillText('🔊🎶', W / 2, my + 75);

      ctx.fillStyle = '#fff';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('SPELAR NU PÅ MAXVOLYM!', W / 2, my + 142);

      // Stor PAUS-knapp (⏸️)
      ctx.fillStyle = '#ff1744';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 5;
      ctx.fillRect(W / 2 - 130, my + 185, 260, 88);
      ctx.strokeRect(W / 2 - 130, my + 185, 260, 88);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText('⏸️ PAUSA', W / 2, my + 230);
    }
  },

  onKeyDown(e) {
    if (!this.unlocked) {
      if (/^[0-9]$/.test(e.key)) this.pressDigit(e.key);
      else if (e.key === 'Backspace') this.pressDigit('C');
      else if (e.key === 'Enter') this.pressDigit('OK');
    } else if (e.code === 'Space' || e.key === 'Enter') {
      this.pauseMusicWin();
    }
  },

  onMouseDown(x, y) {
    const fy = 82;
    if (!this.unlocked) {
      const keys = ['1','2','3','4','5','6','7','8','9','C','0','OK'];
      keys.forEach((k, idx) => {
        const col = idx % 3;
        const row = Math.floor(idx / 3);
        const bx = W / 2 - 155 + col * 106;
        const by = fy + 184 + row * 86;
        if (x >= bx && x <= bx + 94 && y >= by && y <= by + 72) {
          this.pressDigit(k);
        }
      });
    } else {
      const my = fy + 165;
      if (x >= W / 2 - 130 && x <= W / 2 + 130 && y >= my + 185 && y <= my + 273) {
        this.pauseMusicWin();
      }
    }
  }
};



// --- 94. RENSA VIRUS PÅ 4:3 CRT-MONITOR (BLISS.JFIF) — RÖR EJ CHROME.EXE! ---
const blissWallpaperImg = new Image();
blissWallpaperImg.src = '../../lanbit-antivirus/bliss.jfif';

const gameVirusCleanupCRT = {
  id: 'virusCleanupCRT',
  noTimer: true, // Egen CPU- och blåskärms-spänning tills alla virus är rensade!
  command: 'RENSA VIRUSEN (STÄNG EJ CHROME.EXE & KLICKA EJ ANNONSER)!',
  baseTime: 99,
  processes: [],
  selectedProcId: null,
  banners: [],
  cpuLoad: 38,
  bsod: false,
  bsodTimer: 0,
  spawnBannerT: 0,
  crtRect: { x: 210, y: 78, w: 860, h: 612 }, // Klassisk 4:3 CRT-skärm (800x600 inre yta)
  scrRect: { x: 240, y: 102, w: 800, h: 540 },

  start() {
    const d = getDiff();
    this.bsod = false;
    this.bsodTimer = 0;
    this.cpuLoad = SETTINGS.difficulty === 'hard' ? 46 : 36;
    this.selectedProcId = null;
    this.banners = [];
    this.spawnBannerT = 0.85;

    const virusPool = [
      { name: 'kamek_miner.exe',    cpu: 18, desc: 'Kryptogrävare (Hög CPU)' },
      { name: 'trojan_popup.exe',   cpu: 15, desc: 'Annons-injektor' },
      { name: 'bonzi_helper.exe',   cpu: 14, desc: 'Spionprogram' },
      { name: 'ram_eater_x64.exe',  cpu: 19, desc: 'Minnesläcka' },
      { name: 'bowser_rootkit.exe', cpu: 21, desc: 'System-kapare' },
      { name: 'keylogger_lan.exe',  cpu: 16, desc: 'Bakgrundstrojan' }
    ];

    const virusCount = SETTINGS.difficulty === 'hard' ? 5 : (SETTINGS.difficulty === 'easy' ? 3 : 4);
    const chosenViruses = [...virusPool]
      .sort(() => Math.random() - 0.5)
      .slice(0, virusCount)
      .map((v, i) => ({
        id: 'v_' + i,
        name: v.name,
        cpu: v.cpu,
        isChrome: false,
        isSafeSys: false
      }));

    // Lägg in chrome.exe (FÄLLA: Får absolut inte stängas!) + harmlös explorer.exe
    const allProcs = [
      ...chosenViruses,
      { id: 'chrome_main', name: 'chrome.exe (Micro-Kaos PC)', cpu: 12, isChrome: true, isSafeSys: false },
      { id: 'explorer_sys', name: 'explorer.exe', cpu: 3, isChrome: false, isSafeSys: true }
    ].sort(() => Math.random() - 0.5);

    this.processes = allProcs;
    // Förvälj första viruset om det finns så spelaren snabbt kan klicka Avsluta eller välja själv
    const firstVirus = this.processes.find(p => !p.isChrome && !p.isSafeSys);
    this.selectedProcId = firstVirus ? firstVirus.id : null;

    // Starta med 1 annonsbanner direkt
    this.spawnBanner();
  },

  cleanup() {
    stopMicroAudio();
  },

  spawnBanner() {
    if (this.banners.length >= 4) return;
    const ads = [
      { title: '⚠️ DIN DATOR HAR 47 VIRUS!', sub: 'Klicka HÄR för Gratis PC-Cleaner PRO!', bg: '#d50000', fg: '#ffeb3b' },
      { title: '🎉 GRATTIS BESÖKARE #999!', sub: 'Hämta din gratis iPhone 18 nu!!', bg: '#6a1b9a', fg: '#00e5ff' },
      { title: '🔥 SNABBA UPP WINDOWS 400%!', sub: 'Ladda ner TurboRAM_Setup.exe', bg: '#e65100', fg: '#ffffff' },
      { title: '💰 TJÄNA 50 000 KR HEMIFRÅN!', sub: 'Klicka på bannern för hemligt knep!', bg: '#1b5e20', fg: '#ffeb3b' }
    ];
    const pick = ads[Math.floor(Math.random() * ads.length)];
    const sr = this.scrRect;
    const bw = 340;
    const bh = 112;
    // Placera bannern så att den täcker delar av skrivbordet men lämnar stäng-krysset klickbart
    const bx = sr.x + 280 + Math.floor(Math.random() * (sr.w - bw - 300));
    const by = sr.y + 55 + Math.floor(Math.random() * (sr.h - bh - 110));

    this.banners.push({
      id: 'ad_' + performance.now() + '_' + Math.random(),
      x: bx,
      y: by,
      w: bw,
      h: bh,
      title: pick.title,
      sub: pick.sub,
      bg: pick.bg,
      fg: pick.fg
    });
    playMicroOnce('windows_error.wav', 0.65);
  },

  triggerBsod(reason) {
    if (this.bsod) return;
    this.bsod = true;
    this.bsodTimer = 1.15;
    this.cpuLoad = 100;
    playMicroOnce('windows_error.wav', 0.95);
    playMicroOnce('downer_noise.mp3', 0.9);
    setTimeout(() => {
      resolveMicrogame(false, reason);
    }, 1150);
  },

  killSelectedProcess() {
    if (this.bsod || !this.selectedProcId) return;
    const idx = this.processes.findIndex(p => p.id === this.selectedProcId);
    if (idx === -1) return;
    const proc = this.processes[idx];

    // FÄLLA 1: Stänger du chrome.exe dör spelet direkt!
    if (proc.isChrome) {
      playMicroOnce('windows_error.wav', 0.95);
      resolveMicrogame(false, 'DU STÄNGDE CHROME.EXE DÄR SPELET KÖRDES! 💀🌐');
      return;
    }

    if (proc.isSafeSys) {
      playMicroOnce('nope.mp3', 0.8);
      return;
    }

    // Virus borttaget!
    this.processes.splice(idx, 1);
    this.cpuLoad = Math.max(12, this.cpuLoad - 14);
    SFX.click();
    playMicroOnce('pling.mp3', 0.8);

    const nextVirus = this.processes.find(p => !p.isChrome && !p.isSafeSys);
    this.selectedProcId = nextVirus ? nextVirus.id : null;

    // Vinst när alla virusprocesser är borttagna!
    if (!nextVirus) {
      playMicroOnce('ding-sound-effect_1.mp3', 0.92);
      resolveMicrogame(true, 'ALLA VIRUS RENSADE & CHROME.EXE ÖVERLEVDE! 🛡️💻');
    }
  },

  update(dt) {
    if (this.bsod) return;

    const virusesLeft = this.processes.filter(p => !p.isChrome && !p.isSafeSys).length;
    if (virusesLeft === 0) return;

    // CPU-belastningen stiger beroende på antal aktiva virus + öppna annonsbanners
    const diffMult = getDiff().enemySpeed;
    const climbRate = (4.2 + virusesLeft * 2.1 + this.banners.length * 3.4) * diffMult;
    this.cpuLoad = Math.min(100, this.cpuLoad + climbRate * dt);

    if (this.cpuLoad >= 100) {
      this.triggerBsod('CPU 100% — WINDOWS FICK BLÅSKÄRM (BSOD)! 💙💀');
      return;
    }

    // Spawna nya irriterande annonsbanners med jämna mellanrum
    this.spawnBannerT -= dt;
    if (this.spawnBannerT <= 0) {
      this.spawnBannerT = Math.max(1.7, 2.9 / diffMult);
      this.spawnBanner();
    }
  },

  draw(ctx) {
    // Mörkt LAN-rum runt CRT-skärmen
    ctx.fillStyle = '#0d1117';
    ctx.fillRect(0, 0, W, H);

    const crt = this.crtRect;
    const scr = this.scrRect;

    // Beige 90-/00-tals 4:3 CRT-monitorchassi + fot
    ctx.fillStyle = '#c8c2b0';
    ctx.fillRect(W / 2 - 140, crt.y + crt.h - 4, 280, 26);
    ctx.fillStyle = '#dcd6c4';
    ctx.strokeStyle = '#8c8574';
    ctx.lineWidth = 6;
    ctx.fillRect(crt.x, crt.y, crt.w, crt.h);
    ctx.strokeRect(crt.x, crt.y, crt.w, crt.h);

    // Inre CRT-skärmram
    ctx.fillStyle = '#1b1e23';
    ctx.fillRect(scr.x - 6, scr.y - 6, scr.w + 12, scr.h + 12);

    // Grön CRT power-LED + fysisk knapprad under skärmen
    ctx.fillStyle = '#00e676';
    ctx.beginPath();
    ctx.arc(crt.x + crt.w - 46, crt.y + crt.h - 22, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5d5749';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('SYNCMASTER 4:3 CRT  |  1024x768 @ 85Hz', crt.x + 32, crt.y + crt.h - 22);

    // === INNEHÅLL INUTI 4:3 CRT-SKÄRMEN ===
    ctx.save();
    ctx.beginPath();
    ctx.rect(scr.x, scr.y, scr.w, scr.h);
    ctx.clip();

    // Om Blåskärm (BSOD) utlösts:
    if (this.bsod) {
      ctx.fillStyle = '#0000aa';
      ctx.fillRect(scr.x, scr.y, scr.w, scr.h);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 18px monospace';
      ctx.textAlign = 'left';
      ctx.fillText('A problem has been detected and Windows has been shut down', scr.x + 28, scr.y + 48);
      ctx.fillText('to prevent damage to your computer.', scr.x + 28, scr.y + 74);
      ctx.fillText('DRIVER_IRQL_NOT_LESS_OR_EQUAL (CPU_LOAD_100_PERCENT)', scr.x + 28, scr.y + 124);
      ctx.fillText('*** STOP: 0x000000D1 (0xKAMEK999, 0x00000002, 0x00000000)', scr.x + 28, scr.y + 174);
      ctx.restore();
      return;
    }

    // 1. Klassiska Windows XP "bliss.jfif"-bakgrunden (med fallback om ej laddad)
    if (blissWallpaperImg.complete && blissWallpaperImg.naturalWidth > 0) {
      ctx.drawImage(blissWallpaperImg, scr.x, scr.y, scr.w, scr.h - 34);
    } else {
      ctx.fillStyle = '#245edb';
      ctx.fillRect(scr.x, scr.y, scr.w, scr.h * 0.58);
      ctx.fillStyle = '#4caf50';
      ctx.fillRect(scr.x, scr.y + scr.h * 0.55, scr.w, scr.h * 0.45);
    }

    // 2. Aktivitetshanteraren (Windows XP Task Manager)
    const tmX = scr.x + 24;
    const tmY = scr.y + 22;
    const tmW = 445;
    const tmH = 440;

    ctx.fillStyle = '#ece9d8';
    ctx.strokeStyle = '#0054e3';
    ctx.lineWidth = 3;
    ctx.fillRect(tmX, tmY, tmW, tmH);
    ctx.strokeRect(tmX, tmY, tmW, tmH);

    // XP Blå titelrad
    ctx.fillStyle = '#0054e3';
    ctx.fillRect(tmX, tmY, tmW, 32);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Windows Aktivitetshanterare — Processer', tmX + 10, tmY + 17);

    // Tabellhuvud
    ctx.fillStyle = '#d6d2c2';
    ctx.fillRect(tmX + 12, tmY + 42, tmW - 24, 26);
    ctx.fillStyle = '#000';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('Processnamn', tmX + 20, tmY + 55);
    ctx.textAlign = 'right';
    ctx.fillText('CPU', tmX + tmW - 22, tmY + 55);

    // Processlista
    this.processes.forEach((p, idx) => {
      const rowY = tmY + 72 + idx * 38;
      const isSelected = p.id === this.selectedProcId;

      ctx.fillStyle = isSelected ? '#316ac5' : (idx % 2 === 0 ? '#ffffff' : '#f5f4ee');
      ctx.fillRect(tmX + 12, rowY, tmW - 24, 34);

      ctx.textAlign = 'left';
      ctx.font = 'bold 14px monospace';
      if (p.isChrome) {
        ctx.fillStyle = isSelected ? '#ffeb3b' : '#0d47a1';
        ctx.fillText(`🌐 ${p.name}`, tmX + 18, rowY + 18);
      } else if (p.isSafeSys) {
        ctx.fillStyle = isSelected ? '#fff' : '#555';
        ctx.fillText(`⚙️ ${p.name}`, tmX + 18, rowY + 18);
      } else {
        ctx.fillStyle = isSelected ? '#ffffff' : '#c62828';
        ctx.fillText(`🦠 ${p.name}`, tmX + 18, rowY + 18);
      }

      ctx.textAlign = 'right';
      ctx.fillStyle = isSelected ? '#fff' : '#222';
      ctx.fillText(`${p.cpu}%`, tmX + tmW - 22, rowY + 18);
    });

    // CPU Load-mätare längst ner i Aktivitetshanteraren
    const cpuPct = Math.round(this.cpuLoad);
    ctx.fillStyle = '#111';
    ctx.fillRect(tmX + 14, tmY + tmH - 86, tmW - 28, 26);
    ctx.fillStyle = cpuPct >= 80 ? '#ff1744' : (cpuPct >= 60 ? '#ff9100' : '#00e676');
    ctx.fillRect(tmX + 16, tmY + tmH - 84, ((tmW - 32) * cpuPct) / 100, 22);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`CPU-ANVÄNDNING: ${cpuPct}% (100% = BLÅSKÄRM!)`, tmX + tmW / 2, tmY + tmH - 72);

    // Knapp: "Avsluta process"
    ctx.fillStyle = '#d32f2f';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.fillRect(tmX + tmW - 195, tmY + tmH - 48, 180, 34);
    ctx.strokeRect(tmX + tmW - 195, tmY + tmH - 48, 180, 34);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('🗑️ Avsluta process', tmX + tmW - 105, tmY + tmH - 30);

    // 3. Pop-up Annonsbanners (Klicka EJ på bannern — bara på det lilla X-krysset!)
    this.banners.forEach((b) => {
      ctx.fillStyle = b.bg;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeRect(b.x, b.y, b.w, b.h);

      // Litet stäng-kryss [✕] i övre högra hörnet
      ctx.fillStyle = '#222';
      ctx.fillRect(b.x + b.w - 28, b.y + 4, 24, 24);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✕', b.x + b.w - 16, b.y + 17);

      ctx.fillStyle = b.fg;
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText(b.title, b.x + b.w / 2 - 10, b.y + 42);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText(b.sub, b.x + b.w / 2, b.y + 76);
    });

    // 4. Windows XP Start-aktivitetsfält längst ner på CRT-skärmen
    const barY = scr.y + scr.h - 34;
    ctx.fillStyle = '#245edb';
    ctx.fillRect(scr.x, barY, scr.w, 34);
    ctx.fillStyle = '#388e3c';
    ctx.fillRect(scr.x, barY, 96, 34);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('start', scr.x + 48, barY + 18);

    const virusesRemaining = this.processes.filter(p => !p.isChrome && !p.isSafeSys).length;
    ctx.fillStyle = '#ffeb3b';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`🦠 Virus kvar: ${virusesRemaining}  |  Stäng EJ chrome.exe!`, scr.x + scr.w - 16, barY + 18);

    // Subtila CRT-scanlines över datorskärmen
    ctx.fillStyle = 'rgba(0, 0, 0, 0.10)';
    for (let sy = scr.y; sy < scr.y + scr.h; sy += 4) {
      ctx.fillRect(scr.x, sy, scr.w, 1);
    }

    ctx.restore();
  },

  onMouseDown(x, y) {
    if (this.bsod) return;

    // 1. Kolla klick på annonsbanners (översta bannern först!)
    for (let i = this.banners.length - 1; i >= 0; i--) {
      const b = this.banners[i];
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        // Klick på lilla stäng-krysset [✕] uppe till höger = stänger bannern säkert!
        if (x >= b.x + b.w - 32 && y <= b.y + 32) {
          this.banners.splice(i, 1);
          this.cpuLoad = Math.max(12, this.cpuLoad - 6);
          SFX.click();
          return;
        }
        // FÄLLA 2: Klickade mitt på annonsbannern -> mer virus & CPU-spik!
        this.cpuLoad = Math.min(100, this.cpuLoad + 22);
        playMicroOnce('windows_error.wav', 0.9);
        this.spawnBanner();
        if (this.cpuLoad >= 100) {
          this.triggerBsod('DU KLICKADE PÅ ANNONSEN — CPU 100% & BLÅSKÄRM! 💀');
        }
        return;
      }
    }

    // 2. Kolla klick i Aktivitetshanteraren
    const tmX = this.scrRect.x + 24;
    const tmY = this.scrRect.y + 22;
    const tmW = 445;
    const tmH = 440;

    // Klick på "Avsluta process"-knappen
    if (x >= tmX + tmW - 195 && x <= tmX + tmW - 15 && y >= tmY + tmH - 48 && y <= tmY + tmH - 14) {
      this.killSelectedProcess();
      return;
    }

    // Klick på en rad i processlistan (klick på redan vald rad avslutar direkt för snabbt tempo!)
    for (let idx = 0; idx < this.processes.length; idx++) {
      const rowY = tmY + 72 + idx * 38;
      if (x >= tmX + 12 && x <= tmX + tmW - 12 && y >= rowY && y <= rowY + 34) {
        const clicked = this.processes[idx];
        if (this.selectedProcId === clicked.id) {
          this.killSelectedProcess();
        } else {
          this.selectedProcId = clicked.id;
          SFX.click();
        }
        return;
      }
    }
  }
};
