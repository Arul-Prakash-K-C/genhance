import {
  AmbientLight, Color, CylinderGeometry, DirectionalLight, Group, LatheGeometry, MathUtils, Mesh, MeshPhysicalMaterial, NeutralToneMapping,
  PCFShadowMap, PerspectiveCamera, PMREMGenerator, Raycaster, Scene, SphereGeometry, Vector2, Vector3, WebGLRenderer
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { beadsOf, digitsOf, tap, valueOf } from './soroban.js';

// rod spacing, bead height, slide distance, first bead from the divider
const GAP = 1.25, BEAD = 0.56, REST = 0.52, FIRST = 0.38;
const TOP = FIRST + REST + BEAD / 2 + 0.03, BOTTOM = -(FIRST + 3 * BEAD + REST + BEAD / 2 + 0.03);
const MIDDLE = (TOP + BOTTOM) / 2;

function beadGeometry() {
  const profile = [[0.1, -0.27], [0.2, -0.27], [0.27, -0.24], [0.53, -0.045], [0.56, 0], [0.53, 0.045], [0.27, 0.24], [0.2, 0.27], [0.1, 0.27]];
  return new LatheGeometry(profile.map(([x, y]) => new Vector2(x, y)), 56);
}

/** A soroban with sliding beads. Place it with pose(); hear taps with onChange(value). */
export class Abacus3D {
  constructor(canvas, { rods = 5, value = 0, colours = {}, onChange = () => {} } = {}) {
    this.canvas = canvas;
    this.rods = rods;
    this.onChange = onChange;
    this.digits = digitsOf(value, rods);
    this.still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.target = { x: 0, y: 0, width: 0.8, height: 0.8, rx: 0, ry: 0, ghost: 0 };
    this.now = null;
    this.pointer = { x: 0, y: 0 };
    this.seen = true;

    const r = this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    r.toneMapping = NeutralToneMapping;
    r.shadowMap.enabled = true;
    r.shadowMap.type = PCFShadowMap;
    this.scene = new Scene();
    this.camera = new PerspectiveCamera(28, 1, 0.1, 60);
    this.camera.position.z = 16;
    const pmrem = new PMREMGenerator(r);
    this.env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    this.scene.environment = this.env;
    this.scene.environmentIntensity = 0.42;
    const key = new DirectionalLight('#fff4e8', 1.9);
    key.position.set(-5, 8, 9);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.radius = 5;
    key.shadow.normalBias = 0.03;
    Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 });
    const rim = new DirectionalLight('#7fb0ff', 1.6);
    rim.position.set(7, -3, -4);
    this.scene.add(key, rim, new AmbientLight('#ffffff', 0.12));

    this.build();
    this.paint(colours);
    this.dry();
    this.ray = new Raycaster();
    this.listen();
    this.resize();
  }

  build() {
    this.group = new Group();
    this.body = new Group(); // centred on its own middle, so it turns around it
    this.body.position.y = -MIDDLE;
    this.group.add(this.body);
    this.scene.add(this.group);
    const mat = (color, extra) => new MeshPhysicalMaterial({ color: new Color(color), roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.25, transparent: true, ...extra });
    const frame = mat('#0b2545', { roughness: 0.5, clearcoat: 0.25 }), rod = mat('#fff1e8'), dot = mat('#fff1e8');
    const orange = mat('#e55300', { roughness: 0.3 }), gold = mat('#f79a00', { roughness: 0.3 });
    this.solid = [frame, rod, dot];
    this.beadMats = [orange, gold];
    this.inks = { frame: [frame, new Color()], bead: [orange, new Color()], mark: [gold, new Color()] };
    const add = (geo, m, x, y, z = 0) => {
      const o = new Mesh(geo, m);
      o.position.set(x, y, z);
      o.castShadow = o.receiveShadow = true;
      this.body.add(o);
      return o;
    };
    const w = this.rods * GAP + 0.3, t = 0.34, h = TOP - BOTTOM;
    this.size = { w: w + 2 * t, h: h + 2 * t };
    for (const y of [TOP + t / 2, BOTTOM - t / 2]) add(new RoundedBoxGeometry(w + 2 * t, t, 1.05, 4, 0.12), frame, 0, y);
    for (const s of [-1, 1]) add(new RoundedBoxGeometry(t, h + 2 * t, 1.05, 4, 0.12), frame, (s * (w + t)) / 2, MIDDLE);
    add(new RoundedBoxGeometry(w + 0.1, 0.17, 0.8, 3, 0.05), frame, 0, 0);
    const stick = new CylinderGeometry(0.075, 0.075, h + 0.1, 16), ball = new SphereGeometry(0.06, 16, 12), bead = beadGeometry();
    this.beads = [];
    for (let i = 0; i < this.rods; i++) {
      const x = (i - (this.rods - 1) / 2) * GAP;
      add(stick, rod, x, MIDDLE);
      if ((this.rods - 1 - i) % 3 === 0) add(ball, dot, x, 0, 0.4);
      for (const id of ['upper', 0, 1, 2, 3]) {
        const o = add(bead, id === 'upper' && i === this.rods - 1 ? gold : orange, x, 0);
        o.userData = { rod: i, id, v: 0 };
        o.position.y = this.home(o);
        this.beads.push(o);
      }
    }
  }

  /** New colours for the frame, the beads and the marked bead. They change over smoothly. */
  paint({ frame = '#0b2545', bead = '#e55300', mark = '#f79a00' }) {
    for (const [k, c] of Object.entries({ frame, bead, mark })) this.inks[k][1].set(c);
    this.wake();
  }

  /** Jump straight to the new colours. */
  dry() { for (const [m, c] of Object.values(this.inks)) m.color.copy(c); }

  home({ userData: { rod, id } }) {
    const { upper, lower } = beadsOf(this.digits[rod]);
    if (id === 'upper') return FIRST + (upper ? 0 : REST);
    return -(FIRST + id * BEAD + (id < lower ? 0 : REST));
  }

  get value() { return valueOf(this.digits); }

  set(value) {
    this.digits = digitsOf(value, this.rods);
    this.wake();
  }

  /** x, y: place in the view, -0.5 to 0.5. width, height: most of the view it may fill. ghost: 1 = only a memory of the beads. */
  pose(p) {
    Object.assign(this.target, p);
    this.wake();
  }

  /** Horizontal place of every rod, in pixels from the left of the canvas. */
  rodPixels() {
    this.group.updateWorldMatrix(true, true);
    return this.digits.map((_, i) => {
      const p = new Vector3((i - (this.rods - 1) / 2) * GAP, BOTTOM, 0).applyMatrix4(this.body.matrixWorld).project(this.camera);
      return ((p.x + 1) / 2) * this.canvas.clientWidth;
    });
  }

  listen() {
    const c = this.canvas;
    this.stop = new AbortController();
    const on = (type, fn) => c.addEventListener(type, fn, { signal: this.stop.signal });
    const hit = (e) => {
      if (this.target.ghost > 0.5) return null;
      const b = c.getBoundingClientRect();
      this.ray.setFromCamera(new Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2), this.camera);
      return this.ray.intersectObjects(this.beads, false)[0]?.object;
    };
    let down = null;
    on('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, bead: hit(e) }; });
    on('pointercancel', () => { down = null; });
    on('pointerup', (e) => {
      if (down?.bead && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 40) this.tap(down.bead.userData);
      down = null;
    });
    on('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      c.style.cursor = hit(e) ? 'pointer' : '';
      const b = c.getBoundingClientRect();
      this.pointer = { x: (e.clientX - b.left) / b.width - 0.5, y: (e.clientY - b.top) / b.height - 0.5 };
      this.wake();
    });
    this.sizer = new ResizeObserver(() => this.resize());
    this.sizer.observe(c);
    this.viewer = new IntersectionObserver(([e]) => {
      this.seen = e.isIntersecting;
      this.wake();
    });
    this.viewer.observe(c);
  }

  tap({ rod, id }) {
    this.digits[rod] = tap(this.digits[rod], id);
    this.wake();
    this.onChange(this.value);
  }

  resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.wake();
  }

  /** Draws only while something moves. */
  wake() {
    if (this.frame || !this.seen || this.dead) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame((t) => this.tick(t));
  }

  tick(t) {
    const real = Math.max((t - this.last) / 1000, 1 / 240), dt = Math.min(real, 1 / 30);
    this.last = t;
    let moving = false;
    // beads: a stiff spring, so they land with a small knock
    const turns = Math.min(8, Math.ceil(real / dt)); // slow device: more small steps in one frame
    for (const b of this.beads) {
      const u = b.userData, to = this.home(b), gap = to - b.position.y;
      if (this.still || (Math.abs(gap) < 0.0005 && Math.abs(u.v) < 0.005)) {
        b.position.y = to;
        u.v = 0;
        continue;
      }
      for (let k = 0; k < 2 * turns; k++) {
        u.v += (((to - b.position.y) * 620 - u.v * 36) * dt) / 2;
        b.position.y += (u.v * dt) / 2;
      }
      moving = true;
    }
    // the whole abacus eases to its pose
    const want = { ...this.target, px: this.still ? 0 : this.pointer.x, py: this.still ? 0 : this.pointer.y };
    const ease = this.still || !this.now ? 1 : 1 - Math.exp(-Math.min(real, 0.3) * 6);
    this.now ??= { ...want };
    for (const k in want) {
      const d = want[k] - this.now[k];
      this.now[k] += d * ease;
      if (Math.abs(d) > 0.0008) moving = true;
    }
    for (const [m, c] of Object.values(this.inks)) {
      if (Math.abs(m.color.r - c.r) + Math.abs(m.color.g - c.g) + Math.abs(m.color.b - c.b) < 0.004) { m.color.copy(c); continue; }
      m.color.lerp(c, ease);
      moving = true;
    }
    const n = this.now, vh = 2 * Math.tan(MathUtils.degToRad(this.camera.fov / 2)) * this.camera.position.z, vw = vh * this.camera.aspect;
    this.group.scale.setScalar(Math.min((vw * n.width) / this.size.w, (vh * n.height) / this.size.h));
    this.group.position.set(n.x * vw, n.y * vh, 0);
    this.group.rotation.set(n.rx + n.py * 0.12, n.ry + n.px * 0.2, 0);
    for (const m of [...this.solid, ...this.beadMats]) {
      m.opacity = 1 - n.ghost * (this.solid.includes(m) ? 0.93 : 0.62);
      m.depthWrite = n.ghost < 0.5;
    }
    this.renderer.render(this.scene, this.camera);
    this.onFrame?.();
    this.frame = 0;
    if (moving && this.seen && !this.dead) this.frame = requestAnimationFrame((q) => this.tick(q));
  }

  destroy() {
    this.dead = true;
    cancelAnimationFrame(this.frame);
    this.stop.abort();
    this.sizer.disconnect();
    this.viewer.disconnect();
    this.scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
    this.env.dispose();
    this.renderer.dispose();
  }
}
