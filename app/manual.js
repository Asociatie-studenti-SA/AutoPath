'use strict';

/* ==========================================================================
   RoadScan — Live In-App Interactive Spotlight Tour
   Walks the user by the hand directly through the REAL app UI, highlighting
   each real button/street/pin and advancing automatically as they use it.
   ========================================================================== */

(() => {
  const tour = {
    active: false,
    lang: 'ro', // 'ro' | 'en'
    stepIdx: 0,
    baselineCount: 0,
    oopsMsg: null,
    rafId: null,
  };

  const STEPS = [
    {
      id: 'tap_plus',
      target: () => document.getElementById('fab'),
      radius: 999,
      ro: {
        title: 'Pasul 1: Apasă pe butonul +',
        body: 'Aici vezi drumul în fața ta. Când observi o groapă sau un semn stricat, <b>apasă pe cercul alb cu +</b> din colț!',
        wait: '👆 Apasă chiar pe butonul + luminat!',
      },
      en: {
        title: 'Step 1: Tap the + button',
        body: 'Here is the road ahead of you. Whenever you spot road damage, <b>tap the round white + button</b> in the corner!',
        wait: '👆 Tap the glowing + button!',
      },
    },
    {
      id: 'tap_category',
      target: () => {
        const cats = [...document.querySelectorAll('#menu .cat')];
        return unionRects(cats);
      },
      radius: 34,
      ro: {
        title: 'Pasul 2: Alege ce ai văzut',
        body: 'Au apărut 3 buline colorate! <b>Apasă pe una dintre ele</b>: Galben = Semne, Portocaliu = Gropi, Albastru = Marcaje.',
        wait: '👆 Apasă pe oricare bulină colorată!',
      },
      en: {
        title: 'Step 2: Pick what you saw',
        body: 'Three colored circles popped up! <b>Tap any one of them</b>: Yellow = Signs, Orange = Potholes, Blue = Markings.',
        wait: '👆 Tap one of the 3 colored circles!',
      },
    },
    {
      id: 'tap_condition',
      target: () => document.querySelector('#menu .row.open .conds'),
      radius: 28,
      ro: {
        title: 'Pasul 3: Spune cât de rău e',
        body: 'Acum <b>apasă pe unul din butoanele care au ieșit în stânga</b> (de exemplu: Mică, Medie sau Mare) — și raportul se salvează singur!',
        wait: '👆 Apasă pe unul din butoanele luminate!',
      },
      en: {
        title: 'Step 3: Pick how bad it is',
        body: 'Now <b>tap one of the buttons that slid out</b> (like Small, Medium, or Large) — and your report saves automatically!',
        wait: '👆 Tap one of the glowing buttons!',
      },
    },
    {
      id: 'open_demo_map',
      target: () => document.getElementById('hudDemoBtn'),
      radius: 10,
      ro: {
        title: 'Bravo! Acum hai pe hartă!',
        body: 'Ai salvat primul raport în doar 3 atingeri! Acum <b>apasă pe butonul galben „Demo hartă”</b> de sus ca să vedem harta străzilor.',
        wait: '👆 Apasă pe „Demo hartă” sus-dreapta!',
      },
      en: {
        title: 'Yay! Now let’s open the map!',
        body: 'You saved your first report in 3 taps! Now <b>click the yellow “Demo hartă” button</b> at the top to open the street map.',
        wait: '👆 Click “Demo hartă” up top!',
      },
    },
    {
      id: 'unlock_location',
      target: () => document.querySelector('#mapLocationLock .loc-lock-card'),
      radius: 18,
      ro: {
        title: 'Trezește harta din somn!',
        body: 'Vezi că harta e gri și înghețată? Stă blocată până află unde ești! <b>Apasă pe „Permite locația live”</b>, apoi pe <b>Allow / Permite</b> sus în browser.',
        wait: '👆 Apasă pe butonul galben „Permite locația live”!',
      },
      en: {
        title: 'Wake up the sleeping map!',
        body: 'See how the map is gray and frozen? It waits until it knows where you are! <b>Click “Permite locația live”</b>, then click <b>Allow</b> in your browser.',
        wait: '👆 Click “Permite locația live”!',
      },
    },
    {
      id: 'place_on_road',
      openMap: true,
      target: () => document.getElementById('mapCanvas'),
      ro: {
        title: 'Plimbă-te cu WASD și pune un pin pe stradă!',
        body: 'Folosește tastele <b>W, A, S, D</b> (sau mouse-ul) ca să te miști și <b>apasă direct pe orice stradă</b> ca să pui un pin cu iconiță! Pe iarbă sau pe clădiri nu este voie.',
        wait: '👆 Apasă chiar pe linia unei străzi de pe hartă!',
        oops: '🚫 Hopa! Acolo e iarbă sau clădire! Apasă chiar pe o stradă!',
      },
      en: {
        title: 'Move with WASD & click right on a street!',
        body: 'Press <b>W, A, S, D</b> (or drag) to move around, and <b>click directly on any street</b> to drop an icon pin! Grass and buildings aren’t allowed.',
        wait: '👆 Click right on any street on the map!',
        oops: '🚫 Oops! That’s grass or a building! Click right on a street!',
      },
    },
    {
      id: 'tap_pin',
      target: () => document.querySelector('.rs-pin'),
      radius: 26,
      ro: {
        title: 'Apasă pe pinul tău de pe stradă!',
        body: 'Super! Vezi că pinul are desenată chiar iconița defectului în el? <b>Apasă acum pe pinul de pe hartă</b> ca să-i deschizi panoul!',
        wait: '👆 Apasă pe pinul luminat de pe stradă!',
      },
      en: {
        title: 'Tap your pin on the street!',
        body: 'Awesome! See how the pin shows its own damage icon inside? <b>Click right on your pin on the map</b> to open its info card!',
        wait: '👆 Click the glowing pin on the street!',
      },
    },
    {
      id: 'png_slot',
      target: () => document.getElementById('cardPhotoSlot'),
      radius: 10,
      ro: {
        title: 'Aici stă poza cu groapa (.png)',
        body: 'În pătratul <b>Slot foto (.png)</b> apare automat poza făcută cu camera telefonului — sau poți apăsa pe el ca să pui o poză <b>.png</b> din dispozitiv!',
        wait: 'Poți apăsa pe pătrat sau treci la ultimul pas:',
        nextBtn: 'Mai departe →',
      },
      en: {
        title: 'Here lives the damage photo (.png)',
        body: 'The <b>Slot foto (.png)</b> box automatically shows the photo taken by your camera — or click it anytime to attach a <b>.png</b> file!',
        wait: 'Click the slot to test it, or continue:',
        nextBtn: 'Next →',
      },
    },
    {
      id: 'finish_controls',
      target: () => document.getElementById('demoClearBtn'),
      radius: 10,
      ro: {
        title: 'Ștergere și Salvare — Gata!',
        body: 'Cu <b>Șterge marcaje</b> cureți oricând pinii puși pe hartă, iar de sus din <b>Export / Listă</b> descarci toate punctele într-un fișier. Acum știi toată aplicația!',
        wait: '🎉 Felicitări! Poți folosi liber aplicația.',
        doneBtn: 'Termină ghidul ✓',
      },
      en: {
        title: 'Clearing & Saving — All done!',
        body: '<b>Șterge marcaje</b> clears your map pins anytime, and <b>Export / Listă</b> (up top) downloads all your points to a file. You now know the whole app!',
        wait: '🎉 Great job! Explore freely.',
        doneBtn: 'Finish guide ✓',
      },
    },
  ];

  function stepIndex(id) {
    return STEPS.findIndex((s) => s.id === id);
  }

  function unionRects(els) {
    const valid = els.filter((el) => el && el.getBoundingClientRect().width > 0);
    if (!valid.length) return null;
    let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
    for (const el of valid) {
      const r = el.getBoundingClientRect();
      left = Math.min(left, r.left);
      top = Math.min(top, r.top);
      right = Math.max(right, r.right);
      bottom = Math.max(bottom, r.bottom);
    }
    return { left, top, right, bottom, width: right - left, height: bottom - top };
  }

  function getRect(targetFn) {
    const t = targetFn && targetFn();
    if (!t) return null;
    if (typeof t.getBoundingClientRect === 'function') {
      const r = t.getBoundingClientRect();
      return r.width > 0 && r.height > 0 ? r : null;
    }
    return t.width > 0 && t.height > 0 ? t : null;
  }

  function rs() {
    return window.roadscanState || {};
  }

  function mapPinCount() {
    return document.querySelectorAll('.rs-pin').length;
  }

  function goToStep(idxOrId) {
    const idx = typeof idxOrId === 'string' ? stepIndex(idxOrId) : idxOrId;
    tour.stepIdx = Math.max(0, Math.min(STEPS.length - 1, idx));
    tour.oopsMsg = null;

    const s = STEPS[tour.stepIdx];
    const st = rs();

    // Auto-skip unlock_location if live GPS is already provided
    if (s.id === 'unlock_location' && st.liveLocationGranted) {
      return goToStep('place_on_road');
    }

    // Ensure demo mode is active on map steps so road clicking & demo dock are visible
    if ((s.id === 'place_on_road' || s.id === 'finish_controls') && st.mapOpen && !st.demoMode) {
      document.getElementById('mapDemoToggle')?.click();
    }

    if (s.id === 'tap_condition') {
      tour.baselineCount = (st.reports || []).length;
    }
    if (s.id === 'place_on_road') {
      tour.baselineCount = mapPinCount();
    }

    renderBubble();
    updateLayout();
  }

  function startTour(fromWhere) {
    const st = rs();
    // If starting from the main welcome screen, enter the live road scanner right away!
    if (!st.started) {
      document.getElementById('demoSimBtn')?.click();
    }

    tour.active = true;
    window.__tourActive = true;

    const spot = document.getElementById('tourSpotlight');
    const bubble = document.getElementById('tourBubble');
    if (spot) spot.style.transition = 'none';
    if (bubble) bubble.style.transition = 'none';
    document.getElementById('tourLayer').hidden = false;

    if (st.mapOpen || fromWhere === 'map') {
      goToStep(st.liveLocationGranted ? 'place_on_road' : 'unlock_location');
    } else {
      goToStep('tap_plus');
    }

    requestAnimationFrame(() => {
      if (spot) spot.style.transition = '';
      if (bubble) bubble.style.transition = '';
    });

    if (!tour.rafId) {
      tour.rafId = requestAnimationFrame(tickTour);
    }
  }

  function stopTour() {
    tour.active = false;
    window.__tourActive = false;
    tour.oopsMsg = null;
    const layer = document.getElementById('tourLayer');
    if (layer) layer.hidden = true;
    if (tour.rafId) {
      cancelAnimationFrame(tour.rafId);
      tour.rafId = null;
    }
  }

  /**
   * Watches real app state transitions and auto-advances the tour the instant
   * the user performs the requested real action!
   */
  function checkAutoAdvance() {
    if (!tour.active) return;
    const s = STEPS[tour.stepIdx];
    const st = rs();

    if (s.id === 'tap_plus' && st.menuOpen) {
      return goToStep('tap_category');
    }
    if (s.id === 'tap_category' && st.openCat) {
      return goToStep('tap_condition');
    }
    if (s.id === 'tap_condition' && (st.reports || []).length > tour.baselineCount) {
      return goToStep('open_demo_map');
    }
    if (s.id === 'open_demo_map' && st.mapOpen) {
      return goToStep(st.liveLocationGranted ? 'place_on_road' : 'unlock_location');
    }
    if (s.id === 'unlock_location' && st.liveLocationGranted) {
      return goToStep('place_on_road');
    }
    if (s.id === 'place_on_road' && mapPinCount() > tour.baselineCount) {
      return goToStep('tap_pin');
    }
    if (s.id === 'tap_pin' && st.selectedId) {
      return goToStep('png_slot');
    }
  }

  function renderBubble() {
    const bubble = document.getElementById('tourBubble');
    if (!bubble || !tour.active) return;

    const s = STEPS[tour.stepIdx];
    const copy = s[tour.lang];
    const ro = tour.lang === 'ro';

    bubble.classList.toggle('is-oops', Boolean(tour.oopsMsg));

    const dots = STEPS.map((_, i) => {
      const cls = i < tour.stepIdx ? 'is-done' : i === tour.stepIdx ? 'is-active' : '';
      return `<i class="${cls}"></i>`;
    }).join('');

    let actionBtn = '';
    if (copy.autoBtn) {
      actionBtn = `<button class="tb-btn tb-btn-primary" type="button" data-t-auto>${copy.autoBtn}</button>`;
    } else if (copy.nextBtn) {
      actionBtn = `<button class="tb-btn tb-btn-primary" type="button" data-t-next>${copy.nextBtn}</button>`;
    } else if (copy.doneBtn) {
      actionBtn = `<button class="tb-btn tb-btn-primary" type="button" data-t-close>${copy.doneBtn}</button>`;
    } else {
      actionBtn = `<button class="tb-btn tb-btn-ghost" type="button" data-t-skip>${ro ? 'Sari peste →' : 'Skip →'}</button>`;
    }

    bubble.innerHTML = `
      <div class="tb-head">
        <span class="tb-step-badge">${ro ? 'Pasul' : 'Step'} ${tour.stepIdx + 1} / ${STEPS.length}</span>
        <div class="tb-head-actions">
          <div class="tb-lang" role="group" aria-label="Language">
            <button class="${tour.lang === 'ro' ? 'is-active' : ''}" type="button" data-t-lang="ro">RO</button>
            <button class="${tour.lang === 'en' ? 'is-active' : ''}" type="button" data-t-lang="en">EN</button>
          </div>
          <button class="tb-close" type="button" data-t-close aria-label="${ro ? 'Închide ghidul' : 'Close guide'}">✕</button>
        </div>
      </div>

      <div class="tb-progress-dots" aria-hidden="true">${dots}</div>

      <h3 class="tb-title">${copy.title}</h3>
      <p class="tb-text">${copy.body}</p>

      ${tour.oopsMsg ? `<div class="tb-oops-banner">${tour.oopsMsg}</div>` : ''}

      <div class="tb-foot">
        <span class="tb-wait-hint">${copy.wait}</span>
        ${actionBtn}
      </div>`;
  }

  function updateLayout() {
    if (!tour.active) return;
    const s = STEPS[tour.stepIdx];
    const spot = document.getElementById('tourSpotlight');
    const ptr = document.getElementById('tourPointer');
    const bubble = document.getElementById('tourBubble');
    if (!spot || !ptr || !bubble) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const bRect = bubble.getBoundingClientRect();
    const bw = bRect.width || Math.min(390, vw - 24);
    const bh = bRect.height || 220;

    if (s.openMap) {
      spot.classList.add('is-open-map');
      spot.style.left = '0px';
      spot.style.top = '0px';
      spot.style.width = `${vw}px`;
      spot.style.height = `${vh}px`;
      ptr.hidden = true;

      const topBar = document.querySelector('.map-topbar');
      const topY = topBar ? Math.max(72, topBar.getBoundingClientRect().bottom + 8) : 76;
      bubble.style.left = '14px';
      bubble.style.top = `${Math.min(vh - bh - 14, topY)}px`;
      return;
    }

    spot.classList.remove('is-open-map');
    const r = getRect(s.target);
    if (!r) {
      spot.style.width = '0px';
      spot.style.height = '0px';
      ptr.hidden = true;
      bubble.style.left = `${Math.max(12, (vw - bw) / 2)}px`;
      bubble.style.top = `${Math.max(12, (vh - bh) / 2)}px`;
      return;
    }

    const pad = 8;
    const sx = r.left - pad;
    const sy = r.top - pad;
    const sw = r.width + pad * 2;
    const sh = r.height + pad * 2;

    spot.style.left = `${sx}px`;
    spot.style.top = `${sy}px`;
    spot.style.width = `${sw}px`;
    spot.style.height = `${sh}px`;
    spot.style.borderRadius = `${s.radius ?? 12}px`;

    // Position pointer & bubble cleanly without covering the target
    let bx = sx + sw / 2 - bw / 2;
    let by = sy - bh - 46;
    let ptrDir = 'down'; // arrow pointing down at target

    if (by >= 12) {
      ptrDir = 'down';
    } else if (sy + sh + 46 + bh <= vh - 12) {
      by = sy + sh + 46;
      ptrDir = 'up';
    } else if (sx - bw - 48 >= 12) {
      bx = sx - bw - 48;
      by = sy + sh / 2 - bh / 2;
      ptrDir = 'right';
    } else if (sx + sw + 48 + bw <= vw - 12) {
      bx = sx + sw + 48;
      by = sy + sh / 2 - bh / 2;
      ptrDir = 'left';
    } else {
      // Narrow screen fallback: put bubble at opposite vertical half from target
      const targetInBottomHalf = sy + sh / 2 > vh / 2;
      by = targetInBottomHalf ? 14 : Math.max(14, vh - bh - 14);
      ptrDir = targetInBottomHalf ? 'down' : 'up';
    }

    bx = Math.max(12, Math.min(vw - bw - 12, bx));
    by = Math.max(12, Math.min(vh - bh - 12, by));
    bubble.style.left = `${bx}px`;
    bubble.style.top = `${by}px`;

    // Place animated arrow right outside the spotlight pointing at the target
    ptr.hidden = false;
    ptr.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v15M6 13l6 6 6-6"/></svg>`;
    const cx = sx + sw / 2 - 18;
    const cy = sy + sh / 2 - 18;
    if (ptrDir === 'down') {
      ptr.style.left = `${Math.max(8, Math.min(vw - 44, cx))}px`;
      ptr.style.top = `${Math.max(4, sy - 40)}px`;
      ptr.style.transform = 'rotate(0deg)';
    } else if (ptrDir === 'up') {
      ptr.style.left = `${Math.max(8, Math.min(vw - 44, cx))}px`;
      ptr.style.top = `${Math.min(vh - 40, sy + sh + 6)}px`;
      ptr.style.transform = 'rotate(180deg)';
    } else if (ptrDir === 'right') {
      ptr.style.left = `${Math.max(4, sx - 42)}px`;
      ptr.style.top = `${Math.max(8, Math.min(vh - 44, cy))}px`;
      ptr.style.transform = 'rotate(-90deg)';
    } else {
      ptr.style.left = `${Math.min(vw - 40, sx + sw + 6)}px`;
      ptr.style.top = `${Math.max(8, Math.min(vh - 44, cy))}px`;
      ptr.style.transform = 'rotate(90deg)';
    }
  }

  function tickTour() {
    if (!tour.active) return;
    checkAutoAdvance();
    updateLayout();
    tour.rafId = requestAnimationFrame(tickTour);
  }

  function skipCurrentStep() {
    const s = STEPS[tour.stepIdx];
    const st = rs();
    if (s.id === 'enter_app' && !st.started) {
      document.getElementById('demoSimBtn')?.click();
      return;
    }
    if (s.id === 'open_demo_map' && !st.mapOpen) {
      document.getElementById('hudDemoBtn')?.click();
      return;
    }
    if (tour.stepIdx < STEPS.length - 1) {
      goToStep(tour.stepIdx + 1);
    } else {
      stopTour();
    }
  }

  function initTour() {
    ['manualTopBtn', 'manualHeroBtn', 'hudManualBtn'].forEach((id) => {
      document.getElementById(id)?.addEventListener('click', () => startTour('main'));
    });
    document.getElementById('mapManualBtn')?.addEventListener('click', () => startTour('map'));

    const bubble = document.getElementById('tourBubble');
    bubble?.addEventListener('click', (e) => {
      if (e.target.closest('[data-t-close]')) return stopTour();
      const langBtn = e.target.closest('[data-t-lang]');
      if (langBtn) {
        tour.lang = langBtn.dataset.tLang;
        if (tour.oopsMsg) {
          tour.oopsMsg = STEPS[tour.stepIdx][tour.lang].oops || null;
        }
        renderBubble();
        updateLayout();
        return;
      }
      if (e.target.closest('[data-t-auto]')) {
        STEPS[tour.stepIdx].autoDo?.();
        return;
      }
      if (e.target.closest('[data-t-next]')) {
        return goToStep(tour.stepIdx + 1);
      }
      if (e.target.closest('[data-t-skip]')) {
        return skipCurrentStep();
      }
    });

    // React warmly if the user clicks off-road during the road-placement step
    window.addEventListener('rs:offroad', () => {
      if (!tour.active) return;
      const s = STEPS[tour.stepIdx];
      if (s.id === 'place_on_road') {
        tour.oopsMsg = s[tour.lang].oops;
        renderBubble();
        updateLayout();
      }
    });

    // Also advance to finish_controls automatically if the user attaches a .png file
    document.getElementById('cardPngInput')?.addEventListener('change', () => {
      if (tour.active && STEPS[tour.stepIdx]?.id === 'png_slot') {
        setTimeout(() => goToStep('finish_controls'), 400);
      }
    });

    window.addEventListener('keydown', (e) => {
      if (tour.active && e.key === 'Escape') {
        e.stopImmediatePropagation();
        stopTour();
      }
    }, true);
  }

  initTour();
})();
