import { SeasonId, TimeOfDay } from '../types';
import { StreetlightNode } from '../world/WorldBuilder';

interface AtmospherePreset {
  skyHex: number;
  fogHex: number;
  fogDensity: number;
  hemiSkyHex: number;
  hemiGroundHex: number;
  hemiIntensity: number;
  dirHex: number;
  dirIntensity: number;
  sunPos: [number, number, number];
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
    fogHex: 0xa8d1f0,
    fogDensity: 0.0014,
    hemiSkyHex: 0xe6f5ff,
    hemiGroundHex: 0x63584a,
    hemiIntensity: 0.92,
    dirHex: 0xfff7df,
    dirIntensity: 1.15,
    sunPos: [38, 62, 26],
    celestialHex: 0xfff8d6,
    hillHex: 0x3b5c66,
    windowGlowIntensity: 0.15,
    streetlightsOn: false,
    lightPoolOpacity: 0.0,
    neonIntensity: 0.22,
  },
  sunset: {
    skyHex: 0xc84b7a,
    fogHex: 0xb64576,
    fogDensity: 0.0015,
    hemiSkyHex: 0xff9ec4,
    hemiGroundHex: 0x301d3b,
    hemiIntensity: 0.82,
    dirHex: 0xff8a4c,
    dirIntensity: 1.08,
    sunPos: [-65, 22, 16],
    celestialHex: 0xff5e7e,
    hillHex: 0x3b264d,
    windowGlowIntensity: 0.95,
    streetlightsOn: true,
    lightPoolOpacity: 0.18,
    neonIntensity: 1.25,
  },
  evening: {
    skyHex: 0x223257,
    fogHex: 0x222d4c,
    fogDensity: 0.0021,
    hemiSkyHex: 0x5672ab,
    hemiGroundHex: 0x1c2230,
    hemiIntensity: 0.58,
    dirHex: 0x8da9d8,
    dirIntensity: 0.54,
    sunPos: [-36, 34, -22],
    celestialHex: 0xdbeafe,
    hillHex: 0x1d293d,
    windowGlowIntensity: 1.08,
    streetlightsOn: true,
    lightPoolOpacity: 0.22,
    neonIntensity: 1.2,
  },
  night: {
    skyHex: 0x0b1122,
    fogHex: 0x0d1529,
    fogDensity: 0.0024,
    hemiSkyHex: 0x2e426e,
    hemiGroundHex: 0x101420,
    hemiIntensity: 0.44,
    dirHex: 0x6280bd,
    dirIntensity: 0.38,
    sunPos: [22, 46, -32],
    celestialHex: 0xe2ecff,
    hillHex: 0x111829,
    windowGlowIntensity: 1.38,
    streetlightsOn: true,
    lightPoolOpacity: 0.32,
    neonIntensity: 1.5,
  },
};

const ORDER: TimeOfDay[] = ['afternoon', 'sunset', 'evening', 'night'];

export class AtmosphereSystem {
  private scene: THREE.Scene;
  private hemiLight: THREE.HemisphereLight;
  private dirLight: THREE.DirectionalLight;
  private rimLight: THREE.DirectionalLight;

  private currentSkyColor: THREE.Color;
  private currentFogColor: THREE.Color;
  private scratchSkyColor: THREE.Color;
  private scratchFogColor: THREE.Color;
  private scratchHemiSky: THREE.Color;
  private scratchHemiGround: THREE.Color;
  private scratchDirColor: THREE.Color;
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

    this.scene.background = this.currentSkyColor;
    this.scene.fog = new THREE.FogExp2(
      TIME_PRESETS.sunset.fogHex,
      TIME_PRESETS.sunset.fogDensity
    );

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

    if (celestialDiscMesh && celestialDiscMesh.material) {
      (celestialDiscMesh.material as THREE.MeshBasicMaterial).color.setHex(
        this.targetPreset.celestialHex
      );
      celestialDiscMesh.position.set(
        this.targetPreset.sunPos[0] * 1.15,
        Math.max(18, this.targetPreset.sunPos[1]),
        -42
      );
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
