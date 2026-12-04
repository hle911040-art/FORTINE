export const WORLD = Object.freeze({
  width: 2200,
  height: 1500,
  centerX: 1100,
  centerY: 750,
  minZoom: 0.48,
  maxZoom: 2.3,
  regionalThreshold: 1.22,
  strategicZoom: 0.72,
  regionalZoom: 1.52,
  dragThresholdPx: 10,
  dayIntervalMs: 3500
});

export const REGIONS = Object.freeze([
  { id: 'northreach', name: 'Northreach', x: 630, y: 430, r: 250, color: '#3b7dd8' },
  { id: 'greenvale', name: 'Greenvale', x: 1120, y: 760, r: 260, color: '#2f9e68' },
  { id: 'solmere', name: 'Solmere', x: 1620, y: 1030, r: 255, color: '#d94848' }
]);

export const COUNTRIES = Object.freeze([
  { id: 'thalassia', name: 'Thalassia', color: '#3b7dd8', motto: 'Hải đồ phương Bắc & cửa khẩu sông băng' },
  { id: 'verdant', name: 'Verdant', color: '#2f9e68', motto: 'Rừng cổ thụ, đồng bằng trù phú & hồ trung tâm' },
  { id: 'aurelia', name: 'Aurelia', color: '#d94848', motto: 'Duyên hải phương Nam, thương cảng & nông vụ' }
]);

export const INITIAL_CITIES = Object.freeze([
  { id: 'port_meridian', name: 'Port Meridian', countryId: 'thalassia', regionId: 'northreach', x: 540, y: 410, pop: 42000, econ: 28, infra: 3, stab: 82, level: 2, trait: 'Cảng nước sâu vùng Northreach' },
  { id: 'frosthelm', name: 'Frosthelm', countryId: 'thalassia', regionId: 'northreach', x: 800, y: 350, pop: 31000, econ: 22, infra: 2, stab: 79, level: 2, trait: 'Pháo đài đá trên rặng núi phía Bắc' },
  { id: 'mistford', name: 'Mistford', countryId: 'thalassia', regionId: 'northreach', x: 660, y: 580, pop: 27000, econ: 20, infra: 2, stab: 76, level: 1, trait: 'Bến vượt sông sương mù' },
  { id: 'oakheart', name: 'Oakheart', countryId: 'verdant', regionId: 'greenvale', x: 1090, y: 730, pop: 54000, econ: 34, infra: 3, stab: 86, level: 3, trait: 'Thủ phủ trung tâm Greenvale' },
  { id: 'briarwatch', name: 'Briarwatch', countryId: 'verdant', regionId: 'greenvale', x: 1310, y: 650, pop: 29000, econ: 21, infra: 2, stab: 75, level: 2, trait: 'Đồn gác biên giới & đường đèo' },
  { id: 'silverlake', name: 'Silverlake', countryId: 'verdant', regionId: 'greenvale', x: 1010, y: 920, pop: 36000, econ: 25, infra: 2, stab: 84, level: 2, trait: 'Thị trấn ngư nghiệp ven hồ bạc' },
  { id: 'sunspire', name: 'Sunspire', countryId: 'aurelia', regionId: 'solmere', x: 1610, y: 990, pop: 58000, econ: 36, infra: 3, stab: 83, level: 3, trait: 'Trung tâm hành chính miền Solmere' },
  { id: 'ambervale', name: 'Ambervale', countryId: 'aurelia', regionId: 'solmere', x: 1440, y: 1140, pop: 38000, econ: 27, infra: 2, stab: 80, level: 2, trait: 'Vựa lúa mì & đường nối bờ biển' },
  { id: 'cinderport', name: 'Cinderport', countryId: 'aurelia', regionId: 'solmere', x: 1790, y: 880, pop: 35000, econ: 26, infra: 2, stab: 74, level: 2, trait: 'Thương cảng & xưởng đóng tàu ven biển' }
]);

export class GameStore {
  constructor() {
    this.subs = new Set();
    this.state = {
      screen: 'menu',
      viewMode: 'strategic',
      selectedCityId: null,
      draftNationId: 'verdant',
      draftCityId: 'oakheart',
      playerNationId: 'verdant',
      playerCityId: 'oakheart',
      day: 1,
      treasury: 140,
      cities: INITIAL_CITIES.map((c) => ({ ...c })),
      cam: {
        x: WORLD.centerX,
        y: WORLD.centerY,
        zoom: WORLD.strategicZoom,
        targetX: WORLD.centerX,
        targetY: WORLD.centerY,
        targetZoom: WORLD.strategicZoom
      }
    };
  }

  subscribe(fn) {
    this.subs.add(fn);
    return () => this.subs.delete(fn);
  }

  notify() {
    for (const fn of this.subs) fn(this.state);
  }

  patch(updates) {
    Object.assign(this.state, updates);
    this.notify();
  }

  focus(x, y, zoom) {
    const cam = this.state.cam;
    cam.targetX = x;
    cam.targetY = y;
    if (typeof zoom === 'number') {
      cam.targetZoom = Math.max(WORLD.minZoom, Math.min(WORLD.maxZoom, zoom));
      this.state.viewMode = cam.targetZoom >= WORLD.regionalThreshold ? 'regional' : 'strategic';
    }
    this.notify();
  }

  setViewMode(mode, adjustZoom = true) {
    this.state.viewMode = mode;
    if (adjustZoom) {
      this.state.cam.targetZoom = mode === 'regional' ? WORLD.regionalZoom : WORLD.strategicZoom;
    }
    this.notify();
  }

  confirmNewGame() {
    this.state.playerNationId = this.state.draftNationId;
    this.state.playerCityId = this.state.draftCityId;
    this.state.selectedCityId = this.state.draftCityId;
    this.state.screen = 'world';
    const city = this.state.cities.find((c) => c.id === this.state.draftCityId);
    if (city) this.focus(city.x, city.y, WORLD.regionalZoom);
    this.notify();
  }

  upgradeCity(cityId) {
    const city = this.state.cities.find((c) => c.id === cityId);
    if (!city) return;
    const cost = 35 * city.level;
    if (this.state.treasury < cost) return;
    this.state.treasury -= cost;
    city.level += 1;
    city.infra += 1;
    city.econ += 6;
    city.pop += 3500;
    city.stab = Math.min(100, city.stab + 3);
    this.notify();
  }

  tickDay() {
    this.state.day += 1;
    let gain = 0;
    for (const c of this.state.cities) gain += Math.round(c.econ * 0.25);
    this.state.treasury += gain;
    if (this.state.screen === 'world') this.notify();
  }
}

export class MapEngine {
  constructor(canvas, store) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.store = store;
    this.isDragging = false;
    this.downPos = { x: 0, y: 0 };
    this.pointers = new Map();
    this.pinchDist = 0;
    this.pinchZoom = 1;
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  screenToWorld(sx, sy) {
    const { cam } = this.store.state;
    return {
      x: (sx - window.innerWidth / 2) / cam.zoom + cam.x,
      y: (sy - window.innerHeight / 2) / cam.zoom + cam.y
    };
  }

  bindInput() {
    this.canvas.addEventListener('pointerdown', (e) => {
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.pointers.size === 2) {
        const [a, b] = [...this.pointers.values()];
        this.pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
        this.pinchZoom = this.store.state.cam.targetZoom;
        this.isDragging = false;
        return;
      }
      this.isDragging = true;
      this.downPos = { x: e.clientX, y: e.clientY };
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.pointers.has(e.pointerId)) return;
      const prev = this.pointers.get(e.pointerId);
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (this.pointers.size === 2 && this.pinchDist > 0) {
        const [a, b] = [...this.pointers.values()];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        this.store.state.cam.targetZoom = this.pinchZoom * (dist / this.pinchDist);
        const nextMode = this.store.state.cam.targetZoom >= WORLD.regionalThreshold ? 'regional' : 'strategic';
        if (nextMode !== this.store.state.viewMode) this.store.setViewMode(nextMode, false);
        return;
      }

      if (!this.isDragging) return;
      const zoom = this.store.state.cam.zoom;
      this.store.state.cam.targetX -= (e.clientX - prev.x) / zoom;
      this.store.state.cam.targetY -= (e.clientY - prev.y) / zoom;
    });

    const onUp = (e) => {
      const moved = Math.hypot(e.clientX - this.downPos.x, e.clientY - this.downPos.y);
      this.pointers.delete(e.pointerId);
      if (this.pointers.size < 2) this.pinchDist = 0;

      if (this.isDragging && moved <= WORLD.dragThresholdPx && this.store.state.screen === 'world') {
        const wp = this.screenToWorld(e.clientX, e.clientY);
        const hitR = 34 / Math.max(this.store.state.cam.zoom, 0.55);
        let picked = null;
        let best = Infinity;
        for (const c of this.store.state.cities) {
          const d = Math.hypot(wp.x - c.x, wp.y - c.y);
          if (d <= hitR && d < best) { best = d; picked = c; }
        }
        this.store.patch({ selectedCityId: picked ? picked.id : null });
      }
      if (this.pointers.size === 0) this.isDragging = false;
    };

    this.canvas.addEventListener('pointerup', onUp);
    this.canvas.addEventListener('pointercancel', onUp);
    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.store.state.cam.targetZoom *= e.deltaY > 0 ? 0.9 : 1.1;
      const nextMode = this.store.state.cam.targetZoom >= WORLD.regionalThreshold ? 'regional' : 'strategic';
      if (nextMode !== this.store.state.viewMode) this.store.setViewMode(nextMode, false);
    }, { passive: false });
  }

  update() {
    const c = this.store.state.cam;
    c.targetZoom = Math.max(WORLD.minZoom, Math.min(WORLD.maxZoom, c.targetZoom));
    c.zoom += (c.targetZoom - c.zoom) * 0.22;

    const halfW = window.innerWidth / (2 * c.zoom);
    const halfH = window.innerHeight / (2 * c.zoom);
    c.targetX = Math.max(Math.min(WORLD.width / 2, halfW), Math.min(Math.max(WORLD.width / 2, WORLD.width - halfW), c.targetX));
    c.targetY = Math.max(Math.min(WORLD.height / 2, halfH), Math.min(Math.max(WORLD.height / 2, WORLD.height - halfH), c.targetY));

    c.x += (c.targetX - c.x) * 0.24;
    c.y += (c.targetY - c.y) * 0.24;
  }

  draw() {
    const { ctx } = this;
    const { viewMode, selectedCityId, playerCityId, screen, cities, cam } = this.store.state;
    const isRegional = viewMode === 'regional';
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const font = getComputedStyle(document.body).fontFamily;

    ctx.fillStyle = '#091322';
    ctx.fillRect(0, 0, vw, vh);

    ctx.save();
    ctx.translate(vw / 2, vh / 2);
    ctx.scale(cam.zoom, cam.zoom);
    ctx.translate(-cam.x, -cam.y);

    ctx.fillStyle = '#1b3b36';
    ctx.beginPath();
    ctx.roundRect(300, 190, 1600, 1120, 150);
    ctx.fill();
    ctx.strokeStyle = 'rgba(76, 201, 240, 0.55)';
    ctx.lineWidth = 8;
    ctx.stroke();

    for (const r of REGIONS) {
      ctx.fillStyle = `${r.color}22`;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `${r.color}88`;
      ctx.lineWidth = isRegional ? 3 : 2;
      ctx.setLineDash(isRegional ? [] : [12, 8]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#e7effc';
      ctx.font = `700 18px ${font}`;
      ctx.textAlign = 'center';
      ctx.fillText(r.name.toUpperCase(), r.x, r.y - r.r + 28);
    }

    ctx.fillStyle = '#1f6f43';
    for (let i = 0; i < 10; i++) {
      ctx.beginPath();
      ctx.arc(1020 + (i % 5) * 32, 780 + Math.floor(i / 5) * 30, 15, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#73849c';
    for (let i = 0; i < 6; i++) {
      const mx = 710 + i * 44;
      const my = 310 + (i % 2) * 20;
      ctx.beginPath();
      ctx.moveTo(mx, my - 22);
      ctx.lineTo(mx - 20, my + 12);
      ctx.lineTo(mx + 20, my + 12);
      ctx.closePath();
      ctx.fill();
    }

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(640, 250);
    ctx.lineTo(740, 490);
    ctx.lineTo(1010, 920);
    ctx.stroke();

    ctx.fillStyle = '#2b8cbe';
    ctx.beginPath();
    ctx.ellipse(1010, 920, 46, 28, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(224, 178, 82, 0.45)';
    ctx.lineWidth = 3;
    for (let i = 0; i < cities.length - 1; i++) {
      ctx.beginPath();
      ctx.moveTo(cities[i].x, cities[i].y);
      ctx.lineTo(cities[i + 1].x, cities[i + 1].y);
      ctx.stroke();
    }

    if (isRegional) {
      ctx.strokeStyle = 'rgba(243, 246, 251, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = 320; gx <= 1880; gx += 80) { ctx.beginPath(); ctx.moveTo(gx, 210); ctx.lineTo(gx, 1290); ctx.stroke(); }
      for (let gy = 210; gy <= 1290; gy += 80) { ctx.beginPath(); ctx.moveTo(320, gy); ctx.lineTo(1880, gy); ctx.stroke(); }
    }

    for (const c of cities) {
      const country = COUNTRIES.find((ct) => ct.id === c.countryId);
      const isSelected = selectedCityId === c.id;
      const isStart = playerCityId === c.id && screen === 'world';
      const r = isRegional ? 13 : 10;

      if (isSelected || isStart) {
        ctx.strokeStyle = isSelected ? '#ffd166' : '#4cc9f0';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(c.x, c.y, r + 6, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = country ? country.color : '#e0b252';
      ctx.beginPath();
      ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = `${isRegional ? '700 16px' : '600 14px'} ${font}`;
      ctx.textAlign = 'center';
      ctx.fillText(`${c.name} (Lv.${c.level})`, c.x, c.y + r + 18);
    }

    ctx.restore();
  }
}

export function renderUI(container, store) {
  container.innerHTML = '';
  const s = store.state;

  if (s.screen === 'menu') {
    const el = document.createElement('div');
    el.className = 'overlay-screen';
    el.innerHTML = `
      <section class="card-panel">
        <div>
          <div class="kicker">Asterra • Lean Modular Preview</div>
          <h1 class="title-lg">FRONTIER DOMINION V0.1</h1>
          <p class="subtitle">Chỉ gồm 4 file gọn nhẹ, dễ đẩy lên GitHub từ điện thoại.</p>
        </div>
        <div class="btn-stack">
          <button type="button" class="action-btn action-btn--primary" id="btn-new">
            <span>New Game (Chọn Quốc gia &amp; Thành phố)</span><span class="badge">V0.1</span>
          </button>
          <button type="button" class="action-btn" id="btn-map">
            <span>Khám phá nhanh Đại lục Asterra</span><span class="badge">Map</span>
          </button>
        </div>
      </section>
    `;
    container.appendChild(el);
    el.querySelector('#btn-new').onclick = () => store.patch({ screen: 'new_game' });
    el.querySelector('#btn-map').onclick = () => {
      store.patch({ screen: 'world' });
      store.focus(WORLD.centerX, WORLD.centerY, WORLD.strategicZoom);
    };
    return;
  }

  if (s.screen === 'new_game') {
    const chosenCity = s.cities.find((c) => c.id === s.draftCityId) || s.cities[0];
    const chosenNation = COUNTRIES.find((n) => n.id === s.draftNationId) || COUNTRIES[0];
    const el = document.createElement('div');
    el.className = 'overlay-screen';
    el.innerHTML = `
      <section class="card-panel">
        <div>
          <div class="kicker">New Game</div>
          <h2 class="title-lg">Chọn Quốc gia &amp; Thành phố</h2>
        </div>
        <div class="option-grid option-grid--3">
          ${COUNTRIES.map((n) => `
            <button type="button" class="choice-tile ${s.draftNationId === n.id ? 'is-selected' : ''}" data-n="${n.id}">
              <span style="display:flex;align-items:center;gap:6px;font-weight:700;font-size:13px;"><span class="flag-chip" style="background:${n.color};"></span>${n.name}</span>
              <span style="font-size:11px;color:var(--text-secondary);">${n.motto}</span>
            </button>
          `).join('')}
        </div>
        <div class="option-grid">
          ${s.cities.map((c) => {
            const owner = COUNTRIES.find((ct) => ct.id === c.countryId);
            return `
              <button type="button" class="choice-tile ${s.draftCityId === c.id ? 'is-selected' : ''}" data-c="${c.id}">
                <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:700;">
                  <span>${c.name}</span><span class="badge">${owner ? owner.name : c.countryId} • ${c.regionId}</span>
                </div>
                <span style="font-size:11px;color:var(--text-secondary);">${c.trait}</span>
              </button>
            `;
          }).join('')}
        </div>
        <div class="stat-box" style="font-size:12px;">
          <strong>${chosenNation.name} → ${chosenCity.name}</strong> • Dân: ${chosenCity.pop.toLocaleString('vi-VN')} • Kinh tế: +${chosenCity.econ}
        </div>
        <div class="btn-stack" style="flex-direction:row;">
          <button type="button" class="action-btn" id="btn-back">Quay lại</button>
          <button type="button" class="action-btn action-btn--primary" id="btn-start">Vào bản đồ</button>
        </div>
      </section>
    `;
    container.appendChild(el);
    el.querySelectorAll('[data-n]').forEach((b) => (b.onclick = () => store.patch({ draftNationId: b.dataset.n })));
    el.querySelectorAll('[data-c]').forEach((b) => (b.onclick = () => store.patch({ draftCityId: b.dataset.c })));
    el.querySelector('#btn-back').onclick = () => store.patch({ screen: 'menu' });
    el.querySelector('#btn-start').onclick = () => store.confirmNewGame();
    return;
  }

  const nation = COUNTRIES.find((n) => n.id === s.playerNationId);
  const top = document.createElement('div');
  top.className = 'hud-top';
  top.innerHTML = `
    <div class="hud-group">
      <button type="button" class="pill-btn" id="btn-menu">Menu</button>
      <div class="pill-btn pill-btn--gold tabular-nums">Ngày ${s.day} • Ngân khố ${s.treasury}</div>
    </div>
    <div class="hud-group">
      <div class="pill-btn"><span class="flag-chip" style="background:${nation ? nation.color : '#e0b252'};"></span><span>${nation ? nation.name : 'Asterra'}</span></div>
    </div>
  `;
  container.appendChild(top);
  top.querySelector('#btn-menu').onclick = () => store.patch({ screen: 'menu' });

  const controls = document.createElement('div');
  controls.className = 'map-controls';
  controls.innerHTML = `
    <button type="button" class="ctrl-btn ${s.viewMode === 'regional' ? 'is-active' : ''}" id="btn-mode">${s.viewMode === 'regional' ? 'Regional' : 'Strategic'}</button>
    <button type="button" class="ctrl-btn" id="btn-center">Trung tâm</button>
  `;
  container.appendChild(controls);
  controls.querySelector('#btn-mode').onclick = () => store.setViewMode(s.viewMode === 'regional' ? 'strategic' : 'regional', true);
  controls.querySelector('#btn-center').onclick = () => store.focus(WORLD.centerX, WORLD.centerY, WORLD.strategicZoom);

  const city = s.cities.find((c) => c.id === s.selectedCityId);
  if (city) {
    const owner = COUNTRIES.find((n) => n.id === city.countryId);
    const cost = 35 * city.level;
    const sheet = document.createElement('aside');
    sheet.className = 'inspector-sheet';
    sheet.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
        <div>
          <div class="kicker">${owner ? owner.name : city.countryId} • ${city.regionId.toUpperCase()}</div>
          <h3 style="margin:2px 0 0;font-size:17px;">${city.name} (Lv.${city.level})</h3>
        </div>
        <button type="button" class="pill-btn" style="min-height:38px;padding:0 10px;" id="btn-close">✕</button>
      </div>
      <div style="font-size:12px;color:var(--text-secondary);">${city.trait}</div>
      <div class="stats-row tabular-nums">
        <div class="stat-box"><div class="stat-box__label">Dân số</div><div class="stat-box__val">${city.pop.toLocaleString('vi-VN')}</div></div>
        <div class="stat-box"><div class="stat-box__label">Kinh tế</div><div class="stat-box__val">+${city.econ}</div></div>
        <div class="stat-box"><div class="stat-box__label">Hạ tầng / Ổn định</div><div class="stat-box__val">Lv.${city.infra} • ${city.stab}%</div></div>
      </div>
      <button type="button" class="upgrade-btn tabular-nums" id="btn-upg" ${s.treasury >= cost ? '' : 'disabled style="opacity:0.5;"'}>
        <span>Phát triển Thành phố</span><span>-${cost} Ngân khố</span>
      </button>
    `;
    container.appendChild(sheet);
    sheet.querySelector('#btn-close').onclick = () => store.patch({ selectedCityId: null });
    sheet.querySelector('#btn-upg').onclick = () => store.upgradeCity(city.id);
  }
}
