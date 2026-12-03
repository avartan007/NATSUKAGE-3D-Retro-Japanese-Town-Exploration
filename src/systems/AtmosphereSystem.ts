import { SeasonId, TimeOfDay } from '../types';
import { StreetlightNode } from '../world/WorldBuilder';

interface AtmospherePreset {
  skyHex: number;
  skyTopHex: number;
  skyMidHex: number;
  skyBottomHex: number;
  fogHex: number;
  fogDensity: number;
  hemiSkyHex: number;
  hemiGroundHex: number;
  hemiIntensity: number;
  dirHex: number;
  dirIntensity: number;
  sunPos: [number, number, number];
  sunColorA: number;
  sunColorB: number;
  sunStripes: number;
  starOpacity: number;
  celestialHex: number;
  hillHex: number;
  windowGlowIntensity: number;
  streetlightsOn: boolean;
  lightPoolOpacity: number;
  neonIntensity: number;
}

const TIME_PRESETS: Record<TimeOfDay, AtmospherePreset> = {
  afternoon: {
    skyHex: 0x64b2eb,
    skyTopHex: 0x1d68c4,
    skyMidHex: 0x62b6ee,
    skyBottomHex: 0xdff5ff,
    fogHex: 0xa8d1f0,
    fogDensity: 0.0011,
    hemiSkyHex: 0xe6f5ff,
    hemiGroundHex: 0x63584a,
    hemiIntensity: 0.94,
    dirHex: 0xfff7df,
    dirIntensity: 1.18,
    sunPos: [38, 62, 26],
    sunColorA: 0xffe484,
    sunColorB: 0xfffce0,
    sunStripes: 0.0,
    starOpacity: 0.0,
    celestialHex: 0xfff8d6,
    hillHex: 0x3b5c66,
    windowGlowIntensity: 0.15,
    streetlightsOn: false,
    lightPoolOpacity: 0.0,
    neonIntensity: 0.28,
  },
  sunset: {
    skyHex: 0xb02f86,
    skyTopHex: 0x1b0c47,
    skyMidHex: 0xb02f86,
    skyBottomHex: 0xff9a5c,
    fogHex: 0xc95e92,
    fogDensity: 0.00125,
    hemiSkyHex: 0xff9ec4,
    hemiGroundHex: 0x301d3b,
    hemiIntensity: 0.85,
    dirHex: 0xff8a4c,
    dirIntensity: 1.12,
    sunPos: [-65, 22, 16],
    sunColorA: 0xff3d8b,
    sunColorB: 0xffd34d,
    sunStripes: 1.0,
    starOpacity: 0.22,
    celestialHex: 0xff5e7e,
    hillHex: 0x3b264d,
    windowGlowIntensity: 0.95,
    streetlightsOn: true,
    lightPoolOpacity: 0.18,
    neonIntensity: 1.28,
  },
  evening: {
    skyHex: 0x223257,
    skyTopHex: 0x0b102c,
    skyMidHex: 0x3a1f63,
    skyBottomHex: 0xb83c7a,
    fogHex: 0x2a244c,
    fogDensity: 0.0017,
    hemiSkyHex: 0x5672ab,
    hemiGroundHex: 0x1c2230,
    hemiIntensity: 0.62,
    dirHex: 0x8da9d8,
    dirIntensity: 0.56,
    sunPos: [-36, 34, -22],
    sunColorA: 0xff2a85,
    sunColorB: 0xff9a5c,
    sunStripes: 1.0,
    starOpacity: 0.62,
    celestialHex: 0xdbeafe,
    hillHex: 0x1d293d,
    windowGlowIntensity: 1.12,
    streetlightsOn: true,
    lightPoolOpacity: 0.22,
    neonIntensity: 1.28,
  },
  night: {
    skyHex: 0x0b1122,
    skyTopHex: 0x040714,
    skyMidHex: 0x10193a,
    skyBottomHex: 0x2c1b4d,
    fogHex: 0x0d1529,
    fogDensity: 0.0019,
    hemiSkyHex: 0x2e426e,
    hemiGroundHex: 0x101420,
    hemiIntensity: 0.46,
    dirHex: 0x6280bd,
    dirIntensity: 0.4,
    sunPos: [22, 46, -32],
    sunColorA: 0x94a3b8,
    sunColorB: 0xe2ecff,
    sunStripes: 0.0,
    starOpacity: 1.0,
    celestialHex: 0xe2ecff,
    hillHex: 0x111829,
    windowGlowIntensity: 1.4,
    streetlightsOn: true,
    lightPoolOpacity: 0.32,
    neonIntensity: 1.55,
  },
};

const ORDER: TimeOfDay[] = ['afternoon', 'sunset', 'evening', 'night'];

export class AtmosphereSystem {
  private scene: THREE.Scene;
  private hemiLight: THREE.HemisphereLight;
  private dirLight: THREE.DirectionalLight;
  private rimLight: THREE.DirectionalLight;

  // 1986 Synthwave 3-Stop GLSL Sky Dome, Striped Horizon Sun & Starfield
  private skyDomeMesh: THREE.Mesh;
  private skyUniforms: {
    uTop: { value: THREE.Color };
    uMid: { value: THREE.Color };
    uBottom: { value: THREE.Color };
  };
  private retroSunMesh: THREE.Mesh;
  private retroSunUniforms: {
    uA: { value: THREE.Color };
    uB: { value: THREE.Color };
    uStripes: { value: number };
  };
  private starField: THREE.Points;
  private starMat: THREE.PointsMaterial;

  private currentSkyColor: THREE.Color;
  private currentFogColor: THREE.Color;
  private scratchSkyColor: THREE.Color;
  private scratchFogColor: THREE.Color;
  private scratchHemiSky: THREE.Color;
  private scratchHemiGround: THREE.Color;
  private scratchDirColor: THREE.Color;
  private scratchSkyTop: THREE.Color;
  private scratchSkyMid: THREE.Color;
  private scratchSkyBottom: THREE.Color;
  private scratchSunA: THREE.Color;
  private scratchSunB: THREE.Color;
  private targetPreset: AtmospherePreset = TIME_PRESETS.sunset;
  public currentTimeOfDay: TimeOfDay = 'sunset';
  public currentSeason: SeasonId = 'summer';
  private autoCycleTimer = 0;

  // Weather & Seasonal Particles
  private rainPoints: THREE.Points | null = null;
  private rainPositions: Float32Array;
  private rainSpeeds: Float32Array;
  private rainCount = 820;
  public rainEnabled = false;

  private sakuraPoints: THREE.Points | null = null;
  private sakuraPositions: Float32Array;
  private sakuraPhases: Float32Array;
  private sakuraCount = 620;

  private snowPoints: THREE.Points | null = null;
  private snowPositions: Float32Array;
  private snowPhases: Float32Array;
  private snowCount = 720;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.currentSkyColor = new THREE.Color(TIME_PRESETS.sunset.skyHex);
    this.currentFogColor = new THREE.Color(TIME_PRESETS.sunset.fogHex);
    this.scratchSkyColor = new THREE.Color();
    this.scratchFogColor = new THREE.Color();
    this.scratchHemiSky = new THREE.Color();
    this.scratchHemiGround = new THREE.Color();
    this.scratchDirColor = new THREE.Color();
    this.scratchSkyTop = new THREE.Color();
    this.scratchSkyMid = new THREE.Color();
    this.scratchSkyBottom = new THREE.Color();
    this.scratchSunA = new THREE.Color();
    this.scratchSunB = new THREE.Color();

    this.scene.background = this.currentSkyColor;
    this.scene.fog = new THREE.FogExp2(
      TIME_PRESETS.sunset.fogHex,
      TIME_PRESETS.sunset.fogDensity
    );

    // 1. 3-Stop GLSL Gradient Sky Dome
    this.skyUniforms = {
      uTop: { value: new THREE.Color(TIME_PRESETS.sunset.skyTopHex) },
      uMid: { value: new THREE.Color(TIME_PRESETS.sunset.skyMidHex) },
      uBottom: { value: new THREE.Color(TIME_PRESETS.sunset.skyBottomHex) },
    };
    const skyMat = new THREE.ShaderMaterial({
      uniforms: this.skyUniforms,
      vertexShader: `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uTop;
        uniform vec3 uMid;
        uniform vec3 uBottom;
        varying vec3 vDir;
        void main() {
          float h = clamp(vDir.y, 0.0, 1.0);
          vec3 c = mix(uBottom, uMid, smoothstep(-0.02, 0.24, h));
          c = mix(c, uTop, smoothstep(0.18, 0.85, h));
          gl_FragColor = vec4(c, 1.0);
        }
      `,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    });
    this.skyDomeMesh = new THREE.Mesh(new THREE.SphereGeometry(2400, 28, 16), skyMat);
    this.skyDomeMesh.renderOrder = -12;
    this.skyDomeMesh.frustumCulled = false;
    this.scene.add(this.skyDomeMesh);

    // 2. 700-Star Night Sky Field
    const starCount = 700;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(0.12 + Math.random() * 0.88);
      const rad = 2250;
      starPositions[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = rad * Math.cos(phi);
      starPositions[i * 3 + 2] = rad * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
    this.starMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 2.2,
      sizeAttenuation: false,
      transparent: true,
      opacity: TIME_PRESETS.sunset.starOpacity,
      depthWrite: false,
      fog: false,
    });
    this.starField = new THREE.Points(starGeo, this.starMat);
    this.starField.renderOrder = -11;
    this.starField.frustumCulled = false;
    this.scene.add(this.starField);

    // 3. Signature 1986 Horizontally-Striped Synthwave Horizon Sun
    this.retroSunUniforms = {
      uA: { value: new THREE.Color(TIME_PRESETS.sunset.sunColorA) },
      uB: { value: new THREE.Color(TIME_PRESETS.sunset.sunColorB) },
      uStripes: { value: TIME_PRESETS.sunset.sunStripes },
    };
    const sunMat = new THREE.ShaderMaterial({
      uniforms: this.retroSunUniforms,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uA;
        uniform vec3 uB;
        uniform float uStripes;
        varying vec2 vUv;
        void main() {
          float y = vUv.y;
          vec3 col = mix(uA, uB, smoothstep(0.05, 0.95, y));
          if (uStripes > 0.5 && y < 0.58) {
            float band = 0.5 + 0.5 * sin(y * 95.0);
            float thr = smoothstep(0.58, 0.0, y) * 0.85;
            if (band < thr) discard;
          }
          gl_FragColor = vec4(col, 1.0);
        }
      `,
      transparent: true,
      depthWrite: false,
      fog: false,
    });
    this.retroSunMesh = new THREE.Mesh(new THREE.CircleGeometry(240, 48), sunMat);
    this.retroSunMesh.position.set(0, 290, -1850);
    this.retroSunMesh.renderOrder = -10;
    this.retroSunMesh.frustumCulled = false;
    this.scene.add(this.retroSunMesh);

    this.hemiLight = new THREE.HemisphereLight(
      TIME_PRESETS.sunset.hemiSkyHex,
      TIME_PRESETS.sunset.hemiGroundHex,
      TIME_PRESETS.sunset.hemiIntensity
    );
    this.hemiLight.position.set(0, 40, 0);
    this.scene.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight(
      TIME_PRESETS.sunset.dirHex,
      TIME_PRESETS.sunset.dirIntensity
    );
    this.dirLight.position.set(...TIME_PRESETS.sunset.sunPos);
    this.dirLight.castShadow = true;
    this.scene.add(this.dirLight);
    this.scene.add(this.dirLight.target);

    // SkyGFX Xbox-style Rim Light (electric cyan-magenta edge highlight on 3D characters & cars)
    this.rimLight = new THREE.DirectionalLight(0x38bdf8, 0.58);
    this.rimLight.position.set(55, 28, -42);
    this.scene.add(this.rimLight);

    this.rainPositions = new Float32Array(this.rainCount * 3);
    this.rainSpeeds = new Float32Array(this.rainCount);
    this.sakuraPositions = new Float32Array(this.sakuraCount * 3);
    this.sakuraPhases = new Float32Array(this.sakuraCount);
    this.snowPositions = new Float32Array(this.snowCount * 3);
    this.snowPhases = new Float32Array(this.snowCount);

    this.initRainParticles();
    this.initSakuraParticles();
    this.initSnowParticles();
  }

  private initRainParticles(): void {
    const geo = new THREE.BufferGeometry();
    for (let i = 0; i < this.rainCount; i++) {
      this.rainPositions[i * 3] = (Math.random() - 0.5) * 72;
      this.rainPositions[i * 3 + 1] = Math.random() * 24;
      this.rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 46;
      this.rainSpeeds[i] = 17.5 + Math.random() * 6.5;
    }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.rainPositions, 3));

    const mat = new THREE.PointsMaterial({
      color: 0xc8e2f8,
      size: 0.19,
      transparent: true,
      opacity: 0.65,
    });
    this.rainPoints = new THREE.Points(geo, mat);
    this.rainPoints.visible = false;
    this.scene.add(this.rainPoints);
  }

  private initSakuraParticles(): void {
    const geo = new THREE.BufferGeometry();
    for (let i = 0; i < this.sakuraCount; i++) {
      this.sakuraPositions[i * 3] = (Math.random() - 0.5) * 86;
      this.sakuraPositions[i * 3 + 1] = Math.random() * 22;
      this.sakuraPositions[i * 3 + 2] = (Math.random() - 0.5) * 64;
      this.sakuraPhases[i] = Math.random() * Math.PI * 2;
    }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.sakuraPositions, 3));

    const mat = new THREE.PointsMaterial({
      color: 0xffb7d5,
      size: 0.26,
      transparent: true,
      opacity: 0.88,
    });
    this.sakuraPoints = new THREE.Points(geo, mat);
    this.sakuraPoints.visible = false;
    this.scene.add(this.sakuraPoints);
  }

  private initSnowParticles(): void {
    const geo = new THREE.BufferGeometry();
    for (let i = 0; i < this.snowCount; i++) {
      this.snowPositions[i * 3] = (Math.random() - 0.5) * 88;
      this.snowPositions[i * 3 + 1] = Math.random() * 24;
      this.snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 66;
      this.snowPhases[i] = Math.random() * Math.PI * 2;
    }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.snowPositions, 3));

    const mat = new THREE.PointsMaterial({
      color: 0xf4f9ff,
      size: 0.24,
      transparent: true,
      opacity: 0.86,
    });
    this.snowPoints = new THREE.Points(geo, mat);
    this.snowPoints.visible = false;
    this.scene.add(this.snowPoints);
  }

  public setSeason(season: SeasonId): void {
    this.currentSeason = season;
    if (this.sakuraPoints) {
      this.sakuraPoints.visible = season === 'spring';
    }
    if (this.snowPoints) {
      this.snowPoints.visible = season === 'winter';
    }
  }

  public setTimeOfDay(
    tod: TimeOfDay,
    streetlights: StreetlightNode[],
    neonSigns: Array<{ mat: THREE.MeshStandardMaterial; baseColor: number }>,
    instant: boolean = false,
    windowGlowMaterials?: THREE.MeshStandardMaterial[],
    distantHillMaterials?: THREE.MeshStandardMaterial[],
    celestialDiscMesh?: THREE.Mesh | null
  ): void {
    this.currentTimeOfDay = tod;
    this.targetPreset = TIME_PRESETS[tod] || TIME_PRESETS.sunset;
    this.dirLight.position.set(...this.targetPreset.sunPos);

    if (instant) {
      this.currentSkyColor.setHex(this.targetPreset.skyHex);
      this.currentFogColor.setHex(this.targetPreset.fogHex);
      this.scene.background = this.currentSkyColor;
      this.skyUniforms.uTop.value.setHex(this.targetPreset.skyTopHex);
      this.skyUniforms.uMid.value.setHex(this.targetPreset.skyMidHex);
      this.skyUniforms.uBottom.value.setHex(this.targetPreset.skyBottomHex);
      this.retroSunUniforms.uA.value.setHex(this.targetPreset.sunColorA);
      this.retroSunUniforms.uB.value.setHex(this.targetPreset.sunColorB);
      this.retroSunUniforms.uStripes.value = this.targetPreset.sunStripes;
      this.starMat.opacity = this.targetPreset.starOpacity;
      if (this.scene.fog) {
        (this.scene.fog as THREE.FogExp2).color.copy(this.currentFogColor);
        (this.scene.fog as THREE.FogExp2).density = this.targetPreset.fogDensity;
      }
      this.hemiLight.color.setHex(this.targetPreset.hemiSkyHex);
      this.hemiLight.groundColor.setHex(this.targetPreset.hemiGroundHex);
      this.hemiLight.intensity = this.targetPreset.hemiIntensity;
      this.dirLight.color.setHex(this.targetPreset.dirHex);
      this.dirLight.intensity = this.targetPreset.dirIntensity;
      this.rimLight.color.setHex(tod === 'night' || tod === 'evening' ? 0xff2a85 : 0x00f5d4);
      this.rimLight.intensity = tod === 'afternoon' ? 0.38 : 0.65;
    }

    streetlights.forEach((sl) => {
      sl.bulbMat.color.setHex(this.targetPreset.streetlightsOn ? 0xffe4a0 : 0x7b828a);
      sl.coneMat.opacity = this.targetPreset.streetlightsOn ? 0.14 : 0.0;
      if (sl.poolMat) {
        sl.poolMat.opacity = this.targetPreset.lightPoolOpacity;
      }
    });

    neonSigns.forEach((ns) => {
      ns.mat.emissiveIntensity = this.targetPreset.neonIntensity;
    });

    if (windowGlowMaterials) {
      windowGlowMaterials.forEach((wm) => {
        wm.emissiveIntensity = this.targetPreset.windowGlowIntensity;
      });
    }

    if (distantHillMaterials) {
      const hillHex =
        this.currentSeason === 'winter'
          ? 0x8ea4b8
          : this.currentSeason === 'spring'
            ? 0x4a5d66
            : this.targetPreset.hillHex;
      distantHillMaterials.forEach((hm) => {
        hm.color.setHex(hillHex);
      });
    }

    if (celestialDiscMesh) {
      celestialDiscMesh.visible = false;
    }
  }

  public setRainEnabled(enabled: boolean, roadMaterials?: THREE.MeshStandardMaterial[]): void {
    this.rainEnabled = enabled;
    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.toggle('skygfx-rain-drops', enabled);
    }
    if (this.rainPoints) {
      this.rainPoints.visible = enabled;
    }
    if (roadMaterials) {
      roadMaterials.forEach((rm) => {
        rm.roughness = enabled ? 0.24 : 0.74;
        rm.metalness = enabled ? 0.46 : 0.12;
      });
    }
  }

  public update(
    dt: number,
    playerX: number,
    playerZ: number,
    autoCycle: boolean,
    streetlights: StreetlightNode[],
    neonSigns: Array<{ mat: THREE.MeshStandardMaterial; baseColor: number }>,
    onAutoTimeChange?: (nextTod: TimeOfDay) => void,
    windowGlowMaterials?: THREE.MeshStandardMaterial[],
    distantHillMaterials?: THREE.MeshStandardMaterial[],
    celestialDiscMesh?: THREE.Mesh | null
  ): void {
    const lerpFactor = Math.min(1, dt * 2.5);
    this.scratchSkyColor.setHex(this.targetPreset.skyHex);
    this.scratchFogColor.setHex(this.targetPreset.fogHex);

    if (this.currentSeason === 'spring' && (this.currentTimeOfDay === 'afternoon' || this.currentTimeOfDay === 'sunset')) {
      this.scratchSkyColor.lerp(new THREE.Color(0xffb8d2), 0.16);
      this.scratchFogColor.lerp(new THREE.Color(0xffcce0), 0.18);
    } else if (this.currentSeason === 'winter') {
      this.scratchSkyColor.lerp(new THREE.Color(0xc8dcf0), 0.22);
      this.scratchFogColor.lerp(new THREE.Color(0xdbe8f5), 0.26);
    }

    this.scratchHemiSky.setHex(this.targetPreset.hemiSkyHex);
    this.scratchHemiGround.setHex(
      this.currentSeason === 'winter' ? 0x8ea0b5 : this.targetPreset.hemiGroundHex
    );
    this.scratchDirColor.setHex(this.targetPreset.dirHex);

    this.currentSkyColor.lerp(this.scratchSkyColor, lerpFactor);
    this.currentFogColor.lerp(this.scratchFogColor, lerpFactor);
    this.scene.background = this.currentSkyColor;

    // Smoothly lerp 3-stop GLSL sky dome, striped synthwave sun & starfield
    this.scratchSkyTop.setHex(this.targetPreset.skyTopHex);
    this.scratchSkyMid.setHex(this.targetPreset.skyMidHex);
    this.scratchSkyBottom.setHex(this.targetPreset.skyBottomHex);
    this.skyUniforms.uTop.value.lerp(this.scratchSkyTop, lerpFactor);
    this.skyUniforms.uMid.value.lerp(this.scratchSkyMid, lerpFactor);
    this.skyUniforms.uBottom.value.lerp(this.scratchSkyBottom, lerpFactor);

    this.scratchSunA.setHex(this.targetPreset.sunColorA);
    this.scratchSunB.setHex(this.targetPreset.sunColorB);
    this.retroSunUniforms.uA.value.lerp(this.scratchSunA, lerpFactor);
    this.retroSunUniforms.uB.value.lerp(this.scratchSunB, lerpFactor);
    this.retroSunUniforms.uStripes.value +=
      (this.targetPreset.sunStripes - this.retroSunUniforms.uStripes.value) * lerpFactor;
    this.starMat.opacity += (this.targetPreset.starOpacity - this.starMat.opacity) * lerpFactor;

    // Keep sky dome, starfield, striped horizon sun & directional light centered around the player across all 4 towns
    this.skyDomeMesh.position.set(playerX, 0, playerZ);
    this.starField.position.set(playerX, 0, playerZ);
    const sunElev =
      this.currentTimeOfDay === 'afternoon'
        ? 720
        : this.currentTimeOfDay === 'sunset'
          ? 275
          : this.currentTimeOfDay === 'evening'
            ? 195
            : 540;
    this.retroSunMesh.position.set(playerX - 360, sunElev, playerZ - 1780);
    this.retroSunMesh.lookAt(playerX, 20, playerZ);
    this.dirLight.position.set(
      playerX + this.targetPreset.sunPos[0],
      this.targetPreset.sunPos[1],
      playerZ + this.targetPreset.sunPos[2]
    );
    this.dirLight.target.position.set(playerX, 0, playerZ);
    this.dirLight.target.updateMatrixWorld();

    if (this.scene.fog) {
      (this.scene.fog as THREE.FogExp2).color.copy(this.currentFogColor);
      const rainDensityBoost = this.rainEnabled || this.currentSeason === 'winter' ? 0.0022 : 0;
      (this.scene.fog as THREE.FogExp2).density +=
        (this.targetPreset.fogDensity + rainDensityBoost - (this.scene.fog as THREE.FogExp2).density) *
        lerpFactor;
    }

    this.hemiLight.color.lerp(this.scratchHemiSky, lerpFactor);
    this.hemiLight.groundColor.lerp(this.scratchHemiGround, lerpFactor);
    this.hemiLight.intensity += (this.targetPreset.hemiIntensity - this.hemiLight.intensity) * lerpFactor;

    this.dirLight.color.lerp(this.scratchDirColor, lerpFactor);
    this.dirLight.intensity += (this.targetPreset.dirIntensity - this.dirLight.intensity) * lerpFactor;

    if (autoCycle) {
      this.autoCycleTimer += dt;
      if (this.autoCycleTimer >= 28) {
        this.autoCycleTimer = 0;
        const idx = ORDER.indexOf(this.currentTimeOfDay);
        const nextTod = ORDER[(idx + 1) % ORDER.length];
        this.setTimeOfDay(
          nextTod,
          streetlights,
          neonSigns,
          false,
          windowGlowMaterials,
          distantHillMaterials,
          celestialDiscMesh
        );
        if (onAutoTimeChange) {
          onAutoTimeChange(nextTod);
        }
      }
    }

    if (this.rainEnabled && this.rainPoints) {
      this.rainPoints.position.set(playerX, 0, playerZ);
      const attr = this.rainPoints.geometry.attributes.position as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      for (let i = 0; i < this.rainCount; i++) {
        arr[i * 3 + 1] -= dt * this.rainSpeeds[i];
        arr[i * 3] -= dt * 1.4;
        if (arr[i * 3 + 1] < 0) {
          arr[i * 3 + 1] = 22 + (i % 5) * 0.7;
          arr[i * 3] = (Math.random() - 0.5) * 72;
          arr[i * 3 + 2] = (Math.random() - 0.5) * 46;
        }
      }
      attr.needsUpdate = true;
    }

    if (this.currentSeason === 'spring' && this.sakuraPoints) {
      this.sakuraPoints.position.set(playerX, 0, playerZ);
      const attr = this.sakuraPoints.geometry.attributes.position as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      const t = performance.now() * 0.0015;
      for (let i = 0; i < this.sakuraCount; i++) {
        const phase = this.sakuraPhases[i];
        arr[i * 3 + 1] -= dt * (1.8 + (i % 4) * 0.35);
        arr[i * 3] += Math.sin(t + phase) * dt * 1.6;
        arr[i * 3 + 2] += Math.cos(t * 0.8 + phase) * dt * 1.1;
        if (arr[i * 3 + 1] < 0) {
          arr[i * 3 + 1] = 20 + (i % 5) * 0.8;
          arr[i * 3] = (Math.random() - 0.5) * 86;
          arr[i * 3 + 2] = (Math.random() - 0.5) * 64;
        }
      }
      attr.needsUpdate = true;
    }

    if (this.currentSeason === 'winter' && this.snowPoints) {
      this.snowPoints.position.set(playerX, 0, playerZ);
      const attr = this.snowPoints.geometry.attributes.position as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      const t = performance.now() * 0.0012;
      for (let i = 0; i < this.snowCount; i++) {
        const phase = this.snowPhases[i];
        arr[i * 3 + 1] -= dt * (2.6 + (i % 3) * 0.5);
        arr[i * 3] += Math.sin(t + phase) * dt * 0.9;
        if (arr[i * 3 + 1] < 0) {
          arr[i * 3 + 1] = 22 + (i % 4) * 0.8;
          arr[i * 3] = (Math.random() - 0.5) * 88;
          arr[i * 3 + 2] = (Math.random() - 0.5) * 66;
        }
      }
      attr.needsUpdate = true;
    }
  }
}
