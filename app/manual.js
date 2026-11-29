'use strict';

/* ==========================================================================
   RoadScan — Interactive Utilisation Manual (5-Step Hands-On Sandbox)
   Designed to be crystal-clear, playful, and effortless ("explain like I'm 4"),
   teaching every part of the app by letting the user try it live.
   ========================================================================== */

(() => {
  const mState = {
    open: false,
    lang: 'ro', // 'ro' | 'en'
    step: 0,    // 0..4
    done: new Set(),

    // Step 1 sandbox
    pickedMode: 'camera', // 'camera' | 'map'

    // Step 2 sandbox (1-2-3 menu)
    simMenuOpen: false,
    simCat: null,
    simSaved: null,

    // Step 3 sandbox (location unlock)
    simLocStage: 'locked', // 'locked' | 'prompt' | 'unlocked'

    // Step 4 sandbox (road-only + WASD)
    playPanX: 0,
    playPanY: 0,
    playCat: 'gropi',
    playPins: [{ x: 350, y: 220, cat: 'semne' }],
    litKey: null,

    // Step 5 sandbox (PNG slot + clear + export)
    simHasPng: false,
    simPinCount: 3,
    simExported: false,
  };

  const COPY = {
    ro: {
      stepWord: 'Pasul',
      ofWord: 'din',
      tryBadge: 'Cutia de joacă — încearcă aici cu mâna ta:',
      back: '← Înapoi',
      next: 'Pasul următor →',
      finish: 'Gata, am înțeles! Începe →',
      closeLabel: 'Închide manualul',
      steps: [
        {
          short: '1 · Început',
          title: 'Ai doar 2 butoane mari ca să începi',
          lead: 'Gândește-te la aplicație ca la o cameră foto cu hartă. Alegi unul din cele două butoane:',
          bullets: [
            '<b>Pornește scanarea</b> — când ești pasager în mașină și vrei să filmezi drumul în timp ce mergi.',
            '<b>Mod demo pe hartă</b> — când stai pe loc și vrei să pui tu pini direct pe străzile de pe hartă.',
            'Apasă pe cele două cărți din dreapta ca să vezi ce face fiecare!',
          ],
          coachDefault: 'Apasă pe ambele cărți din dreapta ca să vezi diferența dintre ele.',
          coachDone: 'Super! Ai văzut ambele moduri. Poți trece la Pasul 2!',
        },
        {
          short: '2 · Butonul +',
          title: 'Cum raportezi o groapă: numărăm 1 – 2 – 3!',
          lead: 'În timp ce privești drumul, nu trebuie să scrii nimic. Faci doar trei atingeri rapide:',
          bullets: [
            'Apasă pe cercul alb cu <b>+</b> din colțul din dreapta-jos.',
            'Alege <b>desenul potrivit</b>: Semne (galben), Gropi (portocaliu) sau Marcaje (albastru).',
            'Alege <b>cât de mare e</b> problema (de exemplu: Mică, Medie sau Mare) — și gata, s-a salvat!',
          ],
          coachStep1: 'Pasul 1: Apasă acum pe cercul alb cu + din colțul din dreapta-jos!',
          coachStep2: 'Pasul 2: Bravo! Acum apasă pe una din cele 3 buline colorate!',
          coachStep3: 'Pasul 3: Aproape gata! Apasă pe unul din butoanele rotunjite care au apărut!',
          coachDone: 'Bravo! Tocmai ai făcut primul tău raport! Dacă greșești vreodată, apeși pe „Anulează”.',
        },
        {
          short: '3 · Locația',
          title: 'De ce e harta gri și înghețată?',
          lead: 'Când deschizi harta prima dată, ea doarme (este gri și nu se mișcă) pentru că nu știe unde ești.',
          bullets: [
            'Apasă pe butonul galben <b>Permite locația live</b> din mijlocul hărții.',
            'Când browserul te întreabă sus în pagină, apasă pe <b>Allow / Permite</b>.',
            'Imediat harta prinde culoare și apare un punct albastru acolo unde te afli tu!',
          ],
          coachLocked: 'Harta din dreapta doarme! Apasă pe butonul galben „Permite locația live” ca s-o trezești.',
          coachPrompt: 'Acum apasă pe „Permite (Allow)” în fereastra apărută, exact ca în browser!',
          coachDone: 'Ura! Harta s-a colorat și s-a deblocat! Vezi punctul albastru? Acela ești tu!',
        },
        {
          short: '4 · Harta & WASD',
          title: 'Pinii stau DOAR pe drum, iar cu W A S D te plimbi!',
          lead: 'Gropile și semnele rutiere există pe șosea, nu în parc și nici pe acoperișul blocurilor!',
          bullets: [
            '<b>Apasă pe banda gri a drumului</b> ca să pui un pin — fiecare pin are desenată iconița lui.',
            'Dacă apeși pe <b>iarba verde sau pe clădiri</b>, aplicația nu te lasă să pui pin acolo.',
            'Apasă tastele <b>W, A, S, D</b> (sau trage cu mouse-ul) ca să te plimbi pe hartă în orice direcție!',
          ],
          coachDefault: 'Încearcă în dreapta: apasă pe drumul gri, încearcă și pe iarbă, și apasă W A S D!',
          coachRoadOk: 'Corect! Ai pus un pin cu iconiță chiar pe drum!',
          coachOffRoad: 'Hopa! Acolo e iarbă sau clădire! Pinii au voie DOAR pe drumul gri.',
          coachWasd: 'Super! Așa te plimbi pe hartă cu tastele W, A, S, D!',
        },
        {
          short: '5 · Poza .png',
          title: 'Poza cu groapa (.png), ștersul și salvarea',
          lead: 'Când apeși pe orice pin de pe hartă, se deschide cartonașul lui cu detalii:',
          bullets: [
            'În pătratul <b>Slot foto (.png)</b> apare automat poza făcută cu camera — sau poți apăsa pe el ca să pui o poză <code>.png</code>.',
            'Butonul <b>Șterge marcaje</b> curăță toate punctele puse de test pe hartă.',
            'Butonul <b>Exportă GeoJSON</b> îți salvează toate punctele într-un fișier pe telefon sau calculator.',
          ],
          coachDefault: 'Apasă pe pătratul punctat „Slot foto (.png)” din dreapta ca să vezi cum apare poza!',
          coachPngOk: 'Exact așa! Poza cu deteriorarea drumului apare direct în cartonașul pinului!',
          coachCleared: 'Ai șters marcajele! Oricând poți pune altele noi pe drum.',
          coachExported: 'Fișierul GeoJSON este gata! Acum știi absolut totul despre aplicație!',
        },
      ],
    },

    en: {
      stepWord: 'Step',
      ofWord: 'of',
      tryBadge: 'Play sandbox — try clicking it yourself right here:',
      back: '← Back',
      next: 'Next step →',
      finish: 'Got it! Let’s start →',
      closeLabel: 'Close manual',
      steps: [
        {
          short: '1 · Start',
          title: 'Just 2 big buttons to begin',
          lead: 'Think of the app like a smart camera with a map attached. Pick how you want to play:',
          bullets: [
            '<b>Pornește scanarea</b> (Start scanning) — use this in a car to film the road and spot problems.',
            '<b>Mod demo pe hartă</b> (Map demo) — use this to drop pins directly onto streets on the map.',
            'Tap the two cards on the right to see what each one does!',
          ],
          coachDefault: 'Tap either card on the right to preview how each mode works.',
          coachDone: 'Awesome! Now you know both modes. Ready for Step 2!',
        },
        {
          short: '2 · The + Button',
          title: 'Report road damage as easy as 1 – 2 – 3!',
          lead: 'You never have to type anything. Just do three quick taps:',
          bullets: [
            'Tap the round white <b>+</b> button in the bottom-right corner.',
            'Pick <b>what you saw</b>: Signs (yellow), Potholes (orange), or Markings (blue).',
            'Pick <b>how bad it is</b> (Small, Medium, or Large) — boom, saved!',
          ],
          coachStep1: 'Step 1: Tap the round white + button in the bottom-right corner!',
          coachStep2: 'Step 2: Nice! Now tap one of the 3 colored circles!',
          coachStep3: 'Step 3: Almost there! Tap one of the rounded size buttons that popped out!',
          coachDone: 'Hooray! You just saved a report! Made a mistake? Just tap “Anulează” (Undo).',
        },
        {
          short: '3 · Location',
          title: 'Why is the map gray and frozen?',
          lead: 'When you first open the map, it stays asleep (gray and frozen) until it knows where you are.',
          bullets: [
            'Tap the yellow <b>Permite locația live</b> (Allow live location) button in the middle.',
            'When your browser asks at the top of the screen, click <b>Allow</b>.',
            'Right away, the map wakes up in full color with a blue dot showing you!',
          ],
          coachLocked: 'The map on the right is asleep! Click the yellow button to wake it up.',
          coachPrompt: 'Now click “Allow / Permite” in the little popup, just like in your browser!',
          coachDone: 'Yay! The map woke up in color! See the blue dot? That’s you!',
        },
        {
          short: '4 · Roads & WASD',
          title: 'Pins go ONLY on roads, and WASD moves you!',
          lead: 'Potholes and road signs live on streets — never on grass, lakes, or rooftops!',
          bullets: [
            '<b>Click on the gray road</b> to drop a pin — every pin wears its own little icon.',
            'If you click on <b>green grass or buildings</b>, the app stops you because that’s not a road.',
            'Press <b>W, A, S, D</b> on your keyboard (or drag) to glide around the map!',
          ],
          coachDefault: 'Try it on the right: click the gray road, try clicking the grass, and press W A S D!',
          coachRoadOk: 'Bullseye! You dropped an icon pin right onto the road!',
          coachOffRoad: 'Oops! That’s grass or a building! Pins are ONLY allowed on the gray road.',
          coachWasd: 'Nice moves! W, A, S, D glides the map in any direction!',
        },
        {
          short: '5 · .PNG Photo',
          title: 'The .PNG damage photo, clearing & saving',
          lead: 'Tap any pin on the map to open its info card at the bottom:',
          bullets: [
            'The dashed <b>Slot foto (.png)</b> box shows the camera photo of the road damage — or click it to attach a <code>.png</code> picture.',
            '<b>Șterge marcaje</b> wipes your placed pins off the map.',
            '<b>Exportă GeoJSON</b> saves all your work into a file on your device.',
          ],
          coachDefault: 'Click the dashed “Slot foto (.png)” box on the right to see how the photo appears!',
          coachPngOk: 'Just like that! The road damage .png photo shows right inside the pin card!',
          coachCleared: 'Markers cleared! You can always drop fresh ones on any road.',
          coachExported: 'GeoJSON saved! You now know 100% of how to use the app!',
        },
      ],
    },
  };

  function miniIconSvg(catId) {
    if (catId === 'semne') {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M12 3 2.5 19.5h19z"/><path d="M12 9.5v4.5M12 16.6v.4" stroke-linecap="round" stroke-width="2.5"/></svg>';
    }
    if (catId === 'gropi') {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="14" rx="9" ry="5"/><path d="M8 13.5l2 1.5 1.5-2 2 2.2 2-1.4"/></svg>';
    }
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M6 21 9 3M18 21 15 3"/><path d="M12 4v3M12 10.5v3M12 17v3"/></svg>';
  }

  function catColor(catId) {
    return catId === 'semne' ? '#ffb800' : catId === 'gropi' ? '#ff6a3d' : '#38bdf8';
  }

  function samplePotholePngDataUrl() {
    const c = document.createElement('canvas');
    c.width = 280; c.height = 188;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#2d333d';
    ctx.fillRect(0, 0, 280, 188);
    ctx.strokeStyle = 'rgba(238,241,245,0.7)';
    ctx.lineWidth = 4;
    ctx.setLineDash([16, 12]);
    ctx.beginPath(); ctx.moveTo(36, 0); ctx.lineTo(14, 188); ctx.stroke();
    ctx.setLineDash([]);
    // Pothole cavity
    ctx.fillStyle = '#14171d';
    ctx.beginPath(); ctx.ellipse(152, 102, 58, 28, -0.08, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ff6a3d';
    ctx.lineWidth = 2;
    ctx.strokeRect(84, 64, 136, 76);
    ctx.fillStyle = '#0d1015';
    ctx.fillRect(0, 162, 280, 26);
    ctx.fillStyle = '#ffb800';
    ctx.font = '600 12px monospace';
    ctx.fillText('camera-capture-damage.png', 10, 179);
    return c.toDataURL('image/png');
  }

  let coachTone = ''; // '' | 'is-success' | 'is-oops'
  let coachOverride = null;

  function setCoach(msg, tone = '') {
    coachOverride = msg;
    coachTone = tone;
    const el = document.getElementById('manualCoach');
    const txt = document.getElementById('manualCoachText');
    if (el && txt) {
      el.className = `m-coach ${tone}`;
      txt.textContent = msg;
    }
  }

  function defaultCoachForStep() {
    const t = COPY[mState.lang];
    const s = t.steps[mState.step];
    if (mState.step === 1) {
      if (mState.simSaved) return { msg: s.coachDone, tone: 'is-success' };
      if (!mState.simMenuOpen) return { msg: s.coachStep1, tone: '' };
      if (!mState.simCat) return { msg: s.coachStep2, tone: '' };
      return { msg: s.coachStep3, tone: '' };
    }
    if (mState.step === 2) {
      if (mState.simLocStage === 'unlocked') return { msg: s.coachDone, tone: 'is-success' };
      if (mState.simLocStage === 'prompt') return { msg: s.coachPrompt, tone: '' };
      return { msg: s.coachLocked, tone: '' };
    }
    return { msg: s.coachDefault, tone: '' };
  }

  function renderToyMarkup() {
    const ro = mState.lang === 'ro';

    if (mState.step === 0) {
      const isCam = mState.pickedMode === 'camera';
      return `
        <div class="toy-modes">
          <button class="toy-mode-card ${isCam ? 'is-picked' : ''}" type="button" data-toy-mode="camera">
            <span class="toy-mode-icon">${miniIconSvg('marcaje')}</span>
            <b>Pornește scanarea</b>
            <span>${ro ? 'Filmezi drumul din mașină și apeși pe + când vezi o groapă sau un semn stricat.' : 'Film the road from a car and tap + whenever you spot damage.'}</span>
          </button>
          <button class="toy-mode-card ${!isCam ? 'is-picked' : ''}" type="button" data-toy-mode="map">
            <span class="toy-mode-icon">${miniIconSvg('semne')}</span>
            <b>Mod demo pe hartă</b>
            <span>${ro ? 'Deschizi harta străzilor și pui tu pini cu iconițe direct pe drumuri.' : 'Open the street map and place icon pins directly onto roads.'}</span>
          </button>
        </div>
        <div class="toy-mode-flow">
          <span>${isCam
            ? (ro ? '1. Vezi drumul → 2. Apeși + → 3. Se salvează cu GPS și poză!' : '1. Watch road → 2. Tap + → 3. Saved with GPS & photo!')
            : (ro ? '1. Permiți locația → 2. Apeși pe stradă → 3. Pin pus pe drum!' : '1. Allow location → 2. Click street → 3. Pin placed on road!')}</span>
          <button class="btn btn-primary btn-sm" type="button" data-toy-launch="${isCam ? 'camera' : 'map'}">
            ${isCam ? (ro ? 'Încearcă scanarea →' : 'Try scanning →') : (ro ? 'Încearcă harta demo →' : 'Try map demo →')}
          </button>
        </div>`;
    }

    if (mState.step === 1) {
      const cats = [
        { id: 'semne', label: 'Semne', hex: '#ffb800', conds: ['Deteriorat', 'Rupt', 'Vegetație'] },
        { id: 'gropi', label: 'Gropi', hex: '#ff6a3d', conds: ['Mică', 'Medie', 'Mare'] },
        { id: 'marcaje', label: 'Marcaje', hex: '#38bdf8', conds: ['Șters', 'Deteriorat', 'Acoperit'] },
      ];
      return `
        <div class="toy-road-stage">
          <svg class="toy-road-lines" viewBox="0 0 400 140" preserveAspectRatio="none" aria-hidden="true">
            <polygon points="175,0 225,0 380,140 20,140" fill="#353b45"/>
            <line x1="200" y1="6" x2="200" y2="140" stroke="#eef1f5" stroke-width="4" stroke-dasharray="14 12"/>
          </svg>

          ${mState.simSaved ? `
            <div class="toy-toast-sim">
              <span>✅ <b>${mState.simSaved}</b> — ${ro ? 'salvat!' : 'saved!'}</span>
              <button class="btn btn-secondary btn-sm" type="button" data-sim-undo>${ro ? 'Anulează' : 'Undo'}</button>
            </div>` : ''}

          <div class="toy-menu-sim">
            ${mState.simMenuOpen ? cats.map((c) => {
              const isOpen = mState.simCat === c.id;
              const pulseCat = !mState.simCat && !mState.simSaved;
              return `
                <div class="toy-sim-row" style="--cc:${c.hex}">
                  ${isOpen ? `<div class="toy-sim-conds">
                    ${c.conds.map((cond) => `<button class="toy-cond-btn pulse-ring" type="button" data-sim-cond="${c.label} · ${cond}">${cond}</button>`).join('')}
                  </div>` : ''}
                  <button class="toy-cat-btn ${isOpen ? 'is-open' : ''} ${pulseCat ? 'pulse-ring' : ''}" type="button" data-sim-cat="${c.id}" aria-label="${c.label}">
                    ${miniIconSvg(c.id)}
                  </button>
                </div>`;
            }).join('') : ''}

            <button class="toy-fab-btn ${mState.simMenuOpen ? 'is-open' : ''} ${!mState.simMenuOpen && !mState.simSaved ? 'pulse-ring' : ''}" type="button" data-sim-fab aria-label="Plus">
              ${mState.simMenuOpen ? '×' : '+'}
            </button>
          </div>
        </div>`;
    }

    if (mState.step === 2) {
      const unlocked = mState.simLocStage === 'unlocked';
      return `
        <div class="toy-lock-stage ${unlocked ? '' : 'is-locked'}">
          <svg class="toy-lock-map" viewBox="0 0 460 250" aria-hidden="true">
            <rect width="460" height="250" fill="#e9e5dc"/>
            <rect x="20" y="20" width="130" height="80" rx="6" fill="#bfe0b8"/>
            <rect x="310" y="140" width="125" height="90" rx="6" fill="#bfe0b8"/>
            <path d="M0 125 H460 M220 0 V250 M70 250 L380 0" stroke="#ffffff" stroke-width="18"/>
            <path d="M0 125 H460 M220 0 V250" stroke="#f6cf65" stroke-width="10"/>
            ${unlocked ? `
              <circle cx="220" cy="125" r="28" fill="rgba(47,128,237,0.22)"/>
              <circle cx="220" cy="125" r="8" fill="#2f80ed" stroke="#ffffff" stroke-width="3"/>
            ` : ''}
          </svg>

          ${!unlocked ? `
            <div class="toy-lock-overlay">
              ${mState.simLocStage === 'locked' ? `
                <div class="toy-lock-box">
                  <b>${ro ? 'Locație live necesară' : 'Live location required'}</b>
                  <p>${ro ? 'Harta este gri și înghețată.' : 'The map is gray and frozen.'}</p>
                  <button class="btn btn-primary pulse-ring" type="button" data-sim-loc-step="prompt">Permite locația live</button>
                </div>
              ` : `
                <div class="toy-lock-box">
                  <b>${ro ? 'Browserul întreabă:' : 'Browser asks:'}</b>
                  <p>${ro ? 'Permiți aplicației să știe unde te afli?' : 'Allow RoadScan to know your location?'}</p>
                  <button class="btn btn-primary pulse-ring" type="button" data-sim-loc-step="unlocked">${ro ? 'Permite (Allow) ✓' : 'Allow ✓'}</button>
                </div>
              `}
            </div>
          ` : `
            <div class="toy-toast-sim">
              <span>📍 <b>${ro ? 'Harta este activă!' : 'Map is unlocked!'}</b></span>
              <button class="btn btn-secondary btn-sm" type="button" data-sim-loc-step="locked">${ro ? 'Reia testul' : 'Replay'}</button>
            </div>
          `}
        </div>`;
    }

    if (mState.step === 3) {
      const pinsSvg = mState.playPins.map((p) => {
        const col = catColor(p.cat);
        const iconPath = p.cat === 'semne'
          ? '<path d="M0 -6 L-6 5 H6 Z" fill="none" stroke="#0d1015" stroke-width="1.8"/><line x1="0" y1="-2" x2="0" y2="2" stroke="#0d1015" stroke-width="1.8"/>'
          : p.cat === 'gropi'
            ? '<ellipse cx="0" cy="0" rx="6" ry="3.5" fill="none" stroke="#0d1015" stroke-width="1.8"/>'
            : '<line x1="-4" y1="5" x2="-2" y2="-5" stroke="#0d1015" stroke-width="1.8"/><line x1="4" y1="5" x2="2" y2="-5" stroke="#0d1015" stroke-width="1.8"/>';
        return `<g transform="translate(${p.x}, ${p.y})">
          <path d="M0 0 C0 0 11 -12 11 -20 A11 11 0 1 0 -11 -20 C-11 -12 0 0 0 0 Z" fill="${col}" stroke="#ffffff" stroke-width="2"/>
          <g transform="translate(0, -20)">${iconPath}</g>
        </g>`;
      }).join('');

      return `
        <div class="toy-playmap-wrap">
          <div id="toyPlayMap" class="toy-playmap" title="${ro ? 'Apasă pe drumul gri!' : 'Click on the gray road!'}">
            <svg id="toyWorldSvg" class="world" viewBox="0 0 720 440" style="transform:translate(${mState.playPanX}px, ${mState.playPanY}px)">
              <!-- Grass -->
              <rect width="720" height="440" fill="#213826"/>
              <!-- Off-road buildings -->
              <rect x="90" y="60" width="130" height="80" rx="6" fill="#2d3542" stroke="rgba(255,255,255,0.08)"/>
              <rect x="470" y="70" width="140" height="75" rx="6" fill="#2d3542" stroke="rgba(255,255,255,0.08)"/>
              <rect x="120" y="295" width="150" height="85" rx="6" fill="#2d3542" stroke="rgba(255,255,255,0.08)"/>
              <rect x="460" y="290" width="130" height="85" rx="6" fill="#2d3542" stroke="rgba(255,255,255,0.08)"/>
              <!-- Horizontal + Vertical Roads (y=220 band and x=350 band) -->
              <rect x="0" y="192" width="720" height="56" fill="#464d59"/>
              <rect x="322" y="0" width="56" height="440" fill="#464d59"/>
              <line x1="0" y1="220" x2="720" y2="220" stroke="#eef1f5" stroke-width="2.5" stroke-dasharray="12 10"/>
              <line x1="350" y1="0" x2="350" y2="440" stroke="#eef1f5" stroke-width="2.5" stroke-dasharray="12 10"/>
              ${pinsSvg}
            </svg>
          </div>

          <div class="toy-play-controls">
            <div class="wasd-pad" aria-label="Taste WASD">
              <span></span>
              <button class="wasd-key ${mState.litKey === 'w' ? 'is-lit' : ''}" type="button" data-toy-wasd="w">W</button>
              <span></span>
              <button class="wasd-key ${mState.litKey === 'a' ? 'is-lit' : ''}" type="button" data-toy-wasd="a">A</button>
              <button class="wasd-key ${mState.litKey === 's' ? 'is-lit' : ''}" type="button" data-toy-wasd="s">S</button>
              <button class="wasd-key ${mState.litKey === 'd' ? 'is-lit' : ''}" type="button" data-toy-wasd="d">D</button>
            </div>

            <div class="toy-mini-cats">
              ${['semne', 'gropi', 'marcaje'].map((id) => `
                <button class="toy-mini-cat ${mState.playCat === id ? 'is-active' : ''}" type="button" data-toy-pcat="${id}" style="--mc:${catColor(id)}">
                  <i style="background:${catColor(id)}"></i>
                  <span>${id === 'semne' ? 'Semne' : id === 'gropi' ? 'Gropi' : 'Marcaje'}</span>
                </button>
              `).join('')}
            </div>
          </div>
        </div>`;
    }

    // Step 5: PNG slot + Clear markers + Export GeoJSON
    const pngUrl = mState.simHasPng ? samplePotholePngDataUrl() : '';
    return `
      <div class="toy-card-demo">
        <div class="toy-wp-card">
          <button class="toy-png-slot ${mState.simHasPng ? 'has-img' : 'pulse-ring'}" type="button" data-toy-png>
            ${mState.simHasPng
              ? `<img src="${pngUrl}" alt="Exemplu fotografie PNG cu groapă pe drum" style="width:100%;height:100%;object-fit:cover">`
              : `<b>Slot foto (.png)</b><small>${ro ? 'Apasă ca să testezi!' : 'Click to test!'}</small>`}
          </button>
          <div style="display:flex;flex-direction:column;gap:4px">
            <b style="font-size:16px">● Groapă · Mare</b>
            <span class="mono" style="font-size:13px;color:var(--p-muted)">44.435500, 26.102500 · pe drum</span>
            <span style="font-size:13px;color:var(--p-muted)">${mState.simHasPng
              ? (ro ? '✅ Poza .png cu deteriorarea este atașată!' : '✅ Road damage .png photo attached!')
              : (ro ? 'Slot gol — așteaptă poza .png de la cameră' : 'Empty slot — waiting for camera .png')}</span>
          </div>
        </div>

        <div class="toy-export-row">
          <button class="btn btn-secondary btn-sm" type="button" data-toy-clear>
            Șterge marcaje (${mState.simPinCount})
          </button>
          <button class="btn btn-primary btn-sm" type="button" data-toy-export>
            Exportă GeoJSON ${mState.simExported ? '✓' : ''}
          </button>
        </div>
      </div>`;
  }

  function renderManual() {
    const modal = document.getElementById('manualModal');
    if (!modal) return;
    if (!mState.open) {
      modal.hidden = true;
      return;
    }
    modal.hidden = false;

    const t = COPY[mState.lang];
    const s = t.steps[mState.step];
    const coach = coachOverride ? { msg: coachOverride, tone: coachTone } : defaultCoachForStep();

    modal.innerHTML = `
      <div class="manual-dialog">
        <div class="manual-head">
          <div class="manual-steps-nav" role="tablist" aria-label="Pași manual">
            ${t.steps.map((st, idx) => `
              <button class="m-step-pill ${idx === mState.step ? 'is-current' : ''} ${mState.done.has(idx) ? 'is-done' : ''}"
                      type="button" role="tab" aria-selected="${idx === mState.step}" data-m-goto="${idx}">
                <span>${mState.done.has(idx) && idx !== mState.step ? '✓' : idx + 1}</span>
                <span>${st.short.split('·')[1].trim()}</span>
              </button>
            `).join('')}
          </div>

          <div class="manual-head-right">
            <div class="m-lang-toggle" role="group" aria-label="Limbă ghid">
              <button class="m-lang-btn ${mState.lang === 'ro' ? 'is-active' : ''}" type="button" data-m-lang="ro">RO</button>
              <button class="m-lang-btn ${mState.lang === 'en' ? 'is-active' : ''}" type="button" data-m-lang="en">EN</button>
            </div>
            <button class="icon-btn" type="button" data-m-close aria-label="${t.closeLabel}">✕</button>
          </div>
        </div>

        <div class="manual-body">
          <div class="manual-explain">
            <span class="m-kicker">${t.stepWord} ${mState.step + 1} ${t.ofWord} ${t.steps.length}</span>
            <h2 id="manualModalTitle">${s.title}</h2>
            <p class="m-simple-lead">${s.lead}</p>
            <ol class="m-kid-steps">
              ${s.bullets.map((b, i) => `<li><span class="m-num">${i + 1}</span><span>${b}</span></li>`).join('')}
            </ol>
            <div id="manualCoach" class="m-coach ${coach.tone}" role="status" aria-live="polite">
              <span class="m-coach-dot" aria-hidden="true"></span>
              <span id="manualCoachText">${coach.msg}</span>
            </div>
          </div>

          <div class="manual-toy">
            <div class="toy-badge">
              <span>★</span>
              <span>${t.tryBadge}</span>
            </div>
            ${renderToyMarkup()}
          </div>
        </div>

        <div class="manual-foot">
          <button class="btn btn-secondary" type="button" data-m-prev ${mState.step === 0 ? 'disabled style="opacity:.4;pointer-events:none"' : ''}>
            ${t.back}
          </button>
          <span class="manual-progress-txt">${mState.step + 1} / ${t.steps.length}</span>
          ${mState.step < t.steps.length - 1
            ? `<button class="btn btn-primary" type="button" data-m-next>${t.next}</button>`
            : `<button class="btn btn-primary" type="button" data-m-close>${t.finish}</button>`}
        </div>
      </div>`;
  }

  function openManual(stepIndex = 0) {
    mState.open = true;
    mState.step = stepIndex;
    coachOverride = null;
    renderManual();
  }

  function closeManual() {
    mState.open = false;
    coachOverride = null;
    renderManual();
  }

  function panToyMap(key) {
    const stepPx = 28;
    if (key === 'w') mState.playPanY = Math.min(90, mState.playPanY + stepPx);
    if (key === 's') mState.playPanY = Math.max(-90, mState.playPanY - stepPx);
    if (key === 'a') mState.playPanX = Math.min(100, mState.playPanX + stepPx);
    if (key === 'd') mState.playPanX = Math.max(-100, mState.playPanX - stepPx);
    mState.litKey = key;
    mState.done.add(3);
    setCoach(COPY[mState.lang].steps[3].coachWasd, 'is-success');
    renderManual();
    setTimeout(() => {
      if (mState.litKey === key) {
        mState.litKey = null;
        const btn = document.querySelector(`[data-toy-wasd="${key}"]`);
        btn?.classList.remove('is-lit');
      }
    }, 180);
  }

  function initManual() {
    ['manualTopBtn', 'manualHeroBtn', 'hudManualBtn'].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener('click', () => openManual(0));
    });

    const modal = document.getElementById('manualModal');
    if (!modal) return;

    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.closest('[data-m-close]')) {
        return closeManual();
      }
      const gotoBtn = e.target.closest('[data-m-goto]');
      if (gotoBtn) {
        mState.step = Number(gotoBtn.dataset.mGoto);
        coachOverride = null;
        return renderManual();
      }
      const langBtn = e.target.closest('[data-m-lang]');
      if (langBtn) {
        mState.lang = langBtn.dataset.mLang;
        coachOverride = null;
        return renderManual();
      }
      if (e.target.closest('[data-m-prev]')) {
        if (mState.step > 0) mState.step--;
        coachOverride = null;
        return renderManual();
      }
      if (e.target.closest('[data-m-next]')) {
        if (mState.step < 4) mState.step++;
        coachOverride = null;
        return renderManual();
      }

      // Step 1 interactions
      const modeCard = e.target.closest('[data-toy-mode]');
      if (modeCard) {
        mState.pickedMode = modeCard.dataset.toyMode;
        mState.done.add(0);
        setCoach(COPY[mState.lang].steps[0].coachDone, 'is-success');
        return renderManual();
      }
      const launchBtn = e.target.closest('[data-toy-launch]');
      if (launchBtn) {
        const which = launchBtn.dataset.toyLaunch;
        closeManual();
        if (which === 'camera') document.getElementById('startBtn')?.click();
        else document.getElementById('demoMapBtn')?.click();
        return;
      }

      // Step 2 interactions (1-2-3 + menu)
      if (e.target.closest('[data-sim-fab]')) {
        mState.simMenuOpen = !mState.simMenuOpen;
        if (!mState.simMenuOpen) mState.simCat = null;
        coachOverride = null;
        return renderManual();
      }
      const simCat = e.target.closest('[data-sim-cat]');
      if (simCat) {
        mState.simCat = mState.simCat === simCat.dataset.simCat ? null : simCat.dataset.simCat;
        coachOverride = null;
        return renderManual();
      }
      const simCond = e.target.closest('[data-sim-cond]');
      if (simCond) {
        mState.simSaved = simCond.dataset.simCond;
        mState.simMenuOpen = false;
        mState.simCat = null;
        mState.done.add(1);
        coachOverride = null;
        return renderManual();
      }
      if (e.target.closest('[data-sim-undo]')) {
        mState.simSaved = null;
        coachOverride = null;
        return renderManual();
      }

      // Step 3 interactions (location unlock)
      const locBtn = e.target.closest('[data-sim-loc-step]');
      if (locBtn) {
        mState.simLocStage = locBtn.dataset.simLocStep;
        if (mState.simLocStage === 'unlocked') mState.done.add(2);
        coachOverride = null;
        return renderManual();
      }

      // Step 4 interactions (WASD + road-only map)
      const wasdBtn = e.target.closest('[data-toy-wasd]');
      if (wasdBtn) {
        return panToyMap(wasdBtn.dataset.toyWasd);
      }
      const pcatBtn = e.target.closest('[data-toy-pcat]');
      if (pcatBtn) {
        mState.playCat = pcatBtn.dataset.toyPcat;
        return renderManual();
      }
      const playMap = e.target.closest('#toyPlayMap');
      if (playMap) {
        const rect = playMap.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const clickY = e.clientY - rect.top;
        // Convert click to SVG world coords (world left=-120 + playPanX, top=-110 + playPanY)
        const wx = clickX - (-120 + mState.playPanX);
        const wy = clickY - (-110 + mState.playPanY);
        const onHorizontalRoad = wy >= 192 && wy <= 248;
        const onVerticalRoad = wx >= 322 && wx <= 378;

        if (onHorizontalRoad || onVerticalRoad) {
          mState.playPins.push({ x: Math.round(wx), y: Math.round(wy), cat: mState.playCat });
          mState.done.add(3);
          setCoach(COPY[mState.lang].steps[3].coachRoadOk, 'is-success');
          renderManual();
        } else {
          setCoach(COPY[mState.lang].steps[3].coachOffRoad, 'is-oops');
          playMap.classList.remove('shake');
          void playMap.offsetWidth;
          playMap.classList.add('shake');
        }
        return;
      }

      // Step 5 interactions (PNG slot + clear + export)
      if (e.target.closest('[data-toy-png]')) {
        mState.simHasPng = !mState.simHasPng;
        mState.done.add(4);
        setCoach(COPY[mState.lang].steps[4].coachPngOk, 'is-success');
        return renderManual();
      }
      if (e.target.closest('[data-toy-clear]')) {
        mState.simPinCount = 0;
        mState.done.add(4);
        setCoach(COPY[mState.lang].steps[4].coachCleared, '');
        return renderManual();
      }
      if (e.target.closest('[data-toy-export]')) {
        mState.simExported = true;
        mState.done.add(4);
        setCoach(COPY[mState.lang].steps[4].coachExported, 'is-success');
        return renderManual();
      }
    });

    // Keyboard navigation inside Manual (Esc, Arrows, and WASD on Step 4)
    addEventListener('keydown', (e) => {
      if (!mState.open) return;
      if (e.key === 'Escape') {
        e.stopImmediatePropagation();
        closeManual();
        return;
      }
      const k = e.key.toLowerCase();
      if (mState.step === 3 && (k === 'w' || k === 'a' || k === 's' || k === 'd') && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        e.stopImmediatePropagation();
        panToyMap(k);
        return;
      }
      if (e.key === 'ArrowRight' && mState.step < 4) {
        mState.step++;
        coachOverride = null;
        renderManual();
      } else if (e.key === 'ArrowLeft' && mState.step > 0) {
        mState.step--;
        coachOverride = null;
        renderManual();
      }
    }, true);
  }

  initManual();
})();
