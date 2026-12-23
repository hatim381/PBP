import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { EventKind, SeasonEvent } from "@/lib/season";

const FONT = '"Sofia Sans Extra Condensed Variable", "Arial Narrow", sans-serif';
const COLORS = {
  sky: 0xe9edf0,
  chalk: 0xf6f5f2,
  ink: 0x1a2233,
  volet: 0x17479e,
  bois: 0x75503a,
  boisDark: 0x533625,
  brique: 0xc22f3a,
  thuya: 0x2f4a2c,
  portail: 0x2c7d6d,
  beton: 0xb4b1aa,
  cloture: 0x7d4a3f,
  miqaat: 0x1f6b4a,
};

export type SceneHandle = {
  select?: (id: string) => void;
  showMiqaats?: (on: boolean) => void;
  zoom: (factor: number) => void;
  reset: () => void;
  replay?: () => void;
  dispose: () => void;
};

/* ---------- Matières ---------- */

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return { c, g: c.getContext("2d")! };
}

/** Générateur reproductible : le décor est identique à chaque visite. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

function gravelTexture() {
  const { c, g } = canvas(512, 512);
  const r = rng(11);
  g.fillStyle = "#a89f91";
  g.fillRect(0, 0, 512, 512);
  const tones = ["#877e70", "#c9c2b4", "#978d7e", "#6d6558", "#ddd7cb", "#a48a70"];
  for (let i = 0; i < 7000; i += 1) {
    g.fillStyle = tones[Math.floor(r() * tones.length)]!;
    g.globalAlpha = 0.35 + r() * 0.5;
    const s = 1.5 + r() ** 3 * 9;
    g.beginPath();
    g.ellipse(r() * 512, r() * 512, s / 2, s / 2.8, r() * 3, 0, Math.PI * 2);
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function grooveTexture() {
  const { c, g } = canvas(512, 256);
  g.fillStyle = "#808080";
  g.fillRect(0, 0, 512, 256);
  g.strokeStyle = "#000";
  g.lineWidth = 3;
  for (let i = 0; i < 4; i += 1) {
    for (let k = 0; k < 5; k += 1) {
      g.beginPath();
      g.ellipse(64 + i * 128, 128, 60 - k * 9, 120 - k * 14, 0, 0, Math.PI * 2);
      g.stroke();
    }
  }
  return new THREE.CanvasTexture(c);
}

function textSprite(text: string, opts: { color: string; height: number; px?: number }) {
  const px = opts.px ?? 128;
  const probe = canvas(8, 8).g;
  probe.font = `800 ${px}px ${FONT}`;
  const w = Math.ceil(probe.measureText(text).width + px * 0.25);
  const { c, g } = canvas(w, Math.ceil(px * 1.15));
  g.font = `800 ${px}px ${FONT}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = opts.color;
  g.fillText(text, w / 2, c.height * 0.54);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthTest: false, toneMapped: false }));
  s.scale.set((opts.height * c.width) / c.height, opts.height, 1);
  s.renderOrder = 10;
  return s;
}

/* ---------- Base commune : rendu, lumière, boucle ---------- */

/** Regroupe les pièces fixes par matière : quelques tracés au lieu de plusieurs centaines. */
function bake(group: THREE.Group) {
  group.updateMatrixWorld(true);
  const sets = new Map<
    string,
    { mat: THREE.Material; cast: boolean; receive: boolean; geos: THREE.BufferGeometry[] }
  >();
  const out = new THREE.Group();
  group.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    if ((o as THREE.InstancedMesh).isInstancedMesh) {
      const c = m.clone();
      m.matrixWorld.decompose(c.position, c.quaternion, c.scale);
      out.add(c);
      return;
    }
    const mat = m.material as THREE.Material;
    const key = `${mat.uuid}${m.castShadow}${m.receiveShadow}`;
    const set = sets.get(key) ?? { mat, cast: m.castShadow, receive: m.receiveShadow, geos: [] };
    const geo = m.geometry.clone();
    set.geos.push(geo.applyMatrix4(m.matrixWorld));
    m.geometry.dispose();
    sets.set(key, set);
  });
  for (const s of sets.values()) {
    const mesh = new THREE.Mesh(mergeGeometries(s.geos), s.mat);
    mesh.castShadow = s.cast;
    mesh.receiveShadow = s.receive;
    out.add(mesh);
  }
  return out;
}

const isPhone = () => matchMedia("(pointer: coarse)").matches || window.innerWidth < 700;

function createStage(host: HTMLElement, opts: { wheelZoom: boolean }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isPhone() ? 1.6 : 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98;
  host.appendChild(renderer.domElement);
  const el = renderer.domElement;
  el.style.display = "block";
  el.setAttribute("aria-hidden", "true");

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(COLORS.sky);
  scene.fog = new THREE.Fog(COLORS.sky, 70, 130);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.42;

  const sun = new THREE.DirectionalLight(0xfff1dc, 2.9);
  sun.position.set(-18, 30, 16);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(isPhone() ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 28, bottom: -28, near: 5, far: 90 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);

  const camera = new THREE.PerspectiveCamera(34, 1, 0.5, 220);
  const controls = new OrbitControls(camera, el);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.enableZoom = opts.wheelZoom;
  controls.minPolarAngle = 0.35;
  controls.maxPolarAngle = 1.32;
  controls.rotateSpeed = 0.55;
  // Au doigt, le geste vertical continue de faire défiler la page.
  el.style.touchAction = opts.wheelZoom ? "none" : "pan-y";

  const ticks = new Set<(dt: number, t: number) => boolean | void>();
  let raf = 0;
  let last = 0;
  let idle = 0;
  let visible = true;
  let movedBefore = false;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  // `raf` reste non nul pendant la boucle : controls.update() émet « change », qui
  // appelle wake(). Remis à zéro trop tôt, chaque image en programmerait deux.
  const loop = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    let busy = controls.update();
    let moved = false;
    for (const f of ticks) if (f(dt, now / 1000)) moved = true;
    // Les ombres ne changent que si un objet bouge, pas quand on tourne autour.
    if (moved || movedBefore) renderer.shadowMap.needsUpdate = true;
    movedBefore = moved;
    busy ||= moved;
    renderer.render(scene, camera);
    idle = busy ? 0 : idle + 1;
    raf = visible && idle < 20 ? requestAnimationFrame(loop) : 0;
  };
  /** Relance le rendu ; la boucle s'arrête seule quand plus rien ne bouge. */
  const wake = () => {
    idle = 0;
    if (!raf && visible) {
      last = performance.now();
      raf = requestAnimationFrame(loop);
    }
  };
  // Contexte graphique repris par le téléphone : on redessine au retour.
  el.addEventListener("webglcontextlost", (e) => e.preventDefault());
  el.addEventListener("webglcontextrestored", () => wake());
  controls.addEventListener("change", wake);
  controls.addEventListener("start", wake);

  let onResize: (aspect: number) => void = () => {};
  let size = "";
  const resize = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h || size === `${w}x${h}`) return;
    size = `${w}x${h}`;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    onResize(w / h);
    camera.updateProjectionMatrix();
    wake();
  };
  const ro = new ResizeObserver(resize);
  const io = new IntersectionObserver(([e]) => {
    visible = !!e?.isIntersecting;
    if (visible) wake();
  });
  io.observe(host);

  return {
    renderer,
    scene,
    camera,
    controls,
    el,
    ticks,
    wake,
    sun,
    start(cb: (aspect: number) => void) {
      onResize = cb;
      resize();
      ro.observe(host);
    },
    zoom(factor: number) {
      const off = camera.position.clone().sub(controls.target);
      off.setLength(THREE.MathUtils.clamp(off.length() * factor, controls.minDistance, controls.maxDistance));
      camera.position.copy(controls.target).add(off);
      wake();
    },
    dispose() {
      visible = false;
      cancelAnimationFrame(raf);
      raf = -1;
      ro.disconnect();
      io.disconnect();
      controls.dispose();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
        for (const mat of [m.material].flat()) {
          if (!mat) continue;
          (mat as THREE.MeshStandardMaterial).map?.dispose();
          mat.dispose();
        }
      });
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      el.remove();
    },
  };
}
type Stage = ReturnType<typeof createStage>;

const box = (w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  return m;
};
const std = (color: number, roughness = 0.85, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });

/* ---------- Décor : le lieu, d'après photos ---------- */

function buildSite(gx: number, gz: number) {
  const site = new THREE.Group();
  const gravel = gravelTexture();
  gravel.repeat.set(gx / 5, gz / 5);
  const ground = box(
    gx * 2,
    0.6,
    gz * 2,
    new THREE.MeshStandardMaterial({ map: gravel, bumpMap: gravel, bumpScale: 1.2, roughness: 1 }),
    0,
    -0.3,
    0,
  );
  ground.castShadow = false;
  site.add(ground);
  // Socle de la maquette
  site.add(box(gx * 2 + 1.4, 1.1, gz * 2 + 1.4, std(COLORS.boisDark, 0.6), 0, -1.16, 0));

  // Allée goudronnée et portail vert, à droite
  const road = box(5, 0.05, gz * 2, std(0x6b6d70, 0.95), gx - 2.5, 0.01, 0);
  site.add(road);

  // Clôture : lattes brun-rouge entre poteaux de béton
  const slat = std(COLORS.cloture, 0.9);
  const post = std(COLORS.beton, 0.95);
  const fence = (x1: number, z1: number, x2: number, z2: number) => {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const g = new THREE.Group();
    const n = Math.floor(len / 0.42);
    const slats = new THREE.InstancedMesh(new THREE.BoxGeometry(0.24, 1.25, 0.07), slat, n);
    const m = new THREE.Matrix4();
    for (let i = 0; i < n; i += 1) slats.setMatrixAt(i, m.makeTranslation(-len / 2 + 0.21 + i * 0.42, 0.95, 0));
    slats.castShadow = true;
    g.add(
      slats,
      box(len, 0.09, 0.12, slat, 0, 0.6, 0),
      box(len, 0.09, 0.12, slat, 0, 1.32, 0),
      box(len, 0.3, 0.2, post, 0, 0.15, 0),
    );
    const k = Math.round(len / 4);
    for (let i = 0; i <= k; i += 1) g.add(box(0.3, 1.8, 0.3, post, -len / 2 + (len * i) / k, 0.9, 0));
    g.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
    g.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
    site.add(g);
  };
  const back = -gz + 0.5;
  fence(-gx + 0.5, back, gx - 5.2, back);
  fence(gx - 0.5, back, gx - 0.5, gz - 0.6);
  const gate = std(COLORS.portail, 0.5, 0.2);
  for (let i = 0; i < 11; i += 1) site.add(box(0.09, 1.5, 0.09, gate, gx - 4.8 + i * 0.4, 0.95, back));
  site.add(box(4.3, 0.12, 0.12, gate, gx - 2.8, 0.25, back), box(4.3, 0.12, 0.12, gate, gx - 2.8, 1.65, back));

  // Thuyas derrière la clôture
  const r = rng(29);
  const leaf = [std(COLORS.thuya, 1), std(0x3a5834, 1), std(0x27402a, 1)];
  const tree = (x: number, z: number, h: number) => {
    const geo = new THREE.SphereGeometry(1, 14, 18);
    const p = geo.attributes.position!;
    for (let i = 0; i < p.count; i += 1) {
      const y = p.getY(i);
      const k = (1 - (y + 1) * 0.36) * (0.9 + r() * 0.22);
      p.setXYZ(i, p.getX(i) * k, y, p.getZ(i) * k);
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, leaf[Math.floor(r() * 3)]!);
    m.scale.set(h * 0.27, h / 2, h * 0.27);
    m.position.set(x, h / 2, z);
    m.castShadow = true;
    site.add(m);
  };
  for (const [x, h] of [
    [-0.86, 7],
    [-0.74, 8.6],
    [-0.62, 8],
    [-0.5, 9],
    [-0.38, 7.6],
    [0.52, 6.2],
    [0.6, 7],
  ] as const)
    tree(x * gx, back + 1.7 + r() * 0.5 - 0.3 + (x > 0 ? 0.1 : 0), h * 0.72);

  // Bâtiment crème à volets bleus et hangar
  const wall = std(0xe6dcc3, 0.9);
  const shutter = std(COLORS.volet, 0.6);
  const glass = std(0x54616c, 0.2, 0.3);
  const b = new THREE.Group();
  b.add(box(6.4, 4.3, 3, wall, 0, 2.15, 0), box(6.8, 0.2, 3.4, std(0x8b8d8e), 0, 4.4, 0));
  for (const x of [-1.6, 1.6]) {
    b.add(box(1, 1, 0.08, glass, x, 3, 1.52));
    for (const s of [-1, 1]) b.add(box(0.5, 1.12, 0.1, shutter, x + s * 0.8, 3, 1.55));
  }
  b.add(box(1.1, 1.9, 0.1, shutter, 0, 0.95, 1.54));
  b.add(box(9, 2.7, 3, std(0xc9c9c5, 0.8), 7.7, 1.35, 0), box(9.2, 0.16, 3.5, std(0x9aa0a3, 0.5, 0.3), 7.7, 2.78, 0));
  b.position.set(-gx * 0.06, 0, back + 2);
  b.scale.setScalar(0.82);
  site.add(b);

  // Lampadaires, bancs
  const metal = std(0x3f6f8c, 0.4, 0.6);
  for (const [x, z] of [
    [-gx + 1.2, back + 1.2],
    [gx - 6, back + 1.4],
    [gx - 5.8, gz - 1.4],
  ] as const) {
    site.add(box(0.14, 6, 0.14, metal, x, 3, z), box(1.3, 0.12, 0.3, metal, x + (x < 0 ? 0.6 : -0.6), 6, z));
  }
  const wood = std(0x8a6244, 0.8);
  for (const z of [-gz * 0.3, gz * 0.25]) {
    site.add(
      box(0.7, 0.1, 2.6, wood, gx - 6.1, 0.6, z),
      box(0.5, 0.55, 0.16, post, gx - 6.1, 0.28, z - 0.9),
      box(0.5, 0.55, 0.16, post, gx - 6.1, 0.28, z + 0.9),
    );
  }
  return site;
}

function buildLanes(count: number, len: number, width: number) {
  const g = new THREE.Group();
  const top = std(0x8a6147, 0.75);
  for (let i = 0; i <= count; i += 1) {
    const z = (i - count / 2) * width;
    // Une poutre par tronçon : le joint entre deux madriers reste visible.
    const n = 4;
    for (let k = 0; k < n; k += 1)
      g.add(box(len / n - 0.05, 0.34, 0.3, top, -len / 2 + (len / n) * (k + 0.5), 0.17, z));
  }
  for (const x of [-len / 2, len / 2]) g.add(box(0.3, 0.34, count * width + 0.3, top, x, 0.17, 0));
  return g;
}

function bouleMaterial(kind: EventKind, groove: THREE.Texture) {
  if (kind === "concours")
    return new THREE.MeshStandardMaterial({
      color: 0x6f7783,
      metalness: 0.8,
      roughness: 0.36,
      bumpMap: groove,
      bumpScale: 0.7,
      envMapIntensity: 1.7,
    });
  if (kind === "ligue")
    return new THREE.MeshStandardMaterial({
      color: 0x1d55bd,
      metalness: 0.55,
      roughness: 0.25,
      bumpMap: groove,
      bumpScale: 0.5,
    });
  if (kind === "entrainement")
    return new THREE.MeshStandardMaterial({ color: 0xf4f2ec, metalness: 0.05, roughness: 0.4 });
  return new THREE.MeshStandardMaterial({ color: 0x9a6a48, metalness: 0.1, roughness: 0.42 });
}

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const ease = (t: number) => 1 - (1 - t) ** 3;

/* ---------- Calendrier : une piste par mois ---------- */

const RADIUS: Record<EventKind, number> = {
  concours: 0.88,
  ligue: 0.7,
  entrainement: 0.6,
  club: 0.7,
  ozoir: 0.7,
  miqaat: 0,
};

export async function mountCalendar(
  host: HTMLElement,
  opts: {
    months: { ym: string; label: string }[];
    events: SeasonEvent[];
    nextId: string | null;
    selectedId: string;
    today: string;
    onSelect: (id: string) => void;
    onHover: (id: string | null, x: number, y: number) => void;
  },
): Promise<SceneHandle> {
  await document.fonts.load(`800 64px ${FONT}`).catch(() => undefined);
  const stage: Stage = createStage(host, { wheelZoom: false });
  const { scene, camera, controls, el } = stage;
  const LEN = 31;
  const W = 3.1;
  const n = opts.months.length;
  const site = bake(buildSite(LEN / 2 + 9, (n * W) / 2 + 5.5));
  site.position.set(1.4, 0, -1.6);
  scene.add(site, bake(buildLanes(n, LEN, W)));

  const laneZ = (i: number) => (i - (n - 1) / 2) * W;
  opts.months.forEach((m, i) => {
    const s = textSprite(m.label, { color: "#1a2233", height: 1.75 });
    s.center.set(0.5, 0.5);
    s.position.set(-LEN / 2 - 3, 0.6, laneZ(i));
    s.userData.month = true;
    scene.add(s);
  });

  const groove = grooveTexture();
  const sphere = new THREE.SphereGeometry(1, 28, 20);
  type Item = {
    id: string;
    mesh: THREE.Object3D;
    home: THREE.Vector3;
    r: number;
    t0: number;
    hop: number;
    lift: number;
    miqaat: boolean;
  };
  const items: Item[] = [];
  const hits: THREE.Mesh[] = [];
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const counters = new Map<number, number>();
  const stoneMat = new THREE.MeshStandardMaterial({ color: COLORS.miqaat, roughness: 0.35, metalness: 0.15 });
  const stoneGeo = new THREE.CylinderGeometry(0.46, 0.52, 0.42, 8);

  for (const e of opts.events) {
    const lane = opts.months.findIndex((m) => m.ym === e.date.slice(0, 7));
    if (lane < 0) continue;
    const from = Number(e.date.slice(8));
    const to = e.end ? Number(e.end.slice(8)) : from;
    const past = (e.end ?? e.date) < opts.today;
    for (let day = from; day <= to; day += 1) {
      const x = day - 0.5 - LEN / 2;
      const group = new THREE.Group();
      let r: number;
      let home: THREE.Vector3;
      if (e.kind === "miqaat") {
        r = 0.5;
        const stone = new THREE.Mesh(stoneGeo, stoneMat);
        stone.castShadow = stone.receiveShadow = true;
        stone.rotation.y = Math.PI / 8;
        const label = textSprite(String(day), { color: "#f3dfa6", height: 0.62 });
        label.position.y = 0.22;
        label.userData.num = true;
        group.add(stone, label);
        home = new THREE.Vector3(x, 0.21, laneZ(lane) - W / 2 + 0.72);
      } else {
        r = e.end ? 0.46 : RADIUS[e.kind];
        const ball = new THREE.Mesh(sphere, bouleMaterial(e.kind, groove));
        ball.scale.setScalar(r);
        ball.rotation.set(day, day * 2, 0);
        ball.castShadow = true;
        const label = textSprite(String(day), {
          color: e.kind === "entrainement" ? "#1a2233" : "#ffffff",
          height: r * 1.25,
        });
        label.userData.num = true;
        group.add(ball, label);
        const k = counters.get(lane) ?? 0;
        counters.set(lane, k + 1);
        home = new THREE.Vector3(x, r, laneZ(lane) + (e.end ? 0.45 : k % 2 ? 0.72 : 0.2));
      }
      if (past)
        group.traverse((o) => {
          const mat = (o as THREE.Mesh).material as THREE.Material | undefined;
          if (mat) {
            mat.transparent = true;
            mat.opacity = 0.45;
          }
        });
      group.position.copy(home);
      const hit = new THREE.Mesh(new THREE.SphereGeometry(Math.max(r * 1.25, 0.6), 8, 6), hitMat);
      hit.userData.id = e.id;
      group.add(hit);
      hits.push(hit);
      scene.add(group);
      items.push({ id: e.id, mesh: group, home, r, t0: 0, hop: 0, lift: 0, miqaat: e.kind === "miqaat" });
    }
  }

  // Cochonnet à côté du prochain concours
  const next = items.find((i) => i.id === opts.nextId);
  const jack = new THREE.Mesh(sphere, new THREE.MeshStandardMaterial({ color: COLORS.brique, roughness: 0.35 }));
  jack.scale.setScalar(0.33);
  jack.castShadow = true;
  if (next) jack.position.set(next.home.x + 1.35, 0.33, next.home.z + 0.5);
  jack.visible = !!next;
  scene.add(jack);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1, 1.17, 48),
    new THREE.MeshBasicMaterial({ color: COLORS.volet, toneMapped: false }),
  );
  ring.rotation.x = -Math.PI / 2;
  scene.add(ring);

  /* Cadrage : pistes en largeur sur grand écran, en profondeur sur téléphone. */
  let portrait = false;
  const frame = (aspect: number) => {
    portrait = aspect < 1.05;
    const v = THREE.MathUtils.degToRad(camera.fov) / 2;
    const h = Math.atan(Math.tan(v) * aspect);
    const spanW = portrait ? n * W + 2.5 : LEN + 9.5;
    const spanD = portrait ? LEN + 8 : n * W + 5;
    const el2 = portrait ? 0.98 : 0.72;
    const dist = Math.max(spanW / 2 / Math.tan(h) + (portrait ? 11 : 6), (spanD * Math.sin(el2)) / 2 / Math.tan(v) + 9);
    const target = portrait ? new THREE.Vector3(-1.5, 0, 0) : new THREE.Vector3(-1.6, 0, -0.7);
    controls.target.copy(target);
    controls.minDistance = dist * 0.42;
    controls.maxDistance = dist * 1.15;
    if (portrait) camera.position.set(target.x - Math.cos(el2) * dist, Math.sin(el2) * dist, 0.01);
    else camera.position.set(target.x - dist * 0.1, Math.sin(el2) * dist, target.z + Math.cos(el2) * dist);
    const az = Math.atan2(camera.position.x - target.x, camera.position.z - target.z);
    controls.minAzimuthAngle = az - 0.75;
    controls.maxAzimuthAngle = az + 0.75;
    for (const o of scene.children)
      if (o.userData.month) {
        o.position.x = portrait ? -LEN / 2 - 1.6 : -LEN / 2 - 3;
        const k = portrait ? 0.62 : 1;
        const base = (o.userData.base ??= (o as THREE.Sprite).scale.clone()) as THREE.Vector3;
        o.scale.set(base.x * k, base.y * k, 1);
      }
    // Au téléphone, les chiffres sont agrandis par rapport aux boules.
    for (const it of items)
      for (const o of it.mesh.children)
        if (o.userData.num) {
          const base = (o.userData.base ??= o.scale.clone()) as THREE.Vector3;
          o.scale.copy(base).multiplyScalar(portrait ? 1.35 : 1);
        }
    controls.update();
  };
  stage.start(frame);

  /* Entrée : les boules sont lancées depuis le bout de la piste. */
  let clock = 0;
  const order = items.filter((i) => !i.miqaat).sort((a, b) => a.home.z - b.home.z || a.home.x - b.home.x);
  const throwIn = () => {
    clock = 0;
    order.forEach((it, i) => {
      it.t0 = 0.15 + i * 0.055;
    });
  };
  if (reducedMotion()) clock = 99;
  else throwIn();

  let selected = opts.selectedId;
  let hovered: string | null = null;
  const FLIGHT = 0.95;

  stage.ticks.add((dt) => {
    clock += dt;
    let busy = false;
    for (const it of items) {
      const p = it.mesh.position;
      const t = (clock - it.t0) / FLIGHT;
      if (!it.miqaat && t < 1 && clock < 90) {
        busy = true;
        const k = THREE.MathUtils.clamp(t, 0, 1);
        const e = ease(k);
        p.x = THREE.MathUtils.lerp(-LEN / 2 - 7, it.home.x, e);
        p.z = it.home.z;
        const air = Math.max(0, 1 - k / 0.62);
        p.y =
          it.home.y +
          Math.sin(Math.PI * Math.min(k / 0.62, 1)) * 5 * (air > 0 ? 1 : 0) +
          (k > 0.62 ? Math.abs(Math.sin((k - 0.62) * 14)) * 0.45 * (1 - k) : 0);
        it.mesh.visible = t > 0;
        it.mesh.children[0]!.rotation.z = -e * 14;
        continue;
      }
      if (!it.miqaat) it.mesh.visible = true;
      const goal = it.id === hovered ? 0.45 : 0;
      if (Math.abs(goal - it.lift) > 0.002) {
        it.lift += (goal - it.lift) * Math.min(1, dt * 14);
        busy = true;
      }
      if (it.hop > 0) {
        it.hop = Math.max(0, it.hop - dt * 1.7);
        busy = true;
      }
      p.set(it.home.x, it.home.y + it.lift + Math.sin(Math.PI * (1 - it.hop)) * (it.hop > 0 ? 2.3 : 0), it.home.z);
      if (it.hop > 0 && !it.miqaat) it.mesh.children[0]!.rotation.x += dt * 9;
    }
    const cur = items.find((i) => i.id === selected);
    ring.visible = !!cur && cur.mesh.visible;
    if (cur) {
      const group = items.filter((i) => i.id === selected);
      const mid = (group[0]!.home.x + group[group.length - 1]!.home.x) / 2;
      ring.position.set(mid, 0.04, cur.home.z);
      const s = group.length > 1 ? 1.1 : cur.r + 0.22;
      ring.scale.set(group.length > 1 ? s * 2.4 : s, s, 1);
    }
    return busy;
  });

  const select = (id: string) => {
    selected = id;
    if (!reducedMotion()) for (const it of items) if (it.id === id) it.hop = 1;
    stage.wake();
  };

  /* Pointeur : survol, clic (sans confondre avec une rotation). */
  const ray = new THREE.Raycaster();
  const ptr = new THREE.Vector2();
  const pick = (ev: PointerEvent) => {
    const b = el.getBoundingClientRect();
    ptr.set(((ev.clientX - b.left) / b.width) * 2 - 1, -((ev.clientY - b.top) / b.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const hit = ray.intersectObjects(hits, false).find((h) => h.object.parent?.visible);
    return {
      id: (hit?.object.userData.id as string | undefined) ?? null,
      x: ev.clientX - b.left,
      y: ev.clientY - b.top,
    };
  };
  let down: [number, number] | null = null;
  const onMove = (ev: PointerEvent) => {
    if (ev.pointerType === "touch" || ev.buttons) return;
    const h = pick(ev);
    if (h.id !== hovered) {
      hovered = h.id;
      stage.wake();
    }
    el.style.cursor = h.id ? "pointer" : "grab";
    opts.onHover(h.id, h.x, h.y);
  };
  const onLeave = () => {
    hovered = null;
    opts.onHover(null, 0, 0);
    stage.wake();
  };
  const onDown = (ev: PointerEvent) => {
    down = [ev.clientX, ev.clientY];
    opts.onHover(null, 0, 0);
  };
  const onUp = (ev: PointerEvent) => {
    if (down && Math.hypot(ev.clientX - down[0], ev.clientY - down[1]) < 7) {
      const h = pick(ev);
      if (h.id) opts.onSelect(h.id);
    }
    down = null;
  };
  el.addEventListener("pointermove", onMove);
  el.addEventListener("pointerleave", onLeave);
  el.addEventListener("pointerdown", onDown);
  el.addEventListener("pointerup", onUp);

  return {
    select,
    showMiqaats(on) {
      for (const it of items) if (it.miqaat) it.mesh.visible = on;
      stage.renderer.shadowMap.needsUpdate = true;
      stage.wake();
    },
    zoom: stage.zoom,
    reset() {
      frame(camera.aspect);
      stage.wake();
    },
    replay() {
      if (!reducedMotion()) {
        throwIn();
        stage.wake();
      }
    },
    dispose: stage.dispose,
  };
}

/* ---------- Maquette : on tourne autour, et on lance ---------- */

export async function mountTerrain(
  host: HTMLElement,
  opts: { onThrow: (r: { left: number; last: number | null; best: number | null }) => void },
): Promise<SceneHandle> {
  const stage = createStage(host, { wheelZoom: false });
  const { scene, camera, controls, el, wake } = stage;
  const LANES = 8;
  const LEN = 15;
  const W = 4;
  const site = bake(buildSite((LANES * W) / 2 + 8, LEN / 2 + 6));
  site.position.set(2, 0, -1.5);
  const lanes = bake(buildLanes(LANES, LEN, W));
  lanes.rotation.y = Math.PI / 2;
  scene.add(site, lanes);
  const groove = grooveTexture();
  const sphere = new THREE.SphereGeometry(1, 36, 24);

  // Boules grossies pour rester lisibles à cette distance.
  const R = 0.34;
  const RJ = 0.17;
  type Body = { m: THREE.Mesh; v: THREE.Vector3; r: number; mass: number; drag: number; air: boolean };
  const bodies: Body[] = [];
  const add = (mat: THREE.Material, r: number, mass: number): Body => {
    const m = new THREE.Mesh(sphere, mat);
    m.scale.setScalar(r);
    m.castShadow = true;
    scene.add(m);
    const b = { m, v: new THREE.Vector3(), r, mass, drag: 4, air: false };
    bodies.push(b);
    return b;
  };
  const steel = bouleMaterial("concours", groove);
  // Parties en cours sur d'autres pistes, pour le décor
  const deco = rng(77);
  for (const lane of [0, 2, 5, 7]) {
    const cx = (lane - 3.5) * W;
    for (let i = 0; i < 6; i += 1) {
      const b = add(i % 2 ? steel : bouleMaterial("ligue", groove), R * 0.85, 1);
      b.m.position.set(cx + (deco() - 0.5) * 2.6, b.r, -3 + (deco() - 0.5) * 3.4);
    }
    const j = add(std(COLORS.brique, 0.35), RJ, 0.1);
    j.m.position.set(cx, RJ, -3);
  }
  const decoCount = bodies.length;

  // Piste de lancer : la quatrième
  const LX = -0.5 * W;
  const start = new THREE.Vector3(LX, 1.1, LEN / 2 - 1.2);
  const circle = new THREE.Mesh(
    new THREE.RingGeometry(0.5, 0.6, 40),
    new THREE.MeshBasicMaterial({ color: COLORS.brique, toneMapped: false }),
  );
  circle.rotation.x = -Math.PI / 2;
  circle.position.set(LX, 0.04, start.z);
  const aim = new THREE.Mesh(
    new THREE.RingGeometry(0.42, 0.52, 40),
    new THREE.MeshBasicMaterial({ color: COLORS.volet, toneMapped: false }),
  );
  aim.rotation.x = -Math.PI / 2;
  aim.visible = false;
  scene.add(circle, aim);
  let jack = add(std(COLORS.brique, 0.35), RJ, 0.12);
  let left = 6;
  let best: number | null = null;

  const newRound = () => {
    stage.renderer.shadowMap.needsUpdate = true;
    for (const b of bodies.splice(decoCount)) scene.remove(b.m);
    jack = add(std(COLORS.brique, 0.35), RJ, 0.12);
    jack.m.position.set(LX + (Math.random() - 0.5) * 1.6, RJ, start.z - 7 - Math.random() * 3);
    left = 6;
    best = null;
    opts.onThrow({ left, last: null, best });
    wake();
  };

  let pending = false;
  const throwAt = (p: THREE.Vector3) => {
    if (!left || pending) return;
    left -= 1;
    pending = true;
    const b = add(steel, R, 1);
    b.m.position.copy(start);
    const spread = 0.045 * start.distanceTo(p);
    const goal = new THREE.Vector3(
      p.x + (Math.random() - 0.5) * spread * 2,
      0,
      p.z + (Math.random() - 0.5) * spread * 3,
    );
    const dir = goal.clone().sub(start).setY(0);
    const dist = dir.length();
    dir.normalize();
    const roll = Math.min(1.6, dist * 0.22);
    const T = 0.95;
    const speed = (dist - roll) / T;
    b.v.copy(dir).multiplyScalar(speed);
    b.v.y = (R - start.y + 0.5 * 9.81 * T * T) / T;
    b.drag = (speed * 0.42) ** 2 / (2 * roll);
    b.air = true;
    wake();
  };

  const inLane = (b: Body) => {
    const p = b.m.position;
    const minX = LX - W / 2 + 0.15 + b.r;
    const maxX = LX + W / 2 - 0.15 - b.r;
    const minZ = -LEN / 2 + 0.15 + b.r;
    if (p.x < minX) {
      p.x = minX;
      b.v.x = Math.abs(b.v.x) * 0.4;
    }
    if (p.x > maxX) {
      p.x = maxX;
      b.v.x = -Math.abs(b.v.x) * 0.4;
    }
    if (p.z < minZ) {
      p.z = minZ;
      b.v.z = Math.abs(b.v.z) * 0.4;
    }
  };
  const axis = new THREE.Vector3();
  stage.ticks.add((dt) => {
    let busy = false;
    const live = bodies.slice(decoCount);
    const steps = Math.max(3, Math.ceil(dt / 0.008));
    for (let s = 0; s < steps; s += 1) {
      const h = dt / steps;
      for (const b of live) {
        if (b.air) {
          b.v.y -= 9.81 * h;
          b.m.position.addScaledVector(b.v, h);
          if (b.m.position.y <= b.r && b.v.y < 0) {
            b.m.position.y = b.r;
            b.v.set(b.v.x * 0.42, 0, b.v.z * 0.42);
            b.air = false;
          }
        } else {
          const sp = b.v.length();
          if (sp > 0) {
            b.v.multiplyScalar(Math.max(0, sp - b.drag * h) / sp);
            b.m.position.addScaledVector(b.v, h);
            inLane(b);
          }
        }
        const sp = Math.hypot(b.v.x, b.v.z);
        if (sp > 0.001) {
          busy = true;
          axis.set(b.v.z, 0, -b.v.x).normalize();
          b.m.rotateOnWorldAxis(axis, (sp * h) / b.r);
        }
      }
      for (let i = 0; i < live.length; i += 1)
        for (let j = i + 1; j < live.length; j += 1) {
          const a = live[i]!;
          const c = live[j]!;
          const d = c.m.position.clone().sub(a.m.position);
          const gap = d.length();
          if (!gap || gap >= a.r + c.r) continue;
          d.divideScalar(gap);
          const over = a.r + c.r - gap;
          const tot = a.mass + c.mass;
          a.m.position.addScaledVector(d, (-over * c.mass) / tot).setY(a.air ? a.m.position.y : a.r);
          c.m.position.addScaledVector(d, (over * a.mass) / tot).setY(c.air ? c.m.position.y : c.r);
          const rel = a.v.clone().sub(c.v).dot(d);
          if (rel > 0) {
            const imp = (1.7 * rel) / (1 / a.mass + 1 / c.mass);
            a.v.addScaledVector(d, -imp / a.mass);
            c.v.addScaledVector(d, imp / c.mass);
            if (!a.air) a.v.y = 0;
            if (!c.air) c.v.y = 0;
          }
        }
    }
    if (pending && !busy) {
      pending = false;
      const last = live[live.length - 1]!;
      const flat = (b: Body) =>
        Math.max(0, Math.hypot(b.m.position.x - jack.m.position.x, b.m.position.z - jack.m.position.z) - b.r - RJ);
      best = Math.min(...live.filter((b) => b !== jack).map(flat));
      opts.onThrow({ left, last: flat(last), best });
    }
    return busy;
  });

  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const ray = new THREE.Raycaster();
  const ptr = new THREE.Vector2();
  const point = new THREE.Vector3();
  const ground = (ev: PointerEvent) => {
    const r = el.getBoundingClientRect();
    ptr.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    if (!ray.ray.intersectPlane(plane, point)) return null;
    const ok = Math.abs(point.x - LX) < W / 2 - 0.3 && point.z > -LEN / 2 + 0.5 && point.z < start.z - 2;
    return ok ? point : null;
  };
  let down: [number, number] | null = null;
  const onMove = (ev: PointerEvent) => {
    if (ev.buttons || ev.pointerType === "touch") return;
    const p = ground(ev);
    aim.visible = !!p && left > 0;
    if (p) aim.position.set(p.x, 0.05, p.z);
    el.style.cursor = p && left ? "crosshair" : "grab";
    wake();
  };
  const onDown = (ev: PointerEvent) => {
    down = [ev.clientX, ev.clientY];
  };
  const onUp = (ev: PointerEvent) => {
    if (down && Math.hypot(ev.clientX - down[0], ev.clientY - down[1]) < 7) {
      const p = ground(ev);
      if (p) throwAt(p.clone());
    }
    down = null;
  };
  el.addEventListener("pointermove", onMove);
  el.addEventListener("pointerdown", onDown);
  el.addEventListener("pointerup", onUp);

  const frame = (aspect: number) => {
    const v = THREE.MathUtils.degToRad(camera.fov) / 2;
    const h = Math.atan(Math.tan(v) * aspect);
    const portrait = aspect < 1.05;
    const span = portrait ? 15 : 41;
    const dist = span / 2 / Math.tan(h) + (portrait ? 8 : 4);
    controls.target.set(portrait ? LX : 0.5, 0, portrait ? 0 : -1);
    controls.minDistance = dist * 0.35;
    controls.maxDistance = dist * 1.7;
    const e = portrait ? 0.6 : 0.46;
    camera.position.set(
      controls.target.x - (portrait ? 0 : dist * 0.28),
      Math.sin(e) * dist,
      controls.target.z + Math.cos(e) * dist,
    );
    controls.update();
  };
  stage.start(frame);
  newRound();

  return {
    zoom: stage.zoom,
    reset() {
      frame(camera.aspect);
      wake();
    },
    replay: newRound,
    dispose: stage.dispose,
  };
}
