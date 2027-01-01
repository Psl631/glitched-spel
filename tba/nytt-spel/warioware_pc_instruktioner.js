
// --- MARIO PARTY-INSTRUKTIONSSKÄRM + 3-2-1 NEDRÄKNING (100% TÄCKNING & AUTO-ANPASSAD TEXT) ---
const MP_TUTORIAL = {
  phase: 'off', // 'off' | 'ready' | 'countdown'
  game: null,
  info: null,
  countdownVal: 3,
  countdownTimer: 0,
  onDone: null,
  shownIntro: false,

  GAME_WARNINGS: {
    flash: [
      'protectToad', 'arcadeScore10k', 'duckHunt', 'biathlon',
      'sniperRange', 'sonicRingArena', 'airBombDrop', 'bossPairOfAces',
      'neonOverlordBoss', 'targetOrCow', 'arenaFight', 'topDownElimination',
      'toadFence', 'dodgeArena', 'bankLaserMaze', 'spaceGauntlet'
    ],
    loud: [
      'securityDoor', 'deviceUnlock', 'hackAudio', 'levelCrossing',
      'noMuteButton', 'trainTransfer', 'bombBalance', 'boss_kamek', 'bankLaserMaze',
      'boss_bowser', 'bossPairOfAces', 'carRadioCheckpoint', 'airBombDrop',
      'alarmKaos', 'muteTab', 'lowerVolume', 'beQuiet', 'screamGlass'
    ],
    mash: [
      'capsLock', 'usbMash', 'tugOfWar', 'buttonMash', 'download99', 'scrollPump'
    ],
    mic: ['balloon', 'screamGlass', 'beQuiet'],
    cam: ['dontSmile', 'waveSmoke'],
    gamepad: ['usbMash', 'usbSpin', 'usbBrake', 'buzzColor', 'buzzRed']
  },

  getWarningsForGame(game) {
    if (!game || !game.id) return [];
    const list = [];
    if (this.GAME_WARNINGS.flash.includes(game.id))   list.push('⚡ Blinkande ljus / blixt');
    if (this.GAME_WARNINGS.loud.includes(game.id))    list.push('🔊 Höga larm / ljudsignaler');
    if (this.GAME_WARNINGS.mash.includes(game.id))    list.push('👊 Button mashing');
    if (this.GAME_WARNINGS.mic.includes(game.id))     list.push('🎤 Mikrofon krävs');
    if (this.GAME_WARNINGS.cam.includes(game.id))     list.push('📷 Webbkamera krävs');
    if (this.GAME_WARNINGS.gamepad.includes(game.id)) list.push('🎮 Handkontroll / Buzz!');
    return list;
  },

  // Komplett uppslagsbok för ALLA mikrospel & slutbossar så att inget spel får generisk text
  GAME_SUMMARIES: {
    count: {
      title: 'RÄKNA STJÄRNORNA',
      diff: '🟢 Lätt',
      hw: 'Mus / Tangentbord (1–9)',
      mission: 'Räkna hur många stjärnor som studsar runt på skärmen och klicka på rätt siffra.',
      controls: 'Vänsterklicka på rätt siffra eller tryck på motsvarande siffertangent.'
    },
    spell: {
      title: 'STAVA ORDET',
      diff: '🟡 Mellan',
      hw: 'Tangentbord',
      mission: 'Skriv ordet som visas på skärmen bokstav för bokstav utan ett enda stavfel.',
      controls: 'Tryck på bokstavstangenterna A–Ö i rätt ordning.'
    },
    balloon: {
      title: 'BLÅS UPP BALLONGEN',
      diff: '🟢 Lätt',
      hw: 'Mikrofon',
      mission: 'Blås i mikrofonen tills ballongen når 100% och spricker.',
      controls: 'Blås eller prata stadigt rakt in i mikrofonen.'
    },
    dontSmile: {
      title: 'LE INTE! (HÅLL MASKA)',
      diff: '🔴 Svår',
      hw: 'Webbkamera',
      mission: 'Håll ansiktet helt stilla och allvarligt tills tiden tar slut – skämt visas på skärmen.',
      controls: 'Sitt blickstilla framför webbkameran och le inte.'
    },
    sequence: {
      title: 'TRYCK TANGENTER I ORDNING',
      diff: '🟡 Mellan',
      hw: 'Tangentbord',
      mission: 'Tryck på tangenterna som visas på skärmen i exakt rätt ordningsföljd.',
      controls: 'Tryck på angivna bokstavstangenter från vänster till höger.'
    },
    popups: {
      title: 'STÄNG ALLA REKLAMPOPUPS',
      diff: '🟢 Lätt',
      hw: 'Mus',
      mission: 'Stäng alla störande reklamfönster innan tiden rinner ut.',
      controls: 'Vänsterklicka på det röda [X]-krysset uppe till höger i varje fönster.'
    },
    timing: {
      title: 'STOPPA MÄTAREN I GRÖNT',
      diff: '🟡 Mellan',
      hw: 'Tangentbord / Mus',
      mission: 'Stanna den studsande mätarnålen inuti det gröna målområdet.',
      controls: 'Tryck SPACE eller vänsterklicka när nålen är i grönt.'
    },
    stayIn: {
      title: 'HÅLL MUSEN I CIRKELN',
      diff: '🟡 Mellan',
      hw: 'Mus',
      mission: 'Placera muspekaren i den rörliga cirkeln och följ med utan att halka utanför.',
      controls: 'Rör musen mjukt och håll pekaren innanför cirkeln.'
    },
    winUpdate: {
      title: 'AVBRYT WINDOWS-UPPDATERINGEN',
      diff: '🟢 Lätt',
      hw: 'Mus',
      mission: 'Klicka på AVBRYT-knappen innan datorn startar om. Knappen hoppar undan två gånger!',
      controls: 'Jaga och vänsterklicka på den röda AVBRYT-knappen.'
    },
    muteTab: {
      title: 'TYSTA RÄTT WEBBLÄSARFLIK',
      diff: '🟡 Mellan',
      hw: 'Mus',
      mission: 'Hitta vilken av de 5 webbläsarflikarna som spelar högt ljud och stäng den.',
      controls: 'Klicka på [X] på fliken med högtalarikonen 🔊.'
    },
    froggerArcade: {
  title: 'FROGGER (Klassisk Arkad)',
  diff: '🟡 Mellan',
  hw: 'Tangentbord (WASD / Pilar)',
  mission: 'Ta dig över vägen (akta bilarna) och över vattnet (hoppa på stockar & sköldpaddor) för att få alla 3 grodor i mål!',
  controls: 'WASD eller Piltangenter för att hoppa ett steg åt gången.'
},
    inverted: {
      title: 'KAMEKS SPEGELVÄNDA MUS',
      diff: '🔴 Svår',
      hw: 'Mus',
      mission: 'Kamek har spegelvänt din muspekare! Styr det röda siktet till den gröna knappen.',
      controls: 'Rör musen åt motsatt håll och vänsterklicka på den gröna cirkeln.'
    },
    screamGlass: {
      title: 'SKRIK SÖNDER GLASET',
      diff: '🟡 Mellan',
      hw: 'Mikrofon',
      mission: 'Gör ett högt ljud i mikrofonen för att fylla mätaren och krossa vinglaset.',
      controls: 'Skrik, ropa eller klappa händerna högt nära mikrofonen.'
    },
    beQuiet: {
      title: 'VAR KNÄPPTYST!',
      diff: '🟡 Mellan',
      hw: 'Mikrofon',
      mission: 'Håll ljudnivån nere tills mätaren löper ut så att du inte väcker vakten.',
      controls: 'Var helt tyst och undvik ljud i mikrofonen.'
    },
    waveSmoke: {
      title: 'VIFTA BORT RÖKEN',
      diff: '🟢 Lätt',
      hw: 'Webbkamera',
      mission: 'Skapa rörelse framför webbkameran för att blåsa bort rökmolnet från skärmen.',
      controls: 'Vifta med händerna framför webbkameran.'
    },
    protectToad: {
  title: 'SKYDDA TOAD! (SKJUT INTE TOAD!)',
  diff: '🔴 Svår',
  hw: 'Mus / Ljuspistol',
  mission: 'Skydda Toad i 45–120 sekunder mot Bowser, Bowser Jr. i sin Koopa Clown Car, Kamek, Boo, Dry Bones och Bob-ombs. Skjut absolut INTE Toad!',
  controls: 'Sikta med musen (siktet blir rött på fiender, gult på Toad) och vänsterklicka för att skjuta (L = ljuspistol).'
},
heistStealth: {
  title: 'INBROTTSKUPPEN (STEALTH)',
  diff: '🔴 Svår',
  hw: 'Tangentbord + Mus',
  mission: 'Smyg förbi vakter och kameror. Inaktivera kameror (⚡), stäng av datorn (💻), ta 10 000 kr (💰) och fly genom utgången (🚪)!',
  controls: 'WASD/Pilar för att smyga, E/Mellanslag för att interagera, Q eller klick för att kasta en distraktion.'
},
    cancelSub: {
  title: 'AVSLUTA PRENUMERATIONEN (4 STEG)',
  diff: '🟡 Mellan',
  hw: 'Mus + Tangentbord',
  mission: 'Säg upp Netflix, Disney+, Spotify eller Viaplay genom 4 Dark Pattern-steg och skriv AVSLUTA på slutet.',
  controls: 'Klicka på den lilla grå textlänken (inte de stora knapparna) och skriv AVSLUTA + Enter i steg 4.'
},
balloonBattle: {
  title: 'Balloon Battle (Bli inte sist!)',
  diff: '🟡 Mellan',
  hw: 'Tangentbord + Mus',
  mission: 'Samla ?-lådor (bananskal, raket, målsökande raket eller bomb) och spräck CPU-bilarnas ballonger! Alla har 3 ballonger och spelet pågår tills någon åker ut.',
  controls: 'WASD / Piltangenter för att köra. Sikta med musen (siktet blir rött på en CPU-bil) och vänsterklicka för att skjuta!'
},
pipEscape: {
  title: 'STÄNG FLYGANDE MINISPELAREN',
  diff: '🟡 Mellan',
  hw: 'Mus',
  mission: 'Jaga och stäng den flygande Picture-in-Picture-videon som byter hörn när du närmar dig krysset!',
  controls: 'Följ efter minispelaren till det sista hörnet och vänsterklicka på [X].'
},
paintSwedenFlag: {
    title: 'MÅLA SVERIGES FLAGGA',
    diff: '🟡 Mellan',
    hw: 'Mus',
    mission: 'Måla Sveriges flagga (blå bakgrund, gult kors) med penseln! Färgen tar slut (fyll på i burkarna). Klicka bort fiender som kladdar och tryck KLAR! när du är nöjd.',
    controls: 'Håll inne musen för att måla • Klicka på färgburk = byt/fyll på • Klicka på fiender.'
  },
  rebusVector: {
    title: 'REBUS-SPEL',
    diff: '🟡 Mellan',
    hw: 'Tangentbord + Mus',
    mission: 'Tyd rebusen med vektorbilder, + och - (t.ex. S + tegelsten - T + båt = SEGELBÅT), skriv ordet och klicka på KOLLA!',
    controls: 'Skriv svaret på tangentbordet • Klicka KOLLA (eller tryck Enter).'
  },
arcadeScore10k: {
  title: 'ARKAD-SKYTTE: 10 000 POÄNG',
  diff: '🟡 Mellan',
  hw: 'Mus / Ljuspistol',
  mission: 'Skjut mål (🎯 +500, 🛸 +1000, 💎 +2500) och bygg combo för att nå 10 000 poäng innan tiden tar slut. Akta bomberna (💣)!',
  controls: 'Sikta med musen (siktet blir rött på mål) och vänsterklicka för att skjuta (L = ljuspistol).'
},
sortBalls: {
  title: 'SORTERA BOLLAR',
  diff: '🟡 Mellan',
  hw: 'Mus',
  mission: 'Dra bollarna till lådan med samma färg! Fler färger (röd/blå/gul/grön) och fler bollar på högre svårighetsgrad.',
  controls: 'Dra och släpp bollarna med musen.'
},
friendOrFoeShoot: {
  title: 'FIENDE ELLER VÄN',
  diff: '🟡 Mellan',
  hw: 'Mus',
  mission: 'Skjut ner alla fientliga varelser (röda cirklar) – skjut absolut inte de snälla (gröna cirklar)!',
  controls: 'Sikta och vänsterklicka för att skjuta.'
},
quickTargetScore: {
  title: 'POÄNGSKYTTE (1-10p)',
  diff: '🟡 Mellan',
  hw: 'Mus',
  mission: 'Träffa 3–8 plötsliga måltavlor med exakt 1 skott/tavla och nå poängkravet (1–10 poäng beroende på träff nära mitten)!',
  controls: 'Sikta och vänsterklicka (1 skott per tavla).'
},
spaceGauntlet: {
  title: 'RYMDBANAN (N. GIN RADIO)',
  diff: '🔴 Svår',
  hw: 'Tangentbord / Mus',
  mission: 'Styr rymdskeppet genom asteroider, laserportar och fiendedrönare medan N. Gin-musiken spelas i skeppsradion! Skeppet tål 4 skadesteg innan det sprängs.',
  controls: 'W / S (eller Piltangenter / Mus) för att styra höjd. SPACE eller vänsterklick för att skjuta sönder asteroider och drönare.'
},
parkingPay: {
  title: 'Parkera & betala i P-automaten',
  diff: '🟡 Mellan',
  hw: 'Tangentbord + Mus',
  mission: 'Parkera bilen i den blåmarkerade rutan utan att krocka, betala avgiften i P-automaten (dra in 2×10 kr eller bankkortet) och klicka sedan på din bil för "KLAR!".',
  controls: 'WASD / Piltangenter för att köra & parkera. Mus för att dra mynt/kort i automaten och klicka på din bil.'
},
boomboxFreezeRun: {
  title: 'DANSSTOPP-BANAN (BT-HÖGTALARE)',
  diff: '🟡 Mellan',
  hw: 'Tangentbord / Mus (+ Valfri Mick)',
  mission: 'Ta dig genom banan inom 60 sekunder med max 3 fel! När BT-högtalaren lyser GRÖNT och spelar musik får du flytta dig — så fort musiken pausas måste du stanna helt.',
  controls: 'WASD / Piltangenter eller håll inne vänster musknapp för att gå (plus valfri röststyrning via mikrofon).'
},
puzzleFolder: {
  title: 'Lägg pusslet (Pusselmappen)',
  diff: '🟡 Mellan',
  hw: 'Mus / Touch',
  mission: 'Pussla ihop bilden från pusselmappen (bliss.jfif m.fl.) genom att byta plats på bitarna. Tryck på "Kontrollera" när hela bilden är klar!',
  controls: 'Klicka på två pusselbitar för att byta plats på dem, och klicka sedan på "Kontrollera".'
},
hackAudio: {
  title: 'HACKA LAN-SERVERN (PSL631)',
  diff: '🔴 Svår',
  hw: 'Tangentbord + Mus',
  mission: 'Knäck admin-lösenordet med hjälp av ledtråden (max 3 fel innan inbrottslarmet går!) och byt musiken mot Psl631:s YouTube-video.',
  controls: 'Skriv lösenordet + Enter (slå aldrig in 1234!) och klicka sedan på "BYT TILL PSL631 YOUTUBE-VIDEO".'
},
pdfNoExt: {
  title: 'LADDA NER PDF UTAN TILLÄGG',
  diff: '🟢 Lätt',
  hw: 'Mus',
  mission: 'Stäng rutan som vill installera ett skräptillägg i Chrome utan att klicka på den stora blå knappen.',
  controls: 'Hitta och klicka på det diskreta krysset (✕) eller "Nej tack"-länken.'
},
closeTabs: {
  title: 'RAM-PANIK: STÄNG SKRÄPFLIKARNA',
  diff: '🟡 Mellan',
  hw: 'Mus',
  mission: 'Stäng alla tunga webbläsarflikar innan RAM-minnet kraschar – men stäng INTE spelfliken!',
  controls: 'Vänsterklicka på [X] på alla flikar utom "🎮 MICRO-KAOS PC".'
},
    capsLock: {
      title: 'CAPS LOCK-PANIK!',
      diff: '🟢 Lätt',
      hw: 'Tangentbord',
      mission: 'Tryck på CAPS LOCK-tangenten upprepade gånger tills räknaren når målet.',
      controls: 'Hamra snabbt på CAPS LOCK-tangenten.'
    },
    virusCleanupCRT: {
  title: 'RENSA VIRUS PÅ 4:3 CRT-DATORN',
  diff: '🟡 Mellan',
  hw: 'Mus',
  mission: 'Avsluta alla virusprocesser i Aktivitetshanteraren innan CPU:n når 100% och ger blåskärm. Klicka INTE på annonsbanners och stäng absolut INTE chrome.exe!',
  controls: 'Klicka på virusrad + "Avsluta process" (eller dubbelklicka på viruset). Stäng annonser via det lilla [✕]-krysset.'
},
    dice: {
      title: 'KASTA JÄTTETÄRNINGEN',
      diff: '🟢 Lätt (Turspel)',
      hw: 'Mus / Tangentbord',
      mission: 'Stanna den snurrande tärningen och hoppas på 4, 5 eller 6 (1–3 ger förlust).',
      controls: 'Vänsterklicka eller tryck SPACE för att stanna tärningen.'
    },
    cutWire: {
      title: 'KLIPP RÄTT SLADD',
      diff: '🟡 Mellan (Turspel)',
      hw: 'Mus',
      mission: 'Två sladdar desarmerar bomben och en spränger den direkt. Välj en sladd!',
      controls: 'Vänsterklicka på röd, blå eller gul sladd.'
    },
    slots: {
      title: 'ENARMAD BANDIT (SLOTS)',
      diff: '🟡 Mellan (Turspel)',
      hw: 'Mus / Tangentbord',
      mission: 'Stanna alla 3 hjulen och få minst 2 lika symboler – men undvik Kamek!',
      controls: 'Vänsterklicka eller tryck SPACE tre gånger för att stanna hjulen.'
    },
    topDownElimination: {
    title: 'BLI INTE SIST! (2D RACING)',
    diff: '🟡 Mellan',
    hw: 'Tangentbord (WASD / Pilar)',
    mission: 'Kör 2 varv mot 3 AI-bilar på en snäv asfalt- och grusbana full med oljefläckar, däcktravar och en grusgenväg. Ligger du 4:a på sista varvet blinkar ELIMINATION RISK!',
    controls: 'WASD eller Piltangenter för att köra och styra.'
  },
    kamekChests: {
      title: 'KAMEKS 3 KISTOR',
      diff: '🟢 Lätt (Turspel)',
      hw: 'Mus',
      mission: 'Två kistor innehåller guldskatter och en gömmer Kamek. Öppna en guldkista!',
      controls: 'Vänsterklicka på en av de tre skattkistorna.'
    },
    targetOrCow: {
      title: 'SKJUT MÅLTAVLOR / KOSSOR',
      diff: '🟡 Mellan',
      hw: 'Mus / Ljuspistol',
      mission: 'Skjut ner alla rörliga mål innan dina skott i magasinet tar slut.',
      controls: 'Sikta med musen och vänsterklicka för att skjuta (L = ljuspistol).'
    },
    dodgeArena: {
      title: 'UNDVIK FIENDEATTACKERNA',
      diff: '🔴 Svår',
      hw: 'Mus',
      mission: 'Styr din figur och undvik Kameks eldklot och magi tills tiden tar slut.',
      controls: 'Rör musen för att styra och undvika projektiler.'
    },
    arenaFight: {
      title: 'SÄNK ALLA FIENDER',
      diff: '🔴 Svår',
      hw: 'Mus / Ljuspistol',
      mission: 'Skjut ner alla fiender innan de hinner ladda upp sina attacker och tömma din hälsa.',
      controls: 'Sikta och vänsterklicka på fienderna (starkare fiender kräver 2 skott).'
    },
    puzzleOrder: {
      title: 'KLICKA 1 ➔ 6 I ORDNING',
      diff: '🟢 Lätt',
      hw: 'Mus',
      mission: 'Klicka på de numrerade cirklarna i stigande ordning från 1 till 6.',
      controls: 'Vänsterklicka på 1, 2, 3, 4, 5 och 6 i rätt följd.'
    },
    puzzleOddOne: {
      title: 'HITTA DEN UDDA SYMBOLEN',
      diff: '🟢 Lätt',
      hw: 'Mus',
      mission: 'Elva rutor visar samma symbol och en skiljer sig åt. Hitta den udda!',
      controls: 'Vänsterklicka på rutan med symbolen som avviker.'
    },
    puzzleLock: {
      title: 'MATCHA FÄRGKODEN',
      diff: '🟢 Lätt',
      hw: 'Mus',
      mission: 'Byt färg på de 4 låsknapparna nedtill så att de matchar koden högst upp.',
      controls: 'Vänsterklicka på varje låsknapp för att bläddra mellan färgerna.'
    },
    usbMash: {
      title: 'USB-DOSA: HAMRA PÅ A / X',
      diff: '🟢 Lätt',
      hw: 'USB-handkontroll',
      mission: 'Fyll mätaren genom att trycka så snabbt du kan på A- eller Kryss-knappen.',
      controls: 'Hamra på knapp A (Xbox) / Kryss (PlayStation) på USB-dosan.'
    },
    usbSpin: {
      title: 'USB-DOSA: SNURRA SPAKEN',
      diff: '🟡 Mellan',
      hw: 'USB-handkontroll',
      mission: 'Ladda cirkeln till 100% genom att rotera vänster analog spak i cirklar.',
      controls: 'Snurra vänster analog spak runt, runt på dosan.'
    },
    buzzColor: {
      title: 'BUZZ! TRYCK RÄTT FÄRG',
      diff: '🟢 Lätt',
      hw: 'Sony Buzz!-dosa',
      mission: 'Tryck på den färgknapp på Buzz!-dosan som matchar färgen och texten på skärmen.',
      controls: 'Tryck på Blå, Orange, Grön eller Gul knapp på Buzz!-dosan.'
    },
    buzzRed: {
      title: 'BUZZ! REAKTION PÅ RÖTT',
      diff: '🟡 Mellan',
      hw: 'Sony Buzz!-dosa',
      mission: 'Vänta tills skärmen blir grön och tryck sedan på den stora röda Buzz!-knappen.',
      controls: 'Tryck på den stora röda knappen på Buzz!-dosan vid grönt ljus.'
    },
    securityDoor: {
      title: 'HÖGSÄKERHETSDÖRREN',
      diff: '🔴 Svår',
      hw: 'Mus / Tangentbord',
      mission: 'Lös matte-/spelgåtan (max 3 fel) och slå in koden. Öppna INTE miniräknaren!',
      controls: 'Klicka på knappsatsen eller skriv siffror + Enter (slå aldrig in 1234).'
    },
    toadFence: {
      title: 'DRA TOAD GENOM ELSTÄNGSLET',
      diff: '🔴 Svår',
      hw: 'Mus',
      mission: 'Dra Toad genom den smala korridoren till målstjärnan utan att nudda elen.',
      controls: 'Klicka och håll inne vänster musknapp på Toad hela vägen till stjärnan.'
    },
    autoplayAd: {
      title: 'HOPPA ÖVER ANNONSEN',
      diff: '🟡 Mellan',
      hw: 'Mus',
      mission: 'Vänta tills nedräkningen är klar och klicka på Hoppa över – klicka inte på videon!',
      controls: 'Vänsterklicka på "Hoppa över annons" nere till höger när den blir vit.'
    },
    parking: {
      title: 'FICKPARKERING',
      diff: '🔴 Svår',
      hw: 'Tangentbord',
      mission: 'Kör och backa in bilen rakt i den gröna P-rutan utan att krocka med andra bilar.',
      controls: 'W/S (gas/back) + A/D (styr) eller piltangenter. Stanna stilla i rutan.'
    },
    policeChase: {
      title: 'KÖR IFRÅN POLISEN',
      diff: '🟡 Mellan',
      hw: 'Tangentbord',
      mission: 'Byt fil och väj för polisbilar och koner tills du når mållinjen.',
      controls: 'W/S eller Pil Upp/Ner för att byta fil.'
    },
    rps: {
      title: 'STEN, SAX, PÅSE MOT KAMEK',
      diff: '🟡 Mellan (Turspel)',
      hw: 'Mus',
      mission: 'Välj Sten, Sax eller Påse för att slå Kamek. Även oavgjort räknas som förlust!',
      controls: 'Vänsterklicka på Sten, Sax eller Påse.'
    },
    airBombDrop: {
    title: 'TIDSBOMB I LUFTEN',
    diff: '🟡 Mellan',
    hw: 'Mus + Tangentbord',
    mission: 'Skjut ner alla fallskärmsbomber innan nedräkningen når 0 eller de når botten! Svårare nivåer tillåter färre missar. När magasinet är tomt täcks skärmen av en stor LADDA OM!-ruta.',
    controls: 'Vänsterklick = skjut, Högerklick = sikta (zoom), R = ladda om.'
  },
    coinFlip: {
      title: 'SINGLA SLANT (10-KRONA)',
      diff: '🟢 Lätt (Turspel)',
      hw: 'Mus',
      mission: 'Gissa om den svenska 10-kronan landar på Krona eller Klave (50/50-chans).',
      controls: 'Vänsterklicka på Krona-myntet eller Klave-myntet.'
    },
    levelCrossing: {
  title: 'JÄRNVÄGSÖVERGÅNG (SJ X2000)',
  diff: '🟡 Mellan',
  hw: 'Tangentbord / Mus',
  mission: 'Röda lampor blinkar och klockan ringer! Avgör blixtsnabbt om du ska tvärbromsa före bommen eller ge full gas över spåret innan X2000 dundrar förbi.',
  controls: 'W / D = Gasa, S / A / Space = Bromsa (eller håll inne pedalerna på skärmen).'
},
    usbBrake: {
      title: 'NÖDBROMS FRAMFÖR BOWSER',
      diff: '🟡 Mellan',
      hw: 'USB-handkontroll / Ratt',
      mission: 'Stanna bilen inuti den gröna bromszonen innan du kör rakt in i Bowser.',
      controls: 'Tryck på valfri knapp eller bromspedal när bilen är i grönt.'
    },
    shakeCan: {
      title: 'SKAKA LÄSKBURKEN',
      diff: '🟢 Lätt',
      hw: 'Mus',
      mission: 'Skaka läskburken tills trycket når 100% och locket flyger av.',
      controls: 'Svep muspekaren snabbt fram och tillbaka över skärmen.'
    },
    deviceUnlock: {
  title: 'LOGGA IN & PAUSA MUSIKEN (PC/MOBIL/PADDA)',
  diff: '🟡 Mellan',
  hw: 'Mus / Tangentbord',
  mission: 'Läs PIN-koden på Post-it-lappen, lås upp datorn/mobilen/paddan (max 3 fel innan larmet går!) och tryck på PAUS.',
  controls: 'Klicka på sifferknapparna (eller skriv siffror) och klicka sedan på "⏸️ PAUSA" (eller tryck SPACE).'
},
    cookieBanner: {
      title: 'AVVISA ALLA COOKIES',
      diff: '🟡 Mellan',
      hw: 'Mus',
      mission: 'Hitta den pyttelilla grå "Avvisa alla"-länken och undvik den stora gröna fällan.',
      controls: 'Vänsterklicka på den diskreta texten "Avvisa alla" i hörnet av rutan.'
    },
    ps2Disc: {
      title: 'PUTSA PS2-SKIVAN',
      diff: '🟢 Lätt',
      hw: 'Mus',
      mission: 'Gnugga bort alla repor på PlayStation 2-skivan innan tiden tar slut.',
      controls: 'För muspekaren snabbt fram och tillbaka över skivan i mitten.'
    },
    lowerVolume: {
      title: 'SÄNK VOLYMEN TILL 0%',
      diff: '🟡 Mellan',
      hw: 'Mus',
      mission: 'Dra ner volymreglaget hela vägen till 0% innan det glider uppåt igen.',
      controls: 'Klicka och dra volymreglaget längst åt vänster.'
    },
    download99: {
      title: 'FASTNAT PÅ 99%',
      diff: '🟡 Mellan',
      hw: 'Mus / Tangentbord',
      mission: 'Nedladdningen har fastnat på 99%! Banka loss sista procenten till 100%.',
      controls: 'Klicka upprepade gånger på mätaren eller hamra på SPACE.'
    },
    duckHunt: {
      title: 'DUCK HUNT (3 SKOTT)',
      diff: '🟡 Mellan',
      hw: 'Mus / Ljuspistol',
      mission: 'Skjut ner den flygande ankan med högst 3 skott innan den flyger iväg.',
      controls: 'Sikta med musen och vänsterklicka för att skjuta (L = ljuspistol).'
    },
    findCharger: {
      title: 'HITTA GALAXY-LADDAREN',
      diff: '🟢 Lätt',
      hw: 'Mus',
      mission: 'Kasta bort prylarna på skrivbordet och klicka på USB-laddaren innan batteriet dör.',
      controls: 'Vänsterklicka på skräpet för att kasta bort det och klicka sedan på 🔌.'
    },
    tugOfWar: {
      title: 'DRAGKAMP MOT BOWSER',
      diff: '🟡 Mellan',
      hw: 'Tangentbord / Mus',
      mission: 'Dra ner Bowser i vattengraven genom att få markören in i den gröna zonen.',
      controls: 'Hamra snabbt på SPACE eller vänsterklicka oavbrutet.'
    },
    buttonMash: {
      title: 'SPRÄNG BALLONGEN (MASH)',
      diff: '🟡 Mellan',
      hw: 'Tangentbord / Mus',
      mission: 'Pumpa upp ballongen till 100% så att den spricker innan tiden tar slut.',
      controls: 'Hamra snabbt på SPACE eller vänsterklicka så fort du kan.'
    },
    diceBlock: {
      title: 'SLÅ TÄRNINGSBLOCKET (6+)',
      diff: '🟡 Mellan',
      hw: 'Tangentbord / Mus',
      mission: 'Slå till det snurrande tärningsblocket och landa på siffran 6 eller högre.',
      controls: 'Tryck SPACE eller vänsterklicka när blocket visar 6–10.'
    },
    hotRopeJump: {
      title: 'HOT ROPE JUMP',
      diff: '🟡 Mellan',
      hw: 'Tangentbord / Mus',
      mission: 'Hoppa över det snurrande eldrepet 3 gånger utan att bränna fötterna.',
      controls: 'Tryck SPACE eller vänsterklicka för att hoppa i rätt ögonblick.'
    },
    quickDraw: {
      title: 'VILDA VÄSTERN-DUELL',
      diff: '🟡 Mellan',
      hw: 'Tangentbord / Mus',
      mission: 'Vänta helt stilla tills SKJUT!! visas och avlossa skottet snabbare än Kamek.',
      controls: 'Tryck SPACE eller vänsterklicka först när SKJUT!! dyker upp.'
    },
    catchGlass: {
      title: 'FÅNGA GLASET',
      diff: '🟡 Mellan',
      hw: 'Tangentbord / Mus',
      mission: 'Fånga det fallande mjölkglaset precis när det passerar den gröna zonen.',
      controls: 'Tryck SPACE eller vänsterklicka när glaset är i den gröna rutan.'
    },
    bombBalance: {
      title: 'BALANSERA BOMBERNA (JÄMN VIKT)',
      diff: '🟡 Mellan',
      hw: 'Mus',
      mission: 'Flytta små (1 kg) och stora (3 kg) bomber mellan plattformarna så båda sidor har exakt samma vikt innan tiden tar slut! En CPU flyttar ibland tillbaka bomberna. Jämn vikt = Godkänt! Obalans = UNDERKÄNT!!! och alla bomber smäller.',
      controls: 'Vänsterklicka eller dra en bomb för att flytta den till andra plattformen.'
    },
    biathlon: {
      title: 'SKIDSKYTTE (20 METER)',
      diff: '🔴 Svår',
      hw: 'Mus / Ljuspistol',
      mission: 'Pricka alla 5 svarta tavlor på 20 meters avstånd via det klassiska dioptersiktet. EN enda miss = direkt FAIL!',
      controls: 'Sikta med musen och vänsterklicka för att skjuta. Håll inne SPACE eller SHIFT för att hålla andan och stilla siktet.'
    },
    crashBoulder: {
      title: 'CRASH BANDICOOT: STENBUMLINGSJAKT',
      diff: '🔴 Svår',
      hw: 'Tangentbord',
      mission: 'Spring från stenbumlingen i 30 sekunder! Hoppa över TNT/Nitrolådor, snurra bort fiender och plocka Aku Aku-masken för extra skydd (3 Crash-liv).',
      controls: 'Space / W / Upp = hoppa, X / Shift / E = snurra bort fiender, A / D = bromsa / sprinta.'
    },
    sniperRange: {
    title: 'KRYPSKYTTE (10 MÅLTAVLOR)',
    diff: '🔴 Svår',
    hw: 'Mus (med mushjul)',
    mission: 'Skjut ner 10 måltavlor med 15/12/10 skott (beroende på svårighetsgrad). Använd zoom på små mål och kompensera för sidvinden!',
    controls: 'Scroll / +/- = zoom, Högerklick / Z = kikarsikte, Vänsterklick = skjut.'
  },
  sonicRingArena: {
    title: 'RING-ARENA 2D (20/30/50 RINGAR)',
    diff: '🔴 Svår',
    hw: 'Tangentbord + Mus',
    mission: 'Samla 20/30/50 ringar i 2D-arenan! Tappar du ringarna vid träff kan du plocka upp dem igen, men träff med 0 ringar = FAIL. Akta bossens låsta AWP-sikte och skjut bort fienderna!',
    controls: 'WASD / Piltangenter = spring, Mus (rött sikte) + vänsterklick = skjut bort fiender.'
  },
    mario64Slide: {
    title: 'MARIO 64: SECRET SLIDE',
    diff: '🔴 Svår',
    hw: 'Tangentbord (WASD / Pilar)',
    mission: 'Klara rutschkanan utan att falla av kanten eller tappa all hälsa! Akta Goombas, spikbollar och hala isfläckar. Mynt ger +10% HP.',
    controls: 'A / D = styr i sidled, SPACE / W = hoppa över faror, S = bromsa.'
  },
    shellParry: {
      title: 'SPARKA TILLBAKA SKALET',
      diff: '🟡 Mellan',
      hw: 'Tangentbord / Mus',
      mission: 'Sparka tillbaka det gröna Koopa-skalet precis när det når den gula rutan.',
      controls: 'Tryck SPACE eller vänsterklicka när skalet är i markeringen.'
    },
    carRadioCheckpoint: {
  title: 'BILSTART, BILRADIO & CHECKPOINT-RACE',
  diff: '🔴 Svår',
  hw: 'Mus + Tangentbord',
  mission: 'Vrid om startnyckeln och lossa handbromsen, ratta in rätt FM-frekvens på radion och kör igenom checkpoints till mål innan klockan når 0!',
  controls: 'Steg 1: Håll SPACE/mus på nyckeln + klicka handbromsen. Steg 2: Ratta in frekvensen (mushjul/A-D/knappar). Steg 3: W = gas, A/D = styr.'
},
    answerPhone: {
      title: 'SVARA I RÄTT TELEFON',
      diff: '🟡 Mellan',
      hw: 'Mus',
      mission: 'Vänta tills en av de fyra mobilerna börjar ringa och vibrera, och svara direkt.',
      controls: 'Vänsterklicka på mobilen som ringer (rör inte de tysta).'
    },
    captcha: {
      title: 'CAPTCHA: INTE EN ROBOT',
      diff: '🟡 Mellan',
      hw: 'Mus',
      mission: 'Bocka i rutan och välj alla bilder som matchar uppgiften (max 3 försök).',
      controls: 'Vänsterklicka på rutorna och tryck sedan på VERIFIERA.'
    },
    fakeDownload: {
      title: 'HITTA RÄTT NEDLADDNINGSKNAPP',
      diff: '🟡 Mellan',
      hw: 'Mus',
      mission: 'Undvik de blinkande gröna virusknapparna och klicka på den riktiga textlänken.',
      controls: 'Vänsterklicka på den blå textlänken "Direktlänk: lanbit_pack_v2.zip".'
    },
    videoQuality: {
      title: 'STOPPA BUFFRINGEN (1080p)',
      diff: '🟡 Mellan',
      hw: 'Mus',
      mission: 'Öppna kugghjulet nere till höger och byt videokvalitet från 144p till 1080p HD.',
      controls: 'Klicka på ⚙️ och välj 1080p HD (klicka inte på själva videon).'
    },
    doubleClickFaces: {
      title: 'DUBBELKLICKA LEDSNA GUBBAR',
      diff: '🟡 Mellan',
      hw: 'Mus',
      mission: 'Gör alla ledsna gubbar glada genom dubbelklick – rör inte de som redan är glada!',
      controls: 'Dubbelklicka snabbt med vänster musknapp på varje ledsen gubbe.'
    },
    stereoEar: {
      title: 'VÄNSTER ELLER HÖGER HÖRLUR?',
      diff: '🟢 Lätt',
      hw: 'Hörlurar / Stereohögtalare',
      mission: 'Lyssna i vilken hörlur pipsignalen hörs och välj rätt sida.',
      controls: 'Klicka på Vänster eller Höger (eller tryck A / D / piltangenter).'
    },
    bankLaserMaze: {
    title: 'BANKRÅN: LASERLABYRINT',
    diff: '🔴 Svår',
    hw: 'Tangentbord / Mus',
    mission: 'Smyg förbi de röda lasertrådarna fram till valvet (💰). Nuddar du en laser hörs "BEEP!" och 6 sekunder dras från timern – för många beep failar uppdraget!',
    controls: 'WASD / Piltangenter (eller dra tjuven med musen).'
  },
    scrollPump: {
      title: 'PUMPA UPP DÄCKET',
      diff: '🟢 Lätt',
      hw: 'Mushjul',
      mission: 'Pumpa upp cykeldäcket till 100% innan luften pyser ut.',
      controls: 'Snurra mushjulet upp och ner så snabbt du kan.'
    },
    bowserBlast: {
      title: "BOWSER'S BIG BLAST",
      diff: '🟢 Lätt (Turspel)',
      hw: 'Mus',
      mission: 'Tryck ner en av de 5 detonatorerna – 4 är säkra, 1 spränger Bowser-bomben!',
      controls: 'Vänsterklicka på en av de fem numrerade detonatorerna.'
    },
    dayAtRaces: {
      title: 'DAY AT THE RACES',
      diff: '🟡 Mellan (Turspel)',
      hw: 'Mus',
      mission: 'Välj den deltagare (Thwomp, Boo, Bob-omb eller Koopa) du tror vinner loppet.',
      controls: 'Vänsterklicka på din favorit till vänster innan loppet startar.'
    },
    destroySpeaker: {
      title: 'PAJJA HÖGTALAREN!',
      diff: '🔴 Svår',
      hw: 'Tangentbord + Mus',
      mission: 'Hoppa över lavagroparna, skjut fienderna och spräng jättehögtalaren längst fram.',
      controls: 'A/D = spring, W/Upp = hoppa, SPACE eller vänsterklick = skjut.'
    },
    mario1_1: {
      title: 'SUPER MARIO BROS 1-1',
      diff: '🔴 Svår',
      hw: 'Tangentbord',
      mission: 'Spring igenom bana 1-1, akta stup och Goombas och nå målflaggan innan tiden tar slut.',
      controls: 'A/D = spring, W/SPACE = hoppa, Shift = spring snabbare.'
    },
    noMuteButton: {
  title: 'TYSTA MUSIKEN (INGEN MUTE-KNAPP)',
  diff: '🟡 Mellan',
  hw: 'Mus / Tangentbord (M)',
  mission: 'Kamek har tagit bort mute-knappen i spelaren! Hitta det fysiska sättet att tysta ljudet på skrivbordet innan tiden tar slut.',
  controls: 'Dra ut AUX-sladden åt höger, stäng av förstärkaren (POWER), koppla in hörlurarna eller tryck [M].'
},
    trainTransfer: {
      title: 'TÅGBYTE PÅ PERRONGEN',
      diff: '🟡 Mellan',
      hw: 'Tangentbord / Mus',
      mission: 'Öppna tågdörren, spring till rätt vagn på biljetten och kliv ombord innan dörrarna stängs!',
      controls: 'Klicka ÖPPNA, spring med D / Pil Höger och kliv in med W / SPACE / klick på dörr.'
    },
    lanSeat: {
      title: 'LAN-HALLEN (500 PLATSER)',
      diff: '🔴 Svår',
      hw: 'Tangentbord + Mus',
      mission: 'Blippa biljetten, gå in i Datorhallen (inte Expo/Sovsal) och sätt dig på exakt rätt rad & plats!',
      controls: 'WASD / Pilar = gå, SPACE / E / klick = blippa biljett & sätt dig (1 fel = fail!).'
    },
    kamekBowserSurvive: {
      title: 'ÖVERLEV KAMEK & BOWSER (30s)',
      diff: '🔴 Svår',
      hw: 'Mus / Tangentbord',
      mission: 'Överlev i 30 sekunder medan Kamek och Bowser skjuter låsande lasersikten, eldklot och magi.',
      controls: 'Styr med musen eller WASD/Pilar och flytta dig så fort ett sikte låser sig i rött!'
    },
    boss_kamek: {
      title: 'SLUTBOSS: MAGIKERN KAMEK',
      diff: '👾 Slutboss',
      hw: 'Mus',
      mission: 'Krossa Kameks energisköldar och skjut ner honom innan han läker upp sin hälsa. Akta mus-sabotage!',
      controls: 'Sikta och vänsterklicka för att skjuta sköldar, projektiler och Kamek.'
    },
    boss_bowser: {
      title: 'SLUTBOSS: BOWSER',
      diff: '👾 Slutboss',
      hw: 'Mus',
      mission: 'Skjut ner Bowsers eldklot och träffa honom i fas 1, skjut sedan på yxan i fas 2 för att kapa bron!',
      controls: 'Sikta och vänsterklicka för att skjuta Bowser, eldklot och yxan.'
    },
    boss_kingboo: {
      title: 'SLUTBOSS: KING BOO',
      diff: '👾 Slutboss',
      hw: 'Mus',
      mission: 'Leta upp King Boo i mörkret med ficklampan och klicka på honom tills hans HP tar slut.',
      controls: 'Lys på King Boo med musen och vänsterklicka upprepade gånger.'
    },
    boss_eggman: {
      title: 'SLUTBOSS: DR. EGGMAN',
      diff: '👾 Slutboss',
      hw: 'Mus',
      mission: 'Undvik den svingande rivningskulan med muspekaren och klicka på Dr. Eggman 8 gånger.',
      controls: 'Akta kulan och vänsterklicka på Eggman i mitten.'
    },
    boss_cortex: {
      title: 'SLUTBOSS: DR. NEO CORTEX',
      diff: '👾 Slutboss',
      hw: 'Mus',
      mission: 'Skjut tillbaka de gröna minorna mot Cortex – rör absolut inte de röda bomberna!',
      controls: 'Vänsterklicka enbart på de gröna minorna.'
    },
    bossPairOfAces: {
      title: 'SLUTBOSS: BOWSER JR.',
      diff: '👾 Slutboss',
      hw: 'Mus + Tangentbord',
      mission: 'Skjut ner Bowser Jr:s farkost! Akta nukes och deflect-skölden i fas 2 och ladda om i tid.',
      controls: 'Vänsterklicka = skjut, R (eller X på dosa) = ladda om magasinet.'
    },
    neonOverlordBoss: {
  title: 'SLUTBOSS: NEON-OVERLORD (SUPERSVÅR)',
  diff: '🔴 Extrem',
  hw: 'Tangentbord + Mus',
  mission: 'Akta dig för bossens kulregn, jättelasern och prickskyttarna som siktar på dig medan musiken pumpar! Du har 100 HP och 3 liv — tappar du alla 3 dör du.',
  controls: 'WASD / Piltangenter för att ducka kulor. Sikta med musen och håll inne vänsterklick / SPACE för att skjuta ner fienderna och bossen.'
},
    bossNGin: {
      title: 'SLUTBOSS: DR. N. GIN',
      diff: '👾 Slutboss',
      hw: 'Mus / Tangentbord',
      mission: 'Skjut ner inkommande missiler och träffa Dr. N. Gins svaga punkter innan dina Crash-liv tar slut.',
      controls: 'Sikta med musen och vänsterklicka för att skjuta ner projektiler och bossen.'
    }
  },

  findGuideInfo(game) {
    if (!game) return null;

    // 1. Hämta först från vår kompletta inbyggda tabell (100% garanti för alla spel!)
    const builtIn = this.GAME_SUMMARIES[game.id];
    if (builtIn) {
      return {
        name: builtIn.title,
        diffText: builtIn.diff,
        hardware: builtIn.hw,
        mission: builtIn.mission,
        controls: builtIn.controls
      };
    }

    // 2. Annars leta i GAME_GUIDE_DATA om du lagt in nya egna spel där
    if (typeof GAME_GUIDE_DATA !== 'undefined' && Array.isArray(GAME_GUIDE_DATA)) {
      const direct = GAME_GUIDE_DATA.find(item => item.id && item.id === game.id);
      if (direct) return direct;
    }

    // 3. Sista utväg: bygg från spelets egna egenskaper
    return {
      name: game.command || 'MINISPEL',
      diffText: game.isBoss ? '👾 Slutboss' : '🎮 Standard',
      hardware: game.requiresMic ? 'Mikrofon' : (game.requiresCam ? 'Webbkamera' : 'Mus / Tangentbord'),
      mission: `Uppdrag: ${game.command || 'Klara utmaningen innan tiden tar slut!'}`,
      controls: 'Använd mus eller tangentbord enligt anvisningen på skärmen.'
    };
  },

  // Ritar enradig text som automatiskt krymper fontstorleken så den ALDRIG går utanför maxWidth
  drawFittedText(ctx, text, cx, cy, maxWidth, startPx, minPx = 13) {
    const str = String(text || '');
    let px = startPx;
    ctx.font = `bold ${px}px sans-serif`;
    while (px > minPx && ctx.measureText(str).width > maxWidth) {
      px -= 1;
      ctx.font = `bold ${px}px sans-serif`;
    }
    ctx.fillText(str, cx, cy);
  },

  // Ritar flerradig text med garanterad radbrytning och maxLines så den ALDRIG spiller över rutan
  drawWrappedText(ctx, text, cx, startY, maxWidth, lineHeight, maxLines = 4) {
    const words = String(text || '').split(/\s+/);
    const lines = [];
    let current = '';

    for (let i = 0; i < words.length; i++) {
      const test = current ? current + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = words[i];
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);

    if (lines.length > maxLines) {
      lines.length = maxLines;
      let last = lines[maxLines - 1];
      while (last.length > 3 && ctx.measureText(last + '...').width > maxWidth) {
        last = last.slice(0, -1);
      }
      lines[maxLines - 1] = last + '...';
    }

    const totalH = (lines.length - 1) * lineHeight;
    const firstY = startY - totalH / 2;
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], cx, firstY + i * lineHeight);
    }
  },

  openFirstIntro(onStartCallback) {
    if (this.shownIntro) {
      if (typeof onStartCallback === 'function') onStartCallback();
      return;
    }
    this.shownIntro = true;
    this.phase = 'intro';
    this.onDone = onStartCallback;
    state = 'mp_tutorial';
    if (typeof hideBanner === 'function') hideBanner();
    SFX.intro();
  },

  open(game, onStartCallback) {
    this.phase = 'ready';
    this.game = game;
    this.info = this.findGuideInfo(game);
    this.countdownVal = 3;
    this.countdownTimer = 0;
    this.onDone = onStartCallback;
    state = 'mp_tutorial';
    if (typeof hideBanner === 'function') hideBanner();
    SFX.intro();
  },

  confirmReady() {
    if (this.phase === 'intro') {
      this.phase = 'off';
      const cb = this.onDone;
      this.onDone = null;
      if (typeof cb === 'function') cb();
      return;
    }
    if (this.phase !== 'ready') return;
    this.phase = 'countdown';
    this.countdownVal = 3;
    this.countdownTimer = 0.72;
    SFX.tick();
  },

  update(dt) {
    if (this.phase !== 'countdown') return;
    this.countdownTimer -= dt;
    if (this.countdownTimer <= 0) {
      this.countdownVal--;
      if (this.countdownVal > 0) {
        this.countdownTimer = 0.72;
        SFX.tick();
      } else {
        this.phase = 'off';
        SFX.win();
        const cb = this.onDone;
        this.onDone = null;
        if (typeof cb === 'function') cb();
      }
    }
  },

  draw(ctx) {
    if (this.phase === 'off') return;

    if (this.phase === 'intro') {
      ctx.save();
      ctx.fillStyle = 'rgba(10, 14, 28, 0.96)';
      ctx.fillRect(0, 0, W, H);

      const cardX = W / 2 - 430, cardY = 110, cardW = 860, cardH = 490;
      ctx.fillStyle = '#1b263b';
      ctx.strokeStyle = '#ffca28';
      ctx.lineWidth = 6;
      ctx.fillRect(cardX, cardY, cardW, cardH);
      ctx.strokeRect(cardX, cardY, cardW, cardH);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.fillStyle = '#ffca28';
      ctx.fillRect(cardX, cardY, cardW, 64);
      ctx.fillStyle = '#000';
      this.drawFittedText(ctx, '🎮 SÅ HÄR SPELAR DU MIKRO-KAOS PC', W / 2, cardY + 33, cardW - 40, 26, 16);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 21px sans-serif';
      this.drawWrappedText(ctx, 'Klara av uppgiften som efterfrågas i varje minispel innan tiden tar slut!', W / 2, cardY + 125, cardW - 90, 28, 2);

      // Casual-ruta
      ctx.fillStyle = 'rgba(46, 204, 113, 0.16)';
      ctx.strokeStyle = '#2ecc71';
      ctx.lineWidth = 3;
      ctx.fillRect(cardX + 45, cardY + 175, 365, 165);
      ctx.strokeRect(cardX + 45, cardY + 175, 365, 165);
      ctx.fillStyle = '#2ecc71';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText('☕ CASUAL', cardX + 227, cardY + 210);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '18px sans-serif';
      this.drawWrappedText(ctx, 'Klara så många spel det går i din egen takt – utan att få slut på liv.', cardX + 227, cardY + 275, 325, 25, 3);

      // Classic-ruta
      ctx.fillStyle = 'rgba(255, 82, 82, 0.16)';
      ctx.strokeStyle = '#ff5252';
      ctx.fillRect(cardX + 450, cardY + 175, 365, 165);
      ctx.strokeRect(cardX + 450, cardY + 175, 365, 165);
      ctx.fillStyle = '#ff5252';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText('❤️ CLASSIC', cardX + 632, cardY + 210);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '18px sans-serif';
      this.drawWrappedText(ctx, 'Klara så många spel det går innan liven tar slut! Du ser dina liv uppe i hörnet.', cardX + 632, cardY + 275, 325, 25, 3);

      // Start-knapp
      const btnX = W / 2 - 220, btnY = cardY + 375, btnW = 440, btnH = 74;
      ctx.fillStyle = '#2ecc71';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.fillRect(btnX, btnY, btnW, btnH);
      ctx.strokeRect(btnX, btnY, btnW, btnH);
      ctx.fillStyle = '#000';
      this.drawFittedText(ctx, '▶️ STARTA FÖRSTA SPELET! (SPACE / KLICK)', W / 2, btnY + btnH / 2 + 1, btnW - 30, 22, 16);

      ctx.restore();
      return;
    }

    if (!this.game) return;

    ctx.save();
    ctx.fillStyle = 'rgba(10, 14, 28, 0.94)';
    ctx.fillRect(0, 0, W, H);

    const cardX = W / 2 - 450;
    const cardY = 78;
    const cardW = 900;
    const cardH = 582;

    // Yttre kort
    ctx.fillStyle = '#1b263b';
    ctx.strokeStyle = '#ffca28';
    ctx.lineWidth = 6;
    ctx.fillRect(cardX, cardY, cardW, cardH);
    ctx.strokeRect(cardX, cardY, cardW, cardH);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // 1. Toppband med automatisk textskalning
    ctx.fillStyle = '#ffca28';
    ctx.fillRect(cardX, cardY, cardW, 64);
    ctx.fillStyle = '#000';
    const title = this.info ? this.info.name : (this.game.command || 'NÄSTA MINISPEL');
    this.drawFittedText(ctx, `📖 ${title.toUpperCase()}`, W / 2, cardY + 33, cardW - 44, 26, 16);

    // 2. Svårighetsgrad & Hårdvara (auto-anpassad bredd)
    ctx.fillStyle = '#00e5ff';
    const diffBadge = this.info ? this.info.diffText : '🎮 Standard';
    const hwBadge   = this.info ? this.info.hardware : 'Mus / Tangentbord';
    this.drawFittedText(ctx, `${diffBadge}   •   Hårdvara: ${hwBadge}`, W / 2, cardY + 92, cardW - 50, 19, 14);

    // 3. Uppdragsruta (egen mörk box med centrerad, radbruten text)
    const misX = cardX + 40, misY = cardY + 116, misW = cardW - 80, misH = 148;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.strokeStyle = 'rgba(255, 202, 40, 0.45)';
    ctx.lineWidth = 2;
    ctx.fillRect(misX, misY, misW, misH);
    ctx.strokeRect(misX, misY, misW, misH);

    ctx.fillStyle = '#ffffff';
    ctx.font = '21px sans-serif';
    const missionText = this.info ? this.info.mission : (this.game.command || '');
    this.drawWrappedText(ctx, missionText, W / 2, misY + misH / 2, misW - 44, 28, 4);

    // 4. Kontroller-ruta (radbruten så långa kontrolltexter aldrig sticker ut åt sidorna!)
    const ctrlX = cardX + 40, ctrlY = cardY + 280, ctrlW = cardW - 80, ctrlH = 114;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
    ctx.strokeStyle = '#39ff14';
    ctx.lineWidth = 3;
    ctx.fillRect(ctrlX, ctrlY, ctrlW, ctrlH);
    ctx.strokeRect(ctrlX, ctrlY, ctrlW, ctrlH);

    ctx.fillStyle = '#39ff14';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('🎮 KONTROLLER:', W / 2, ctrlY + 24);

    ctx.fillStyle = '#ffeb3b';
    ctx.font = 'bold 19px sans-serif';
    const ctrlText = this.info ? this.info.controls : '';
    this.drawWrappedText(ctx, ctrlText, W / 2, ctrlY + 68, ctrlW - 44, 25, 2);

    // 4b. Tydliga varningar (blinkande ljus, höga larm, button mashing m.m.)
    const warns = this.getWarningsForGame(this.game);
    if (warns.length > 0) {
      const warnY = cardY + 414;
      ctx.fillStyle = 'rgba(255, 23, 68, 0.25)';
      ctx.strokeStyle = '#ff5252';
      ctx.lineWidth = 2;
      ctx.fillRect(ctrlX, warnY - 17, ctrlW, 34);
      ctx.strokeRect(ctrlX, warnY - 17, ctrlW, 34);
      ctx.fillStyle = '#ffeb3b';
      this.drawFittedText(ctx, `⚠️ VARNING:  ${warns.join('   •   ')}`, W / 2, warnY, ctrlW - 24, 15, 12);
    }

    // 5. "JAG ÄR REDO!"-knapp eller stor "3 - 2 - 1"-nedräkning
    if (this.phase === 'ready') {
      const btnX = W / 2 - 240;
      const btnY = cardY + 446;
      const btnW = 480;
      const btnH = 80;

      ctx.fillStyle = '#2ecc71';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.fillRect(btnX, btnY, btnW, btnH);
      ctx.strokeRect(btnX, btnY, btnW, btnH);

      ctx.fillStyle = '#000';
      this.drawFittedText(ctx, '✅ JAG ÄR REDO! (SPACE / KLICK)', W / 2, btnY + btnH / 2 + 2, btnW - 30, 26, 18);
    } else {
      ctx.fillStyle = '#ff1744';
      ctx.strokeStyle = '#ffeb3b';
      ctx.lineWidth = 6;
      ctx.font = 'bold 108px sans-serif';
      const label = String(this.countdownVal);
      ctx.strokeText(label, W / 2, cardY + 486);
      ctx.fillText(label, W / 2, cardY + 486);
    }

    ctx.restore();
  }
};