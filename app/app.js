'use strict';

/* ==========================================================================
   RoadScan — Web App (PWA)
   - Camera / Simulated road scanner + 3-step radial report menu (from sketch)
   - Interactive MapLibre GL vector map (OpenFreeMap, offline fallback)
   - Freeform Demo Waypoint Mode: click anywhere, drag pins, brush-draw paths,
     pick specific or random road defects, measure survey routes, export GeoJSON
   ========================================================================== */

const ICONS = {
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  semne: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3 2.5 19.5h19z"/><path d="M12 9.5v4.5M12 16.6v.4" stroke-linecap="round" stroke-width="2.4"/></svg>',
  gropi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="14" rx="9" ry="5"/><path d="M8 13.5l2 1.5 1.5-2 2 2.2 2-1.4"/><path d="M3 8l3 1.5M21 8l-3 1.5M12 4v3"/></svg>',
  marcaje: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M6 21 9 3M18 21 15 3"/><path d="M12 4v3M12 10.5v3M12 17v3"/></svg>',
};

const CATEGORIES = [
  {
    id: 'semne', label: 'Semne', singular: 'Semn', color: 'var(--c-semne)', hex: '#ffb800',
    conds: [
      { id: 'deteriorat', label: 'Deteriorat' },
      { id: 'rupt', label: 'Rupt' },
      { id: 'vegetatie', label: 'Acoperit de vegetație' },
    ],
  },
  {
    id: 'gropi', label: 'Gropi', singular: 'Groapă', color: 'var(--c-gropi)', hex: '#ff6a3d',
    conds: [
      { id: 'mica', label: 'Mică', sev: 1 },
      { id: 'medie', label: 'Medie', sev: 2 },
      { id: 'mare', label: 'Mare', sev: 3 },
    ],
  },
  {
    id: 'marcaje', label: 'Marcaje', singular: 'Marcaj', color: 'var(--c-marcaje)', hex: '#38bdf8',
    conds: [
      { id: 'sters', label: 'Șters' },
      { id: 'deteriorat', label: 'Deteriorat' },
      { id: 'acoperit', label: 'Acoperit' },
    ],
  },
];

const MAP_STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';
const DEFAULT_CENTER = [26.1025, 44.4268]; // Piața Universității, București
const AUTO_CLOSE_MS = 7000;
const UNDO_MS = 5000;

const $ = (id) => document.getElementById(id);

const state = {
  started: false,
  menuOpen: false,
  openCat: null,
  scanning: true,
  sim: false,
  simFeedRunning: false,
  simGpsRunning: false,
  gpsWatching: false,
  pos: null, // { lat, lon, acc, speed, heading }
  reports: [],
  lastReport: null,

  // Map & Demo Waypoint state
  mapOpen: false,
  demoMode: false,
  demoBrush: false,
  showRoute: true,
  demoCat: 'gropi', // 'random' | 'semne' | 'gropi' | 'marcaje'
  demoCond: 'medie',
  hiddenCats: new Set(),
  selectedId: null,
};

/* ==========================================================================
   Storage (IndexedDB)
   ========================================================================== */
const db = (() => {
  let p;
  const open = () => p || (p = new Promise((res, rej) => {
    const r = indexedDB.open('roadscan', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('reports', { keyPath: 'id' });
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  }));
  const tx = async (mode, fn) => {
    const d = await open();
    return new Promise((res, rej) => {
      const t = d.transaction('reports', mode);
      const out = fn(t.objectStore('reports'));
      t.oncomplete = () => res(out && out.result !== undefined ? out.result : undefined);
      t.onerror = () => rej(t.error);
    });
  };
  return {
    all: () => tx('readonly', (s) => s.getAll()),
    put: (r) => tx('readwrite', (s) => s.put(r)),
    del: (id) => tx('readwrite', (s) => s.delete(id)),
    clear: () => tx('readwrite', (s) => s.clear()),
  };
})();

function categoryOf(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[0];
}

function makeId() {
  return (crypto.randomUUID && crypto.randomUUID()) || `rs-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/* ==========================================================================
   3-Step Scanner Report Menu
   ========================================================================== */
function buildMenu() {
  const menu = $('menu');
  const rows = CATEGORIES.map((c) => `
    <div class="row" data-cat="${c.id}" style="--cc:${c.color}">
      <div class="conds">
        ${c.conds.map((d) => `
          <button class="cond" type="button" data-cat="${c.id}" data-cond="${d.id}">
            ${d.sev ? `<span class="sev" aria-hidden="true">${[1, 2, 3].map((n) => `<i class="${n <= d.sev ? 'on' : ''}"></i>`).join('')}</span>` : ''}
            <span class="txt">${d.label}</span>
          </button>`).join('')}
      </div>
      <button class="cat" type="button" data-cat="${c.id}" aria-label="${c.label}">
        ${ICONS[c.id]}<span class="cat-label">${c.label}</span>
      </button>
    </div>`).join('');

  menu.innerHTML = rows + `
    <button class="fab" id="fab" type="button" aria-label="Meniu raportare" aria-expanded="false">${ICONS.plus}</button>`;

  menu.addEventListener('click', (e) => {
    const cond = e.target.closest('.cond');
    const cat = e.target.closest('.cat');
    if (e.target.closest('#fab')) return setMenu(!state.menuOpen);
    if (cond) return reportFromScanner(cond.dataset.cat, cond.dataset.cond, cond);
    if (cat) return setCat(state.openCat === cat.dataset.cat ? null : cat.dataset.cat);
  });
}

let autoCloseTimer;
function armAutoClose() {
  clearTimeout(autoCloseTimer);
  if (state.menuOpen) autoCloseTimer = setTimeout(() => setMenu(false), AUTO_CLOSE_MS);
}

function setMenu(open) {
  state.menuOpen = open;
  $('menu').classList.toggle('open', open);
  const fab = $('fab');
  if (fab) fab.setAttribute('aria-expanded', String(open));
  if (!open) setCat(null);
  armAutoClose();
  buzz(10);
}

function setCat(id) {
  state.openCat = id;
  document.querySelectorAll('.row').forEach((r) => r.classList.toggle('open', r.dataset.cat === id));
  armAutoClose();
}

/* ==========================================================================
   Creating, Updating & Deleting Reports / Waypoints
   ========================================================================== */
async function reportFromScanner(catId, condId, btn) {
  const cat = categoryOf(catId);
  const cond = cat.conds.find((c) => c.id === condId) || cat.conds[0];
  if (btn) {
    btn.classList.add('hit');
    setTimeout(() => btn.classList.remove('hit'), 180);
  }
  flash();
  buzz([20, 40, 20]);

  const p = state.pos || {};
  const lat = p.lat ?? null;
  const lon = p.lon ?? null;
  const thumb = snapshotFromFeed() || renderDemoSnapshot(cat, cond, lat, lon);

  const r = {
    id: makeId(),
    category: cat.id,
    condition: cond.id,
    label: `${cat.singular} · ${cond.label}`,
    lat,
    lon,
    accuracy_m: p.acc != null ? Math.round(p.acc) : null,
    speed_kmh: p.speed != null ? Math.round(p.speed * 3.6) : null,
    heading: p.heading != null ? Math.round(p.heading) : null,
    timestamp: new Date().toISOString(),
    simulated: state.sim,
    demoWaypoint: false,
    thumb,
  };

  await saveNewReport(r, cat.hex, true);
  setMenu(false);
}

function pickDemoCatAndCond() {
  if (state.demoCat === 'random') {
    const cat = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
    const cond = cat.conds[Math.floor(Math.random() * cat.conds.length)];
    return { cat, cond };
  }
  const cat = categoryOf(state.demoCat);
  const cond = cat.conds.find((d) => d.id === state.demoCond) || cat.conds[0];
  return { cat, cond };
}

async function placeDemoWaypoint(lat, lon, opts = {}) {
  const { cat, cond } = opts.cat && opts.cond ? opts : pickDemoCatAndCond();
  // Unhide category if user places a waypoint of a hidden category
  if (state.hiddenCats.has(cat.id)) {
    state.hiddenCats.delete(cat.id);
    renderMapFilters();
  }

  const r = {
    id: makeId(),
    category: cat.id,
    condition: cond.id,
    label: `${cat.singular} · ${cond.label}`,
    lat: Number(lat.toFixed(6)),
    lon: Number(lon.toFixed(6)),
    accuracy_m: 3,
    speed_kmh: null,
    heading: null,
    timestamp: new Date().toISOString(),
    simulated: true,
    demoWaypoint: true,
    thumb: renderDemoSnapshot(cat, cond, lat, lon),
  };

  buzz(12);
  await saveNewReport(r, cat.hex, !opts.quietToast);
  return r;
}

async function saveNewReport(r, colorHex, withToast = true) {
  state.reports.unshift(r);
  state.lastReport = r;
  updateCounts(true);
  syncMapData();
  if (!$('drawer').hidden) renderList();
  if (withToast) showToast(r, colorHex);
  try { await db.put(r); } catch (err) { console.warn('IndexedDB write failed', err); }
}

async function moveWaypoint(id, lat, lon) {
  const r = state.reports.find((x) => x.id === id);
  if (!r) return;
  r.lat = Number(lat.toFixed(6));
  r.lon = Number(lon.toFixed(6));
  const cat = categoryOf(r.category);
  const cond = cat.conds.find((c) => c.id === r.condition) || cat.conds[0];
  if (r.demoWaypoint) {
    r.thumb = renderDemoSnapshot(cat, cond, r.lat, r.lon);
  }
  syncRouteLayer();
  if (state.selectedId === id) renderSelectedCard();
  if (!$('drawer').hidden) renderList();
  try { await db.put(r); } catch {}
}

async function undoLast() {
  const r = state.lastReport || state.reports[0];
  if (!r) return;
  await deleteOne(r.id);
  state.lastReport = state.reports[0] || null;
  hideToast();
  buzz(15);
}

async function deleteOne(id) {
  state.reports = state.reports.filter((r) => r.id !== id);
  if (state.lastReport?.id === id) state.lastReport = null;
  if (state.selectedId === id) {
    state.selectedId = null;
    renderSelectedCard();
  }
  await db.del(id).catch(() => {});
  updateCounts(false);
  syncMapData();
  if (!$('drawer').hidden) renderList();
}

async function clearDemoWaypoints() {
  const demoIds = state.reports.filter((r) => r.demoWaypoint).map((r) => r.id);
  const targets = demoIds.length ? demoIds : state.reports.map((r) => r.id);
  if (!targets.length) return;
  const removeSet = new Set(targets);
  state.reports = state.reports.filter((r) => !removeSet.has(r.id));
  if (state.selectedId && removeSet.has(state.selectedId)) {
    state.selectedId = null;
    renderSelectedCard();
  }
  for (const id of targets) {
    await db.del(id).catch(() => {});
  }
  state.lastReport = null;
  hideToast();
  updateCounts(false);
  syncMapData();
  if (!$('drawer').hidden) renderList();
}

/* ==========================================================================
   Snapshots (Camera capture + Procedural Defect Thumbnail for Demo Waypoints)
   ========================================================================== */
function snapshotFromFeed() {
  if (state.mapOpen) return null;
  const src = state.sim ? $('sim') : $('cam');
  const w = src.videoWidth || src.width;
  const h = src.videoHeight || src.height;
  if (!w || !h) return null;
  const c = document.createElement('canvas');
  c.width = 320;
  c.height = Math.round((320 * h) / w);
  c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  try { return c.toDataURL('image/jpeg', 0.68); } catch { return null; }
}

function renderDemoSnapshot(cat, cond, lat, lon) {
  const c = document.createElement('canvas');
  const W = 320, H = 192;
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  const hz = H * 0.42;

  // Dusk/overcast inspection sky + shoulder
  const sky = ctx.createLinearGradient(0, 0, 0, hz);
  sky.addColorStop(0, '#223042');
  sky.addColorStop(1, '#41556e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, hz);

  ctx.fillStyle = '#263529';
  ctx.fillRect(0, hz, W, H - hz);

  // Perspective asphalt road
  ctx.fillStyle = '#2d323b';
  ctx.beginPath();
  ctx.moveTo(W * 0.44, hz);
  ctx.lineTo(W * 0.56, hz);
  ctx.lineTo(W * 0.98, H);
  ctx.lineTo(W * 0.02, H);
  ctx.closePath();
  ctx.fill();

  // Edge markings
  const fadedMarking = cat.id === 'marcaje';
  ctx.strokeStyle = fadedMarking ? 'rgba(226,232,240,0.28)' : 'rgba(226,232,240,0.82)';
  ctx.lineWidth = 2.5;
  if (fadedMarking && cond.id === 'sters') ctx.setLineDash([8, 10]);
  ctx.beginPath();
  ctx.moveTo(W * 0.445, hz); ctx.lineTo(W * 0.08, H);
  ctx.moveTo(W * 0.555, hz); ctx.lineTo(W * 0.92, H);
  ctx.stroke();
  ctx.setLineDash([]);

  // Center dashed line
  ctx.strokeStyle = fadedMarking ? 'rgba(56,189,248,0.45)' : 'rgba(241,245,249,0.75)';
  ctx.lineWidth = 3;
  ctx.setLineDash(fadedMarking ? [5, 16] : [12, 10]);
  ctx.beginPath();
  ctx.moveTo(W * 0.5, hz + 4);
  ctx.lineTo(W * 0.5, H);
  ctx.stroke();
  ctx.setLineDash([]);

  // Draw defect-specific visual
  if (cat.id === 'gropi') {
    const scale = cond.sev === 3 ? 1.45 : cond.sev === 2 ? 1.05 : 0.72;
    const px = W * 0.56, py = H * 0.74;
    ctx.fillStyle = '#14171c';
    ctx.beginPath();
    ctx.ellipse(px, py, 28 * scale, 11 * scale, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ff6a3d';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(px - 34 * scale, py - 16 * scale, 68 * scale, 32 * scale);
  } else if (cat.id === 'semne') {
    const sx = W * 0.78, sy = H * 0.56;
    ctx.save();
    ctx.translate(sx, sy);
    if (cond.id === 'rupt') ctx.rotate(0.28);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-2, 0, 4, 48);
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -24); ctx.lineTo(20, 8); ctx.lineTo(-20, 8); ctx.closePath();
    ctx.fill(); ctx.stroke();
    if (cond.id === 'vegetatie') {
      ctx.fillStyle = '#2f6f3e';
      ctx.beginPath();
      ctx.arc(8, -4, 15, 0, Math.PI * 2);
      ctx.arc(-6, 4, 11, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = '#ffb800';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(sx - 28, sy - 30, 56, 80);
  } else {
    // Marcaje highlight box + occlusion patch if 'acoperit'
    if (cond.id === 'acoperit') {
      ctx.fillStyle = 'rgba(42, 38, 33, 0.82)';
      ctx.beginPath();
      ctx.ellipse(W * 0.5, H * 0.75, 42, 16, 0.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(W * 0.34, H * 0.6, W * 0.32, H * 0.3);
  }

  // Telemetry footer strip
  ctx.fillStyle = 'rgba(13, 16, 21, 0.84)';
  ctx.fillRect(0, H - 24, W, 24);
  ctx.fillStyle = cat.hex;
  ctx.font = '600 11px monospace';
  ctx.fillText(
    lat != null ? `${lat.toFixed(5)}, ${lon.toFixed(5)}` : 'DEMO',
    8,
    H - 8
  );

  try { return c.toDataURL('image/jpeg', 0.74); } catch { return null; }
}

/* ==========================================================================
   Toast, Flash, Haptics & Counters
   ========================================================================== */
let toastTimer;
function showToast(r, color) {
  if (state.mapOpen && state.demoMode && window.innerWidth <= 680) {
    $('demoHintText').textContent = `${r.label} salvat (${r.lat?.toFixed(4)}, ${r.lon?.toFixed(4)})`;
    return;
  }
  $('toastTitle').textContent = `${r.label} — salvat`;
  $('toastSub').textContent = r.lat != null
    ? `${r.lat.toFixed(5)}, ${r.lon.toFixed(5)}${r.demoWaypoint ? ' · demo hartă' : ` · ±${r.accuracy_m ?? '?'} m`}`
    : 'Fără poziție GPS încă';
  const t = $('toast');
  t.style.setProperty('--tc', color);
  t.hidden = false;
  t.style.animation = 'none';
  void t.offsetWidth;
  t.style.animation = '';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, UNDO_MS);
}

function hideToast() {
  $('toast').hidden = true;
}

function flash() {
  const f = document.createElement('div');
  f.className = 'flash';
  document.body.appendChild(f);
  setTimeout(() => f.remove(), 350);
}

function buzz(p) {
  try { navigator.vibrate && navigator.vibrate(p); } catch {}
}

function updateCounts(bump) {
  const total = state.reports.length;
  $('count').textContent = total;
  $('drawerCount').textContent = total;
  const startBadge = $('startSavedBadge');
  if (startBadge) {
    startBadge.hidden = total === 0;
    startBadge.textContent = total;
  }
  if (bump) {
    const b = $('reportsBtn');
    b.classList.remove('bump');
    void b.offsetWidth;
    b.classList.add('bump');
  }
}

/* ==========================================================================
   Reports Drawer & GeoJSON Export
   ========================================================================== */
function openDrawer() {
  setMenu(false);
  $('confirmClearBox').hidden = true;
  renderList();
  $('drawerBackdrop').hidden = false;
  $('drawer').hidden = false;
}

function closeDrawer() {
  $('drawer').hidden = true;
  $('drawerBackdrop').hidden = true;
  $('confirmClearBox').hidden = true;
}

function renderList() {
  const ul = $('reportList');
  if (!state.reports.length) {
    ul.innerHTML = '<li class="empty">Niciun raport salvat încă.</li>';
    return;
  }
  ul.innerHTML = state.reports.map((r) => {
    const cat = categoryOf(r.category);
    const time = new Date(r.timestamp).toLocaleTimeString('ro-RO', {
      hour: '2-digit', minute: '2-digit', second: '2-digit',
    });
    const where = r.lat != null ? `${r.lat.toFixed(5)}, ${r.lon.toFixed(5)}` : 'fără GPS';
    const tag = r.demoWaypoint ? ' · demo' : r.simulated ? ' · sim' : '';
    return `<li>
      ${r.thumb ? `<img src="${r.thumb}" alt="Captură ${r.label}">` : '<div class="noimg" aria-hidden="true"></div>'}
      <div class="meta">
        <b style="--rc:${cat.hex}"><span>●</span> ${r.label}</b>
        <small class="mono">${time} · ${where}${tag}</small>
      </div>
      ${r.lat != null ? `<button class="row-map-btn" type="button" data-map-id="${r.id}">Hartă</button>` : ''}
      <button class="del" type="button" data-del-id="${r.id}" aria-label="Șterge raportul">✕</button>
    </li>`;
  }).join('');
}

function exportGeoJSON() {
  if (!state.reports.length) return;
  const fc = {
    type: 'FeatureCollection',
    features: state.reports.map((r) => ({
      type: 'Feature',
      geometry: r.lat != null && r.lon != null
        ? { type: 'Point', coordinates: [r.lon, r.lat] }
        : null,
      properties: {
        id: r.id,
        category: r.category,
        condition: r.condition,
        label: r.label,
        timestamp: r.timestamp,
        accuracy_m: r.accuracy_m,
        speed_kmh: r.speed_kmh,
        heading: r.heading,
        simulated: Boolean(r.simulated),
        demo_waypoint: Boolean(r.demoWaypoint),
        image: r.thumb || null,
      },
    })),
  };
  const blob = new Blob([JSON.stringify(fc, null, 2)], { type: 'application/geo+json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `roadscan-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.geojson`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/* ==========================================================================
   Interactive MapLibre GL Map + Freeform Demo Waypoint Studio
   ========================================================================== */
let map = null;
let mapReady = false;
const markers = new Map(); // id -> { marker, el }

function fallbackMapStyle() {
  return {
    version: 8,
    sources: {
      osm: {
        type: 'raster',
        tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
        tileSize: 256,
        attribution: '© OpenStreetMap contributors',
      },
    },
    layers: [
      { id: 'bg', type: 'background', paint: { 'background-color': '#10151d' } },
      { id: 'osm', type: 'raster', source: 'osm', paint: { 'raster-opacity': 0.88 } },
    ],
  };
}

let mapLibrePromise = null;
function loadMapLibre() {
  if (typeof maplibregl !== 'undefined') return Promise.resolve();
  if (mapLibrePromise) return mapLibrePromise;
  mapLibrePromise = new Promise((resolve, reject) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'vendor/maplibre-gl.css';
    document.head.appendChild(link);

    const script = document.createElement('script');
    script.src = 'vendor/maplibre-gl.js';
    script.onload = () => resolve();
    script.onerror = (err) => reject(err);
    document.head.appendChild(script);
  });
  return mapLibrePromise;
}

async function ensureMap() {
  await loadMapLibre().catch(() => {});
  if (map || typeof maplibregl === 'undefined') return;

  map = new maplibregl.Map({
    container: 'mapCanvas',
    style: MAP_STYLE_URL,
    center: DEFAULT_CENTER,
    zoom: 14.8,
    minZoom: 4,
    maxZoom: 20,
    attributionControl: true,
  });

  let switchedFallback = false;
  map.on('error', (ev) => {
    if (!mapReady && !switchedFallback && ev && ev.error) {
      switchedFallback = true;
      map.setStyle(fallbackMapStyle());
    }
  });

  map.on('style.load', () => {
    installMapSourcesAndLayers();
    mapReady = true;
    syncMapData();
    syncMePosition();
  });

  // Map click: place waypoint in Demo Mode (unless brush just dragged or pin was clicked)
  let suppressClickUntil = 0;
  map.on('click', (e) => {
    if (Date.now() < suppressClickUntil) return;
    const orig = e.originalEvent;
    if (orig && orig.target && orig.target.closest('.rs-pin')) return;

    if (state.demoMode) {
      placeDemoWaypoint(e.lngLat.lat, e.lngLat.lng);
    } else if (state.selectedId) {
      state.selectedId = null;
      renderSelectedCard();
      syncMarkerStyles();
    }
  });

  // Freehand brush-draw trail mode (when Trasează la tragere is active or Shift+Drag in Demo Mode)
  const canvas = map.getCanvasContainer();
  let drawing = false;
  let lastDropPt = null;

  canvas.addEventListener('pointerdown', (e) => {
    if (!state.demoMode) return;
    if (e.target.closest('.rs-pin')) return;
    const wantBrush = state.demoBrush || e.shiftKey;
    if (!wantBrush || e.button !== 0) return;

    drawing = true;
    map.dragPan.disable();
    canvas.setPointerCapture?.(e.pointerId);
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const ll = map.unproject([x, y]);
    lastDropPt = { x, y };
    placeDemoWaypoint(ll.lat, ll.lng, { quietToast: true });
    suppressClickUntil = Date.now() + 350;
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!drawing || !state.demoMode) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const dx = x - lastDropPt.x;
    const dy = y - lastDropPt.y;
    if (Math.hypot(dx, dy) >= 52) {
      lastDropPt = { x, y };
      const ll = map.unproject([x, y]);
      placeDemoWaypoint(ll.lat, ll.lng, { quietToast: true });
    }
  });

  const stopBrush = (e) => {
    if (!drawing) return;
    drawing = false;
    lastDropPt = null;
    suppressClickUntil = Date.now() + 250;
    if (!state.demoBrush) map.dragPan.enable();
    canvas.releasePointerCapture?.(e.pointerId);
  };
  canvas.addEventListener('pointerup', stopBrush);
  canvas.addEventListener('pointercancel', stopBrush);
}

function installMapSourcesAndLayers() {
  if (!map) return;
  if (!map.getSource('rs-route')) {
    map.addSource('rs-route', {
      type: 'geojson',
      data: { type: 'FeatureCollection', features: [] },
    });
    map.addLayer({
      id: 'rs-route-casing',
      type: 'line',
      source: 'rs-route',
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': '#0d1015', 'line-width': 6, 'line-opacity': 0.65 },
    });
    map.addLayer({
      id: 'rs-route-line',
      type: 'line',
      source: 'rs-route',
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': '#2f80ed',
        'line-width': 3.2,
        'line-dasharray': [2, 2],
      },
    });
  }

  if (!map.getSource('rs-acc')) {
    map.addSource('rs-acc', {
      type: 'geojson',
      data: { type: 'FeatureCollection', features: [] },
    });
    map.addLayer({
      id: 'rs-acc-fill',
      type: 'fill',
      source: 'rs-acc',
      paint: {
        'fill-color': 'rgba(47, 128, 237, 0.18)',
        'fill-outline-color': 'rgba(47, 128, 237, 0.6)',
      },
    });
  }

  if (!map.getSource('rs-me')) {
    map.addSource('rs-me', {
      type: 'geojson',
      data: { type: 'FeatureCollection', features: [] },
    });
    map.addLayer({
      id: 'rs-me-dot',
      type: 'circle',
      source: 'rs-me',
      paint: {
        'circle-radius': 7.5,
        'circle-color': '#2f80ed',
        'circle-stroke-color': '#ffffff',
        'circle-stroke-width': 2.8,
      },
    });
  }
}

function visibleMapReports() {
  return state.reports.filter(
    (r) => r.lat != null && r.lon != null && !state.hiddenCats.has(r.category)
  );
}

function pinSvgMarkup(hex) {
  return `<svg viewBox="0 0 34 44" aria-hidden="true">
    <path d="M17 42 C17 42 30 27.5 30 16.5 A13 13 0 1 0 4 16.5 C4 27.5 17 42 17 42 Z" fill="${hex}" stroke="#ffffff" stroke-width="2.4" stroke-linejoin="round"/>
    <circle cx="17" cy="16.5" r="5.6" fill="#0d1015"/>
  </svg>`;
}

function syncMapData() {
  renderMapFilters();
  const visible = visibleMapReports();
  $('mapVisibleCount').textContent = `${visible.length} pe hartă`;
  $('mapEmptyHint').hidden = visible.length > 0 || state.demoMode;

  if (!map) return;

  // Order oldest -> newest so waypoint indices follow placement order
  const chronological = [...visible].reverse();
  const activeIds = new Set(chronological.map((r) => r.id));

  // Remove stale markers
  for (const [id, entry] of markers.entries()) {
    if (!activeIds.has(id)) {
      entry.marker.remove();
      markers.delete(id);
    }
  }

  // Add or update markers
  chronological.forEach((r, idx) => {
    const cat = categoryOf(r.category);
    let entry = markers.get(r.id);

    if (!entry) {
      const el = document.createElement('div');
      el.className = 'rs-pin';
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
      el.innerHTML = `${pinSvgMarkup(cat.hex)}<span class="rs-pin-num" hidden></span>`;

      el.addEventListener('click', (ev) => {
        ev.stopPropagation();
        selectPin(r.id, true);
      });
      el.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          selectPin(r.id, true);
        }
      });

      const marker = new maplibregl.Marker({
        element: el,
        anchor: 'bottom',
        draggable: state.demoMode,
      })
        .setLngLat([r.lon, r.lat])
        .addTo(map);

      marker.on('dragend', () => {
        const ll = marker.getLngLat();
        moveWaypoint(r.id, ll.lat, ll.lng);
      });

      entry = { marker, el };
      markers.set(r.id, entry);
    } else {
      entry.marker.setLngLat([r.lon, r.lat]);
      entry.marker.setDraggable(state.demoMode);
    }

    entry.el.setAttribute('aria-label', `${r.label} (${idx + 1})`);
    entry.el.classList.toggle('is-selected', r.id === state.selectedId);

    const numEl = entry.el.querySelector('.rs-pin-num');
    const dotCircle = entry.el.querySelector('circle');
    if (state.showRoute && chronological.length > 1) {
      numEl.hidden = false;
      numEl.textContent = String(idx + 1);
      if (dotCircle) dotCircle.setAttribute('fill', cat.hex);
    } else {
      numEl.hidden = true;
      if (dotCircle) dotCircle.setAttribute('fill', '#0d1015');
    }
  });

  syncRouteLayer(chronological);
  renderSelectedCard();
}

function syncMarkerStyles() {
  for (const [id, entry] of markers.entries()) {
    entry.el.classList.toggle('is-selected', id === state.selectedId);
  }
}

function syncRouteLayer(chronologicalList) {
  if (!map || !mapReady || !map.getSource('rs-route')) return;
  const pts = chronologicalList || [...visibleMapReports()].reverse();
  const distEl = $('mapRouteDist');

  if (!state.showRoute || pts.length < 2) {
    map.getSource('rs-route').setData({ type: 'FeatureCollection', features: [] });
    distEl.hidden = true;
    return;
  }

  const coords = pts.map((r) => [r.lon, r.lat]);
  let meters = 0;
  for (let i = 1; i < pts.length; i++) {
    meters += haversine(pts[i - 1].lat, pts[i - 1].lon, pts[i].lat, pts[i].lon);
  }

  map.getSource('rs-route').setData({
    type: 'Feature',
    geometry: { type: 'LineString', coordinates: coords },
    properties: {},
  });

  distEl.hidden = false;
  distEl.textContent = meters >= 1000
    ? `· ${(meters / 1000).toFixed(2)} km`
    : `· ${Math.round(meters)} m`;
}

function syncMePosition() {
  if (!map || !mapReady || !state.pos) return;
  const p = state.pos;
  map.getSource('rs-me')?.setData({
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [p.lon, p.lat] },
    properties: {},
  });
  map.getSource('rs-acc')?.setData(circlePolygon(p.lat, p.lon, Math.max(4, p.acc || 8)));
}

function circlePolygon(lat, lon, radiusM) {
  const dLat = radiusM / 111320;
  const dLon = radiusM / (111320 * Math.cos((lat * Math.PI) / 180));
  const ring = [];
  for (let i = 0; i <= 48; i++) {
    const a = (2 * Math.PI * i) / 48;
    ring.push([lon + dLon * Math.cos(a), lat + dLat * Math.sin(a)]);
  }
  return {
    type: 'Feature',
    geometry: { type: 'Polygon', coordinates: [ring] },
    properties: {},
  };
}

function selectPin(id, panTo = false) {
  state.selectedId = id;
  syncMarkerStyles();
  renderSelectedCard();
  if (panTo && map) {
    const r = state.reports.find((x) => x.id === id);
    if (r && r.lat != null) {
      map.easeTo({ center: [r.lon, r.lat], duration: 350 });
    }
  }
}

function renderSelectedCard() {
  const card = $('mapCard');
  const r = state.reports.find((x) => x.id === state.selectedId);
  if (!r || r.lat == null) {
    card.hidden = true;
    return;
  }
  const cat = categoryOf(r.category);
  card.hidden = false;
  $('cardDot').style.background = cat.hex;
  $('cardTitle').textContent = r.label;

  const dt = new Date(r.timestamp);
  const dateStr = dt.toLocaleDateString('ro-RO', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const timeStr = dt.toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' });
  $('cardTime').textContent = `${dateStr} ${timeStr}${r.demoWaypoint ? ' · Punct demo (tragere activă)' : ''}`;
  $('cardCoords').textContent = `${r.lat.toFixed(6)}, ${r.lon.toFixed(6)}${r.accuracy_m ? ` · ±${r.accuracy_m} m` : ''}${r.speed_kmh ? ` · ${r.speed_kmh} km/h` : ''}`;

  const img = $('cardImg');
  img.src = r.thumb || renderDemoSnapshot(cat, cat.conds[0], r.lat, r.lon);
  img.alt = `Captură ${r.label}`;

  $('cardNavLink').href = `https://www.google.com/maps/search/?api=1&query=${r.lat},${r.lon}`;
}

function renderMapFilters() {
  const wrap = $('mapFilters');
  if (!wrap) return;
  wrap.innerHTML = CATEGORIES.map((c) => {
    const off = state.hiddenCats.has(c.id);
    const count = state.reports.filter((r) => r.category === c.id && r.lat != null).length;
    return `<button class="filter-chip ${off ? 'is-off' : ''}" type="button" data-filter-cat="${c.id}" aria-pressed="${!off}">
      <i style="background:${c.hex}" aria-hidden="true"></i>
      <span>${c.label}</span>
      <span class="mono">${count}</span>
    </button>`;
  }).join('');
}

function renderDemoPickers() {
  const catBar = $('demoCatBar');
  const condBar = $('demoCondBar');

  const catButtons = [
    ...CATEGORIES.map((c) => `
      <button class="picker-btn ${state.demoCat === c.id ? 'is-active' : ''}" type="button" data-pick-cat="${c.id}" style="--pc:${c.hex}">
        <i class="p-dot" style="background:${state.demoCat === c.id ? '#0d1015' : c.hex}" aria-hidden="true"></i>
        <span>${c.label}</span>
      </button>`),
    `<button class="picker-btn ${state.demoCat === 'random' ? 'is-active' : ''}" type="button" data-pick-cat="random" style="--pc:var(--p-action)">
      <span>Aleatoriu</span>
    </button>`,
  ];
  catBar.innerHTML = catButtons.join('');

  if (state.demoCat === 'random') {
    condBar.innerHTML = `<span class="fact-meta">Fiecare click pe hartă alege automat un defect rutier variat.</span>`;
    return;
  }

  const cat = categoryOf(state.demoCat);
  if (!cat.conds.some((d) => d.id === state.demoCond)) {
    state.demoCond = cat.conds[0].id;
  }
  condBar.innerHTML = cat.conds.map((d) => `
    <button class="picker-btn ${state.demoCond === d.id ? 'is-active' : ''}" type="button" data-pick-cond="${d.id}" style="--pc:${cat.hex}">
      ${d.sev ? `<span class="sev" aria-hidden="true">${[1, 2, 3].map((n) => `<i class="${n <= d.sev ? 'on' : ''}"></i>`).join('')}</span>` : ''}
      <span>${d.label}</span>
    </button>`).join('');
}

function setDemoMode(on) {
  state.demoMode = on;
  const mv = $('mapView');
  mv.classList.toggle('demo-mode', on);
  document.body.classList.toggle('map-demo-active', on);
  $('demoDock').hidden = !on;
  $('mapDemoToggle').setAttribute('aria-pressed', String(on));
  $('mapDemoToggleLabel').textContent = on ? 'Mod demo activ · Închide demo' : 'Mod demo: Plasează puncte';

  if (!on && state.demoBrush) {
    setDemoBrush(false);
  }
  renderDemoPickers();
  syncMapData();
}

function setDemoBrush(on) {
  state.demoBrush = on;
  $('demoBrushBtn').setAttribute('aria-pressed', String(on));
  $('demoHintText').textContent = on
    ? 'Ține apăsat și trage pe hartă ca să înșiri puncte automat pe traseu'
    : 'Atinge orice loc pe hartă pentru a plasa un punct · Trage un pin existent ca să-l muți';
  if (map) {
    if (on) map.dragPan.disable();
    else map.dragPan.enable();
  }
}

async function seedAreaWaypoints() {
  if (!map) return;
  const center = map.getCenter();
  const bounds = map.getBounds();
  const latSpan = Math.max(0.0025, (bounds.getNorth() - bounds.getSouth()) * 0.42);
  const lonSpan = Math.max(0.0035, (bounds.getEast() - bounds.getWest()) * 0.42);

  // Place 5 waypoints along a gentle curve through the visible area
  const angle = Math.random() * Math.PI;
  for (let i = 0; i < 5; i++) {
    const t = (i - 2) / 2.2;
    const jitterLat = (Math.random() - 0.5) * latSpan * 0.14;
    const jitterLon = (Math.random() - 0.5) * lonSpan * 0.14;
    const lat = center.lat + Math.sin(angle) * t * (latSpan * 0.45) + jitterLat;
    const lon = center.lng + Math.cos(angle) * t * (lonSpan * 0.45) + jitterLon;
    const cat = CATEGORIES[(i + Math.floor(Math.random() * 2)) % CATEGORIES.length];
    const cond = cat.conds[Math.floor(Math.random() * cat.conds.length)];
    await placeDemoWaypoint(lat, lon, { cat, cond, quietToast: i < 4 });
  }
}

function fitAllVisible(animate = true) {
  if (!map) return;
  const pts = visibleMapReports();
  if (!pts.length) return;
  if (pts.length === 1) {
    map.easeTo({ center: [pts[0].lon, pts[0].lat], zoom: 16.5, duration: animate ? 450 : 0 });
    return;
  }
  const b = new maplibregl.LngLatBounds();
  pts.forEach((r) => b.extend([r.lon, r.lat]));
  map.fitBounds(b, {
    padding: { top: 96, bottom: state.demoMode ? 210 : 96, left: 72, right: 92 },
    maxZoom: 17.2,
    duration: animate ? 500 : 0,
  });
}

async function openMap({ demo = false, focusId = null } = {}) {
  if (!state.started) {
    enterWorkspace({ demoOnlyMap: true });
  }
  setMenu(false);
  closeDrawer();
  state.mapOpen = true;
  document.body.classList.add('map-open');
  $('mapView').hidden = false;
  $('scannerHud').hidden = true;
  $('menu').hidden = true;

  // Pause camera stream while full-screen map is open
  const v = $('cam');
  if (!state.sim && v.srcObject) v.pause();

  await ensureMap();
  setDemoMode(demo);

  setTimeout(() => {
    map?.resize();
    if (focusId) {
      const target = state.reports.find((r) => r.id === focusId && r.lat != null);
      if (target) {
        selectPin(target.id, false);
        map?.jumpTo({ center: [target.lon, target.lat], zoom: 17.5 });
        return;
      }
    }
    const pts = visibleMapReports();
    if (pts.length > 0 && !demo) {
      fitAllVisible(false);
    } else if (state.pos && !demo) {
      map?.jumpTo({ center: [state.pos.lon, state.pos.lat], zoom: 15.6 });
    }
  }, 30);
}

function closeMap() {
  state.mapOpen = false;
  setDemoBrush(false);
  document.body.classList.remove('map-open', 'map-demo-active');
  $('mapView').hidden = true;
  $('scannerHud').hidden = false;
  $('menu').hidden = false;

  // Ensure background scanner feed is running if user entered directly via Map Demo
  if (!state.sim && !$('cam').srcObject) {
    enableSimScanner();
  } else if (!state.sim && state.scanning && $('cam').srcObject) {
    $('cam').play().catch(() => {});
  }
}

/* ==========================================================================
   Camera, GPS & Simulated Road Scanner
   ========================================================================== */
async function startCamera() {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('Camera API indisponibil');
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: false,
    video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
  });
  const v = $('cam');
  v.srcObject = stream;
  await v.play().catch(() => {});
}

function setScanning(on) {
  state.scanning = on;
  document.body.classList.toggle('paused', !on);
  $('pausedBanner').hidden = on;
  $('scanLabel').textContent = on ? 'Scanare activă' : 'Pauză';
  $('scanToggle').setAttribute('aria-pressed', String(on));
  const v = $('cam');
  if (!state.sim && v.srcObject) {
    on ? v.play().catch(() => {}) : v.pause();
  }
}

function setPos(p) {
  state.pos = p;
  $('speed').textContent = p.speed != null ? Math.round(p.speed * 3.6) : '0';
  const chip = $('gpsChip');
  chip.classList.remove('gps-good', 'gps-fair', 'gps-bad');
  chip.classList.add(p.acc <= 8 ? 'gps-good' : p.acc <= 25 ? 'gps-fair' : 'gps-bad');
  $('gpsLabel').textContent = `±${Math.round(p.acc)} m`;
  syncMePosition();
}

function startGPS() {
  if (state.gpsWatching) return true;
  if (!navigator.geolocation) {
    $('gpsLabel').textContent = 'Fără GPS';
    return false;
  }
  state.gpsWatching = true;
  let last = null;
  navigator.geolocation.watchPosition(
    (g) => {
      const c = g.coords;
      let speed = c.speed;
      if ((speed == null || Number.isNaN(speed)) && last) {
        const dt = (g.timestamp - last.t) / 1000;
        if (dt > 0) speed = haversine(last.lat, last.lon, c.latitude, c.longitude) / dt;
      }
      last = { lat: c.latitude, lon: c.longitude, t: g.timestamp };
      setPos({ lat: c.latitude, lon: c.longitude, acc: c.accuracy, speed, heading: c.heading });
    },
    (err) => {
      $('gpsLabel').textContent = err.code === 1 ? 'GPS refuzat' : 'Fără semnal';
      $('gpsChip').classList.add('gps-bad');
      if (!state.simGpsRunning) startSimGPS();
    },
    { enableHighAccuracy: true, maximumAge: 1000, timeout: 12000 }
  );
  return true;
}

function haversine(a, b, c, d) {
  const R = 6371000;
  const r = Math.PI / 180;
  const x = Math.sin(((c - a) * r) / 2) ** 2 +
    Math.cos(a * r) * Math.cos(c * r) * Math.sin(((d - b) * r) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

function startSimGPS() {
  if (state.simGpsRunning) return;
  state.simGpsRunning = true;
  let lat = DEFAULT_CENTER[1], lon = DEFAULT_CENTER[0], hdg = 32, t = 0;
  setPos({ lat, lon, acc: 5, speed: 10.5, heading: hdg });
  setInterval(() => {
    if (!state.scanning) return;
    t++;
    const speed = 10.8 + Math.sin(t / 9) * 2.6;
    hdg += Math.sin(t / 14) * 3.8;
    const d = speed;
    lat += (d * Math.cos((hdg * Math.PI) / 180)) / 111320;
    lon += (d * Math.sin((hdg * Math.PI) / 180)) / (111320 * Math.cos((lat * Math.PI) / 180));
    setPos({ lat, lon, acc: 4 + Math.abs(Math.sin(t / 7)) * 5, speed, heading: (hdg + 360) % 360 });
  }, 1000);
}

function enableSimScanner() {
  state.sim = true;
  document.body.classList.add('sim');
  $('simBadge').hidden = false;
  startSimFeed();
  startSimGPS();
}

function startSimFeed() {
  if (state.simFeedRunning) return;
  state.simFeedRunning = true;
  const cv = $('sim');
  const ctx = cv.getContext('2d');
  let W, H, off = 0, last = performance.now();
  const props = [];
  const resize = () => {
    W = cv.width = innerWidth * Math.min(devicePixelRatio || 1, 2);
    H = cv.height = innerHeight * Math.min(devicePixelRatio || 1, 2);
  };
  resize();
  addEventListener('resize', resize);

  const spawn = () => {
    const r = Math.random();
    props.push({
      z: 1,
      kind: r < 0.42 ? 'tree' : r < 0.68 ? 'sign' : r < 0.88 ? 'pothole' : 'pole',
      side: Math.random() < 0.5 ? -1 : 1,
      x: Math.random() * 0.5 - 0.25,
    });
  };
  let spawnT = 0;

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!state.mapOpen) {
      if (state.scanning) {
        off = (off + dt * 1.6) % 1;
        spawnT -= dt;
      }
      if (spawnT <= 0) {
        spawn();
        spawnT = 0.5 + Math.random() * 0.85;
      }

      const hz = H * 0.44, cx = W / 2;
      let g = ctx.createLinearGradient(0, 0, 0, hz);
      g.addColorStop(0, '#1e2c3d');
      g.addColorStop(1, '#4b627a');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, hz);

      ctx.fillStyle = '#2b3d2e';
      ctx.fillRect(0, hz, W, H - hz);

      const roadTop = W * 0.025, roadBot = W * 0.94;
      ctx.fillStyle = '#363b44';
      ctx.beginPath();
      ctx.moveTo(cx - roadTop, hz);
      ctx.lineTo(cx + roadTop, hz);
      ctx.lineTo(cx + roadBot, H);
      ctx.lineTo(cx - roadBot, H);
      ctx.fill();

      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = W * 0.0055;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + s * roadTop * 0.9, hz);
        ctx.lineTo(cx + s * roadBot * 0.88, H);
        ctx.stroke();
      }

      ctx.fillStyle = '#f1f5f9';
      for (let i = 0; i < 14; i++) {
        const z0 = (i + off) / 14;
        const z1 = z0 + 0.035;
        const y0 = hz + (H - hz) * z0 ** 2.2;
        const y1 = hz + (H - hz) * Math.min(1, z1) ** 2.2;
        const w0 = W * 0.002 + W * 0.011 * z0 ** 2.2;
        const w1 = W * 0.002 + W * 0.011 * Math.min(1, z1) ** 2.2;
        ctx.beginPath();
        ctx.moveTo(cx - w0, y0);
        ctx.lineTo(cx + w0, y0);
        ctx.lineTo(cx + w1, y1);
        ctx.lineTo(cx - w1, y1);
        ctx.fill();
      }

      for (let i = props.length - 1; i >= 0; i--) {
        const p = props[i];
        if (state.scanning) p.z -= dt * 0.55;
        if (p.z <= 0.02) {
          props.splice(i, 1);
          continue;
        }
        const k = (1 - p.z) ** 2.2;
        const y = hz + (H - hz) * k;
        const s = 0.02 + k;
        if (p.kind === 'pothole') {
          const x = cx + p.x * roadBot * k * 1.4;
          ctx.fillStyle = '#181b20';
          ctx.beginPath();
          ctx.ellipse(x, y, W * 0.048 * s, W * 0.014 * s, 0, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }
        const x = cx + p.side * (roadTop + (roadBot * 1.14 - roadTop) * k + W * 0.02 * s);
        if (p.kind === 'tree') {
          ctx.fillStyle = '#4a3828';
          ctx.fillRect(x - W * 0.004 * s, y - H * 0.18 * s, W * 0.008 * s, H * 0.18 * s);
          ctx.fillStyle = '#274d2c';
          ctx.beginPath();
          ctx.arc(x, y - H * 0.25 * s, H * 0.11 * s, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'pole') {
          ctx.fillStyle = '#8b95a3';
          ctx.fillRect(x - W * 0.003 * s, y - H * 0.48 * s, W * 0.006 * s, H * 0.48 * s);
        } else {
          ctx.fillStyle = '#8b95a3';
          ctx.fillRect(x - W * 0.002 * s, y - H * 0.22 * s, W * 0.004 * s, H * 0.22 * s);
          const r = H * 0.048 * s;
          const sy = y - H * 0.22 * s - r * 0.6;
          ctx.fillStyle = '#f8fafc';
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = r * 0.25;
          ctx.beginPath();
          ctx.moveTo(x, sy - r);
          ctx.lineTo(x + r, sy + r * 0.75);
          ctx.lineTo(x - r, sy + r * 0.75);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }

      g = ctx.createRadialGradient(cx, H * 0.55, H * 0.3, cx, H * 0.55, W * 0.75);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, 'rgba(0,0,0,0.42)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#0d1015';
      ctx.fillRect(0, H * 0.94, W, H * 0.06);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

/* ==========================================================================
   Wake Lock & Launch Modes
   ========================================================================== */
async function keepAwake() {
  try { await navigator.wakeLock?.request('screen'); } catch {}
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && state.started && state.scanning) keepAwake();
});

async function enterWorkspace({ simVideo = false, demoOnlyMap = false } = {}) {
  state.started = true;
  $('start').hidden = true;
  document.body.classList.add('app-active');
  keepAwake();

  if (demoOnlyMap) {
    enableSimScanner();
    return;
  }

  let useSim = simVideo;
  if (!useSim) {
    try {
      await startCamera();
    } catch (e) {
      console.warn('Camera indisponibilă -> mod simulare', e);
      useSim = true;
    }
  }

  state.sim = useSim;
  document.body.classList.toggle('sim', useSim);
  $('simBadge').hidden = !useSim;

  if (useSim) {
    enableSimScanner();
  } else if (!startGPS()) {
    startSimGPS();
  }
}

/* ==========================================================================
   Initialization & Event Wiring
   ========================================================================== */
async function init() {
  buildMenu();
  try {
    state.reports = (await db.all()).sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  } catch {}
  updateCounts(false);
  renderMapFilters();
  renderDemoPickers();

  // Start screen buttons
  $('startBtn').onclick = () => enterWorkspace({ simVideo: false });
  $('demoSimBtn').onclick = () => enterWorkspace({ simVideo: true });
  $('demoMapBtn').onclick = async () => {
    await enterWorkspace({ demoOnlyMap: true });
    openMap({ demo: true });
  };
  $('startMapQuickBtn').onclick = async () => {
    await enterWorkspace({ demoOnlyMap: true });
    openMap({ demo: state.reports.length === 0 });
  };

  // Scanner HUD buttons
  $('scanToggle').onclick = () => setScanning(!state.scanning);
  $('hudDemoBtn').onclick = () => openMap({ demo: true });
  $('hudMapBtn').onclick = () => openMap({ demo: false });
  $('reportsBtn').onclick = openDrawer;

  // Map top bar & right rail
  $('mapBackBtn').onclick = closeMap;
  $('mapDemoToggle').onclick = () => setDemoMode(!state.demoMode);
  $('mapEmptyDemoBtn').onclick = () => setDemoMode(true);
  $('mapDrawerBtn').onclick = openDrawer;

  $('zoomInBtn').onclick = () => map?.zoomIn({ duration: 220 });
  $('zoomOutBtn').onclick = () => map?.zoomOut({ duration: 220 });
  $('locateMeBtn').onclick = () => {
    const c = state.pos ? [state.pos.lon, state.pos.lat] : DEFAULT_CENTER;
    map?.easeTo({ center: c, zoom: 16.5, duration: 450 });
  };
  $('fitAllBtn').onclick = () => fitAllVisible(true);

  $('mapFilters').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-filter-cat]');
    if (!btn) return;
    const catId = btn.dataset.filterCat;
    if (state.hiddenCats.has(catId)) state.hiddenCats.delete(catId);
    else state.hiddenCats.add(catId);
    syncMapData();
  });

  // Selected card actions
  $('cardCloseBtn').onclick = () => {
    state.selectedId = null;
    renderSelectedCard();
    syncMarkerStyles();
  };
  $('cardDeleteBtn').onclick = () => {
    if (state.selectedId) deleteOne(state.selectedId);
  };

  // Demo studio dock actions
  $('demoBrushBtn').onclick = () => setDemoBrush(!state.demoBrush);
  $('demoRouteBtn').onclick = () => {
    state.showRoute = !state.showRoute;
    $('demoRouteBtn').setAttribute('aria-pressed', String(state.showRoute));
    syncMapData();
  };
  $('demoSeedBtn').onclick = seedAreaWaypoints;
  $('demoUndoBtn').onclick = undoLast;
  $('demoClearBtn').onclick = clearDemoWaypoints;

  $('demoCatBar').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pick-cat]');
    if (!btn) return;
    state.demoCat = btn.dataset.pickCat;
    if (state.demoCat !== 'random') {
      const cat = categoryOf(state.demoCat);
      state.demoCond = cat.conds[0].id;
    }
    renderDemoPickers();
  });

  $('demoCondBar').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pick-cond]');
    if (!btn) return;
    state.demoCond = btn.dataset.pickCond;
    renderDemoPickers();
  });

  // Toast & Drawer actions
  $('undoBtn').onclick = undoLast;
  $('closeDrawer').onclick = closeDrawer;
  $('drawerBackdrop').onclick = closeDrawer;
  $('exportBtn').onclick = exportGeoJSON;
  $('clearBtn').onclick = () => {
    if (!state.reports.length) return;
    $('confirmClearBox').hidden = false;
  };
  $('confirmClearNo').onclick = () => { $('confirmClearBox').hidden = true; };
  $('confirmClearYes').onclick = async () => {
    state.reports = [];
    state.selectedId = null;
    state.lastReport = null;
    await db.clear().catch(() => {});
    $('confirmClearBox').hidden = true;
    updateCounts(false);
    syncMapData();
    renderList();
  };

  $('reportList').addEventListener('click', (e) => {
    const delBtn = e.target.closest('[data-del-id]');
    if (delBtn) return deleteOne(delBtn.dataset.delId);
    const mapBtn = e.target.closest('[data-map-id]');
    if (mapBtn) return openMap({ demo: state.demoMode, focusId: mapBtn.dataset.mapId });
  });

  // Tap on camera/sim view closes menu
  ['cam', 'sim'].forEach((id) => {
    $(id).addEventListener('click', () => {
      if (state.menuOpen) setMenu(false);
    });
  });

  // Keyboard shortcuts: Space = menu (in scanner), Ctrl+Z = undo, Esc = close layers
  addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      if (state.started) {
        e.preventDefault();
        undoLast();
      }
      return;
    }
    if (e.key === ' ' && state.started && !state.mapOpen && $('drawer').hidden) {
      if (document.activeElement === document.body) {
        e.preventDefault();
        setMenu(!state.menuOpen);
      }
    }
    if (e.key === 'Escape') {
      if (!$('drawer').hidden) return closeDrawer();
      if (state.selectedId) {
        state.selectedId = null;
        renderSelectedCard();
        syncMarkerStyles();
        return;
      }
      if (state.mapOpen && state.demoMode) return setDemoMode(false);
      if (state.mapOpen) return closeMap();
      if (state.menuOpen) return setMenu(false);
    }
  });

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

init();
