/* Clima Certo — experiência scroll-driven
   UI, simulador e cena 3D. Sem dependências de framework. */

const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));
const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const smoothstep = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const decimal = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/* ---------- Header e menu ---------- */

function initHeader() {
  const header = $('.site-header');
  const menuBtn = $('.menu-btn');
  const menu = $('#menu-mobile');

  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const closeMenu = (restoreFocus = false) => {
    menu.hidden = true;
    header.classList.remove('menu-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Abrir menu');
    document.body.classList.remove('menu-open');
    if (restoreFocus) menuBtn.focus();
  };

  menuBtn.addEventListener('click', () => {
    const open = menuBtn.getAttribute('aria-expanded') !== 'true';
    if (!open) {
      closeMenu();
      return;
    }
    menu.hidden = false;
    header.classList.add('menu-open');
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.setAttribute('aria-label', 'Fechar menu');
    document.body.classList.add('menu-open');
    const first = menu.querySelector('a');
    if (first) first.focus();
  });

  $$('a', menu).forEach((link) => link.addEventListener('click', () => closeMenu(false)));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !menu.hidden) closeMenu(true);
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 980 && !menu.hidden) closeMenu();
  });
}

/* ---------- Ato 1: etapas ---------- */

function initHero() {
  const section = $('#servicos');
  const callouts = $$('.callout');
  const rails = $$('.rail-step');
  const segments = $$('.stage-progress span');
  const counter = $('#stage-current');
  let current = -1;
  let intro = null;

  const setStage = (index) => {
    const i = clamp(index, 0, 5);
    if (i === current) return;
    current = i;
    callouts.forEach((el, k) => el.classList.toggle('is-active', k === i));
    rails.forEach((el, k) => {
      el.classList.toggle('is-active', k === i);
      if (k === i) el.setAttribute('aria-current', 'step');
      else el.removeAttribute('aria-current');
    });
    counter.textContent = String(i + 1).padStart(2, '0');
    section.dataset.stage = String(i);
  };

  const update = (progress) => {
    const isIntro = progress < 0.05;
    if (isIntro !== intro) {
      intro = isIntro;
      if (isIntro) section.dataset.intro = 'true';
      else delete section.dataset.intro;
    }
    setStage(Math.floor(progress * 6));
    for (let i = 0; i < segments.length; i += 1) {
      segments[i].style.setProperty('--fill', clamp(progress * 6 - i).toFixed(4));
    }
    return current;
  };

  rails.forEach((button, i) => {
    button.addEventListener('click', () => {
      const top = section.offsetTop;
      const distance = section.offsetHeight - window.innerHeight;
      window.scrollTo({
        top: top + (i / 6) * distance + 2,
        behavior: reduceMotion ? 'auto' : 'smooth',
      });
    });
  });

  setStage(0);
  return { update };
}

/* ---------- Ato 2: temperatura ---------- */

function initThermal() {
  const section = $('#termica');
  const number = $('#thermo-number');
  const marker = $('#thermo-marker');
  const scale = $('.thermo-scale');
  const panels = $$('.thermal-panel');
  const WARM_BG = [23, 16, 8];
  const COOL_BG = [7, 16, 24];
  const AMBER = [245, 158, 11];
  const COPPER = [217, 119, 66];
  const ICE = [56, 189, 248];
  let current = -1;
  let lastText = '';
  let trackWidth = 0;

  const setPanel = (index) => {
    if (index === current) return;
    current = index;
    panels.forEach((el, k) => el.classList.toggle('is-active', k === index));
  };

  const mix = (a, b, t) => [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];

  const measure = () => { trackWidth = scale.clientWidth; };
  window.addEventListener('resize', measure);
  measure();

  const update = (progress) => {
    const p = clamp(progress);
    const temp = 32 - 11 * p;
    const text = temp.toFixed(1);
    if (text !== lastText) {
      number.textContent = text;
      lastText = text;
    }
    marker.style.transform = `translate3d(${(p * trackWidth).toFixed(2)}px, 0, 0)`;

    const tint = p < 0.5 ? mix(AMBER, COPPER, p * 2) : mix(COPPER, ICE, (p - 0.5) * 2);
    section.style.setProperty('--t-glow', `rgba(${tint[0]}, ${tint[1]}, ${tint[2]}, ${(0.17 - 0.05 * p).toFixed(3)})`);
    const bg = mix(WARM_BG, COOL_BG, p);
    section.style.setProperty('--t-bg', `rgb(${bg[0]}, ${bg[1]}, ${bg[2]})`);

    setPanel(p < 0.3 ? 0 : p < 0.62 ? 1 : 2);
  };

  return { update, measure };
}

/* ---------- Ato 3: simulador ---------- */

function initSimulator() {
  const form = $('#sim-form');
  if (!form) return;
  const qty = $('#qtd');
  const service = $('#servico');
  const sumMin = $('#sum-min');
  const sumMax = $('#sum-max');
  const sumTipo = $('#sum-tipo');
  const sumQtd = $('#sum-qtd');
  const sumServico = $('#sum-servico');
  const sumTempo = $('#sum-tempo');
  const status = $('#sim-status');
  const submit = $('#sim-submit');

  const TYPES = {
    residencial: { label: 'Residencial', base: 120 },
    comercial: { label: 'Comercial', base: 160 },
    pmoc: { label: 'Clínica / PMOC', base: 190 },
  };
  const SERVICES = {
    higienizacao: { label: 'Higienização', add: 70, hours: 1 },
    preventiva: { label: 'Preventiva', add: 60, hours: 0.75 },
    corretiva: { label: 'Corretiva', add: 140, hours: 1.25 },
    instalacao: { label: 'Instalação', add: 200, hours: 1.5 },
  };
  const DEADLINES = {
    normal: { label: 'Esta semana', factor: 1 },
    '48h': { label: 'Em 48 h', factor: 1.12 },
    hoje: { label: 'Hoje', factor: 1.3 },
  };

  const checkedValue = (name) => {
    const el = form.querySelector(`input[name="${name}"]:checked`);
    return el ? el.value : '';
  };

  const syncSegments = () => {
    $$('.seg', form).forEach((label) => {
      const input = label.querySelector('input');
      label.classList.toggle('is-checked', Boolean(input && input.checked));
    });
  };

  const render = () => {
    const typeKey = checkedValue('tipo') || 'residencial';
    const serviceKey = service.value;
    const deadlineKey = checkedValue('prazo') || 'normal';
    const type = TYPES[typeKey] || TYPES.residencial;
    const svc = SERVICES[serviceKey] || SERVICES.higienizacao;
    const deadline = DEADLINES[deadlineKey] || DEADLINES.normal;
    const qtyValue = clamp(parseInt(qty.value, 10) || 1, 1, 24);
    const perUnit = type.base + svc.add;
    const subtotal = perUnit * qtyValue * deadline.factor;
    const min = Math.round((subtotal * 0.93) / 10) * 10;
    const max = Math.round((subtotal * 1.12) / 10) * 10;
    const hours = qtyValue * svc.hours;
    const hMin = Math.max(0.5, Math.round(hours * 0.85 * 2) / 2);
    const hMax = Math.max(hMin + 0.5, Math.round(hours * 1.25 * 2) / 2);
    const tempo = `${decimal.format(hMin)} h a ${decimal.format(hMax)} h`;

    sumMin.textContent = brl.format(min);
    sumMax.textContent = brl.format(max);
    sumTipo.textContent = type.label;
    sumQtd.textContent = `${qtyValue} ${qtyValue === 1 ? 'unidade' : 'unidades'}`;
    sumServico.textContent = svc.label;
    sumTempo.textContent = tempo;
    qty.value = String(qtyValue);

    if (status.classList.contains('is-strong')) {
      status.classList.remove('is-strong');
      status.textContent = 'Demonstração de portfólio. Nenhum pedido é enviado.';
    }
  };

  form.addEventListener('change', () => {
    syncSegments();
    render();
  });
  form.addEventListener('input', render);
  form.addEventListener('submit', (event) => event.preventDefault());

  $$('.seg', form).forEach((label) => {
    const input = label.querySelector('input');
    if (!input) return;
    input.addEventListener('change', syncSegments);
  });

  $$('.stepper-btn').forEach((button) => {
    button.addEventListener('click', () => {
      const step = parseInt(button.dataset.step, 10);
      qty.value = String(clamp((parseInt(qty.value, 10) || 1) + step, 1, 24));
      render();
    });
  });

  submit.addEventListener('click', () => {
    status.textContent = 'Demonstração de portfólio: nenhum pedido foi enviado. Este site é um conceito.';
    status.classList.add('is-strong');
  });

  syncSegments();
  render();
}

/* ---------- Orquestração de scroll ---------- */

function initScroll() {
  const hero = initHero();
  const thermal = initThermal();
  const act1 = $('#servicos');
  const act2 = $('#termica');
  let lastStage = -1;
  let lastThermal = -1;

  /* "Planos" aponta para um painel que só aparece no fim da experiência térmica. */
  $$('a[href="#planos"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const target = act2.offsetTop + (act2.offsetHeight - window.innerHeight) * 0.8;
      window.scrollTo({ top: target, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  });

  const frame = () => {
    const vh = window.innerHeight;
    const y = window.scrollY;

    const rect1 = act1.getBoundingClientRect();
    const total1 = act1.offsetHeight - vh;
    if (total1 > 0) {
      const p = clamp(-rect1.top / total1);
      const stage = hero.update(p);
      lastStage = stage;
      if (window.__climaScene) {
        const active = rect1.bottom > 0 && rect1.top < vh;
        window.__climaScene.update(p, active, lastStage);
      }
    }

    const rect2 = act2.getBoundingClientRect();
    const total2 = act2.offsetHeight - vh;
    if (total2 > 0) {
      const p = clamp(-rect2.top / total2);
      thermal.update(p);
      lastThermal = p;
    }

    requestAnimationFrame(frame);
  };

  requestAnimationFrame(frame);

  window.addEventListener('resize', () => {
    thermal.measure();
  });
}

/* ---------- Boot ---------- */

initHeader();
initSimulator();
initScroll();
bootScene();

function bootScene() {
  const canvas = $('#scene');
  if (!canvas) return;
  if (window.matchMedia('(prefers-reduced-data: reduce)').matches) {
    document.documentElement.classList.add('no-3d');
    return;
  }

  let timedOut = false;
  const timer = window.setTimeout(() => {
    timedOut = true;
    document.documentElement.classList.add('no-3d');
  }, 9000);

  (async () => {
    let THREE;
    let RoomEnvironment;
    let RoundedBoxGeometry;
    try {
      THREE = await import('three');
      ({ RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js'));
      ({ RoundedBoxGeometry } = await import('three/addons/geometries/RoundedBoxGeometry.js'));
    } catch (error) {
      console.warn('Three.js indisponível, usando fallback estático.', error);
      document.documentElement.classList.add('no-3d');
      window.clearTimeout(timer);
      return;
    }
    if (timedOut) return;
    try {
      window.__climaScene = buildScene(THREE, RoomEnvironment, RoundedBoxGeometry, canvas);
      document.documentElement.classList.remove('no-3d');
    } catch (error) {
      console.warn('WebGL indisponível, usando fallback estático.', error);
      document.documentElement.classList.add('no-3d');
    }
    window.clearTimeout(timer);
  })();
}

/* ---------- Cena 3D ---------- */

function buildScene(THREE, RoomEnvironment, RoundedBoxGeometry, canvas) {
  const wrap = canvas.parentElement;
  const css = getComputedStyle(document.documentElement);
  const TOKEN = {
    ice: css.getPropertyValue('--ice').trim() || '#38bdf8',
    iceSoft: css.getPropertyValue('--ice-soft').trim() || '#7dd3fc',
    copper: css.getPropertyValue('--copper').trim() || '#d97742',
    ink: css.getPropertyValue('--ink').trim() || '#e2e8f0',
    soft: css.getPropertyValue('--ink-soft').trim() || '#94a3b8',
    bg: css.getPropertyValue('--bg').trim() || '#080b10',
  };

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  scene.environmentIntensity = 0.75;
  room.dispose();
  pmrem.dispose();

  scene.add(new THREE.HemisphereLight(0x9fc7e8, 0x0a0d12, 1.15));

  const key = new THREE.DirectionalLight(0xffffff, 2.15);
  key.position.set(2.6, 3.4, 3.6);
  scene.add(key);

  const fill = new THREE.DirectionalLight(0x7dd3fc, 0.75);
  fill.position.set(-3.2, 0.6, 2.4);
  scene.add(fill);

  const rim = new THREE.DirectionalLight(0x38bdf8, 2.3);
  rim.position.set(-2.2, 1.4, -3.2);
  scene.add(rim);

  const warm = new THREE.DirectionalLight(0xd97742, 0.55);
  warm.position.set(3.2, -1.2, 1.2);
  scene.add(warm);

  const displayLight = new THREE.PointLight(0x38bdf8, 1.6, 1.6, 2);
  displayLight.position.set(0.58, 0.06, 0.42);
  scene.add(displayLight);

  /* ---------- materiais ---------- */

  const M = {
    shell: new THREE.MeshStandardMaterial({ color: 0x161d26, metalness: 0.55, roughness: 0.44 }),
    shellEdge: new THREE.MeshStandardMaterial({ color: 0x2a3442, metalness: 0.7, roughness: 0.3 }),
    panel: new THREE.MeshStandardMaterial({ color: 0x212a35, metalness: 0.5, roughness: 0.4 }),
    panelBack: new THREE.MeshStandardMaterial({ color: 0x0b1017, metalness: 0.2, roughness: 0.85 }),
    alu: new THREE.MeshStandardMaterial({ color: 0xc3cfdd, metalness: 0.85, roughness: 0.3 }),
    copper: new THREE.MeshStandardMaterial({ color: 0xb77245, metalness: 0.95, roughness: 0.26, emissive: 0xd97742, emissiveIntensity: 0.04 }),
    copperDark: new THREE.MeshStandardMaterial({ color: 0x8a4f2d, metalness: 0.9, roughness: 0.32 }),
    filter: new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      metalness: 0,
      roughness: 0.45,
      transparent: true,
      opacity: 0.24,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.12,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    filterFrame: new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.3, roughness: 0.4, emissive: 0x0e7490, emissiveIntensity: 0.2 }),
    turbine: new THREE.MeshStandardMaterial({ color: 0x93a1b1, metalness: 0.9, roughness: 0.26 }),
    pcb: new THREE.MeshStandardMaterial({ color: 0x0d211b, metalness: 0.15, roughness: 0.72, emissive: 0x38bdf8, emissiveIntensity: 0.02 }),
    chip: new THREE.MeshStandardMaterial({ color: 0x1d322a, metalness: 0.35, roughness: 0.5 }),
    led: new THREE.MeshBasicMaterial({ color: 0x7dd3fc, toneMapped: false }),
  };

  const root = new THREE.Group();
  root.rotation.y = -0.06;
  scene.add(root);

  const parts = [];
  const reg = (obj, ex = [0, 0, 0], rot = [0, 0, 0], delay = 0) => {
    parts.push({
      obj,
      base: obj.position.clone(),
      baseRot: obj.rotation.clone(),
      ex: new THREE.Vector3(ex[0], ex[1], ex[2]),
      rot: new THREE.Euler(rot[0], rot[1], rot[2]),
      delay,
    });
  };

  const box = (parent, w, h, d, mat, pos, rot) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    if (pos) mesh.position.set(pos[0], pos[1], pos[2]);
    if (rot) mesh.rotation.set(rot[0], rot[1], rot[2]);
    parent.add(mesh);
    return mesh;
  };

  const roundBox = (parent, w, h, d, r, mat, pos) => {
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat);
    if (pos) mesh.position.set(pos[0], pos[1], pos[2]);
    parent.add(mesh);
    return mesh;
  };

  const cylX = (parent, radius, length, mat, pos) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 14), mat);
    mesh.rotation.z = Math.PI / 2;
    mesh.position.set(pos[0], pos[1], pos[2]);
    parent.add(mesh);
    return mesh;
  };

  /* ---------- carcaça ---------- */

  const shell = roundBox(root, 1.9, 0.6, 0.34, 0.055, M.shell, [0, 0, -0.045]);
  box(root, 1.8, 0.48, 0.012, M.panelBack, [0, 0, 0.117]);
  box(root, 1.9, 0.014, 0.02, M.shellEdge, [0, -0.302, 0.115]);

  const panelPivot = new THREE.Group();
  panelPivot.position.set(0, 0.276, 0.142);
  root.add(panelPivot);
  const panel = roundBox(panelPivot, 1.85, 0.53, 0.034, 0.018, M.panel, [0, -0.262, 0]);
  box(panelPivot, 1.74, 0.006, 0.004, M.shellEdge, [0, -0.008, 0.0185]);
  reg(panelPivot, [0, 0, 0], [-1.24, 0, 0], 0);

  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.298, -0.215);
  root.add(lidPivot);
  roundBox(lidPivot, 1.9, 0.034, 0.34, 0.014, M.shell, [0, 0, 0.17]);
  reg(lidPivot, [0, 0, 0], [-0.92, 0, 0], 0);

  box(panelPivot, 1.62, 0.06, 0.012, M.panel, [0, 0.245, 0.019]);

  const louverPivot = new THREE.Group();
  louverPivot.position.set(0, -0.246, 0.145);
  root.add(louverPivot);
  for (let i = 0; i < 3; i += 1) {
    box(louverPivot, 1.56, 0.011, 0.05, M.shellEdge, [0, -i * 0.032, 0.012], [0.22, 0, 0]);
  }
  box(louverPivot, 1.6, 0.07, 0.018, M.panel, [0, -0.03, -0.004]);
  reg(louverPivot, [0, 0, 0], [-0.6, 0, 0], 0.02);

  /* ---------- display ---------- */

  const displayCanvas = document.createElement('canvas');
  displayCanvas.width = 512;
  displayCanvas.height = 200;
  const dctx = displayCanvas.getContext('2d');
  dctx.fillStyle = '#05090d';
  dctx.fillRect(0, 0, 512, 200);
  dctx.strokeStyle = 'rgba(56,189,248,.55)';
  dctx.lineWidth = 2;
  dctx.strokeRect(5, 5, 502, 190);
  dctx.fillStyle = TOKEN.iceSoft;
  dctx.font = '600 108px "JetBrains Mono", monospace';
  dctx.textAlign = 'right';
  dctx.textBaseline = 'middle';
  dctx.fillText('21', 398, 98);
  dctx.font = '500 54px "JetBrains Mono", monospace';
  dctx.fillStyle = TOKEN.ice;
  dctx.fillText('°C', 474, 80);
  dctx.font = '500 17px "JetBrains Mono", monospace';
  dctx.fillStyle = 'rgba(148,163,184,.85)';
  dctx.textAlign = 'left';
  dctx.fillText('INVERTER', 26, 170);
  dctx.textAlign = 'right';
  dctx.fillText('ECO', 486, 170);
  const displayTexture = new THREE.CanvasTexture(displayCanvas);
  displayTexture.colorSpace = THREE.SRGBColorSpace;
  displayTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();

  const display = new THREE.Mesh(
    new THREE.PlaneGeometry(0.39, 0.152),
    new THREE.MeshBasicMaterial({ map: displayTexture, toneMapped: false, transparent: false })
  );
  display.position.set(0.58, -0.012, 0.0205);
  panel.add(display);

  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = 256;
  glowCanvas.height = 128;
  const gctx = glowCanvas.getContext('2d');
  const glow = gctx.createRadialGradient(128, 64, 2, 128, 64, 120);
  glow.addColorStop(0, 'rgba(56,189,248,.55)');
  glow.addColorStop(0.45, 'rgba(56,189,248,.14)');
  glow.addColorStop(1, 'rgba(56,189,248,0)');
  gctx.fillStyle = glow;
  gctx.fillRect(0, 0, 256, 128);
  const glowTexture = new THREE.CanvasTexture(glowCanvas);
  glowTexture.colorSpace = THREE.SRGBColorSpace;
  const glowMat = new THREE.MeshBasicMaterial({
    map: glowTexture,
    transparent: true,
    opacity: 0.35,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  const displayGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.46), glowMat);
  displayGlow.position.set(0.58, -0.012, 0.0215);
  panel.add(displayGlow);

  const brandCanvas = document.createElement('canvas');
  brandCanvas.width = 512;
  brandCanvas.height = 64;
  const bctx = brandCanvas.getContext('2d');
  bctx.clearRect(0, 0, 512, 64);
  bctx.fillStyle = 'rgba(148,163,184,.8)';
  bctx.font = '500 22px "JetBrains Mono", monospace';
  bctx.textAlign = 'left';
  bctx.textBaseline = 'middle';
  bctx.fillText('CLIMA CERTO', 4, 32);
  bctx.fillStyle = 'rgba(56,189,248,.85)';
  bctx.fillRect(190, 26, 46, 2);
  bctx.fillStyle = 'rgba(100,116,139,.85)';
  bctx.font = '400 16px "JetBrains Mono", monospace';
  bctx.fillText('SPLIT INVERTER', 250, 33);
  const brandTexture = new THREE.CanvasTexture(brandCanvas);
  brandTexture.colorSpace = THREE.SRGBColorSpace;
  const brand = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.052),
    new THREE.MeshBasicMaterial({ map: brandTexture, transparent: true, toneMapped: false, opacity: 0.9 })
  );
  brand.position.set(-0.52, -0.014, 0.0205);
  panel.add(brand);

  /* ---------- filtros ---------- */

  const filterCanvas = document.createElement('canvas');
  filterCanvas.width = 128;
  filterCanvas.height = 128;
  const fctx = filterCanvas.getContext('2d');
  fctx.clearRect(0, 0, 128, 128);
  fctx.strokeStyle = 'rgba(125,211,252,.55)';
  fctx.lineWidth = 1;
  for (let i = 8; i < 128; i += 8) {
    fctx.beginPath();
    fctx.moveTo(i, 0);
    fctx.lineTo(i, 128);
    fctx.stroke();
    fctx.beginPath();
    fctx.moveTo(0, i);
    fctx.lineTo(128, i);
    fctx.stroke();
  }
  const filterTexture = new THREE.CanvasTexture(filterCanvas);
  filterTexture.colorSpace = THREE.SRGBColorSpace;
  filterTexture.wrapS = THREE.RepeatWrapping;
  filterTexture.wrapT = THREE.RepeatWrapping;
  filterTexture.repeat.set(3, 2);
  M.filter.map = filterTexture;

  const filters = new THREE.Group();
  filters.position.set(0, 0.045, 0.09);
  root.add(filters);

  const makeFilter = (x, sign) => {
    const g = new THREE.Group();
    g.position.set(x, 0, 0);
    const mesh = box(g, 0.66, 0.4, 0.012, M.filter, [0, 0, 0]);
    mesh.renderOrder = 2;
    box(g, 0.68, 0.018, 0.02, M.filterFrame, [0, 0.2, 0.002]);
    box(g, 0.68, 0.018, 0.02, M.filterFrame, [0, -0.2, 0.002]);
    box(g, 0.018, 0.4, 0.02, M.filterFrame, [-0.33, 0, 0.002]);
    box(g, 0.018, 0.4, 0.02, M.filterFrame, [0.33, 0, 0.002]);
    filters.add(g);
    reg(g, [sign * 0.16, -0.34, 0.48], [0.1, 0, 0], 0.08);
    return g;
  };
  makeFilter(-0.35, -1);
  makeFilter(0.35, 1);

  /* ---------- evaporador ---------- */

  const coil = new THREE.Group();
  coil.position.set(-0.16, -0.015, -0.01);
  root.add(coil);

  for (let i = 0; i < 13; i += 1) {
    box(coil, 0.006, 0.29, 0.24, M.alu, [-0.48 + i * 0.08, 0, 0]);
  }
  for (let i = 0; i < 5; i += 1) {
    cylX(coil, 0.0125, 1.06, M.copper, [0, -0.09 + i * 0.045, 0.048]);
  }
  for (let i = 0; i < 2; i += 1) {
    const bend = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.0125, 7, 14, Math.PI), M.copper);
    bend.rotation.y = Math.PI / 2;
    bend.position.set(0.535, -0.0675 + i * 0.09, 0.058);
    coil.add(bend);
  }
  const manifold = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.32, 12), M.copperDark);
  manifold.position.set(-0.545, 0, 0.06);
  coil.add(manifold);
  reg(coil, [-0.5, -0.2, 0.42], [0, 0, 0], 0.06);

  /* ---------- turbina ---------- */

  const turbineCarrier = new THREE.Group();
  turbineCarrier.position.set(0, -0.155, -0.02);
  root.add(turbineCarrier);
  const turbine = new THREE.Group();
  turbineCarrier.add(turbine);

  cylX(turbine, 0.021, 1.26, M.shellEdge, [0, 0, 0]);
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2;
    const blade = box(turbine, 1.2, 0.008, 0.078, M.turbine, [0, Math.cos(a) * 0.062, Math.sin(a) * 0.062]);
    blade.rotation.x = a;
  }
  for (const x of [-0.6, 0.6]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.007, 6, 22), M.shellEdge);
    ring.rotation.y = Math.PI / 2;
    ring.position.x = x;
    turbine.add(ring);
  }
  reg(turbineCarrier, [0, -0.25, 0.33], [0, 0, 0], 0.04);

  /* ---------- placa inverter ---------- */

  const pcb = new THREE.Group();
  pcb.position.set(0.6, 0.0, 0.04);
  root.add(pcb);
  box(pcb, 0.38, 0.3, 0.014, M.pcb, [0, 0, 0]);
  box(pcb, 0.1, 0.1, 0.02, M.chip, [-0.1, 0.07, 0.014]);
  box(pcb, 0.075, 0.065, 0.018, M.chip, [0.08, -0.09, 0.013]);
  box(pcb, 0.14, 0.04, 0.016, M.chip, [0.06, 0.08, 0.013]);
  const heatsink = new THREE.Group();
  heatsink.position.set(0.1, 0.0, 0.02);
  pcb.add(heatsink);
  for (let i = 0; i < 5; i += 1) {
    box(heatsink, 0.008, 0.13, 0.04, M.alu, [-0.026 + i * 0.013, 0, 0]);
  }
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 8), M.led);
  led.position.set(0.14, 0.12, 0.02);
  pcb.add(led);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.07, 12), M.copperDark);
  cap.rotation.z = Math.PI / 2;
  cap.position.set(-0.12, -0.09, 0.035);
  pcb.add(cap);

  const wireMatA = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.2, roughness: 0.5 });
  const wireMatB = new THREE.MeshStandardMaterial({ color: 0xd97742, metalness: 0.2, roughness: 0.5 });
  const wireCurve = (a, b, c) => new THREE.CatmullRomCurve3([
    new THREE.Vector3(a[0], a[1], a[2]),
    new THREE.Vector3(b[0], b[1], b[2]),
    new THREE.Vector3(c[0], c[1], c[2]),
  ]);
  const wire1 = new THREE.Mesh(new THREE.TubeGeometry(wireCurve([-0.16, 0.13, 0.02], [-0.25, 0.22, -0.02], [-0.42, 0.2, 0.05]), 10, 0.006, 4, false), wireMatA);
  pcb.add(wire1);
  const wire2 = new THREE.Mesh(new THREE.TubeGeometry(wireCurve([-0.14, 0.12, 0.0], [-0.2, 0.18, 0.03], [-0.38, 0.12, 0.05]), 10, 0.006, 4, false), wireMatB);
  pcb.add(wire2);
  reg(pcb, [0.48, 0.12, 0.44], [0, -0.38, 0], 0.1);

  /* ---------- instalação ---------- */

  const install = new THREE.Group();
  install.position.set(0, 0, -0.26);
  root.add(install);
  for (const x of [-0.72, 0.72]) {
    box(install, 0.055, 0.5, 0.02, M.shellEdge, [x, 0.02, -0.02]);
    box(install, 0.055, 0.02, 0.1, M.shellEdge, [x, -0.22, 0.04]);
  }
  const pipeA = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.62, 12), M.copper);
  pipeA.rotation.x = Math.PI / 2;
  pipeA.position.set(0.8, -0.1, -0.26);
  install.add(pipeA);
  const pipeB = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.62, 12), M.copperDark);
  pipeB.rotation.x = Math.PI / 2;
  pipeB.position.set(0.73, 0.02, -0.26);
  install.add(pipeB);
  const drainCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.78, -0.22, -0.22),
    new THREE.Vector3(-0.9, -0.3, -0.4),
    new THREE.Vector3(-0.95, -0.42, -0.62),
  ]);
  const drain = new THREE.Mesh(new THREE.TubeGeometry(drainCurve, 12, 0.018, 6, false), new THREE.MeshStandardMaterial({ color: 0xdfe8ef, metalness: 0.1, roughness: 0.65 }));
  install.add(drain);

  /* ---------- partículas de ar ---------- */

  const COUNT = 420;
  const positions = new Float32Array(COUNT * 3);
  const speeds = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i += 1) {
    positions[i * 3] = (Math.random() - 0.5) * 2.8;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 0.9;
    positions[i * 3 + 2] = 0.2 + Math.random() * 1.2;
    speeds[i] = 0.18 + Math.random() * 0.42;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0x7dd3fc,
    size: 0.012,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  root.add(particles);

  /* ---------- sombra de contato ---------- */

  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 128;
  const sctx = shadowCanvas.getContext('2d');
  const sgrad = sctx.createRadialGradient(128, 64, 4, 128, 64, 118);
  sgrad.addColorStop(0, 'rgba(0,0,0,.6)');
  sgrad.addColorStop(0.55, 'rgba(0,0,0,.22)');
  sgrad.addColorStop(1, 'rgba(0,0,0,0)');
  sctx.fillStyle = sgrad;
  sctx.fillRect(0, 0, 256, 128);
  const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
  const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTexture, transparent: true, opacity: 0.55, depthWrite: false });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.5), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0.05, -0.398, 0.1);
  root.add(shadow);

  /* ---------- câmera ---------- */

  const SHOTS = [
    { p: [1.12, 0.72, 4.55], t: [0, 0.01, 0] },
    { p: [0.9, 0.3, 2.9], t: [0.54, -0.01, 0.3] },
    { p: [-0.32, 0.52, 3.25], t: [0.0, 0.0, 0.24] },
    { p: [-1.38, 0.4, 3.55], t: [0.0, -0.02, 0.14] },
    { p: [1.3, 0.26, 3.15], t: [0.58, 0.0, 0.3] },
    { p: [0.14, 0.4, 4.35], t: [0, 0.02, 0.04] },
  ];

  const currentTarget = new THREE.Vector3();
  const desiredPos = new THREE.Vector3();
  const desiredTarget = new THREE.Vector3();
  let firstFrame = true;
  let stage = 0;
  let progress = 0;
  let activeScene = true;
  let spin = 0;
  let openAmount = 0;
  let closedDistance = [];
  let openDistance = [];
  const SIDE = ['left', 'right', 'left', 'right', 'left', 'right'];
  const safeBox = { l: 0, r: 1, t: 0, b: 1 };
  let wantX = 0;
  let wantY = 0;
  let viewX = 0;
  let viewY = 0;

  const layoutParts = (open) => {
    for (const part of parts) {
      const k = smoothstep(part.delay, 1, open);
      part.obj.position.copy(part.base).addScaledVector(part.ex, k);
      part.obj.rotation.set(
        part.baseRot.x + part.rot.x * k,
        part.baseRot.y + part.rot.y * k,
        part.baseRot.z + part.rot.z * k
      );
    }
  };

  /* A câmera é ajustada pela caixa real das peças: fechada e 100% aberta.
     A distância interpola com a abertura, garantindo margem em 1440 e 375. */
  const boxCorners = (min, max) => {
    const corners = [];
    for (const x of [min.x, max.x]) {
      for (const y of [min.y, max.y]) {
        for (const z of [min.z, max.z]) corners.push(new THREE.Vector3(x, y, z));
      }
    }
    return corners;
  };

  const measureBox = (open) => {
    layoutParts(open);
    root.updateMatrixWorld(true);
    const box = new THREE.Box3();
    for (const child of root.children) {
      if (child !== particles && child !== shadow) box.expandByObject(child);
    }
    return box;
  };

  const CLOSED_BOX = measureBox(0);
  const CLOSED_CORNERS = boxCorners(CLOSED_BOX.min, CLOSED_BOX.max);
  const OPEN_BOX = measureBox(1);
  const OPEN_CORNERS = boxCorners(OPEN_BOX.min, OPEN_BOX.max);
  layoutParts(0);

  const shotTarget = (index) => {
    const shot = SHOTS[clamp(index, 0, 5)];
    return new THREE.Vector3(shot.t[0], shot.t[1], shot.t[2]);
  };

  /* O card ocupa um dos lados; o aparelho é centralizado na área livre.
     A margem é medida em NDC separadamente por eixo (o split é largo). */
  const fitDistance = (index, corners, marginX, marginY) => {
    const shot = SHOTS[clamp(index, 0, 5)];
    const target = shotTarget(index);
    const dir = new THREE.Vector3(shot.p[0], shot.p[1], shot.p[2]).sub(target).normalize();
    let distance = new THREE.Vector3(shot.p[0], shot.p[1], shot.p[2]).distanceTo(target);
    for (let guard = 0; guard < 80; guard += 1) {
      camera.position.copy(target).addScaledVector(dir, distance);
      camera.lookAt(target);
      camera.updateMatrixWorld(true);
      let maxX = 0;
      let maxY = 0;
      for (const corner of corners) {
        const ndc = corner.clone().project(camera);
        maxX = Math.max(maxX, Math.abs(ndc.x));
        maxY = Math.max(maxY, Math.abs(ndc.y));
      }
      if (maxX <= marginX && maxY <= marginY) break;
      distance *= 1.045;
    }
    return distance;
  };

  /* Área livre da interface: o aparelho é enquadrado só nela.
     Desktop reserva o card (um lado) e o rodapé; mobile reserva o topo e a faixa do callout. */
  const readSafe = () => {
    const w = Math.max(1, wrap.clientWidth);
    const h = Math.max(1, wrap.clientHeight);
    if (w > 980) {
      const gutter = Math.max(20, Math.min(w * 0.05, 72));
      const card = Math.min(340, w * 0.26);
      const gap = 46;
      const top = 92;
      const bottom = h - 84;
      if (SIDE[clamp(stage, 0, 5)] === 'left') {
        safeBox.l = gutter + card + gap;
        safeBox.r = w - gutter;
      } else {
        safeBox.l = gutter;
        safeBox.r = w - gutter - card - gap;
      }
      safeBox.t = top;
      safeBox.b = bottom;
    } else {
      safeBox.l = 14;
      safeBox.r = w - 14;
      safeBox.t = 92;
      safeBox.b = h - Math.min(238, h * 0.3);
    }
    wantX = -((safeBox.l + safeBox.r) / 2 - w / 2);
    wantY = -((safeBox.t + safeBox.b) / 2 - h / 2);
  };

  const measureShots = () => {
    readSafe();
    const w = Math.max(1, wrap.clientWidth);
    const h = Math.max(1, wrap.clientHeight);
    const marginX = (safeBox.r - safeBox.l) / w;
    const marginY = (safeBox.b - safeBox.t) / h;
    camera.clearViewOffset();
    closedDistance = [];
    openDistance = [];
    for (let i = 0; i < SHOTS.length; i += 1) {
      closedDistance[i] = fitDistance(i, CLOSED_CORNERS, marginX, marginY);
      openDistance[i] = fitDistance(i, OPEN_CORNERS, marginX, marginY);
    }
  };

  const applyCamera = (index, immediate, open = openAmount) => {
    const shotIndex = clamp(index, 0, 5);
    const shot = SHOTS[shotIndex];
    const target = shotTarget(shotIndex);
    const dir = new THREE.Vector3(shot.p[0], shot.p[1], shot.p[2]).sub(target).normalize();
    const from = closedDistance[shotIndex] || 4;
    const to = openDistance[shotIndex] || 4;
    const distance = from + (to - from) * clamp(open, 0, 1);
    desiredPos.copy(target).addScaledVector(dir, distance);
    desiredTarget.copy(target);
    if (immediate) {
      camera.position.copy(desiredPos);
      currentTarget.copy(desiredTarget);
      camera.lookAt(currentTarget);
      camera.updateMatrixWorld(true);
    }
  };

  const applyView = (dt) => {
    if (reduceMotion) {
      viewX = wantX;
      viewY = wantY;
    } else {
      const k = 1 - Math.exp(-dt * 4.5);
      viewX += (wantX - viewX) * k;
      viewY += (wantY - viewY) * k;
    }
    const w = Math.max(1, wrap.clientWidth);
    const h = Math.max(1, wrap.clientHeight);
    camera.setViewOffset(w, h, viewX, viewY, w, h);
  };

  const resize = () => {
    const w = Math.max(1, wrap.clientWidth);
    const h = Math.max(1, wrap.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    measureShots();
    viewX = wantX;
    viewY = wantY;
    applyView(0);
    applyCamera(stage, true);
  };

  const ro = new ResizeObserver(resize);
  ro.observe(wrap);
  resize();

  const clock = new THREE.Clock();

  const render = () => {
    requestAnimationFrame(render);
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!activeScene || document.hidden) return;

    const open = smoothstep(0.07, 0.42, progress) * (1 - smoothstep(0.93, 1, progress));
    openAmount = open;
    layoutParts(open);

    applyCamera(stage, false, open);
    const damp = reduceMotion ? 1 : 1 - Math.exp(-dt * 4.2);
    camera.position.lerp(desiredPos, damp);
    currentTarget.lerp(desiredTarget, damp);
    camera.lookAt(currentTarget);
    applyView(dt);

    if (!reduceMotion) {
      root.position.y = Math.sin(clock.elapsedTime * 0.5) * 0.008;
      root.rotation.y = -0.06 + Math.sin(clock.elapsedTime * 0.22) * 0.018;
      spin += dt * (stage === 2 ? 5.2 : stage === 3 ? 7.4 : stage >= 4 ? 3.2 : 0.8);
      turbine.rotation.x = spin;
      const pos = particleGeo.attributes.position.array;
      for (let i = 0; i < COUNT; i += 1) {
        pos[i * 3 + 2] -= speeds[i] * dt;
        pos[i * 3 + 1] += Math.sin(clock.elapsedTime * 0.6 + i) * 0.00035;
        if (pos[i * 3 + 2] < 0.15) {
          pos[i * 3 + 2] = 1.4;
          pos[i * 3] = (Math.random() - 0.5) * 2.8;
        }
      }
      particleGeo.attributes.position.needsUpdate = true;
    }

    const particleTarget = stage === 2 ? 0.55 : stage === 5 ? 0.3 : stage >= 1 ? 0.22 : 0.12;
    particleMat.opacity += (particleTarget - particleMat.opacity) * 0.05;
    particles.visible = open > 0.02 || stage >= 1;

    M.copper.emissiveIntensity = stage === 3 ? 0.5 : 0.06;
    M.filter.emissiveIntensity = stage === 2 ? 0.55 : 0.12;
    M.pcb.emissiveIntensity = stage === 4 ? 0.32 : 0.02;
    glowMat.opacity = stage === 1 ? 0.7 : stage === 5 ? 0.45 : 0.26;
    displayLight.intensity = stage === 1 || stage === 5 ? 2.1 : 1.2;

    renderer.render(scene, camera);
    if (firstFrame) {
      firstFrame = false;
      canvas.classList.add('is-ready');
    }
  };

  render();

  return {
    update(nextProgress, active, nextStage) {
      progress = nextProgress;
      if (typeof nextStage === 'number' && nextStage !== stage) {
        stage = nextStage;
        readSafe();
      }
      activeScene = active;
    },
    dispose() {
      ro.disconnect();
      renderer.dispose();
    },
  };
}

