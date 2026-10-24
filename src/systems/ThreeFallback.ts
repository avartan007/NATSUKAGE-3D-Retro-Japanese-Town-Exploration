// Lightweight offline fallback for Three.js r128 so the game runs cleanly even
// in offline environments (such as headless VM testing where CDN scripts cannot be fetched).
// In a normal browser with internet access, CDN Three.js r128 is already loaded on window.THREE.

export function ensureThreeAvailable(): void {
  const win = window as unknown as Record<string, any>;
  if (win.THREE && win.THREE.WebGLRenderer && win.THREE.Scene) {
    return;
  }

  class Vector2 {
    public x: number;
    public y: number;
    constructor(x = 0, y = 0) {
      this.x = x;
      this.y = y;
    }
    set(x: number, y: number) {
      this.x = x;
      this.y = y;
      return this;
    }
  }

  class Vector3 {
    public x: number;
    public y: number;
    public z: number;
    constructor(x = 0, y = 0, z = 0) {
      this.x = x;
      this.y = y;
      this.z = z;
    }
    set(x: number, y: number, z: number) {
      this.x = x;
      this.y = y;
      this.z = z;
      return this;
    }
    copy(v: Vector3) {
      this.x = v.x;
      this.y = v.y;
      this.z = v.z;
      return this;
    }
    clone() {
      return new Vector3(this.x, this.y, this.z);
    }
    add(v: Vector3) {
      this.x += v.x;
      this.y += v.y;
      this.z += v.z;
      return this;
    }
    sub(v: Vector3) {
      this.x -= v.x;
      this.y -= v.y;
      this.z -= v.z;
      return this;
    }
    multiplyScalar(s: number) {
      this.x *= s;
      this.y *= s;
      this.z *= s;
      return this;
    }
    lerp(v: Vector3, alpha: number) {
      this.x += (v.x - this.x) * alpha;
      this.y += (v.y - this.y) * alpha;
      this.z += (v.z - this.z) * alpha;
      return this;
    }
    distanceTo(v: Vector3) {
      const dx = this.x - v.x;
      const dy = this.y - v.y;
      const dz = this.z - v.z;
      return Math.sqrt(dx * dx + dy * dy + dz * dz);
    }
    length() {
      return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z);
    }
    normalize() {
      const len = this.length() || 1;
      this.x /= len;
      this.y /= len;
      this.z /= len;
      return this;
    }
  }

  class Color {
    public r = 1;
    public g = 1;
    public b = 1;
    private hexStr = '#ffffff';
    constructor(c?: number | string | Color) {
      if (c !== undefined) this.set(c);
    }
    set(c: number | string | Color) {
      if (c instanceof Color) {
        this.r = c.r;
        this.g = c.g;
        this.b = c.b;
        this.hexStr = c.hexStr;
      } else if (typeof c === 'number') {
        this.r = ((c >> 16) & 255) / 255;
        this.g = ((c >> 8) & 255) / 255;
        this.b = (c & 255) / 255;
        this.hexStr = '#' + (c & 0xffffff).toString(16).padStart(6, '0');
      } else if (typeof c === 'string') {
        this.hexStr = c;
        const clean = c.replace('#', '');
        const num = parseInt(clean, 16);
        if (!Number.isNaN(num)) {
          this.r = ((num >> 16) & 255) / 255;
          this.g = ((num >> 8) & 255) / 255;
          this.b = (num & 255) / 255;
        }
      }
      return this;
    }
    setHex(hex: number) {
      return this.set(hex);
    }
    getHex(): number {
      return ((Math.round(this.r * 255) & 255) << 16) | ((Math.round(this.g * 255) & 255) << 8) | (Math.round(this.b * 255) & 255);
    }
    copy(c: Color) {
      return this.set(c);
    }
    lerp(target: Color, alpha: number) {
      this.r += (target.r - this.r) * alpha;
      this.g += (target.g - this.g) * alpha;
      this.b += (target.b - this.b) * alpha;
      const ri = Math.round(Math.max(0, Math.min(1, this.r)) * 255);
      const gi = Math.round(Math.max(0, Math.min(1, this.g)) * 255);
      const bi = Math.round(Math.max(0, Math.min(1, this.b)) * 255);
      this.hexStr =
        '#' +
        ri.toString(16).padStart(2, '0') +
        gi.toString(16).padStart(2, '0') +
        bi.toString(16).padStart(2, '0');
      return this;
    }
    getStyle() {
      return this.hexStr;
    }
  }

  class Object3D {
    public position = new Vector3();
    public rotation = new Vector3();
    public scale = new Vector3(1, 1, 1);
    public children: Object3D[] = [];
    public parent: Object3D | null = null;
    public visible = true;
    public castShadow = false;
    public receiveShadow = false;
    public userData: Record<string, any> = {};
    public name = '';
    add(...objs: Object3D[]) {
      for (const o of objs) {
        if (!o) continue;
        o.parent = this;
        this.children.push(o);
      }
      return this;
    }
    remove(...objs: Object3D[]) {
      for (const o of objs) {
        const idx = this.children.indexOf(o);
        if (idx >= 0) {
          this.children.splice(idx, 1);
          o.parent = null;
        }
      }
      return this;
    }
    lookAt(_x: number | Vector3, _y?: number, _z?: number) {}
    traverse(cb: (obj: Object3D) => void) {
      cb(this);
      for (const ch of this.children) {
        ch.traverse(cb);
      }
    }
  }

  class Group extends Object3D {}
  class Scene extends Object3D {
    public background: Color | null = new Color(0x1a2238);
    public fog: any = null;
  }

  class FogExp2 {
    public color: Color;
    public density: number;
    constructor(color: number | string, density = 0.015) {
      this.color = new Color(color);
      this.density = density;
    }
  }

  class PerspectiveCamera extends Object3D {
    public fov: number;
    public aspect: number;
    public near: number;
    public far: number;
    public target = new Vector3();
    constructor(fov = 55, aspect = 1.5, near = 0.1, far = 300) {
      super();
      this.fov = fov;
      this.aspect = aspect;
      this.near = near;
      this.far = far;
    }
    updateProjectionMatrix() {}
    lookAt(x: number | Vector3, y = 0, z = 0) {
      if (x instanceof Vector3) {
        this.target.copy(x);
      } else {
        this.target.set(x, y, z);
      }
    }
  }

  class BufferGeometry {
    public attributes: Record<string, any> = {};
    public parameters: Record<string, any> = {};
    setAttribute(name: string, attr: any) {
      this.attributes[name] = attr;
      return this;
    }
    setFromPoints(_pts: Vector3[]) {
      return this;
    }
    dispose() {}
  }

  class Float32BufferAttribute {
    public array: Float32Array;
    public itemSize: number;
    constructor(array: number[] | Float32Array, itemSize: number) {
      this.array = array instanceof Float32Array ? array : new Float32Array(array);
      this.itemSize = itemSize;
    }
  }

  class BoxGeometry extends BufferGeometry {
    constructor(width = 1, height = 1, depth = 1) {
      super();
      this.parameters = { width, height, depth };
    }
  }
  class PlaneGeometry extends BufferGeometry {
    constructor(width = 1, height = 1, _ws = 1, _hs = 1) {
      super();
      this.parameters = { width, height };
    }
  }
  class CylinderGeometry extends BufferGeometry {
    constructor(rt = 1, rb = 1, height = 1, _seg = 8) {
      super();
      this.parameters = { rt, rb, height };
    }
  }
  class SphereGeometry extends BufferGeometry {
    constructor(radius = 1, _ws = 8, _hs = 8) {
      super();
      this.parameters = { radius };
    }
  }
  class ConeGeometry extends BufferGeometry {
    constructor(radius = 1, height = 1, _seg = 8) {
      super();
      this.parameters = { radius, height };
    }
  }
  class RingGeometry extends BufferGeometry {
    constructor(inner = 0.5, outer = 1, _seg = 16) {
      super();
      this.parameters = { inner, outer };
    }
  }

  class Material {
    public color = new Color(0xffffff);
    public emissive = new Color(0x000000);
    public emissiveIntensity = 0;
    public map: any = null;
    public opacity = 1;
    public transparent = false;
    public roughness = 0.7;
    public metalness = 0.1;
    public side = 0;
    public depthWrite = true;
    public size = 1;
    constructor(params: Record<string, any> = {}) {
      Object.assign(this, params);
      if (params.color !== undefined) this.color = new Color(params.color);
      if (params.emissive !== undefined) this.emissive = new Color(params.emissive);
    }
    dispose() {}
  }

  class MeshStandardMaterial extends Material {}
  class MeshBasicMaterial extends Material {}
  class MeshLambertMaterial extends Material {}
  class SpriteMaterial extends Material {}
  class PointsMaterial extends Material {}
  class LineBasicMaterial extends Material {}

  class Mesh extends Object3D {
    public geometry: BufferGeometry;
    public material: Material;
    constructor(geometry = new BufferGeometry(), material = new Material()) {
      super();
      this.geometry = geometry;
      this.material = material;
    }
  }

  class Sprite extends Object3D {
    public material: SpriteMaterial;
    public center = new Vector2(0.5, 0.5);
    constructor(material = new SpriteMaterial()) {
      super();
      this.material = material;
    }
  }

  class Points extends Object3D {
    public geometry: BufferGeometry;
    public material: PointsMaterial;
    constructor(geometry = new BufferGeometry(), material = new PointsMaterial()) {
      super();
      this.geometry = geometry;
      this.material = material;
    }
  }

  class Line extends Object3D {
    public geometry: BufferGeometry;
    public material: LineBasicMaterial;
    constructor(geometry = new BufferGeometry(), material = new LineBasicMaterial()) {
      super();
      this.geometry = geometry;
      this.material = material;
    }
  }

  class Light extends Object3D {
    public color: Color;
    public groundColor: Color;
    public intensity: number;
    public shadow: any = {
      mapSize: new Vector2(1024, 1024),
      camera: { near: 0.5, far: 150, left: -60, right: 60, top: 60, bottom: -60 }
    };
    public target = new Object3D();
    constructor(color: number | string = 0xffffff, intensity = 1) {
      super();
      this.color = new Color(color);
      this.groundColor = new Color(0x222233);
      this.intensity = intensity;
    }
  }

  class AmbientLight extends Light {}
  class HemisphereLight extends Light {
    constructor(sky: number | string = 0xffffff, ground: number | string = 0x444444, intensity = 1) {
      super(sky, intensity);
      this.groundColor = new Color(ground);
    }
  }
  class DirectionalLight extends Light {}
  class PointLight extends Light {
    public distance: number;
    constructor(color: number | string = 0xffffff, intensity = 1, distance = 20) {
      super(color, intensity);
      this.distance = distance;
    }
  }
  class SpotLight extends Light {}

  class CanvasTexture {
    public image: HTMLCanvasElement;
    public needsUpdate = false;
    public wrapS = 1000;
    public wrapT = 1000;
    public repeat = new Vector2(1, 1);
    constructor(canvas: HTMLCanvasElement) {
      this.image = canvas;
    }
    dispose() {}
  }

  class WebGLRenderer {
    public domElement: HTMLCanvasElement;
    public shadowMap = { enabled: false, type: 1 };
    public outputEncoding = 3001;
    public toneMapping = 1;
    public toneMappingExposure = 1.0;
    private ctx: CanvasRenderingContext2D | null;
    private width = 800;
    private height = 600;

    constructor(params: { canvas?: HTMLCanvasElement; antialias?: boolean } = {}) {
      this.domElement = params.canvas || document.createElement('canvas');
      this.ctx = this.domElement.getContext('2d');
    }
    setSize(w: number, h: number) {
      this.width = w;
      this.height = h;
      this.domElement.width = w;
      this.domElement.height = h;
    }
    setPixelRatio(_pr: number) {}
    render(scene: Scene, camera: PerspectiveCamera) {
      if (!this.ctx) return;
      const ctx = this.ctx;
      ctx.fillStyle = scene.background ? scene.background.getStyle() : '#1b2234';
      ctx.fillRect(0, 0, this.width, this.height);

      // Simple horizon gradient + projected markers for fallback canvas mode
      const grad = ctx.createLinearGradient(0, 0, 0, this.height);
      grad.addColorStop(0, scene.background ? scene.background.getStyle() : '#24304c');
      grad.addColorStop(0.55, '#d97843');
      grad.addColorStop(0.56, '#2a2e38');
      grad.addColorStop(1, '#1d222b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);

      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.font = '13px monospace';
      ctx.fillText(
        `NATSUKAGE 3D Fallback Renderer | Cam (${camera.position.x.toFixed(1)}, ${camera.position.z.toFixed(1)})`,
        16,
        this.height - 16
      );
    }
    dispose() {}
  }

  class Clock {
    private last = performance.now();
    getDelta() {
      const now = performance.now();
      const dt = (now - this.last) / 1000;
      this.last = now;
      return Math.min(dt, 0.1);
    }
    getElapsedTime() {
      return performance.now() / 1000;
    }
  }

  win.THREE = {
    Vector2,
    Vector3,
    Color,
    Object3D,
    Group,
    Scene,
    FogExp2,
    PerspectiveCamera,
    BufferGeometry,
    Float32BufferAttribute,
    BoxGeometry,
    PlaneGeometry,
    CylinderGeometry,
    SphereGeometry,
    ConeGeometry,
    RingGeometry,
    Material,
    MeshStandardMaterial,
    MeshBasicMaterial,
    MeshLambertMaterial,
    SpriteMaterial,
    PointsMaterial,
    LineBasicMaterial,
    Mesh,
    Sprite,
    Points,
    Line,
    AmbientLight,
    HemisphereLight,
    DirectionalLight,
    PointLight,
    SpotLight,
    CanvasTexture,
    WebGLRenderer,
    Clock,
    DoubleSide: 2,
    FrontSide: 0,
    BackSide: 1,
    PCFSoftShadowMap: 2,
    sRGBEncoding: 3001,
    ACESFilmicToneMapping: 4,
    RepeatWrapping: 1000,
    MathUtils: {
      lerp: (a: number, b: number, t: number) => a + (b - a) * t,
      clamp: (v: number, min: number, max: number) => Math.max(min, Math.min(max, v))
    }
  };
}
