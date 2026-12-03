import {
  COLLECTIBLES,
  CURVED_ROAD_ARCS,
  ELEVATED_FLYOVERS,
  INTERIORS,
  MOUNTAIN_PEAKS,
  NPCS,
  ROAD_SEGMENTS,
  ROUNDABOUTS,
  SEATS,
  STUNT_RAMPS,
  TRAIN_STATIONS,
  WORLD_ACTIVITIES,
} from '../data/worldData';
import { ProceduralTextures } from '../systems/ProceduralTextures';
import {
  animateViceCharacter,
  buildViceCharacterRig,
  ViceCharacterRig,
} from '../systems/ViceCharacterBuilder';
import { ColliderBox, CustomRailSegment, GameSaveData, InteriorId, RailPieceType, SeasonId } from '../types';

export interface StreetlightNode {
  bulbMat: THREE.MeshBasicMaterial;
  coneMat: THREE.MeshBasicMaterial;
  poolMat?: THREE.MeshBasicMaterial;
}

export interface CollectibleSceneNode {
  id: string;
  group: THREE.Group;
  ring: THREE.Mesh;
  baseY: number;
}

export interface NPCSceneNode {
  id: string;
  sprite: THREE.Object3D;
  rig: ViceCharacterRig;
  markerMesh: THREE.Mesh;
  shadowMesh: THREE.Mesh;
  baseY: number;
}

export interface AmbientPedestrianNode {
  sprite: THREE.Object3D;
  rig: ViceCharacterRig;
  shadowMesh: THREE.Mesh;
  startX: number;
  endX: number;
  startZ: number;
  endZ: number;
  baseY: number;
  speed: number;
  phaseOffset: number;
  isStationary?: boolean;
  isSeated?: boolean;
  interiorId?: InteriorId | null;
  knockedTimer?: number;
  velX?: number;
  velY?: number;
  velZ?: number;
  spinVel?: number;
}

export interface DestructibleBuildingRecord {
  id: string;
  label: string;
  x: number;
  z: number;
  w: number;
  h: number;
  d: number;
  group: THREE.Group;
  bodyMesh: THREE.Mesh;
  originalColorHex: number;
}

export interface ActiveBuildingFire {
  buildingId: string;
  label: string;
  remainingSeconds: number;
  fireGroup: THREE.Group;
  flameCones: THREE.Mesh[];
  smokePuffs: THREE.Mesh[];
}

export class WorldBuilder {
  private scene: THREE.Scene;
  public colliders: ColliderBox[] = [];
  public streetlights: StreetlightNode[] = [];
  public neonSigns: Array<{ mat: THREE.MeshStandardMaterial; baseColor: number }> = [];
  public collectibleNodes: Map<string, CollectibleSceneNode> = new Map();
  public npcNodes: Map<string, NPCSceneNode> = new Map();
  public ambientPedestrians: AmbientPedestrianNode[] = [];
  public ambientTrafficCars: Array<{
    group: THREE.Group;
    startX: number;
    endX: number;
    z: number;
    speed: number;
    dir: number;
    axis?: 'x' | 'z';
  }> = [];
  public ghostRailGroup: THREE.Group | null = null;
  public ferrisWheelGroup: THREE.Group | null = null;
  public lighthouseBeamGroup: THREE.Group | null = null;
  public mooredYachts: THREE.Group[] = [];

  public riverWaterMesh: THREE.Mesh | null = null;
  public viceBayWaterMesh: THREE.Mesh | null = null;
  public fujiLakeWaterMesh: THREE.Mesh | null = null;
  public commuterTrainGroup: THREE.Group | null = null;
  public carMeshGroup: THREE.Group | null = null;
  public carWheelMeshes: THREE.Mesh[] = [];
  public bicycleMeshGroup: THREE.Group | null = null;
  public tankMeshGroup: THREE.Group | null = null;
  public tankTurretGroup: THREE.Group | null = null;
  public helicopterMeshGroup: THREE.Group | null = null;
  public heliMainRotor: THREE.Object3D | null = null;
  public heliTailRotor: THREE.Object3D | null = null;
  public boatMeshGroup: THREE.Group | null = null;
  public customRailGroup: THREE.Group | null = null;

  public destructibleBuildings: Map<string, DestructibleBuildingRecord> = new Map();
  public buildingFires: Map<string, ActiveBuildingFire> = new Map();

  public questBeaconGroup: THREE.Group | null = null;
  public interiorGroups: Map<InteriorId, THREE.Group> = new Map();
  public interiorPointLight: THREE.PointLight | null = null;

  public roadMaterials: THREE.MeshStandardMaterial[] = [];
  public windowGlowMaterials: THREE.MeshStandardMaterial[] = [];
  public distantHillMaterials: THREE.MeshStandardMaterial[] = [];
  public cloudGroups: THREE.Group[] = [];
  public celestialDiscMesh: THREE.Mesh | null = null;
  public foregroundOccluders: THREE.Object3D[] = [];

  // Seasonal tracking collections
  public treeFoliageMaterials: Array<{
    mat: THREE.MeshStandardMaterial;
    summerHex: number;
    springHex: number;
    winterHex: number;
  }> = [];
  public snowCapMeshes: THREE.Object3D[] = [];
  public sakuraCarpetMeshes: THREE.Object3D[] = [];
  public seasonalGroundMaterials: Array<{
    mat: THREE.MeshStandardMaterial;
    summerHex: number;
    springHex: number;
    winterHex: number;
  }> = [];

  // Shared materials & geometries
  private sharedTimberMat!: THREE.MeshStandardMaterial;
  private sharedSidewalkMat!: THREE.MeshStandardMaterial;
  private sharedCurbMat!: THREE.MeshStandardMaterial;
  private sharedPotMat!: THREE.MeshStandardMaterial;
  private sharedPlantMat!: THREE.MeshStandardMaterial;
  private sharedSnowMat!: THREE.MeshStandardMaterial;
  private sharedSakuraPetalMat!: THREE.MeshBasicMaterial;
  private sharedShadowGeo!: THREE.RingGeometry;
  private sharedShadowMat!: THREE.MeshBasicMaterial;
  private sharedRailSteelMat!: THREE.MeshStandardMaterial;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.initSharedAssets();
  }

  private initSharedAssets(): void {
    this.sharedTimberMat = new THREE.MeshStandardMaterial({ color: 0x2f1d12, roughness: 0.85 });
    this.sharedSidewalkMat = new THREE.MeshStandardMaterial({
      color: 0x7c7870,
      roughness: 0.82,
      metalness: 0.06,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    this.sharedCurbMat = new THREE.MeshStandardMaterial({ color: 0x999489, roughness: 0.75 });
    this.sharedPotMat = new THREE.MeshStandardMaterial({ color: 0xa85232, roughness: 0.75 });
    this.sharedPlantMat = new THREE.MeshStandardMaterial({ color: 0x3b7a4c, roughness: 0.78 });
    this.sharedSnowMat = new THREE.MeshStandardMaterial({
      color: 0xf0f6fc,
      roughness: 0.65,
      metalness: 0.05,
    });
    this.sharedSakuraPetalMat = new THREE.MeshBasicMaterial({
      color: 0xffb7d5,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.76,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    this.sharedShadowGeo = new THREE.RingGeometry(0.01, 0.62, 16);
    this.sharedShadowMat = new THREE.MeshBasicMaterial({
      color: 0x0b0e17,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    this.sharedRailSteelMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.78,
      roughness: 0.25,
    });
  }

  public buildWorld(initialState: GameSaveData): void {
    this.colliders = [];
    this.streetlights = [];
    this.neonSigns = [];
    this.roadMaterials = [];
    this.windowGlowMaterials = [];
    this.distantHillMaterials = [];
    this.cloudGroups = [];
    this.foregroundOccluders = [];
    this.ambientPedestrians = [];
    this.ambientTrafficCars = [];
    this.treeFoliageMaterials = [];
    this.snowCapMeshes = [];
    this.sakuraCarpetMeshes = [];
    this.seasonalGroundMaterials = [];
    this.collectibleNodes.clear();
    this.npcNodes.clear();
    this.interiorGroups.clear();
    this.destructibleBuildings.clear();
    this.buildingFires.clear();

    this.buildDistantSceneryAndSky();
    this.buildGroundAndRoads();
    this.buildShowaOldTown();
    this.buildCommercialAndNightlifeDistricts();
    this.buildResidentialAndSchoolDistrict();
    this.buildHarukawaDistrict();
    this.buildRiverfrontDistrict();
    this.buildHilltopViewpointDistrict();
    // New Town 2 (East): Saitama-Shintoshin Vice Metropolis & Bay Marina
    this.buildSaitamaViceMetropolisAndBay();
    // New Town 3 (West): Mount Fuji Summit & Fujiyoshida Lake Town
    this.buildMountFujiAndLakeTown();
    // Pastel Miami Vice Art Deco Coastal Villas & Boutique Hotels
    this.buildViceArtDecoVillas();
    // New Town 4 (Far East): Neon Coast Island & International Airport
    this.buildNeonCoastIsland();
    if (!this.interiorPointLight) {
      this.interiorPointLight = new THREE.PointLight(0xffdfba, 0, 28, 1.5);
      this.scene.add(this.interiorPointLight);
    }
    this.buildEnterableDoorwayIndicators();
    this.buildAllInteriors();
    this.buildControllableVehicles(initialState);
    this.buildCustomRailwaySystem(initialState.customRails || []);
    this.buildPowerLinesAndStreetlights();
    this.buildTreesAndProps();
    this.buildViceStreetDetails();
    this.buildImmersiveOpenWorldSetpieces();
    this.buildNPCs();
    this.buildAmbientPedestrians();
    this.buildCollectibles(initialState);
    this.buildQuestBeacon();
    this.applySeasonVisuals(initialState.settings.season || 'summer');
  }

  public applySeasonVisuals(season: SeasonId): void {
    this.treeFoliageMaterials.forEach((item) => {
      if (season === 'spring') {
        item.mat.color.setHex(item.springHex);
      } else if (season === 'winter') {
        item.mat.color.setHex(item.winterHex);
      } else {
        item.mat.color.setHex(item.summerHex);
      }
    });

    this.seasonalGroundMaterials.forEach((g) => {
      if (season === 'spring') {
        g.mat.color.setHex(g.springHex);
      } else if (season === 'winter') {
        g.mat.color.setHex(g.winterHex);
      } else {
        g.mat.color.setHex(g.summerHex);
      }
    });

    this.snowCapMeshes.forEach((mesh) => {
      mesh.visible = season === 'winter';
    });

    this.sakuraCarpetMeshes.forEach((mesh) => {
      mesh.visible = season === 'spring';
    });
  }

  private addCollider(
    id: string,
    label: string,
    centerX: number,
    centerZ: number,
    width: number,
    depth: number,
    interiorId: InteriorId | null = null
  ): void {
    this.colliders.push({
      id,
      label,
      minX: centerX - width / 2,
      maxX: centerX + width / 2,
      minZ: centerZ - depth / 2,
      maxZ: centerZ + depth / 2,
      interiorId,
    });
  }

  private registerDestructibleBuilding(
    id: string,
    label: string,
    x: number,
    z: number,
    w: number,
    h: number,
    d: number,
    group: THREE.Group,
    bodyMesh: THREE.Mesh
  ): void {
    const mat = bodyMesh.material as THREE.MeshStandardMaterial;
    this.destructibleBuildings.set(id, {
      id,
      label,
      x,
      z,
      w,
      h,
      d,
      group,
      bodyMesh,
      originalColorHex: mat.color ? mat.color.getHex() : 0xffffff,
    });
  }

  public igniteBuildingFire(
    targetX: number,
    targetZ: number,
    maxRadius: number = 65
  ): { id: string; label: string; remainingSeconds: number } | null {
    let best: DestructibleBuildingRecord | null = null;
    let bestDist = maxRadius;

    this.destructibleBuildings.forEach((rec) => {
      const dist = Math.hypot(rec.x - targetX, rec.z - targetZ);
      if (dist < bestDist) {
        bestDist = dist;
        best = rec;
      }
    });

    if (!best) return null;
    const targetBld = best as DestructibleBuildingRecord;

    // If already burning, reset its 30-second restoration countdown
    const existing = this.buildingFires.get(targetBld.id);
    if (existing) {
      existing.remainingSeconds = 30.0;
      return { id: targetBld.id, label: targetBld.label, remainingSeconds: 30.0 };
    }

    // Scorch building facade
    const bodyMat = targetBld.bodyMesh.material as THREE.MeshStandardMaterial;
    if (bodyMat && bodyMat.color) {
      bodyMat.color.setHex(0x3a2018);
      bodyMat.emissive = new THREE.Color(0xff4500);
      bodyMat.emissiveIntensity = 0.45;
    }

    const fireGroup = new THREE.Group();
    fireGroup.position.set(targetBld.x, 0, targetBld.z);

    const flameCones: THREE.Mesh[] = [];
    const smokePuffs: THREE.Mesh[] = [];

    const flameColors = [0xff4500, 0xff7b00, 0xffbe0b, 0xff2a00];
    for (let i = 0; i < 8; i++) {
      const coneMat = new THREE.MeshBasicMaterial({
        color: flameColors[i % flameColors.length],
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
      });
      const radius = 1.1 + (i % 3) * 0.55;
      const height = 3.2 + (i % 4) * 1.4;
      const cone = new THREE.Mesh(new THREE.ConeGeometry(radius, height, 8), coneMat);
      const angle = (i / 8) * Math.PI * 2;
      const spreadX = Math.cos(angle) * (targetBld.w * 0.36);
      const spreadZ = Math.sin(angle) * (targetBld.d * 0.36);
      const baseH = Math.min(targetBld.h * 0.45, 2.2 + (i % 3) * 2.4);
      cone.position.set(spreadX, baseH, spreadZ);
      cone.userData = { baseH, phase: i * 0.9 };
      fireGroup.add(cone);
      flameCones.push(cone);
    }

    for (let s = 0; s < 5; s++) {
      const smokeMat = new THREE.MeshBasicMaterial({
        color: 0x22252a,
        transparent: true,
        opacity: 0.52,
        depthWrite: false,
      });
      const puff = new THREE.Mesh(new THREE.SphereGeometry(1.6 + s * 0.35, 8, 8), smokeMat);
      puff.position.set(
        (s - 2) * 1.1,
        Math.min(targetBld.h + 1.5 + s * 1.6, 26),
        ((s % 2) - 0.5) * 1.5
      );
      puff.userData = { baseY: puff.position.y, phase: s * 1.3 };
      fireGroup.add(puff);
      smokePuffs.push(puff);
    }

    this.scene.add(fireGroup);

    this.buildingFires.set(targetBld.id, {
      buildingId: targetBld.id,
      label: targetBld.label,
      remainingSeconds: 30.0,
      fireGroup,
      flameCones,
      smokePuffs,
    });

    return { id: targetBld.id, label: targetBld.label, remainingSeconds: 30.0 };
  }

  public updateBuildingFires(
    dt: number,
    elapsedTime: number,
    onRestored?: (label: string) => void
  ): void {
    if (this.buildingFires.size === 0) return;

    const toRestore: string[] = [];
    this.buildingFires.forEach((fire, id) => {
      fire.remainingSeconds -= dt;

      // Animate flickering 3D flames & rising smoke
      fire.flameCones.forEach((cone, idx) => {
        const s = 0.85 + Math.sin(elapsedTime * 14 + idx * 1.7) * 0.28;
        cone.scale.set(1 + Math.cos(elapsedTime * 10 + idx) * 0.15, s, 1);
        cone.rotation.y = elapsedTime * 2.5 + idx;
      });

      fire.smokePuffs.forEach((puff, idx) => {
        const baseY = puff.userData.baseY || 8;
        puff.position.y = baseY + ((elapsedTime * 2.2 + idx) % 5.5);
        const pulse = 0.9 + Math.sin(elapsedTime * 3 + idx) * 0.2;
        puff.scale.set(pulse, pulse, pulse);
      });

      if (fire.remainingSeconds <= 0) {
        toRestore.push(id);
      }
    });

    toRestore.forEach((id) => {
      const fire = this.buildingFires.get(id);
      if (fire) {
        this.scene.remove(fire.fireGroup);
        this.buildingFires.delete(id);
      }
      const bld = this.destructibleBuildings.get(id);
      if (bld) {
        const mat = bld.bodyMesh.material as THREE.MeshStandardMaterial;
        if (mat && mat.color) {
          mat.color.setHex(bld.originalColorHex);
          mat.emissive = new THREE.Color(0x000000);
          mat.emissiveIntensity = 0;
        }
        if (onRestored) {
          onRestored(bld.label);
        }
      }
    });
  }

  private createWindowGlowMaterial(hexColor: number): THREE.MeshStandardMaterial {
    const mat = new THREE.MeshStandardMaterial({
      color: hexColor,
      emissive: new THREE.Color(hexColor),
      emissiveIntensity: 0.65,
      roughness: 0.3,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    this.windowGlowMaterials.push(mat);
    return mat;
  }

  private buildDistantSceneryAndSky(): void {
    // Build all non-Fuji climbable mountains from MOUNTAIN_PEAKS with exact frustum geometry matching computeGroundHeight
    MOUNTAIN_PEAKS.forEach((mp) => {
      if (mp.id === "mtn_mount_fuji") return; // Built in detail in buildMountFujiAndLakeTown()
      const hillMat = new THREE.MeshStandardMaterial({
        color: mp.color,
        roughness: 0.92,
        metalness: 0.03,
      });
      this.distantHillMaterials.push(hillMat);
      const hill = new THREE.Mesh(
        new THREE.CylinderGeometry(mp.topRadius, mp.baseRadius, mp.height, 24),
        hillMat
      );
      hill.position.set(mp.x, mp.height / 2, mp.z);
      hill.receiveShadow = true;
      this.scene.add(hill);

      // Summit plateau cap + snow crown on tall peaks
      if (mp.isSnowCapped) {
        const snowCrown = new THREE.Mesh(
          new THREE.CylinderGeometry(mp.topRadius * 0.98, mp.topRadius + (mp.baseRadius - mp.topRadius) * 0.35, mp.height * 0.35, 24),
          this.sharedSnowMat
        );
        snowCrown.position.set(mp.x, mp.height * 0.83, mp.z);
        this.scene.add(snowCrown);
      }
      // Summit red torii / marker post so players can celebrate reaching the peak
      const peakPost = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.32, 3.6, 8),
        new THREE.MeshStandardMaterial({ color: 0xc83728 })
      );
      peakPost.position.set(mp.x, mp.height + 1.8, mp.z);
      this.scene.add(peakPost);
    });

    this.celestialDiscMesh = new THREE.Mesh(
      new THREE.SphereGeometry(14.0, 20, 20),
      new THREE.MeshBasicMaterial({ color: 0xffb366 })
    );
    this.celestialDiscMesh.position.set(-220, 115, -240);
    this.scene.add(this.celestialDiscMesh);

    const cloudMat = new THREE.MeshBasicMaterial({
      color: 0xfff0d9,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const cloudCoords = [
      { x: -580, y: 88, z: -160, s: 2.8 },
      { x: -340, y: 72, z: -90, s: 2.2 },
      { x: -125, y: 48, z: -74, s: 1.5 },
      { x: -55, y: 46, z: -58, s: 1.35 },
      { x: 18, y: 49, z: -68, s: 1.55 },
      { x: 82, y: 47, z: -52, s: 1.4 },
      { x: 380, y: 78, z: -85, s: 2.5 },
      { x: 620, y: 84, z: 60, s: 2.6 },
    ];
    cloudCoords.forEach((cc) => {
      const cg = new THREE.Group();
      cg.position.set(cc.x, cc.y, cc.z);
      cg.scale.set(cc.s, cc.s * 0.52, cc.s * 0.65);
      const puff1 = new THREE.Mesh(new THREE.SphereGeometry(3.4, 8, 8), cloudMat);
      const puff2 = new THREE.Mesh(new THREE.SphereGeometry(2.6, 8, 8), cloudMat);
      puff2.position.set(2.8, -0.4, 0.3);
      const puff3 = new THREE.Mesh(new THREE.SphereGeometry(2.5, 8, 8), cloudMat);
      puff3.position.set(-2.7, -0.5, -0.2);
      cg.add(puff1, puff2, puff3);
      this.scene.add(cg);
      this.cloudGroups.push(cg);
    });
  }

  private registerSeasonalGround(
    mat: THREE.MeshStandardMaterial,
    summerHex: number,
    springHex: number,
    winterHex: number
  ): THREE.MeshStandardMaterial {
    this.seasonalGroundMaterials.push({ mat, summerHex, springHex, winterHex });
    return mat;
  }

  private buildGroundAndRoads(): void {
    // 10x Mega-World Base Ground (-1100..+1100 X, -850..+850 Z) placed cleanly at y = -0.18
    const groundGeo = new THREE.PlaneGeometry(3000, 2400);
    const groundMat = this.registerSeasonalGround(
      new THREE.MeshStandardMaterial({
        color: 0x2d6a4f,
        roughness: 0.88,
        metalness: 0.04,
      }),
      0x2d6a4f,
      0x3d7d5e,
      0xdce6f2
    );
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, -0.18, 0);
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Non-overlapping biome ground pads with strictly separated Y heights to prevent Z-fighting
    const showaGround = new THREE.Mesh(
      new THREE.PlaneGeometry(142, 92),
      this.registerSeasonalGround(
        new THREE.MeshStandardMaterial({ color: 0x4f4236, roughness: 0.88 }),
        0x4f4236,
        0x57483c,
        0xcbd5e1
      )
    );
    showaGround.rotation.x = -Math.PI / 2;
    showaGround.position.set(-133, -0.08, -4);
    showaGround.receiveShadow = true;
    this.scene.add(showaGround);

    const neonFloorMat = new THREE.MeshStandardMaterial({
      color: 0x232733,
      roughness: 0.52,
      metalness: 0.22,
    });
    this.roadMaterials.push(neonFloorMat);
    const neonGround = new THREE.Mesh(new THREE.PlaneGeometry(84, 114), neonFloorMat);
    neonGround.rotation.x = -Math.PI / 2;
    neonGround.position.set(-18, -0.07, -14);
    neonGround.receiveShadow = true;
    this.scene.add(neonGround);

    const resGround = new THREE.Mesh(
      new THREE.PlaneGeometry(218, 108),
      this.registerSeasonalGround(
        new THREE.MeshStandardMaterial({ color: 0x45543f, roughness: 0.9 }),
        0x45543f,
        0x4c6146,
        0xd8e4f0
      )
    );
    resGround.rotation.x = -Math.PI / 2;
    resGround.position.set(-48, -0.06, 98);
    resGround.receiveShadow = true;
    this.scene.add(resGround);

    const haruGround = new THREE.Mesh(
      new THREE.PlaneGeometry(168, 310),
      this.registerSeasonalGround(
        new THREE.MeshStandardMaterial({ color: 0x415443, roughness: 0.88 }),
        0x415443,
        0x485e4a,
        0xd4e2f0
      )
    );
    haruGround.rotation.x = -Math.PI / 2;
    haruGround.position.set(112, -0.05, 0);
    haruGround.receiveShadow = true;
    this.scene.add(haruGround);

    // Town 2 (East): Saitama-Shintoshin Vice Metropolis Ground Pad
    const viceGround = new THREE.Mesh(
      new THREE.PlaneGeometry(540, 620),
      new THREE.MeshStandardMaterial({
        color: 0x1e2433,
        roughness: 0.56,
        metalness: 0.18,
      })
    );
    viceGround.rotation.x = -Math.PI / 2;
    viceGround.position.set(520, -0.09, 0);
    viceGround.receiveShadow = true;
    this.scene.add(viceGround);

    // Town 3 (West): Fujiyoshida & Mount Fuji Highland Ground Pad
    const fujiGround = new THREE.Mesh(
      new THREE.PlaneGeometry(620, 620),
      this.registerSeasonalGround(
        new THREE.MeshStandardMaterial({ color: 0x3d4f3c, roughness: 0.92 }),
        0x3d4f3c,
        0x475e46,
        0xe2ecf7
      )
    );
    fujiGround.rotation.x = -Math.PI / 2;
    fujiGround.position.set(-560, -0.1, 0);
    fujiGround.receiveShadow = true;
    this.scene.add(fujiGround);

    // Render ALL interconnected road segments with accurately tiled, axis-aligned 4-lane & 2-lane asphalt markings
    const fourLaneBaseTex = ProceduralTextures.createRoadTexture(true);
    const twoLaneBaseTex = ProceduralTextures.createRoadTexture(false);
    const roadMatCache = new Map<string, THREE.MeshStandardMaterial>();
    const getTiledRoadMat = (lengthM: number, isFourLane: boolean): THREE.MeshStandardMaterial => {
      const repeats = Math.max(1, Math.round(lengthM / 18));
      const key = `${isFourLane ? '4L' : '2L'}_${repeats}`;
      if (roadMatCache.has(key)) return roadMatCache.get(key)!;
      const clonedTex = (isFourLane ? fourLaneBaseTex : twoLaneBaseTex).clone();
      clonedTex.repeat.set(repeats, 1);
      clonedTex.needsUpdate = true;
      const mat = new THREE.MeshStandardMaterial({
        map: clonedTex,
        roughness: 0.72,
        metalness: 0.14,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      roadMatCache.set(key, mat);
      this.roadMaterials.push(mat);
      return mat;
    };

    const alleyStoneMat = new THREE.MeshStandardMaterial({
      color: 0x4a443d,
      roughness: 0.84,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    ROAD_SEGMENTS.forEach((seg, idx) => {
      const isNorthSouth = !seg.angle && seg.d > seg.w;
      const roadLen = isNorthSouth ? seg.d : seg.w;
      const roadWid = isNorthSouth ? seg.w : seg.d;
      const isFourLane = Boolean(seg.isMain || roadWid >= 9.4);
      const mat = seg.isPedestrianAlley ? alleyStoneMat : getTiledRoadMat(roadLen, isFourLane);

      // Build plane with U along driving axis so yellow centerlines always run cleanly along the road!
      const m = new THREE.Mesh(new THREE.PlaneGeometry(roadLen, roadWid), mat);
      m.rotation.x = -Math.PI / 2;
      if (isNorthSouth) {
        m.rotation.z = Math.PI / 2;
      } else if (seg.angle) {
        m.rotation.z = seg.angle;
      }
      // Strictly separate N-S, E-W, Diagonal, and Main arterial roads on Y so intersections never Z-fight
      const microOffset = (idx % 37) * 0.00012;
      let roadY = 0.024 + microOffset;
      if (seg.isPedestrianAlley) {
        roadY = 0.015 + microOffset;
      } else if (seg.angle) {
        roadY = 0.038 + microOffset;
      } else if (seg.isMain) {
        roadY = !isNorthSouth ? 0.048 + microOffset : 0.043 + microOffset;
      } else {
        roadY = !isNorthSouth ? 0.032 + microOffset : 0.024 + microOffset;
      }
      m.position.set(seg.x, roadY, seg.z);
      m.receiveShadow = true;
      this.scene.add(m);
    });

    // Clean Dark Asphalt Intersection Boxes & Glowing Traffic Light Gantries at Major City Crossroads
    const intersectionMat = new THREE.MeshStandardMaterial({
      color: 0x222732,
      roughness: 0.72,
      metalness: 0.14,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const signalPoleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.55, roughness: 0.4 });
    const signalGreenMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    const signalRedMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const majorCrossroads: Array<[number, number]> = [
      [-14, 0], [35, 0], [96, 0], [215, 0], [285, 0], [360, 0], [460, 0], [540, 0], [620, 0],
      [-14, 36], [215, 36], [360, 36], [460, 36], [-245, 0], [-345, 0],
    ];
    majorCrossroads.forEach(([ix, iz], iIdx) => {
      const box = new THREE.Mesh(new THREE.PlaneGeometry(13.2, 13.2), intersectionMat);
      box.rotation.x = -Math.PI / 2;
      box.position.set(ix, 0.056 + iIdx * 0.0001, iz);
      this.scene.add(box);

      // Corner Traffic Light Pole + Cantilever Arm
      const pole = new THREE.Group();
      pole.position.set(ix + 7.2, 0, iz - 7.2);
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 6.2, 7), signalPoleMat);
      mast.position.y = 3.1;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.16, 0.16), signalPoleMat);
      arm.position.set(-2.1, 5.8, 0);
      const housing = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.05, 0.32), signalPoleMat);
      housing.position.set(-3.2, 5.4, 0);
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.15, 6, 6),
        iIdx % 2 === 0 ? signalGreenMat : signalRedMat
      );
      bulb.position.set(-3.2, iIdx % 2 === 0 ? 5.12 : 5.68, 0.18);
      pole.add(mast, arm, housing, bulb);
      this.scene.add(pole);
    });

    // Build 5 Circular Roundabouts across all 3 towns
    ROUNDABOUTS.forEach((rb, rbIdx) => {
      const rbGroup = new THREE.Group();
      rbGroup.position.set(rb.x, 0, rb.z);

      const outerPavement = new THREE.Mesh(
        new THREE.CylinderGeometry(rb.outerRadius, rb.outerRadius, 0.04, 28),
        intersectionMat
      );
      outerPavement.position.y = 0.036 + rbIdx * 0.0005;
      rbGroup.add(outerPavement);

      const curbIsland = new THREE.Mesh(
        new THREE.CylinderGeometry(rb.islandRadius, rb.islandRadius + 0.25, 0.32, 22),
        this.sharedCurbMat
      );
      curbIsland.position.y = 0.16;
      rbGroup.add(curbIsland);

      const turfMat = this.registerSeasonalGround(
        new THREE.MeshStandardMaterial({ color: 0x3b7a4c, roughness: 0.85 }),
        0x3b7a4c,
        0xffa8c8,
        0xf0f6fc
      );
      const turf = new THREE.Mesh(
        new THREE.CylinderGeometry(rb.islandRadius - 0.35, rb.islandRadius - 0.35, 0.36, 22),
        turfMat
      );
      turf.position.y = 0.19;
      rbGroup.add(turf);

      const monument = new THREE.Mesh(
        new THREE.CylinderGeometry(0.75, 1.05, 2.8, 12),
        this.createWindowGlowMaterial(rbIdx === 3 ? 0xff4da6 : rbIdx === 4 ? 0xff922b : 0x7ce8ff)
      );
      monument.position.y = 1.55;
      rbGroup.add(monument);

      this.scene.add(rbGroup);
      this.addCollider(rb.id, rb.label, rb.x, rb.z, rb.islandRadius * 1.4, rb.islandRadius * 1.4);
    });

    const sidewalkGeo = new THREE.BoxGeometry(276, 0.14, 2.5);
    const curbGeo = new THREE.BoxGeometry(276, 0.17, 0.22);
    for (const side of [-1, 1]) {
      const sidewalk = new THREE.Mesh(sidewalkGeo, this.sharedSidewalkMat);
      sidewalk.position.set(-48, 0.09, side * 5.25);
      sidewalk.receiveShadow = true;
      this.scene.add(sidewalk);

      const curb = new THREE.Mesh(curbGeo, this.sharedCurbMat);
      curb.position.set(-48, 0.105, side * 3.92);
      this.scene.add(curb);
    }

    const crosswalkTex = ProceduralTextures.createCrosswalkTexture();
    const crosswalkMat = new THREE.MeshStandardMaterial({
      map: crosswalkTex,
      roughness: 0.7,
      metalness: 0.1,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    this.roadMaterials.push(crosswalkMat);

    const crosswalkX = [
      -520, -450, -350, -178, -142, -105, -82, -66, -44, -18, 4, 20, 35, 55, 96, 128, 158, 360, 460,
      560, 680,
    ];
    crosswalkX.forEach((cx, idx) => {
      const cw = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 7.2), crosswalkMat);
      cw.rotation.x = -Math.PI / 2;
      cw.position.set(cx, 0.064 + idx * 0.0001, 0);
      this.scene.add(cw);
    });
  }

  private addStorefrontDetails(
    group: THREE.Group,
    w: number,
    h: number,
    d: number,
    frontTowardPositiveZ: boolean,
    norenHex: number,
    hasBalcony: boolean = true,
    posterVariant: number = 0
  ): void {
    const dir = frontTowardPositiveZ ? 1 : -1;
    const faceZ = (d / 2) * dir;

    for (const px of [-w / 2 + 0.12, w / 2 - 0.12]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.26, h, 0.28), this.sharedTimberMat);
      pillar.position.set(px, h / 2, faceZ);
      group.add(pillar);
    }

    const lintel = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.2, 0.24, 0.36),
      this.sharedTimberMat
    );
    lintel.position.set(0, 2.85, faceZ + dir * 0.06);
    group.add(lintel);

    const doorGlowMat = this.createWindowGlowMaterial(0xffd485);
    const doorPane = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.25), doorGlowMat);
    // Offset cleanly by 0.09m from facade to eliminate coplanar flickering
    doorPane.position.set(0, 1.15, faceZ + dir * 0.09);
    if (!frontTowardPositiveZ) doorPane.rotation.y = Math.PI;
    group.add(doorPane);

    const norenMat = new THREE.MeshStandardMaterial({ color: norenHex, roughness: 0.85 });
    for (const nx of [-0.68, 0, 0.68]) {
      const flap = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.68, 0.06), norenMat);
      flap.position.set(nx, 2.18, faceZ + dir * 0.26);
      group.add(flap);
    }

    if (hasBalcony && h >= 5.2) {
      const balFloor = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.68, 0.14, 0.75),
        this.sharedTimberMat
      );
      balFloor.position.set(0, 3.25, faceZ + dir * 0.35);
      const balTopRail = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.68, 0.1, 0.1),
        this.sharedTimberMat
      );
      balTopRail.position.set(0, 4.05, faceZ + dir * 0.68);
      group.add(balFloor, balTopRail);
    }

    const posterTex = ProceduralTextures.createPosterTexture(posterVariant);
    const poster = new THREE.Mesh(
      new THREE.PlaneGeometry(0.85, 1.2),
      new THREE.MeshBasicMaterial({
        map: posterTex,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    poster.position.set(-w * 0.32, 1.65, faceZ + dir * 0.09);
    if (!frontTowardPositiveZ) poster.rotation.y = Math.PI;
    group.add(poster);

    for (const sideX of [-1.55, 1.55]) {
      const pot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.18, 0.38, 8),
        this.sharedPotMat
      );
      pot.position.set(sideX, 0.19, faceZ + dir * 0.42);
      const bush = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), this.sharedPlantMat);
      bush.position.set(sideX, 0.52, faceZ + dir * 0.42);
      group.add(pot, bush);
    }
  }

  private createTraditionalHouse(
    id: string,
    label: string,
    x: number,
    z: number,
    w: number,
    h: number,
    d: number,
    woodHex: string,
    roofHex: number,
    norenHex: number = 0x2b4c6e,
    posterVariant: number = 0,
    frontOverride?: boolean
  ): THREE.Group {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    const facadeTex = ProceduralTextures.createBuildingFacadeTexture('showa_wood', woodHex, true);
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({ map: facadeTex, roughness: 0.8 })
    );
    body.position.y = h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    const roofHexStr = '#' + roofHex.toString(16).padStart(6, '0');
    const roofTex = ProceduralTextures.createRoofTileTexture(roofHexStr);
    const roofMat = new THREE.MeshStandardMaterial({ map: roofTex, roughness: 0.68 });

    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.82, 2.35, 4), roofMat);
    roof.position.y = h + 1.12;
    roof.rotation.y = Math.PI / 4;
    roof.scale.set((w + 0.9) / Math.max(w, d), 1, (d + 0.9) / Math.max(w, d));
    roof.castShadow = true;
    group.add(roof);

    const snowCap = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.6, 0.22, d + 0.6),
      this.sharedSnowMat
    );
    snowCap.position.y = h + 0.16;
    snowCap.visible = false;
    group.add(snowCap);
    this.snowCapMeshes.push(snowCap);

    // Stone foundation plinth for real architectural grounding
    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.34, 0.28, d + 0.34),
      this.sharedCurbMat
    );
    plinth.position.y = 0.14;
    group.add(plinth);

    const frontTowardPositiveZ = frontOverride !== undefined ? frontOverride : z < 0;
    const dir = frontTowardPositiveZ ? 1 : -1;
    const eave = new THREE.Mesh(new THREE.BoxGeometry(w + 0.55, 0.2, 1.35), roofMat);
    eave.position.set(0, 2.8, (d / 2 + 0.52) * dir);
    eave.rotation.x = dir * 0.18;
    group.add(eave);

    // Front porch deck + wooden columns
    const porchDeck = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.72, 0.22, 1.15),
      this.sharedTimberMat
    );
    porchDeck.position.set(0, 0.11, (d / 2 + 0.55) * dir);
    group.add(porchDeck);
    for (const colX of [-w * 0.32, w * 0.32]) {
      const porchCol = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.13, 2.65, 8),
        this.sharedTimberMat
      );
      porchCol.position.set(colX, 1.45, (d / 2 + 0.92) * dir);
      group.add(porchCol);
    }

    // Upper-floor glowing multi-pane windows with shutters
    if (h >= 5.2) {
      const winGlow = this.createWindowGlowMaterial(0xffe0a3);
      const shutterMat = new THREE.MeshStandardMaterial({ color: roofHex, roughness: 0.7 });
      for (const wx of [-w * 0.26, w * 0.26]) {
        const winPane = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 1.15), winGlow);
        winPane.position.set(wx, h * 0.7, (d / 2 + 0.08) * dir);
        if (!frontTowardPositiveZ) winPane.rotation.y = Math.PI;
        const shutterL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.2, 0.08), shutterMat);
        shutterL.position.set(wx - 0.82, h * 0.7, (d / 2 + 0.07) * dir);
        const shutterR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.2, 0.08), shutterMat);
        shutterR.position.set(wx + 0.82, h * 0.7, (d / 2 + 0.07) * dir);
        group.add(winPane, shutterL, shutterR);
      }
    }

    // Rooftop chimney & side AC condenser unit
    const chimney = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 1.45, 0.65),
      new THREE.MeshStandardMaterial({ color: 0x6b3f35, roughness: 0.85 })
    );
    chimney.position.set(w * 0.28, h + 1.35, -d * 0.18);
    const acBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.62, 0.82),
      new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.55 })
    );
    acBox.position.set(w / 2 + 0.22, 0.65, 0);
    group.add(chimney, acBox);

    // Low garden wall & hedge for residential houses
    if (z > 40) {
      const hedge = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.34, 0.72, 0.45),
        this.sharedPlantMat
      );
      hedge.position.set(-w * 0.36, 0.36, (d / 2 + 1.25) * dir);
      const hedgeR = hedge.clone();
      hedgeR.position.x = w * 0.36;
      group.add(hedge, hedgeR);
    }

    this.addStorefrontDetails(group, w, h, d, frontTowardPositiveZ, norenHex, true, posterVariant);

    this.scene.add(group);
    this.addCollider(id, label, x, z, w + 0.5, d + 0.5);
    this.registerDestructibleBuilding(id, label, x, z, w, h, d, group, body);
    return group;
  }

  private buildShowaOldTown(): void {
    const recordShop = this.createTraditionalHouse(
      'bld_tasogare_records',
      'Tasogare Records',
      -36,
      -11.5,
      9.5,
      6.2,
      7.2,
      '#5c3d28',
      0x2c3540,
      0xc85a32,
      1
    );
    const recordSignTex = ProceduralTextures.createSignTexture(
      '黄昏レコード',
      'TASOGARE RECORDS • VINYL & TAPE',
      '#f4e7cc',
      '#241914',
      '#c85a32',
      false
    );
    const recordSignMat = new THREE.MeshStandardMaterial({
      map: recordSignTex,
      emissive: new THREE.Color(0xffd28a),
      emissiveIntensity: 0.35,
    });
    const recordSign = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.5, 0.25), recordSignMat);
    recordSign.position.set(0, 4.45, 3.85);
    recordShop.add(recordSign);
    this.neonSigns.push({ mat: recordSignMat, baseColor: 0xffd28a });

    const kissaten = this.createTraditionalHouse(
      'bld_kissaten_kohaku',
      'Kissaten Kohaku',
      -52,
      12.0,
      10.0,
      6.5,
      7.5,
      '#4a3223',
      0x3d2922,
      0x234d3c,
      0
    );
    const kissatenSignTex = ProceduralTextures.createSignTexture(
      '純喫茶 琥珀',
      'KISSATEN KOHAKU • SIPHON COFFEE',
      '#233d32',
      '#f7e8c8',
      '#d99b43',
      false
    );
    const kissatenSignMat = new THREE.MeshStandardMaterial({
      map: kissatenSignTex,
      emissive: new THREE.Color(0xffca7a),
      emissiveIntensity: 0.35,
    });
    const kissatenSign = new THREE.Mesh(new THREE.BoxGeometry(6.6, 1.5, 0.25), kissatenSignMat);
    kissatenSign.position.set(0, 4.5, -3.95);
    kissaten.add(kissatenSign);
    this.neonSigns.push({ mat: kissatenSignMat, baseColor: 0xffca7a });

    this.createOutdoorBench(-48.2, 6.2, Math.PI, 0x5c3824);

    this.createTraditionalHouse(
      'bld_showa_north_1',
      'Machiya Confectionery',
      -52,
      -12.0,
      8.5,
      5.8,
      7.0,
      '#63442d',
      0x343842,
      0x8c3b2b,
      2
    );
    this.createTraditionalHouse(
      'bld_showa_north_2',
      'Old Bookstore',
      -24,
      -11.5,
      7.5,
      6.0,
      6.8,
      '#543b28',
      0x2f3640,
      0x2c4a63,
      3
    );
    this.createTraditionalHouse(
      'bld_showa_south_1',
      'Tatami Maker',
      -36,
      12.0,
      8.5,
      5.6,
      7.0,
      '#5e432f',
      0x363b45,
      0x4f6b4a,
      0
    );
    this.createTraditionalHouse(
      'bld_showa_south_2',
      'Showa Barber',
      -23,
      11.5,
      7.0,
      5.5,
      6.5,
      '#694b35',
      0x2c3e50,
      0x7a3434,
      2
    );

    this.createTraditionalHouse(
      'bld_showa_west_1',
      'Soba & Udon Matsuya',
      -122,
      -11.2,
      8.8,
      5.8,
      6.8,
      '#5a3d28',
      0x2f3640,
      0xc83e2b,
      1
    );
    this.createTraditionalHouse(
      'bld_showa_west_2',
      'Tofu & Yuba Shop',
      -122,
      11.2,
      8.6,
      5.6,
      6.8,
      '#66462e',
      0x3b2c26,
      0x2b5876,
      0
    );
    this.createTraditionalHouse(
      'bld_showa_alley_1',
      'Showa Dagashiya Candy Shop',
      -134,
      -11.2,
      8.0,
      5.4,
      6.4,
      '#6b442a',
      0x3b2c26,
      0xe07a47,
      2
    );
    this.createTraditionalHouse(
      'bld_showa_alley_2',
      'Lantern & Umbrella Craft',
      -134,
      11.2,
      8.0,
      5.5,
      6.4,
      '#543b28',
      0x2c3540,
      0x3d6b52,
      3
    );
    this.createTraditionalHouse(
      'bld_showa_sento',
      'Kame-no-Yu Showa Sento Bathhouse',
      -156,
      -11.5,
      10.2,
      6.4,
      7.4,
      '#5a3d28',
      0x2c3540,
      0x2b5876,
      1
    );
    this.createTraditionalHouse(
      'bld_showa_rice_shop',
      'Yamamoto Rice & Miso Store',
      -156,
      11.5,
      8.8,
      5.6,
      6.8,
      '#63442d',
      0x3b2c26,
      0xd97843,
      0
    );

    const toriiMat = new THREE.MeshStandardMaterial({ color: 0xc83728, roughness: 0.52 });
    for (const [tz, scale] of [
      [-6.5, 1.0],
      [-26.5, 0.92],
      [-34.0, 0.88],
    ]) {
      const toriiGroup = new THREE.Group();
      toriiGroup.position.set(-66.5, 0, tz);
      toriiGroup.scale.set(scale, scale, scale);
      const leftPillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.26, 4.5, 10),
        toriiMat
      );
      leftPillar.position.set(-1.6, 2.25, 0);
      const rightPillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.26, 4.5, 10),
        toriiMat
      );
      rightPillar.position.set(1.6, 2.25, 0);
      const topBeam = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.34, 0.44), toriiMat);
      topBeam.position.set(0, 4.3, 0);
      const subBeam = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.24, 0.32), toriiMat);
      subBeam.position.set(0, 3.5, 0);
      toriiGroup.add(leftPillar, rightPillar, topBeam, subBeam);
      this.scene.add(toriiGroup);
    }

    const lanternStoneMat = new THREE.MeshStandardMaterial({ color: 0x8d8980, roughness: 0.88 });
    const lanternGlowMat = this.createWindowGlowMaterial(0xffcf78);
    for (const lz of [-8.2, -16.5, -24.5]) {
      for (const lx of [-64.2, -68.8]) {
        const lGroup = new THREE.Group();
        lGroup.position.set(lx, 0, lz);
        const ped = new THREE.Mesh(
          new THREE.CylinderGeometry(0.22, 0.3, 1.25, 6),
          lanternStoneMat
        );
        ped.position.y = 0.62;
        const lightBox = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.38), lanternGlowMat);
        lightBox.position.y = 1.42;
        const cap = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.32, 6), lanternStoneMat);
        cap.position.y = 1.75;
        lGroup.add(ped, lightBox, cap);
        this.scene.add(lGroup);
      }
    }

    this.createTraditionalHouse(
      'bld_inari_hokora',
      'Inari Shrine Sanctuary',
      -68,
      -13.5,
      6.4,
      4.8,
      5.4,
      '#7a281d',
      0x242830,
      0xc83728,
      0,
      true
    );

    const canopyGroup = new THREE.Group();
    canopyGroup.position.set(-96, 0, 0);
    const canopyRoofMat = new THREE.MeshBasicMaterial({
      color: 0xd9ecff,
      transparent: true,
      opacity: 0.26,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const canopyVault = new THREE.Mesh(new THREE.BoxGeometry(38, 0.4, 11.2), canopyRoofMat);
    canopyVault.position.set(0, 7.6, 0);
    canopyGroup.add(canopyVault);

    const archSignTex = ProceduralTextures.createSignTexture(
      'すずらん通り商店街',
      'SUZURAN SHOTENGAI ARCADE • EST 1968',
      '#1e3d33',
      '#fff6d6',
      '#e8a849',
      false
    );
    const archSignMat = new THREE.MeshStandardMaterial({
      map: archSignTex,
      emissive: new THREE.Color(0xffcf78),
      emissiveIntensity: 0.6,
    });
    const eastArchSign = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.6, 8.6), archSignMat);
    eastArchSign.position.set(19, 6.6, 0);
    canopyGroup.add(eastArchSign);
    this.neonSigns.push({ mat: archSignMat, baseColor: 0xffcf78 });
    this.scene.add(canopyGroup);

    this.createTraditionalHouse(
      'bld_shotengai_bakery',
      'Suzuran Bakery',
      -88,
      -10.8,
      9.0,
      5.8,
      6.8,
      '#6b442a',
      0x3b2c26,
      0xd97843,
      2
    );
    this.createTraditionalHouse(
      'bld_shotengai_books',
      'Kanda Used Books',
      -102,
      -10.8,
      9.0,
      6.0,
      6.8,
      '#543b28',
      0x2c3540,
      0x2b5876,
      0
    );
    this.createTraditionalHouse(
      'bld_shotengai_tea',
      'Uji Green Tea & Ceramics',
      -88,
      10.8,
      9.0,
      5.6,
      6.8,
      '#4f3b2a',
      0x2f3e35,
      0x3d6b52,
      1
    );
    this.createTraditionalHouse(
      'bld_shotengai_croquette',
      'Shotengai Croquette & Butcher',
      -102,
      10.8,
      9.0,
      5.8,
      6.8,
      '#613d28',
      0x363b45,
      0xc83e2b,
      3
    );

    this.createOutdoorBench(-88.0, 4.8, Math.PI, 0x6b442a);

    const bakeryCrate = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.58, 0.72),
      new THREE.MeshStandardMaterial({ color: 0xc88a4b, roughness: 0.75 })
    );
    bakeryCrate.position.set(-79.5, 0.84, -17.0);
    this.scene.add(bakeryCrate);

    const postbox = new THREE.Group();
    postbox.position.set(-26.5, 0, 6.8);
    const pbBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.42, 1.55, 14),
      new THREE.MeshStandardMaterial({ color: 0xc92a2a, roughness: 0.4 })
    );
    pbBody.position.y = 0.85;
    const pbCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.44, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xc92a2a, roughness: 0.4 })
    );
    pbCap.position.y = 1.6;
    postbox.add(pbBody, pbCap);
    this.scene.add(postbox);

    this.createPublicTelephoneBooth(-43.5, -6.4);
    this.createPublicTelephoneBooth(24.5, -6.4);
    this.createSingleVendingMachine(-28.2, -7.4, 0, 0xc93b2b);
    this.createRetroBicycle(-29.0, 6.8, 0.4, 0x2b5876);
    this.createRetroBicycle(-48.0, 6.2, 1.1, 0x3b6e52);
    this.createRetroBicycle(-10.5, -6.2, 0.2, 0xd97843);
    this.createRetroBicycle(29.0, 7.2, -0.5, 0x3b82f6);
  }

  private createPublicTelephoneBooth(x: number, z: number): void {
    const booth = new THREE.Group();
    booth.position.set(x, 0, z);
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x3d8c52, roughness: 0.4 });
    const glassGlow = this.createWindowGlowMaterial(0xd9f7e6);
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.25, 1.1), glassGlow);
    body.position.y = 1.12;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.22, 1.22), frameMat);
    roof.position.y = 2.3;
    booth.add(body, roof);
    this.scene.add(booth);
  }

  private createOutdoorBench(
    x: number,
    z: number,
    rotY: number,
    woodHex: number = 0x7d4e2d,
    y: number = 0
  ): void {
    const bench = new THREE.Group();
    bench.position.set(x, y, z);
    bench.rotation.y = rotY;
    const mat = new THREE.MeshStandardMaterial({ color: woodHex, roughness: 0.8 });
    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.18, 0.85), mat);
    seat.position.y = 0.46;
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.58, 0.14), mat);
    back.position.set(0, 0.78, -0.35);
    bench.add(seat, back);
    this.scene.add(bench);
  }

  private createSingleVendingMachine(x: number, z: number, rotY: number, bodyHex: number): void {
    const vm = new THREE.Group();
    vm.position.set(x, 0, z);
    vm.rotation.y = rotY;
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 2.1, 0.9),
      new THREE.MeshStandardMaterial({ color: bodyHex, roughness: 0.42 })
    );
    body.position.y = 1.05;
    const frontMat = new THREE.MeshStandardMaterial({
      color: 0xfff8e7,
      emissive: new THREE.Color(0xffe299),
      emissiveIntensity: 0.72,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const display = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 1.2), frontMat);
    display.position.set(0, 1.22, 0.48);
    vm.add(body, display);
    this.scene.add(vm);
    this.neonSigns.push({ mat: frontMat, baseColor: 0xffe299 });
  }

  private createRetroBicycle(
    x: number,
    z: number,
    rotY: number,
    frameHex: number
  ): THREE.Group {
    const bike = new THREE.Group();
    bike.position.set(x, 0, z);
    bike.rotation.y = rotY;
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x22262e, roughness: 0.7 });
    const frameMat = new THREE.MeshStandardMaterial({
      color: frameHex,
      metalness: 0.4,
      roughness: 0.4,
    });

    const w1 = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 12), wheelMat);
    w1.rotation.x = Math.PI / 2;
    w1.position.set(-0.55, 0.42, 0);
    const w2 = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 12), wheelMat);
    w2.rotation.x = Math.PI / 2;
    w2.position.set(0.55, 0.42, 0);

    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 0.08), frameMat);
    bar.position.set(0, 0.65, 0);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.65, 6), frameMat);
    handle.position.set(0.45, 0.85, 0);
    const saddle = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.08, 0.18),
      new THREE.MeshStandardMaterial({ color: 0x3b2416 })
    );
    saddle.position.set(-0.32, 0.82, 0);
    const basket = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.28, 0.42),
      new THREE.MeshStandardMaterial({ color: 0xd9cbb8 })
    );
    basket.position.set(0.65, 0.92, 0);

    bike.add(w1, w2, bar, handle, saddle, basket);
    this.scene.add(bike);
    return bike;
  }

  private createParkedSedan(
    x: number,
    z: number,
    rotY: number,
    bodyHex: number,
    isTaxi: boolean = false
  ): void {
    const car = new THREE.Group();
    car.position.set(x, 0, z);
    car.rotation.y = rotY;
    const bodyMat = new THREE.MeshStandardMaterial({
      color: bodyHex,
      roughness: 0.35,
      metalness: 0.25,
    });
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.68, 4.1), bodyMat);
    base.position.y = 0.52;
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(1.72, 0.62, 2.0),
      new THREE.MeshStandardMaterial({ color: 0x222938, roughness: 0.2 })
    );
    cabin.position.set(0, 1.12, -0.1);
    car.add(base, cabin);
    if (isTaxi) {
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.22, 0.24),
        this.createWindowGlowMaterial(0xffd43b)
      );
      sign.position.set(0, 1.5, 0);
      car.add(sign);
    }
    this.scene.add(car);
  }

  private createNeonBuilding(
    id: string,
    label: string,
    x: number,
    z: number,
    w: number,
    h: number,
    d: number,
    wallHex: string,
    signTextJp: string,
    signSubEn: string,
    neonColorHex: number,
    signBgHex: string,
    posterVariant: number = 1,
    frontTowardPosZOverride?: boolean,
    isHighRiseGlass: boolean = false
  ): THREE.Group {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    const tex = ProceduralTextures.createBuildingFacadeTexture(
      isHighRiseGlass ? 'highrise_glass' : 'neon_tile',
      wallHex,
      true
    );
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({
        map: tex,
        roughness: isHighRiseGlass ? 0.32 : 0.62,
        metalness: isHighRiseGlass ? 0.45 : 0.12,
      })
    );
    body.position.y = h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    const parapet = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.3, 0.35, d + 0.3),
      new THREE.MeshStandardMaterial({ color: 0x181d29, roughness: 0.7 })
    );
    parapet.position.y = h + 0.18;
    group.add(parapet);

    const snowCap = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.2, 0.22, d + 0.2),
      this.sharedSnowMat
    );
    snowCap.position.y = h + 0.44;
    snowCap.visible = false;
    group.add(snowCap);
    this.snowCapMeshes.push(snowCap);

    const acUnit = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 1.1, 1.4),
      new THREE.MeshStandardMaterial({ color: 0x646d7a })
    );
    acUnit.position.set(w * 0.2, h + 0.65, 0);
    group.add(acUnit);

    if (h >= 16.0) {
      const crownTier = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.76, 3.4, d * 0.76),
        new THREE.MeshStandardMaterial({
          map: tex,
          roughness: 0.3,
          metalness: 0.5,
        })
      );
      crownTier.position.set(0, h + 1.7, 0);
      group.add(crownTier);

      const skyBand = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.8, 0.65, d * 0.8),
        this.createWindowGlowMaterial(neonColorHex)
      );
      skyBand.position.set(0, h + 3.2, 0);
      group.add(skyBand);

      const spire = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.2, 5.5, 8),
        new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.7 })
      );
      spire.position.set(0, h + 6.0, 0);
      const beacon = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xff3b5c })
      );
      beacon.position.set(0, h + 8.8, 0);
      group.add(spire, beacon);
    } else if (h >= 9.0) {
      const tank = new THREE.Mesh(
        new THREE.CylinderGeometry(0.95, 0.95, 1.8, 10),
        new THREE.MeshStandardMaterial({ color: 0xc8cfd8, roughness: 0.5 })
      );
      tank.position.set(-w * 0.24, h + 1.2, -d * 0.18);
      group.add(tank);
    }

    const frontTowardPositiveZ =
      frontTowardPosZOverride !== undefined ? frontTowardPosZOverride : z < 0;
    const dir = frontTowardPositiveZ ? 1 : -1;
    const frontZ = (d / 2 + 0.22) * dir;

    this.addStorefrontDetails(
      group,
      w,
      h,
      d,
      frontTowardPositiveZ,
      neonColorHex,
      true,
      posterVariant
    );

    const hSignTex = ProceduralTextures.createSignTexture(
      signTextJp,
      signSubEn,
      signBgHex,
      '#ffffff',
      '#' + neonColorHex.toString(16).padStart(6, '0'),
      false
    );
    const hSignMat = new THREE.MeshStandardMaterial({
      map: hSignTex,
      emissive: new THREE.Color(neonColorHex),
      emissiveIntensity: 0.75,
    });
    const hSign = new THREE.Mesh(new THREE.BoxGeometry(w * 0.84, 1.5, 0.25), hSignMat);
    hSign.position.set(0, 4.65, frontZ);
    group.add(hSign);
    this.neonSigns.push({ mat: hSignMat, baseColor: neonColorHex });

    const vSignTex = ProceduralTextures.createSignTexture(
      signTextJp,
      '',
      signBgHex,
      '#ffffff',
      '#' + neonColorHex.toString(16).padStart(6, '0'),
      true
    );
    const vSignMat = new THREE.MeshStandardMaterial({
      map: vSignTex,
      emissive: new THREE.Color(neonColorHex),
      emissiveIntensity: 0.9,
    });
    const vSign = new THREE.Mesh(new THREE.BoxGeometry(0.95, 4.5, 0.28), vSignMat);
    vSign.position.set(w / 2 + 0.55, Math.min(h * 0.64, 10.5), frontZ * 0.6);
    group.add(vSign);
    this.neonSigns.push({ mat: vSignMat, baseColor: neonColorHex });

    // Vice City Neons: glowing vertical corner neon strips + horizontal Art Deco roof trim
    const neonTubeMat = new THREE.MeshStandardMaterial({
      color: neonColorHex,
      emissive: new THREE.Color(neonColorHex),
      emissiveIntensity: 1.4,
      roughness: 0.2,
    });
    const trimBar = new THREE.Mesh(new THREE.BoxGeometry(w + 0.36, 0.22, 0.22), neonTubeMat);
    trimBar.position.set(0, h - 0.2, frontZ);
    group.add(trimBar);
    for (const sideSign of [-1, 1]) {
      const cornerTube = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, Math.min(h * 0.85, 22), 0.18),
        neonTubeMat
      );
      cornerTube.position.set(sideSign * (w / 2 + 0.08), Math.min(h * 0.45, 11.5), frontZ);
      group.add(cornerTube);
    }
    this.neonSigns.push({ mat: neonTubeMat, baseColor: neonColorHex });

    // Project2DFX: glowing distant light corona sprite on tall towers
    if (h >= 14.0) {
      const coronaTex = ProceduralTextures.createCoronaTexture('#' + neonColorHex.toString(16).padStart(6, '0'));
      const corona = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: coronaTex,
          transparent: true,
          opacity: 0.62,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      corona.scale.set(9.5, 9.5, 1);
      corona.position.set(0, h + (h >= 16 ? 8.8 : 1.5), 0);
      group.add(corona);
    }

    this.scene.add(group);
    this.addCollider(id, label, x, z, w + 0.5, d + 0.5);
    this.registerDestructibleBuilding(id, label, x, z, w, h, d, group, body);
    return group;
  }

  private buildCommercialAndNightlifeDistricts(): void {
    const ramenBld = this.createNeonBuilding(
      'bld_ramen_tatsu',
      'Ramen Tatsu',
      -6,
      -11.5,
      8.8,
      9.2,
      7.2,
      '#2c3040',
      'ラーメン龍',
      'RAMEN TATSU • MIDNIGHT SHOYU',
      0xff3b5c,
      '#3a101b',
      1
    );
    for (const lx of [-2.8, 0, 2.8]) {
      const lanternMat = new THREE.MeshStandardMaterial({
        color: 0xe63946,
        emissive: new THREE.Color(0xff4d29),
        emissiveIntensity: 0.8,
      });
      const lantern = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.32, 0.75, 10),
        lanternMat
      );
      lantern.position.set(lx, 2.75, 4.1);
      ramenBld.add(lantern);
      this.neonSigns.push({ mat: lanternMat, baseColor: 0xff4d29 });
    }

    this.createNeonBuilding(
      'bld_starlight_arcade',
      'Starlight Arcade',
      10,
      11.8,
      9.6,
      9.8,
      7.4,
      '#23293d',
      'ゲーム星光',
      'STARLIGHT ARCADE • 100 YEN',
      0x29e3ff,
      '#10243b',
      3
    );
    this.createNeonBuilding(
      'bld_neon_snack',
      'Snack Bar Yume',
      11,
      -12.0,
      7.8,
      11.5,
      6.8,
      '#282538',
      'スナック夢',
      'SNACK YUME • KARAOKE',
      0xe042ff,
      '#2a1038',
      1
    );
    this.createNeonBuilding(
      'bld_neon_jazz',
      'Electric Camera & Tape',
      -5,
      12.0,
      8.0,
      9.2,
      7.0,
      '#263142',
      '電器とテープ',
      'AUDIO & CASSETTE 1986',
      0xffb829,
      '#33220a',
      2
    );

    this.createNeonBuilding(
      'bld_karaoke_gingaza',
      'Club Gingaza Karaoke & Live House',
      -4,
      -38.5,
      11.2,
      15.5,
      7.4,
      '#1f2236',
      'カラオケ銀河座',
      'CLUB GINGAZA • LIVE & KARAOKE',
      0xff4da6,
      '#2d1038',
      3,
      true
    );
    this.createNeonBuilding(
      'bld_office_tower_chuo',
      'Chuo Dai-Ichi 30F Landmark Tower',
      14,
      -38.5,
      11.5,
      26.0,
      7.6,
      '#1d2638',
      '第一ランドマーク',
      'CHUO 30F LANDMARK TOWER • ELEVATOR',
      0x42d9e8,
      '#102033',
      1,
      true,
      true
    );
    this.createNeonBuilding(
      'bld_downtown_bank',
      'Chuo Trust Bank & Securities Tower',
      -26,
      -38.5,
      11.5,
      20.5,
      7.6,
      '#1e293b',
      '中央信託銀行',
      'DOWNTOWN FINANCIAL PLAZA',
      0xffd43b,
      '#1b2436',
      0,
      true,
      true
    );
    this.createNeonBuilding(
      'bld_downtown_cinema_north',
      'Orion Grand Theater & Jazz Dining',
      -4,
      -58.0,
      13.0,
      16.2,
      7.4,
      '#261f38',
      'オリオン劇場',
      'ORION GRAND CINEMA & DINING',
      0xff5c33,
      '#301420',
      2,
      true
    );
    this.createNeonBuilding(
      'bld_downtown_telecom_tower',
      'Kanto Telecom & Media Skyscraper',
      14,
      -58.0,
      11.8,
      23.5,
      7.6,
      '#17253b',
      '関東テレコム',
      'KANTO TELECOM BROADCAST TOWER',
      0x38bdf8,
      '#0f172a',
      1,
      true,
      true
    );
    this.createNeonBuilding(
      'bld_downtown_west_plaza',
      'Natsukage Trade Center Tower',
      -26,
      -58.0,
      11.5,
      19.0,
      7.4,
      '#1e293b',
      '貿易センタービル',
      'NATSUKAGE TRADE CENTER',
      0xa78bfa,
      '#1e1b4b',
      3,
      true,
      true
    );

    const mallBld = this.createNeonBuilding(
      'bld_chuo_shopping_mall',
      'Chuo Plaza Department Store & Mall',
      2,
      30.5,
      16.0,
      15.5,
      7.6,
      '#2b334a',
      '中央デパート',
      'CHUO DEPT STORE • 1F / 3F / RF',
      0xff4da6,
      '#2d1233',
      1,
      false
    );
    const rooftopWheel = new THREE.Mesh(
      new THREE.RingGeometry(2.2, 2.8, 16),
      new THREE.MeshBasicMaterial({ color: 0xff4da6, side: THREE.DoubleSide })
    );
    rooftopWheel.position.set(-3.5, 18.2, 0);
    mallBld.add(rooftopWheel);

    this.createNeonBuilding(
      'bld_daikoku_supermarket',
      'Daikoku Family Supermarket',
      -28,
      30.5,
      14.0,
      8.2,
      7.4,
      '#3d2b2b',
      '大黒屋スーパー',
      'DAIKOKU SUPERMARKET • FRESH & DAILY',
      0xff5c33,
      '#4a1410',
      2,
      false
    );
    this.createNeonBuilding(
      'bld_showa_cinema',
      'Meigaza Retro Cinema',
      -48,
      30.5,
      11.0,
      10.4,
      7.2,
      '#302438',
      '名画座シネマ',
      'MEIGAZA CINEMA • DOUBLE FEATURE',
      0xffb833,
      '#381c14',
      0,
      false
    );

    const parkingGroup = new THREE.Group();
    parkingGroup.position.set(-19, 0, 13.0);
    const deckMat = new THREE.MeshStandardMaterial({ color: 0x6e7682, roughness: 0.8 });
    for (const py of [0.2, 2.8, 5.4]) {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.35, 6.2), deckMat);
      slab.position.y = py;
      parkingGroup.add(slab);
    }
    const pSignTex = ProceduralTextures.createSignTexture(
      '立体駐車場 P',
      'SUPERCENTER MULTISTORY PARKING',
      '#1a365d',
      '#ffffff',
      '#42d9e8',
      false
    );
    const pSign = new THREE.Mesh(
      new THREE.BoxGeometry(6.4, 1.1, 0.22),
      new THREE.MeshBasicMaterial({ map: pSignTex })
    );
    pSign.position.set(0, 6.2, 3.2);
    parkingGroup.add(pSign);
    this.scene.add(parkingGroup);

    const vendingColors = [0xd93838, 0x2b6cb0, 0xf2efe9];
    vendingColors.forEach((col, idx) => {
      this.createSingleVendingMachine(2.2 + idx * 1.65, -14.8, 0, col);
    });
    this.addCollider('col_vending_row', 'Vending Machines', 3.85, -14.8, 5.4, 1.4);

    this.createParkedSedan(-22.0, 22.5, Math.PI / 2, 0x3b6e8c, false);
    this.createParkedSedan(16.0, 22.5, -Math.PI / 2, 0xb83b2b, false);
  }

  private buildResidentialAndSchoolDistrict(): void {
    this.createTraditionalHouse(
      'bld_mizuno_family_home',
      'Mizuno Family Residence',
      -20,
      52.0,
      9.4,
      5.8,
      7.0,
      '#dcd2c0',
      0x2c4259,
      0x3b5998,
      2,
      false
    );
    this.createTraditionalHouse(
      'bld_res_tanaka',
      'Tanaka Residence',
      -34,
      52.0,
      8.4,
      5.5,
      6.6,
      '#cfc4b0',
      0x5c3828,
      0x3d6b52,
      0,
      false
    );
    this.createTraditionalHouse(
      'bld_res_nobi',
      'Nobi Family House',
      -54,
      52.0,
      8.6,
      5.8,
      6.8,
      '#e3d9c6',
      0x2b5876,
      0xd97843,
      1,
      false
    );
    this.createTraditionalHouse(
      'bld_res_kasuga',
      'Kasuga Family House',
      -94,
      52.0,
      8.8,
      5.6,
      6.8,
      '#f0e6d2',
      0xc84b31,
      0x2c8c56,
      2,
      false
    );
    this.createTraditionalHouse(
      'bld_res_saito',
      'Saito Garden House',
      -20,
      68.5,
      8.8,
      5.6,
      6.8,
      '#d8cbb8',
      0x34495e,
      0x8c3b2b,
      1,
      false
    );
    this.createTraditionalHouse(
      'bld_res_suzuki',
      'Suzuki Corner House',
      -36,
      68.5,
      8.4,
      5.4,
      6.6,
      '#d4c8b4',
      0x2f4f4f,
      0x3b5998,
      0,
      false
    );
    this.createTraditionalHouse(
      'bld_res_yamada',
      'Yamada Suburban Home',
      -20,
      98.0,
      9.0,
      5.8,
      7.0,
      '#e0d6c3',
      0x7a3434,
      0x4f6b4a,
      3,
      false
    );
    this.createTraditionalHouse(
      'bld_res_ito',
      'Ito Two-Story Home',
      -36,
      98.0,
      8.6,
      5.6,
      6.8,
      '#d6ccb8',
      0x2c3e50,
      0xd97843,
      1,
      false
    );
    this.createTraditionalHouse(
      'bld_res_south_1',
      'Morita Family House',
      -22,
      128.0,
      8.8,
      5.6,
      6.8,
      '#e3d9c6',
      0x3b4d5e,
      0x2b5876,
      2,
      false
    );
    this.createTraditionalHouse(
      'bld_res_south_2',
      'Hayashi Garden Residence',
      6,
      128.0,
      8.8,
      5.8,
      6.8,
      '#dcd2c0',
      0x5c3828,
      0xc85a32,
      0,
      false
    );

    const danchiPositions = [
      { id: 'bld_minami_apartments_1', x: -4, z: 68.5, w: 13.5, h: 11.2 },
      { id: 'bld_minami_apartments_2', x: 26, z: 74.0, w: 14.5, h: 13.5 },
      { id: 'bld_minami_apartments_3', x: 6, z: 98.0, w: 14.0, h: 12.2 },
      { id: 'bld_minami_apartments_4', x: 28, z: 104.0, w: 14.5, h: 14.0 },
    ];
    danchiPositions.forEach((dp) => {
      const aptGroup = new THREE.Group();
      aptGroup.position.set(dp.x, 0, dp.z);
      const aptMat = new THREE.MeshStandardMaterial({
        map: ProceduralTextures.createBuildingFacadeTexture('harukawa_plaster', '#e2dcd0', true),
        roughness: 0.78,
      });
      const aptBody = new THREE.Mesh(new THREE.BoxGeometry(dp.w, dp.h, 6.8), aptMat);
      aptBody.position.y = dp.h / 2;
      aptBody.castShadow = true;
      aptGroup.add(aptBody);

      const snowRoof = new THREE.Mesh(
        new THREE.BoxGeometry(dp.w + 0.3, 0.22, 7.0),
        this.sharedSnowMat
      );
      snowRoof.position.y = dp.h + 0.14;
      snowRoof.visible = false;
      aptGroup.add(snowRoof);
      this.snowCapMeshes.push(snowRoof);

      this.scene.add(aptGroup);
      this.addCollider(dp.id, 'Minami Danchi Apartments', dp.x, dp.z, dp.w + 0.5, 7.2);
      this.registerDestructibleBuilding(
        dp.id,
        'Minami Danchi Apartments',
        dp.x,
        dp.z,
        dp.w,
        dp.h,
        6.8,
        aptGroup,
        aptBody
      );
    });

    const schoolGroup = new THREE.Group();
    schoolGroup.position.set(-68, 0, 82.0);
    const schoolMat = new THREE.MeshStandardMaterial({
      map: ProceduralTextures.createBuildingFacadeTexture('harukawa_plaster', '#efe8d8', true),
      roughness: 0.72,
    });
    const schoolBody = new THREE.Mesh(new THREE.BoxGeometry(22.0, 9.6, 8.2), schoolMat);
    schoolBody.position.y = 4.8;
    schoolBody.castShadow = true;
    schoolGroup.add(schoolBody);

    const schoolSnow = new THREE.Mesh(
      new THREE.BoxGeometry(22.4, 0.24, 8.5),
      this.sharedSnowMat
    );
    schoolSnow.position.y = 9.74;
    schoolSnow.visible = false;
    schoolGroup.add(schoolSnow);
    this.snowCapMeshes.push(schoolSnow);

    const clockTower = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 3.2, 3.6),
      new THREE.MeshStandardMaterial({ color: 0x3b4d5e })
    );
    clockTower.position.set(0, 11.2, 0);
    const clockFace = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.1, 0.2, 16),
      this.createWindowGlowMaterial(0xfff8e7)
    );
    clockFace.rotation.x = Math.PI / 2;
    clockFace.position.set(0, 11.2, -1.85);
    schoolGroup.add(clockTower, clockFace);

    const schoolSignTex = ProceduralTextures.createSignTexture(
      '夏影第一学園',
      'NATSUKAGE MUNICIPAL SCHOOL • CLASS 3-B',
      '#1e3d33',
      '#ffffff',
      '#e8a849',
      false
    );
    const schoolSign = new THREE.Mesh(
      new THREE.BoxGeometry(8.4, 1.3, 0.25),
      new THREE.MeshStandardMaterial({
        map: schoolSignTex,
        emissive: new THREE.Color(0xffe299),
        emissiveIntensity: 0.45,
      })
    );
    schoolSign.position.set(0, 5.2, -4.2);
    schoolGroup.add(schoolSign);
    this.scene.add(schoolGroup);
    this.addCollider('bld_natsukage_school', 'Natsukage Municipal School', -68, 82.0, 22.5, 8.6);
    this.registerDestructibleBuilding(
      'bld_natsukage_school',
      'Natsukage Municipal School',
      -68,
      82.0,
      22.0,
      9.6,
      8.2,
      schoolGroup,
      schoolBody
    );

    const yardSand = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 14),
      this.registerSeasonalGround(
        new THREE.MeshStandardMaterial({ color: 0xb89f7d, roughness: 0.92 }),
        0xb89f7d,
        0xc4a888,
        0xe2ecf5
      )
    );
    yardSand.rotation.x = -Math.PI / 2;
    yardSand.position.set(-68, 0.008, 66.5);
    this.scene.add(yardSand);

    const trackRing = new THREE.Mesh(
      new THREE.RingGeometry(4.2, 5.2, 24),
      new THREE.MeshBasicMaterial({
        color: 0xf4efe6,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    trackRing.rotation.x = -Math.PI / 2;
    trackRing.position.set(-68, 0.016, 66.5);
    this.scene.add(trackRing);

    const sportsCourt = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 12),
      new THREE.MeshStandardMaterial({ color: 0x2f6b56, roughness: 0.85 })
    );
    sportsCourt.rotation.x = -Math.PI / 2;
    sportsCourt.position.set(-94, 0.008, 74);
    this.scene.add(sportsCourt);

    const parkGrass = new THREE.Mesh(
      new THREE.PlaneGeometry(26, 20),
      this.registerSeasonalGround(
        new THREE.MeshStandardMaterial({ color: 0x3b6e48, roughness: 0.9 }),
        0x3b6e48,
        0x4a7c56,
        0xeaf2fa
      )
    );
    parkGrass.rotation.x = -Math.PI / 2;
    parkGrass.position.set(14, 0.008, 62);
    this.scene.add(parkGrass);

    const pipeGroup = new THREE.Group();
    pipeGroup.position.set(9.5, 0, 64.5);
    const pipeMat = new THREE.MeshStandardMaterial({ color: 0x999da3, roughness: 0.85 });
    const pipeGeo = new THREE.CylinderGeometry(0.58, 0.58, 2.4, 14);
    for (const [px, py] of [
      [-0.62, 0.58],
      [0.62, 0.58],
      [0, 1.56],
    ]) {
      const p = new THREE.Mesh(pipeGeo, pipeMat);
      p.rotation.z = Math.PI / 2;
      p.position.set(0, py, px);
      pipeGroup.add(p);
    }
    this.scene.add(pipeGroup);

    const swingGroup = new THREE.Group();
    swingGroup.position.set(17.5, 0, 63.5);
    const swingMat = new THREE.MeshStandardMaterial({ color: 0xe06a3b, roughness: 0.5 });
    const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.6, 8), swingMat);
    topBar.rotation.z = Math.PI / 2;
    topBar.position.y = 2.6;
    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.7, 8), swingMat);
    legL.position.set(-1.7, 1.35, 0);
    const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.7, 8), swingMat);
    legR.position.set(1.7, 1.35, 0);
    swingGroup.add(topBar, legL, legR);
    this.scene.add(swingGroup);

    this.createOutdoorBench(12.0, 58.0, Math.PI, 0x7d4e2d);
    this.createSingleVendingMachine(4.5, 53.5, 0, 0x2b6cb0);
  }

  private buildHarukawaDistrict(): void {
    // Trans-Regional Railway Ballast & Dual Steel Rails spanning X: -500 (Fuji) to +500 (Saitama)
    const ewBallast = new THREE.Mesh(
      new THREE.PlaneGeometry(1020, 4.0),
      new THREE.MeshStandardMaterial({
        color: 0x4a4642,
        roughness: 0.95,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    ewBallast.rotation.x = -Math.PI / 2;
    ewBallast.position.set(0, 0.06, -21.5);
    this.scene.add(ewBallast);

    const ewSleeperGeo = new THREE.BoxGeometry(0.32, 0.09, 2.5);
    for (let sx = -500; sx <= 500; sx += 3.2) {
      const sleeper = new THREE.Mesh(ewSleeperGeo, this.sharedTimberMat);
      sleeper.position.set(sx, 0.085, -21.5);
      this.scene.add(sleeper);
    }

    for (const rz of [-22.1, -20.9]) {
      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(1020, 0.14, 0.12),
        this.sharedRailSteelMat
      );
      rail.position.set(0, 0.135, rz);
      this.scene.add(rail);
    }

    TRAIN_STATIONS.forEach((st) => {
      const stGroup = new THREE.Group();
      stGroup.position.set(st.trackX, 0, -18.2);

      const platform = new THREE.Mesh(
        new THREE.BoxGeometry(16, 0.55, 3.6),
        new THREE.MeshStandardMaterial({ color: 0x7a808a, roughness: 0.85 })
      );
      platform.position.set(0, 0.28, 0);
      stGroup.add(platform);

      const yellowLine = new THREE.Mesh(
        new THREE.PlaneGeometry(15.4, 0.22),
        new THREE.MeshBasicMaterial({
          color: 0xf2c94c,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        })
      );
      yellowLine.rotation.x = -Math.PI / 2;
      yellowLine.position.set(0, 0.57, -1.45);
      stGroup.add(yellowLine);

      const roofCanopy = new THREE.Mesh(
        new THREE.BoxGeometry(14.5, 0.22, 3.2),
        new THREE.MeshStandardMaterial({ color: 0x2c465e, roughness: 0.65 })
      );
      roofCanopy.position.set(0, 3.55, 0);
      stGroup.add(roofCanopy);

      const signTex = ProceduralTextures.createSignTexture(
        st.nameJp,
        `${st.nameEn.toUpperCase()} • BOARD TRAIN [E]`,
        '#ffffff',
        '#1a365d',
        '#2b6cb0',
        false
      );
      const signMat = new THREE.MeshStandardMaterial({
        map: signTex,
        emissive: new THREE.Color(0xd9ecff),
        emissiveIntensity: 0.5,
      });
      const signBoard = new THREE.Mesh(new THREE.BoxGeometry(6.2, 1.15, 0.2), signMat);
      signBoard.position.set(0, 3.1, 0);
      stGroup.add(signBoard);
      this.neonSigns.push({ mat: signMat, baseColor: 0xd9ecff });

      const bench = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 0.42, 0.75),
        new THREE.MeshStandardMaterial({ color: 0x8c5a36 })
      );
      bench.position.set(3.5, 0.75, 0.6);
      stGroup.add(bench);

      this.scene.add(stGroup);
    });

    this.commuterTrainGroup = new THREE.Group();
    this.commuterTrainGroup.position.set(36, 0.22, -21.5);
    const trainBodyMat = new THREE.MeshStandardMaterial({ color: 0x2e6f56, roughness: 0.45 });
    const trainStripeMat = new THREE.MeshStandardMaterial({ color: 0xf4ead5 });
    const trainWinGlow = this.createWindowGlowMaterial(0xffeab3);

    for (const carOffset of [-6.4, 6.4]) {
      const carGroup = new THREE.Group();
      carGroup.position.set(carOffset, 0, 0);
      const floor = new THREE.Mesh(
        new THREE.BoxGeometry(11.6, 0.25, 2.6),
        new THREE.MeshStandardMaterial({ color: 0x4a525d })
      );
      floor.position.y = 0.42;
      const roof = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.25, 2.6), trainBodyMat);
      roof.position.y = 3.05;
      const lowerWallNorth = new THREE.Mesh(
        new THREE.BoxGeometry(11.6, 1.15, 0.14),
        trainBodyMat
      );
      lowerWallNorth.position.set(0, 1.05, -1.25);
      const lowerWallSouth = new THREE.Mesh(
        new THREE.BoxGeometry(11.6, 1.15, 0.14),
        trainBodyMat
      );
      lowerWallSouth.position.set(0, 1.05, 1.25);
      const stripeSouth = new THREE.Mesh(
        new THREE.BoxGeometry(11.64, 0.42, 0.16),
        trainStripeMat
      );
      stripeSouth.position.set(0, 1.35, 1.28);
      const seatMat = new THREE.MeshStandardMaterial({ color: 0x9c3b2e });
      const northBench = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.42, 0.55), seatMat);
      northBench.position.set(0, 0.72, -0.88);
      const winBand = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.18, 2.58), trainWinGlow);
      winBand.position.y = 2.65;
      carGroup.add(floor, roof, lowerWallNorth, lowerWallSouth, stripeSouth, northBench, winBand);
      this.commuterTrainGroup.add(carGroup);
    }
    this.scene.add(this.commuterTrainGroup);

    const stationBldGroup = new THREE.Group();
    stationBldGroup.position.set(36, 0, -14.2);
    const stationBld = new THREE.Mesh(
      new THREE.BoxGeometry(11, 5.2, 4.4),
      new THREE.MeshStandardMaterial({
        map: ProceduralTextures.createBuildingFacadeTexture('harukawa_plaster', '#dce3e8', true),
        roughness: 0.75,
      })
    );
    stationBld.position.y = 2.6;
    stationBld.castShadow = true;
    stationBldGroup.add(stationBld);
    this.scene.add(stationBldGroup);
    this.addCollider('bld_harukawa_station', 'Harukawa Station Building', 36, -14.2, 11.2, 4.6);
    this.registerDestructibleBuilding(
      'bld_harukawa_station',
      'Harukawa Station Building',
      36,
      -14.2,
      11,
      5.2,
      4.4,
      stationBldGroup,
      stationBld
    );

    this.createNeonBuilding(
      'bld_station_commercial_tower',
      'Harukawa Ekimae Commercial Tower',
      48,
      -28.0,
      10.8,
      18.5,
      7.2,
      '#1e293b',
      '春川駅前ビル',
      'HARUKAWA STATION TOWER',
      0x3d9982,
      '#122b24',
      2,
      true,
      true
    );

    this.createParkedSedan(28.5, -5.5, Math.PI / 2, 0x1e4d3b, true);
    this.createParkedSedan(43.5, -5.5, -Math.PI / 2, 0x1e4d3b, true);

    const konbiniGroup = new THREE.Group();
    konbiniGroup.position.set(32, 0, 13.0);
    const konbiniMat = new THREE.MeshStandardMaterial({
      map: ProceduralTextures.createBuildingFacadeTexture('konbini', '#ffffff', true),
      roughness: 0.48,
    });
    const konbiniBox = new THREE.Mesh(new THREE.BoxGeometry(10.5, 4.8, 6.8), konbiniMat);
    konbiniBox.position.y = 2.4;
    konbiniBox.castShadow = true;
    konbiniGroup.add(konbiniBox);

    const konbiniGlassGlow = this.createWindowGlowMaterial(0xfff2c2);
    const glassPane = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 2.5), konbiniGlassGlow);
    glassPane.position.set(0, 1.45, -3.48);
    glassPane.rotation.y = Math.PI;
    konbiniGroup.add(glassPane);

    const konbiniSignTex = ProceduralTextures.createSignTexture(
      'はるかわマート 24H',
      'HARUKAWA KONBINI • OPEN 24 HOURS',
      '#fffaf0',
      '#c83e2b',
      '#2c8c56',
      false
    );
    const konbiniSignMat = new THREE.MeshStandardMaterial({
      map: konbiniSignTex,
      emissive: new THREE.Color(0xfff0c2),
      emissiveIntensity: 0.65,
    });
    const konbiniSign = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.2, 0.25), konbiniSignMat);
    konbiniSign.position.set(0, 4.3, -3.55);
    konbiniGroup.add(konbiniSign);
    this.neonSigns.push({ mat: konbiniSignMat, baseColor: 0xfff0c2 });
    this.scene.add(konbiniGroup);
    this.addCollider('bld_harukawa_konbini', 'Harukawa 24H Mart', 32, 13.0, 11.0, 7.2);
    this.registerDestructibleBuilding(
      'bld_harukawa_konbini',
      'Harukawa 24H Mart',
      32,
      13.0,
      10.5,
      4.8,
      6.8,
      konbiniGroup,
      konbiniBox
    );

    this.createTraditionalHouse(
      'bld_harukawa_house_1',
      'Harukawa Post House',
      46,
      12.5,
      7.8,
      5.6,
      6.6,
      '#d8d0c1',
      0x34495e,
      0x3b5998,
      2
    );
    this.createTraditionalHouse(
      'bld_harukawa_house_2',
      'Riverside Tea House',
      48,
      -12.5,
      7.2,
      5.4,
      6.4,
      '#cfc4b0',
      0x4a3b32,
      0x3d6b52,
      0
    );
  }

  private buildRiverfrontDistrict(): void {
    const bankMat = new THREE.MeshStandardMaterial({ color: 0x828991, roughness: 0.85 });
    for (let step = 0; step < 3; step++) {
      const westStep = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.35, 290), bankMat);
      westStep.position.set(61.2 + step * 1.1, -0.02 - step * 0.08, 0);
      westStep.receiveShadow = true;
      this.scene.add(westStep);

      const eastStep = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.35, 290), bankMat);
      eastStep.position.set(91.8 - step * 1.1, -0.02 - step * 0.08, 0);
      eastStep.receiveShadow = true;
      this.scene.add(eastStep);
    }

    const waterGeo = new THREE.PlaneGeometry(26, 290, 24, 36);
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x246b82,
      emissive: new THREE.Color(0x0d2b38),
      emissiveIntensity: 0.38,
      roughness: 0.16,
      metalness: 0.72,
    });
    this.riverWaterMesh = new THREE.Mesh(waterGeo, waterMat);
    this.riverWaterMesh.rotation.x = -Math.PI / 2;
    this.riverWaterMesh.position.set(77.0, -0.03, 0);
    this.scene.add(this.riverWaterMesh);

    const bridgeConfigs = [
      { z: -32, color: 0x3b6e8c, name: 'North Iron Bridge' },
      { z: 0, color: 0xc93b2b, name: 'Central Vermilion Bridge' },
      { z: 36, color: 0x4f7a5a, name: 'South Promenade Bridge' },
    ];
    bridgeConfigs.forEach((bc) => {
      const bGroup = new THREE.Group();
      bGroup.position.set(77.0, 0.22, bc.z);
      const deck = new THREE.Mesh(
        new THREE.BoxGeometry(31.0, 0.36, 6.2),
        new THREE.MeshStandardMaterial({ color: 0x5c5346, roughness: 0.75 })
      );
      bGroup.add(deck);

      const railMat = new THREE.MeshStandardMaterial({ color: bc.color, roughness: 0.42 });
      for (const bz of [-2.8, 2.8]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(31.0, 1.2, 0.22), railMat);
        rail.position.set(0, 0.75, bz);
        const archTop = new THREE.Mesh(new THREE.BoxGeometry(26.0, 0.26, 0.26), railMat);
        archTop.position.set(0, 3.6, bz);
        bGroup.add(rail, archTop);
        for (const bx of [-12, -6, 0, 6, 12]) {
          const strut = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.6, 0.22), railMat);
          strut.position.set(bx, 1.8, bz);
          bGroup.add(strut);
        }
      }
      this.scene.add(bGroup);
    });

    this.addCollider('col_river_far_north', 'Harukawa River Far North', 77.0, -82.0, 24.5, 90.0);
    this.addCollider('col_river_mid_north', 'Harukawa River Mid North', 77.0, -16.0, 24.5, 24.0);
    this.addCollider('col_river_mid_south', 'Harukawa River Mid South', 77.0, 18.0, 24.5, 28.0);
    this.addCollider('col_river_far_south', 'Harukawa River Far South', 77.0, 86.0, 24.5, 88.0);

    this.createOutdoorBench(60.8, 13.6, -Math.PI / 2, 0x7d4e2d);

    const pier = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.25, 2.4), this.sharedTimberMat);
    pier.position.set(62.8, 0.15, -16.0);
    this.scene.add(pier);

    this.createTraditionalHouse(
      'bld_east_izakaya',
      'Kawadoko Waterfront Izakaya',
      108,
      -10.0,
      9.6,
      6.2,
      7.2,
      '#4f3222',
      0x2c3540,
      0xc83e2b,
      1,
      false
    );
    this.createNeonBuilding(
      'bld_east_river_cafe',
      'Harukawa Jazz & Nightlife Lounge',
      108,
      10.0,
      9.4,
      8.2,
      7.0,
      '#242d40',
      '川辺ラウンジ',
      'RIVERSIDE JAZZ & BAR',
      0x42d9e8,
      '#102436',
      2,
      true
    );
    this.createNeonBuilding(
      'bld_east_hotel',
      'Hotel Grand Harukawa 18F Tower',
      112,
      -22.0,
      12.0,
      21.5,
      8.0,
      '#232b3d',
      'ホテル春川閣',
      'HOTEL GRAND HARUKAWA • 18F SKY LOUNGE',
      0xffb833,
      '#2d1c10',
      0,
      true,
      true
    );
    this.createOutdoorBench(96.5, -8.0, Math.PI / 2, 0x7d4e2d);
  }

  private buildHilltopViewpointDistrict(): void {
    const hillGrassMat = this.registerSeasonalGround(
      new THREE.MeshStandardMaterial({ color: 0x3b593f, roughness: 0.9 }),
      0x3b593f,
      0x4d6b4f,
      0xe6f0fa
    );
    const hillWallMat = new THREE.MeshStandardMaterial({ color: 0x6e6a63, roughness: 0.85 });

    const plateau = new THREE.Mesh(new THREE.BoxGeometry(88, 14.0, 42), hillWallMat);
    plateau.position.set(-105, 7.0, -102);
    this.scene.add(plateau);

    const plateauGrass = new THREE.Mesh(new THREE.PlaneGeometry(87.6, 41.6), hillGrassMat);
    plateauGrass.rotation.x = -Math.PI / 2;
    plateauGrass.position.set(-105, 14.05, -102);
    this.scene.add(plateauGrass);

    const rampLen = Math.hypot(46, 14.0);
    const rampAngle = Math.atan2(14.0, 46);
    const rampRoad = new THREE.Mesh(
      new THREE.BoxGeometry(28, 0.6, rampLen),
      new THREE.MeshStandardMaterial({ color: 0x3d4452, roughness: 0.75 })
    );
    rampRoad.position.set(-105, 7.0 - 0.25, -59.0);
    rampRoad.rotation.x = rampAngle;
    this.scene.add(rampRoad);

    const railMat = new THREE.MeshStandardMaterial({ color: 0xd9cbb8, roughness: 0.5 });
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(62, 0.18, 0.18), railMat);
    topRail.position.set(-105, 15.1, -82.6);
    this.scene.add(topRail);

    const toriiMat = new THREE.MeshStandardMaterial({ color: 0xc83728, roughness: 0.5 });
    const summitTorii = new THREE.Group();
    summitTorii.position.set(-114, 14.0, -94);
    const pL = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 5.2, 10), toriiMat);
    pL.position.set(-2.0, 2.6, 0);
    const pR = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 5.2, 10), toriiMat);
    pR.position.set(2.0, 2.6, 0);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.38, 0.48), toriiMat);
    beam.position.set(0, 5.0, 0);
    summitTorii.add(pL, pR, beam);
    this.scene.add(summitTorii);

    const binoGroup = new THREE.Group();
    binoGroup.position.set(-105, 14.0, -85.0);
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.14, 1.35, 8),
      new THREE.MeshStandardMaterial({ color: 0x42d9e8, metalness: 0.6 })
    );
    post.position.y = 0.68;
    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.25, 0.55),
      new THREE.MeshStandardMaterial({ color: 0xe8a849, metalness: 0.7 })
    );
    head.position.set(0, 1.4, 0);
    binoGroup.add(post, head);
    this.scene.add(binoGroup);

    this.createOutdoorBench(-102.0, -86.0, 0, 0x7d4e2d, 14.0);
  }

  // ============================================================================
  // TOWN 2 (EAST): SAITAMA-SHINTOSHIN VICE METROPOLIS & VICE BAY MARINA
  // ============================================================================
  private buildSaitamaViceMetropolisAndBay(): void {
    // Supertall 50m–85m skyscrapers & Vice City neon hotels
    const viceTowers = [
      {
        id: 'bld_saitama_sky_spire',
        label: 'Saitama-Shintoshin 65F Sky Spire',
        x: 425,
        z: -52,
        w: 22,
        h: 78,
        d: 18,
        wall: '#131c31',
        jp: 'さいたま新都心タワー',
        en: 'SAITAMA 65F MEGA SPIRE • BLUES FM',
        neon: 0x38bdf8,
        bg: '#0c192c',
      },
      {
        id: 'bld_omiya_blues_hall',
        label: 'Omiya Blues & Jazz Tower',
        x: 382,
        z: 32,
        w: 18,
        h: 48,
        d: 14,
        wall: '#211832',
        jp: '大宮ブルース会館',
        en: 'OMIYA 1989 BLUES LIVE HALL',
        neon: 0xff4da6,
        bg: '#2d0e28',
      },
      {
        id: 'bld_saitama_vice_hotel',
        label: 'Ocean View Vice Grand Hotel',
        x: 515,
        z: -48,
        w: 20,
        h: 62,
        d: 16,
        wall: '#1b243b',
        jp: 'ヴァイスグランドホテル',
        en: 'VICE OCEAN VIEW GRAND HOTEL',
        neon: 0xf43f5e,
        bg: '#330d1e',
      },
      {
        id: 'bld_saitama_cyber_plaza',
        label: 'Kanto Cyber Media Megatower',
        x: 515,
        z: 44,
        w: 19,
        h: 56,
        d: 15,
        wall: '#142436',
        jp: 'サイバーメディア棟',
        en: 'KANTO BROADCAST MEGATOWER',
        neon: 0x2dd4bf,
        bg: '#0b2926',
      },
      {
        id: 'bld_saitama_trade_monolith',
        label: 'Shintoshin Financial Monolith',
        x: 365,
        z: -48,
        w: 17,
        h: 52,
        d: 15,
        wall: '#1e293b',
        jp: '新都心フィナンシャル',
        en: 'SHINTOSHIN TRADE MONOLITH',
        neon: 0xfacc15,
        bg: '#2c2208',
      },
      {
        id: 'bld_vice_beach_club',
        label: 'Malibu & Vice Bay Sunset Club',
        x: 615,
        z: -36,
        w: 18,
        h: 34,
        d: 14,
        wall: '#2a1936',
        jp: 'ベイサイドクラブ86',
        en: 'VICE BAY SUNSET CLUB • 1986',
        neon: 0xe879f9,
        bg: '#2e1038',
      },
      {
        id: 'bld_vice_marina_condo',
        label: 'Marina Palm Luxury Tower',
        x: 615,
        z: 42,
        w: 18,
        h: 44,
        d: 14,
        wall: '#192a3d',
        jp: 'マリーナパームタワー',
        en: 'VICE BAY MARINA CONDOS',
        neon: 0x38bdf8,
        bg: '#0f2438',
      },
      {
        id: 'bld_saitama_arena_dome',
        label: 'Saitama Super Arena Hall',
        x: 455,
        z: -115,
        w: 36,
        h: 28,
        d: 26,
        wall: '#1e293b',
        jp: 'さいたまスーパーホール',
        en: 'SAITAMA SUPER ARENA • LIVE BLUES',
        neon: 0x60a5fa,
        bg: '#10203b',
      },
      { id: 'bld_vice_tower_9', label: 'Starlight Vice Casino & Hotel', x: 335, z: -42, w: 18, h: 46, d: 15, wall: '#28183b', jp: 'スターライトホテル', en: 'VICE STARLIGHT RESORT', neon: 0xff4da6, bg: '#2a0f33' },
      { id: 'bld_vice_tower_10', label: 'Omiya Sonic City Skyscraper', x: 335, z: 38, w: 19, h: 64, d: 16, wall: '#16243b', jp: '大宮ソニックタワー', en: 'OMIYA SONIC 55F TOWER', neon: 0x38bdf8, bg: '#0e1e36' },
      { id: 'bld_vice_tower_11', label: 'Urawa Red Crown Plaza', x: 425, z: 46, w: 18, h: 52, d: 15, wall: '#2b1620', jp: '浦和クラウンプラザ', en: 'URAWA CROWN TOWER', neon: 0xf43f5e, bg: '#331019' },
      { id: 'bld_vice_tower_12', label: 'Shintoshin Twin North Spire', x: 565, z: -52, w: 20, h: 72, d: 16, wall: '#142038', jp: '新都心ツインタワー北', en: 'SHINTOSHIN TWIN NORTH', neon: 0x2dd4bf, bg: '#0b2629' },
      { id: 'bld_vice_tower_13', label: 'Shintoshin Twin South Spire', x: 565, z: 46, w: 20, h: 70, d: 16, wall: '#142038', jp: '新都心ツインタワー南', en: 'SHINTOSHIN TWIN SOUTH', neon: 0xfacc15, bg: '#292008' },
      { id: 'bld_vice_tower_14', label: 'Ocean Drive Flamingo Club', x: 645, z: -85, w: 17, h: 36, d: 14, wall: '#2d1636', jp: 'フラミンゴ・クラブ', en: 'FLAMINGO NEON LOUNGE', neon: 0xff6ec7, bg: '#330e2b' },
      { id: 'bld_vice_tower_15', label: 'Ocean Drive Palm Suites', x: 645, z: 85, w: 17, h: 38, d: 14, wall: '#162a3d', jp: 'オーシャンパーム', en: 'OCEAN DRIVE SUITES', neon: 0x38bdf8, bg: '#0d2236' },
      { id: 'bld_vice_tower_16', label: 'Saitama Blues Vinyl Megastore', x: 385, z: -96, w: 22, h: 32, d: 16, wall: '#1f1b33', jp: 'さいたまブルース館', en: 'SAITAMA BLUES MEGASTORE', neon: 0xf59e0b, bg: '#2b1d0a' },
      { id: 'bld_vice_tower_17', label: 'Kanto Highway Autoworks', x: 385, z: 96, w: 22, h: 30, d: 16, wall: '#192536', jp: '関東ハイウェイガレージ', en: 'AE86 TUNING & GARAGE', neon: 0x4ade80, bg: '#0d291a' },
      { id: 'bld_vice_tower_18', label: 'Saitama South Financial Center', x: 485, z: 105, w: 24, h: 58, d: 18, wall: '#141e30', jp: 'さいたま南センター', en: 'SOUTH FINANCIAL TOWER', neon: 0x38bdf8, bg: '#0c1a2e' },
      { id: 'bld_vice_tower_19', label: 'Vice Marina Yacht Club Tower', x: 585, z: 105, w: 20, h: 42, d: 16, wall: '#1d283a', jp: 'ヨットクラブハウス', en: 'VICE YACHT CLUB 1986', neon: 0xf43f5e, bg: '#2e0f1d' },
      { id: 'bld_vice_tower_20', label: 'North Bay Cyber Citadels', x: 585, z: -105, w: 20, h: 48, d: 16, wall: '#182238', jp: 'ノースベイタワー', en: 'NORTH BAY CYBER TOWER', neon: 0xa855f7, bg: '#241038' },
      { id: 'bld_vice_tower_21', label: 'Saitama West Gate Plaza', x: 295, z: -42, w: 18, h: 44, d: 15, wall: '#1c2536', jp: 'ウエストゲートビル', en: 'SAITAMA WEST GATE', neon: 0x38bdf8, bg: '#0e1f33' },
      { id: 'bld_vice_tower_22', label: 'Saitama West South Tower', x: 295, z: 42, w: 18, h: 46, d: 15, wall: '#241b36', jp: 'さいたま西タワー', en: 'WEST BOULEVARD TOWER', neon: 0xf43f5e, bg: '#2d1022' },
      { id: 'bld_vice_tower_23', label: 'Omiya North Skyscrapers', x: 335, z: -105, w: 19, h: 52, d: 15, wall: '#162238', jp: '大宮ノースビル', en: 'OMIYA NORTH TOWER', neon: 0x2dd4bf, bg: '#0c2624' },
      { id: 'bld_vice_tower_24', label: 'Omiya South Skyscrapers', x: 335, z: 105, w: 19, h: 50, d: 15, wall: '#1d2438', jp: '大宮サウスビル', en: 'OMIYA SOUTH TOWER', neon: 0xfacc15, bg: '#291f0a' },
      { id: 'bld_vice_tower_25', label: 'Vice Marina North Hotel', x: 645, z: -135, w: 18, h: 40, d: 14, wall: '#261838', jp: '北マリーナホテル', en: 'NORTH MARINA HOTEL', neon: 0xe879f9, bg: '#2b0e36' },
      { id: 'bld_vice_tower_26', label: 'Vice Marina South Hotel', x: 645, z: 135, w: 18, h: 42, d: 14, wall: '#18283b', jp: '南マリーナホテル', en: 'SOUTH MARINA HOTEL', neon: 0x38bdf8, bg: '#0e2236' },
      { id: 'bld_vice_tower_27', label: 'Saitama Central Bank Spire', x: 485, z: -155, w: 22, h: 64, d: 16, wall: '#141e33', jp: 'さいたま中央銀行', en: 'SAITAMA CENTRAL BANK', neon: 0x60a5fa, bg: '#0d1b33' },
      { id: 'bld_vice_tower_28', label: 'Saitama South Exchange', x: 485, z: 155, w: 22, h: 60, d: 16, wall: '#182236', jp: 'さいたま証券取引所', en: 'SAITAMA EXCHANGE 60F', neon: 0x4ade80, bg: '#0d261a' },
      { id: 'bld_vice_tower_29', label: 'Shintoshin Media Dome East', x: 565, z: -155, w: 20, h: 54, d: 16, wall: '#221836', jp: 'メディアタワー東', en: 'MEDIA DOME EAST', neon: 0xff4da6, bg: '#2d0e28' },
      { id: 'bld_vice_tower_30', label: 'Shintoshin Media Dome South', x: 565, z: 155, w: 20, h: 52, d: 16, wall: '#182438', jp: 'メディアタワー南', en: 'MEDIA DOME SOUTH', neon: 0x38bdf8, bg: '#0e2036' },
      { id: 'bld_fuji_gate_tower_1', label: 'Fuji Highland Resort Hotel', x: -310, z: -38, w: 18, h: 28, d: 14, wall: '#2b211b', jp: '富士ハイランドホテル', en: 'FUJI HIGHLAND RESORT', neon: 0xf59e0b, bg: '#2b1a0c' },
      { id: 'bld_fuji_gate_tower_2', label: 'Kawaguchiko Panorama Hotel', x: -310, z: 38, w: 18, h: 26, d: 14, wall: '#1f2937', jp: '河口湖パノラマ閣', en: 'LAKE PANORAMA GRAND', neon: 0x38bdf8, bg: '#0f2033' },
      { id: 'bld_fuji_gate_tower_3', label: 'Mount Fuji Observatory Annex', x: -585, z: 38, w: 16, h: 22, d: 14, wall: '#292524', jp: '富士山麓天文館', en: 'FUJI OBSERVATORY HALL', neon: 0xf43f5e, bg: '#2d1018' },
      { id: 'bld_fuji_gate_tower_4', label: 'Ashi Lakeside Grand Ryokan', x: -585, z: -13.5, w: 16, h: 20, d: 13, wall: '#27272a', jp: '芦ノ湖グランド旅館', en: 'ASHI GRAND ONSEN', neon: 0xfacc15, bg: '#291f08' },
      { id: 'bld_fuji_gate_tower_5', label: 'Fuji West Trailhead Lodge', x: -625, z: 14.0, w: 15, h: 18, d: 12, wall: '#292524', jp: '富士登山口ロッジ', en: 'FUJI SUMMIT BASE CAMP', neon: 0x4ade80, bg: '#0d2618' },
      // EXPANDED BEYOND MOUNTAINS - Vice City style district west of Fuji
      { id: 'bld_fuji_ext_1', label: 'Kawaguchiko Vice Plaza Tower', x: -720, z: -42, w: 24, h: 72, d: 18, wall: '#182238', jp: '河口湖ヴァイスプラザ', en: 'KAWAGUCHIKO VICE PLAZA 72F', neon: 0xff4da6, bg: '#2d0e28' },
      { id: 'bld_fuji_ext_2', label: 'Fuji West Bay Hotel & Casino', x: -720, z: 38, w: 24, h: 68, d: 18, wall: '#1c2438', jp: '富士西ベイカジノ', en: 'FUJI WEST BAY CASINO', neon: 0xf43f5e, bg: '#330d1e' },
      { id: 'bld_fuji_ext_3', label: 'Mt. Fuji Cyber Media Tower', x: -780, z: 0, w: 22, h: 76, d: 16, wall: '#14243a', jp: '富士サイバータワー', en: 'FUJI CYBER MEGATOWER', neon: 0x38bdf8, bg: '#0c1f36' },
      { id: 'bld_fuji_ext_4', label: 'Westlake Blues Arena', x: -780, z: -95, w: 28, h: 38, d: 24, wall: '#211832', jp: 'ウエストレイクブルースホール', en: 'WESTLAKE BLUES ARENA', neon: 0xf59e0b, bg: '#2b1d0a' },
      { id: 'bld_fuji_ext_5', label: 'Fujikawa Financial Spire', x: -850, z: -48, w: 20, h: 82, d: 16, wall: '#141e33', jp: '富士川フィナンシャル', en: 'FUJIKAWA FINANCIAL SPIRE', neon: 0x60a5fa, bg: '#0d1b33' },
      { id: 'bld_fuji_ext_6', label: 'Fujikawa Exchange Tower', x: -850, z: 48, w: 20, h: 78, d: 16, wall: '#182238', jp: '富士川証券タワー', en: 'FUJIKAWA EXCHANGE', neon: 0x4ade80, bg: '#0d261a' },
      { id: 'bld_fuji_ext_7', label: 'Lakeside Vice Nightclub', x: -720, z: -118, w: 18, h: 36, d: 14, wall: '#2a1836', jp: 'レイクサイドクラブ86', en: 'LAKESIDE VICE NIGHTCLUB', neon: 0xff6ec7, bg: '#330e2b' },
      { id: 'bld_fuji_ext_8', label: 'Kawaguchi Neon Shopping Plaza', x: -660, z: -95, w: 26, h: 34, d: 22, wall: '#1e293b', jp: '河口湖ネオンプラザ', en: 'KAWAGUCHI NEON MALL', neon: 0xfacc15, bg: '#292008' },
      { id: 'bld_fuji_ext_9', label: 'West Fuji Condominiums', x: -900, z: 0, w: 22, h: 64, d: 18, wall: '#192a3d', jp: '西富士コンドミニアム', en: 'WEST FUJI CONDOS', neon: 0x38bdf8, bg: '#0f2438' },
      { id: 'bld_fuji_ext_10', label: 'Fuji Bayside Marina Tower', x: -660, z: 95, w: 24, h: 58, d: 18, wall: '#1b243b', jp: '富士ベイマリーナタワー', en: 'FUJI BAYSIDE MARINA', neon: 0x2dd4bf, bg: '#0b2926' },
    ];

    viceTowers.forEach((vt, idx) => {
      this.createNeonBuilding(
        vt.id,
        vt.label,
        vt.x,
        vt.z,
        vt.w,
        vt.h,
        vt.d,
        vt.wall,
        vt.jp,
        vt.en,
        vt.neon,
        vt.bg,
        idx % 4,
        vt.z < 0,
        true
      );
    });

    // Heliport Pad at (475, -32)
    const heliPadGroup = new THREE.Group();
    heliPadGroup.position.set(475, 0.08, -32);
    const padBase = new THREE.Mesh(
      new THREE.CylinderGeometry(9.5, 10.2, 0.25, 24),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 })
    );
    const padRing = new THREE.Mesh(
      new THREE.RingGeometry(6.2, 7.0, 24),
      new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    padRing.rotation.x = -Math.PI / 2;
    padRing.position.y = 0.14;
    heliPadGroup.add(padBase, padRing);
    this.scene.add(heliPadGroup);

    // Tank Garrison Pad at (445, 18)
    const garrisonPad = new THREE.Mesh(
      new THREE.BoxGeometry(16, 0.2, 14),
      new THREE.MeshStandardMaterial({ color: 0x3f4a3c, roughness: 0.85 })
    );
    garrisonPad.position.set(445, 0.1, 18);
    this.scene.add(garrisonPad);

    // Vice Bay Ocean Water & Golden Sand Beach (X: 660..880, Z: -320..+320)
    const beachSand = new THREE.Mesh(
      new THREE.PlaneGeometry(42, 620),
      new THREE.MeshStandardMaterial({ color: 0xe6c994, roughness: 0.88 })
    );
    beachSand.rotation.x = -Math.PI / 2;
    beachSand.position.set(668, -0.04, 0);
    this.scene.add(beachSand);

    const oceanGeo = new THREE.PlaneGeometry(240, 620, 24, 36);
    const oceanMat = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      emissive: new THREE.Color(0x0369a1),
      emissiveIntensity: 0.42,
      roughness: 0.14,
      metalness: 0.75,
    });
    this.viceBayWaterMesh = new THREE.Mesh(oceanGeo, oceanMat);
    this.viceBayWaterMesh.rotation.x = -Math.PI / 2;
    this.viceBayWaterMesh.position.set(795, -0.02, 0);
    this.scene.add(this.viceBayWaterMesh);

    // Wooden Marina Pier extending into Vice Bay at (715, 0)
    const marinaPier = new THREE.Mesh(
      new THREE.BoxGeometry(75, 0.45, 8.5),
      this.sharedTimberMat
    );
    marinaPier.position.set(715, 0.35, 0);
    this.scene.add(marinaPier);

    // Vice Palm Trees lining the boulevard & beach
    const palmCoords = [
      [340, -10],
      [380, -10],
      [420, -10],
      [460, -10],
      [500, -10],
      [540, -10],
      [580, -10],
      [620, -10],
      [655, -45],
      [655, -20],
      [655, 20],
      [655, 45],
      [655, 80],
    ];
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4c35, roughness: 0.88 });
    const frondMat = new THREE.MeshStandardMaterial({ color: 0x2e8540, roughness: 0.7 });
    palmCoords.forEach(([px, pz]) => {
      const palm = new THREE.Group();
      palm.position.set(px, 0, pz);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, 7.5, 7), trunkMat);
      trunk.position.y = 3.75;
      palm.add(trunk);
      for (let f = 0; f < 6; f++) {
        const frond = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.12, 0.65), frondMat);
        const angle = (f / 6) * Math.PI * 2;
        frond.position.set(Math.cos(angle) * 1.2, 7.4, Math.sin(angle) * 1.2);
        frond.rotation.y = -angle;
        frond.rotation.z = -0.28;
        palm.add(frond);
      }
      this.scene.add(palm);
    });
  }

  // ============================================================================
  // TOWN 3 (WEST): MOUNT FUJI (富士山) & FUJIYOSHIDA LAKE TOWN
  // ============================================================================
  private buildMountFujiAndLakeTown(): void {
    // Colossal 220m-Tall Snow-Capped Mount Fuji (富士山) at (X: -680, Z: -220)
    const fujiGroup = new THREE.Group();
    fujiGroup.position.set(-680, 0, -220);

    const lowerSlopeMat = new THREE.MeshStandardMaterial({
      color: 0x2b3d54,
      roughness: 0.92,
      metalness: 0.04,
    });
    const lowerCone = new THREE.Mesh(
      new THREE.CylinderGeometry(24, 265, 220, 36, 1, false),
      lowerSlopeMat
    );
    lowerCone.position.y = 110.0;
    fujiGroup.add(lowerCone);

    const upperSnowMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: new THREE.Color(0xdbeafe),
      emissiveIntensity: 0.22,
      roughness: 0.55,
      depthWrite: true,
    });
    // Snow cap sits on the slope where snow would naturally accumulate
    const snowPeak = new THREE.Mesh(
      new THREE.ConeGeometry(58, 48, 32),
      upperSnowMat
    );
    snowPeak.position.y = 194.0;
    fujiGroup.add(snowPeak);

    // Snow cap patch near very top to clean up the tip
    const snowTip = new THREE.Mesh(
      new THREE.CylinderGeometry(8, 24, 16, 28),
      upperSnowMat
    );
    snowTip.position.y = 214.0;
    fujiGroup.add(snowTip);

    // Snow ridge streaks radiating down Mount Fuji's flanks
    for (let r = 0; r < 12; r++) {
      const angle = (r / 12) * Math.PI * 2;
      const ridge = new THREE.Mesh(new THREE.BoxGeometry(6.5, 42, 18), upperSnowMat);
      ridge.position.set(Math.cos(angle) * 78, 128, Math.sin(angle) * 78);
      ridge.rotation.y = -angle;
      fujiGroup.add(ridge);
    }

    // Summit Torii Gate at the rim of Mount Fuji
    const summitTorii = new THREE.Mesh(
      new THREE.BoxGeometry(10, 8, 1.2),
      new THREE.MeshStandardMaterial({ color: 0xc83728 })
    );
    summitTorii.position.set(0, 222, 18);
    fujiGroup.add(summitTorii);

    this.scene.add(fujiGroup);

    // Lake Kawaguchi / Fuji Crater Mirror Lake at (X: -560, Z: -85)
    const lakeGeo = new THREE.PlaneGeometry(165, 115, 20, 20);
    const lakeMat = new THREE.MeshStandardMaterial({
      color: 0x1d7091,
      emissive: new THREE.Color(0x0d3b52),
      emissiveIntensity: 0.36,
      roughness: 0.12,
      metalness: 0.8,
    });
    this.fujiLakeWaterMesh = new THREE.Mesh(lakeGeo, lakeMat);
    this.fujiLakeWaterMesh.rotation.x = -Math.PI / 2;
    this.fujiLakeWaterMesh.position.set(-560, -0.02, -85);
    this.scene.add(this.fujiLakeWaterMesh);

    // Chureito 5-Storey Vermilion Pagoda overlooking Mount Fuji at (X: -485, Z: -75)
    const pagodaGroup = new THREE.Group();
    pagodaGroup.position.set(-485, 0, -75);
    const pagodaWallMat = new THREE.MeshStandardMaterial({ color: 0xc83728, roughness: 0.6 });
    const pagodaRoofMat = new THREE.MeshStandardMaterial({ color: 0x242933, roughness: 0.65 });
    let tierBaseMesh: THREE.Mesh | null = null;
    for (let tier = 0; tier < 5; tier++) {
      const scale = 1 - tier * 0.13;
      const w = 8.4 * scale;
      const tierY = tier * 4.2;
      const core = new THREE.Mesh(new THREE.BoxGeometry(w, 3.8, w), pagodaWallMat);
      core.position.y = tierY + 1.9;
      if (tier === 0) tierBaseMesh = core;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(w * 0.95, 1.8, 4), pagodaRoofMat);
      roof.position.y = tierY + 4.1;
      roof.rotation.y = Math.PI / 4;
      pagodaGroup.add(core, roof);
    }
    const finial = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.24, 5.2, 8),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.8 })
    );
    finial.position.y = 23.5;
    pagodaGroup.add(finial);
    this.scene.add(pagodaGroup);
    this.addCollider('bld_chureito_pagoda', 'Chureito 5-Storey Pagoda', -485, -75, 9.2, 9.2);
    if (tierBaseMesh) {
      this.registerDestructibleBuilding(
        'bld_chureito_pagoda',
        'Chureito 5-Storey Pagoda',
        -485,
        -75,
        8.4,
        24,
        8.4,
        pagodaGroup,
        tierBaseMesh
      );
    }

    // Fujiyoshida Honcho Street Ryokans, Hot-Spring Inns & Matcha Houses along X: -350..-520
    const fujiBuildings = [
      {
        id: 'bld_fuji_ryokan_1',
        label: 'Fuji-View Onsen Ryokan Kagetsu',
        x: -380,
        z: -13.5,
        w: 12,
        h: 7.5,
        d: 8.5,
        wood: '#5c3d28',
        roof: 0x2c3540,
        noren: 0xc83728,
      },
      {
        id: 'bld_fuji_ryokan_2',
        label: 'Yoshida Hoto Noodle & Tea House',
        x: -415,
        z: 13.5,
        w: 10.5,
        h: 6.8,
        d: 7.5,
        wood: '#4f3624',
        roof: 0x3b2c26,
        noren: 0x2b5876,
      },
      {
        id: 'bld_fuji_ryokan_3',
        label: 'Mount Fuji Climbers Guild & Souvenirs',
        x: -445,
        z: -13.5,
        w: 11,
        h: 7.2,
        d: 7.8,
        wood: '#63442d',
        roof: 0x2f3e35,
        noren: 0xd97843,
      },
      {
        id: 'bld_fuji_ryokan_4',
        label: 'Kawaguchiko Lakeside Craft Inn',
        x: -495,
        z: 13.5,
        w: 11.5,
        h: 7.0,
        d: 8.0,
        wood: '#543b28',
        roof: 0x2c3540,
        noren: 0x3d6b52,
      },
      { id: 'bld_fuji_ryokan_5', label: 'Fuji Sengen Matcha Roastery', x: -345, z: -13.5, w: 10.5, h: 6.6, d: 7.6, wood: '#5c3d28', roof: 0x2f3e35, noren: 0x3b7a4c },
      { id: 'bld_fuji_ryokan_6', label: 'Honcho Silk & Kimono Weavers', x: -345, z: 13.5, w: 10.5, h: 6.8, d: 7.6, wood: '#4f3624', roof: 0x2c3540, noren: 0xc83728 },
      { id: 'bld_fuji_ryokan_7', label: 'Lake Ashi Hot Spring Bathhouse', x: -380, z: 13.5, w: 11.5, h: 7.4, d: 8.0, wood: '#63442d', roof: 0x343842, noren: 0x2b5876 },
      { id: 'bld_fuji_ryokan_8', label: 'Yoshida Fire Festival Museum', x: -415, z: -13.5, w: 11.0, h: 7.2, d: 8.0, wood: '#543b28', roof: 0x3b2c26, noren: 0xd97843 },
      { id: 'bld_fuji_ryokan_9', label: 'Fuji 5th Station Timber Lodge', x: -535, z: -13.5, w: 12.0, h: 7.5, d: 8.2, wood: '#4a3223', roof: 0x2c3540, noren: 0xc83728 },
      { id: 'bld_fuji_ryokan_10', label: 'Shiraito Falls Soba Pavilion', x: -535, z: 13.5, w: 11.5, h: 6.8, d: 8.0, wood: '#5c3d28', roof: 0x2f3e35, noren: 0x234d3c },
      { id: 'bld_fuji_ryokan_11', label: 'Hakone Cedar Lantern Workshop', x: -445, z: 38.0, w: 11.0, h: 6.6, d: 7.8, wood: '#63442d', roof: 0x2c3540, noren: 0x8c3b2b },
      { id: 'bld_fuji_ryokan_12', label: 'Aokigahara Highland Tea Villa', x: -495, z: 38.0, w: 11.5, h: 7.0, d: 8.0, wood: '#4f3624', roof: 0x343842, noren: 0x3d6b52 },
    ];
    fujiBuildings.forEach((fb, idx) => {
      this.createTraditionalHouse(
        fb.id,
        fb.label,
        fb.x,
        fb.z,
        fb.w,
        fb.h,
        fb.d,
        fb.wood,
        fb.roof,
        fb.noren,
        idx % 4
      );
    });
  }

  private buildViceArtDecoVillas(): void {
    const villas = [
      { id: 'bld_villa_ocean_1', label: 'Coral Palms Art Deco Villa', x: 638, z: -16, w: 12.5, h: 10.5, d: 10.0, wall: 0xff8fa3, trim: 0x00f5d4, frontZ: true },
      { id: 'bld_villa_ocean_2', label: 'Mint Breeze Boutique Hotel', x: 638, z: 18, w: 13.0, h: 12.0, d: 10.0, wall: 0x72efdd, trim: 0xff2e93, frontZ: false },
      { id: 'bld_villa_ocean_3', label: 'Sunset Peach Ocean Villa', x: 638, z: -58, w: 12.0, h: 9.8, d: 9.5, wall: 0xfdba74, trim: 0x38bdf8, frontZ: true },
      { id: 'bld_villa_ocean_4', label: 'Flamingo Court Residences', x: 638, z: 60, w: 12.5, h: 11.2, d: 9.5, wall: 0xfef3c7, trim: 0xff4da6, frontZ: false },
      { id: 'bld_villa_river_1', label: 'Harukawa Pastel Villa East', x: 128, z: -18, w: 11.0, h: 8.8, d: 8.5, wall: 0x93c5fd, trim: 0xffd43b, frontZ: true },
      { id: 'bld_villa_river_2', label: 'Harukawa Coral Terrace', x: 128, z: 22, w: 11.0, h: 8.8, d: 8.5, wall: 0xfda4af, trim: 0x00f5d4, frontZ: false },
      { id: 'bld_villa_south_1', label: 'Vice Palms Manor West', x: -56, z: 122, w: 12.0, h: 8.5, d: 9.0, wall: 0xfef08a, trim: 0xff2e93, frontZ: false },
      { id: 'bld_villa_south_2', label: 'Ocean View Villa South', x: -74, z: 122, w: 12.0, h: 8.5, d: 9.0, wall: 0xa7f3d0, trim: 0x38bdf8, frontZ: false },
      { id: 'bld_villa_vice_1', label: 'Starfish Island Mansion North', x: 425, z: -86, w: 15.0, h: 10.0, d: 11.0, wall: 0xfdf2f8, trim: 0xff2e93, frontZ: true },
      { id: 'bld_villa_vice_2', label: 'Starfish Island Mansion South', x: 425, z: 86, w: 15.0, h: 10.0, d: 11.0, wall: 0xecfeff, trim: 0x00f5d4, frontZ: false },
    ];

    villas.forEach((v) => {
      const grp = new THREE.Group();
      grp.position.set(v.x, 0, v.z);
      const dir = v.frontZ ? 1 : -1;

      const bodyMat = new THREE.MeshStandardMaterial({ color: v.wall, roughness: 0.52, metalness: 0.08 });
      const body = new THREE.Mesh(new THREE.BoxGeometry(v.w, v.h, v.d), bodyMat);
      body.position.y = v.h / 2;
      body.castShadow = true;
      body.receiveShadow = true;
      grp.add(body);

      // Stepped Art Deco parapet crown + glowing neon trim tube
      const crown = new THREE.Mesh(
        new THREE.BoxGeometry(v.w * 0.62, 1.6, v.d * 0.65),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })
      );
      crown.position.y = v.h + 0.8;
      const neonMat = new THREE.MeshStandardMaterial({
        color: v.trim,
        emissive: new THREE.Color(v.trim),
        emissiveIntensity: 1.35,
        roughness: 0.2,
      });
      const neonBand = new THREE.Mesh(new THREE.BoxGeometry(v.w + 0.35, 0.24, v.d + 0.35), neonMat);
      neonBand.position.y = v.h - 0.15;
      grp.add(crown, neonBand);
      this.neonSigns.push({ mat: neonMat, baseColor: v.trim });

      // Cantilevered Art Deco balcony + glowing arched/wide windows
      const balc = new THREE.Mesh(
        new THREE.BoxGeometry(v.w * 0.82, 0.22, 1.5),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 })
      );
      balc.position.set(0, 4.2, (v.d / 2 + 0.65) * dir);
      const balcRail = new THREE.Mesh(new THREE.BoxGeometry(v.w * 0.82, 0.72, 0.12), neonMat);
      balcRail.position.set(0, 4.65, (v.d / 2 + 1.32) * dir);
      grp.add(balc, balcRail);

      const winGlow = this.createWindowGlowMaterial(0xfff3c4);
      for (const wy of [2.0, 6.2]) {
        for (const wx of [-v.w * 0.28, 0, v.w * 0.28]) {
          const wp = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.55), winGlow);
          wp.position.set(wx, wy, (v.d / 2 + 0.08) * dir);
          if (!v.frontZ) wp.rotation.y = Math.PI;
          grp.add(wp);
        }
      }

      // Striped Ocean Drive café umbrella on front patio
      const umbPole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, 2.35, 6),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0 })
      );
      umbPole.position.set(v.w * 0.36, 1.18, (v.d / 2 + 1.9) * dir);
      const umbTop = new THREE.Mesh(
        new THREE.ConeGeometry(1.45, 0.65, 8),
        new THREE.MeshStandardMaterial({ color: v.trim, roughness: 0.55 })
      );
      umbTop.position.set(v.w * 0.36, 2.38, (v.d / 2 + 1.9) * dir);
      grp.add(umbPole, umbTop);

      this.scene.add(grp);
      this.addCollider(v.id, v.label, v.x, v.z, v.w + 0.6, v.d + 0.6);
      this.registerDestructibleBuilding(v.id, v.label, v.x, v.z, v.w, v.h, v.d, grp, body);
    });
  }

  // ============================================================================
  // TOWN 4 (FAR EAST): NEON COAST ISLAND, KINGPIN ESTATE & INTL AIRPORT
  // ============================================================================
  private buildNeonCoastIsland(): void {
    // Extend turquoise Vice Bay ocean around the island
    const islandOcean = new THREE.Mesh(
      new THREE.PlaneGeometry(760, 960),
      new THREE.MeshStandardMaterial({
        color: 0x0ea5e9,
        emissive: new THREE.Color(0x0369a1),
        emissiveIntensity: 0.36,
        roughness: 0.14,
        metalness: 0.72,
      })
    );
    islandOcean.rotation.x = -Math.PI / 2;
    islandOcean.position.set(1210, -0.11, 0);
    this.scene.add(islandOcean);

    // Golden Coastal Beach Perimeter + Lush Tropical Island Deck (X: 920..1400, Z: -280..+290)
    const islandSand = new THREE.Mesh(
      new THREE.BoxGeometry(510, 0.22, 600),
      new THREE.MeshStandardMaterial({ color: 0xe9cf9b, roughness: 0.88 })
    );
    islandSand.position.set(1160, -0.09, 10);
    islandSand.receiveShadow = true;
    this.scene.add(islandSand);

    const islandTurf = new THREE.Mesh(
      new THREE.PlaneGeometry(456, 540),
      this.registerSeasonalGround(
        new THREE.MeshStandardMaterial({ color: 0x2f6b4b, roughness: 0.88 }),
        0x2f6b4b,
        0x3e7d5a,
        0xdbe7f2
      )
    );
    islandTurf.rotation.x = -Math.PI / 2;
    islandTurf.position.set(1160, -0.02, 10);
    islandTurf.receiveShadow = true;
    this.scene.add(islandTurf);

    // Twin Pink-Railed Ocean Causeway Bridges linking Vice Bay Marina (X: 730) to Neon Coast Island (X: 940)
    const bridgeDeckMat = new THREE.MeshStandardMaterial({ color: 0x3b4252, roughness: 0.72 });
    const pinkRailMat = new THREE.MeshStandardMaterial({
      color: 0xff2e93,
      emissive: new THREE.Color(0xff2e93),
      emissiveIntensity: 0.95,
      roughness: 0.25,
    });
    const cyanRailMat = new THREE.MeshStandardMaterial({
      color: 0x00f5d4,
      emissive: new THREE.Color(0x00f5d4),
      emissiveIntensity: 0.85,
      roughness: 0.25,
    });
    const pierMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.8 });
    for (const bz of [0, 148]) {
      const deck = new THREE.Mesh(new THREE.BoxGeometry(225, 0.42, 12.6), bridgeDeckMat);
      deck.position.set(842, -0.14, bz);
      this.scene.add(deck);
      for (const side of [-1, 1]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(225, 0.9, 0.26), pinkRailMat);
        rail.position.set(842, 0.52, bz + side * 6.0);
        const trim = new THREE.Mesh(new THREE.BoxGeometry(225, 0.16, 0.18), cyanRailMat);
        trim.position.set(842, 0.98, bz + side * 6.0);
        this.scene.add(rail, trim);
      }
      for (let px = 755; px <= 925; px += 34) {
        const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.1, 4.0, 10), pierMat);
        pier.position.set(px, -2.0, bz);
        this.scene.add(pier);
      }
    }
    this.neonSigns.push({ mat: pinkRailMat, baseColor: 0xff2e93 });
    this.neonSigns.push({ mat: cyanRailMat, baseColor: 0x00f5d4 });

    // Iconic Neon Coast Landmarks (from Neon Coast island blueprint)
    const ncLandmarks = [
      { id: 'bld_nc_hospital', label: 'Neon Coast Hospital', x: 1010, z: -150, w: 30, h: 20, d: 24, wall: '#eef4f8', jp: 'ネオンコースト病院', en: 'NEON COAST HOSPITAL • ER 24H', neon: 0xef4444, bg: '#2b0d14' },
      { id: 'bld_nc_ncpd', label: 'NCPD Police Headquarters', x: 1110, z: -150, w: 28, h: 18, d: 22, wall: '#1e2f4d', jp: 'NCPD 警察本部', en: 'NCPD POLICE DEPT • ISLAND HQ', neon: 0x38bdf8, bg: '#0c1f38' },
      { id: 'bld_nc_flamingo', label: 'Flamingo Diner 1986', x: 1010, z: -50, w: 24, h: 10, d: 18, wall: '#ff7eb6', jp: 'フラミンゴ・ダイナー', en: 'FLAMINGO DINER • MILKSHAKES & GRILL', neon: 0x00f5d4, bg: '#2c0f2e' },
      { id: 'bld_nc_bank', label: 'First Coast Bank', x: 1110, z: 50, w: 32, h: 24, d: 24, wall: '#efe6d5', jp: 'ファーストコースト銀行', en: 'FIRST COAST BANK • EST 1982', neon: 0xfacc15, bg: '#292008' },
      { id: 'bld_nc_spray', label: 'Spray & Pay Garage', x: 1010, z: 50, w: 22, h: 9, d: 18, wall: '#72efdd', jp: 'スプレー＆ペイ', en: 'SPRAY & PAY GARAGE • RESPRAYS', neon: 0xfacc15, bg: '#0d2924' },
      { id: 'bld_nc_salvage', label: 'Coast Auto Salvage', x: 1010, z: 150, w: 24, h: 10, d: 18, wall: '#475569', jp: 'オートサルベージ', en: 'AUTO SALVAGE & CUSTOMS', neon: 0xfb923c, bg: '#291a0c' },
      { id: 'bld_nc_jinx', label: 'Jinx Turbo Garage', x: 1110, z: 150, w: 24, h: 11, d: 18, wall: '#2e1a3d', jp: 'ジンクス・ガレージ', en: 'JINX GARAGE • NITRO & TUNING', neon: 0xff2e93, bg: '#2b0d29' },
      { id: 'bld_nc_hotel_ocean', label: 'Oceanview Pastel Hotel', x: 1210, z: -150, w: 26, h: 36, d: 20, wall: '#ffd6e0', jp: 'オーシャンビューホテル', en: 'OCEANVIEW PASTEL HOTEL', neon: 0xff2e93, bg: '#2d102b' },
      { id: 'bld_nc_hotel_coral', label: 'Coral Sands Art Deco Tower', x: 1305, z: -150, w: 24, h: 42, d: 20, wall: '#a7f3d0', jp: 'コーラルサンズ棟', en: 'CORAL SANDS RESORT', neon: 0x00f5d4, bg: '#0b2926' },
      { id: 'bld_nc_club_malibu', label: 'Sunset Palm Nightclub', x: 1210, z: -50, w: 28, h: 16, d: 22, wall: '#231942', jp: 'サンセットパームクラブ', en: 'SUNSET PALM NIGHTCLUB • 80s', neon: 0xe879f9, bg: '#280e36' },
      { id: 'bld_nc_condo_east', label: 'Atlantic Breeze Condos', x: 1305, z: -50, w: 24, h: 34, d: 20, wall: '#fef3c7', jp: 'アトランティック棟', en: 'ATLANTIC BREEZE CONDOS', neon: 0x38bdf8, bg: '#0f2236' },
      { id: 'bld_nc_plaza_south', label: 'Neon Coast Trade Center', x: 1210, z: 150, w: 26, h: 38, d: 20, wall: '#1e293b', jp: 'ネオン貿易タワー', en: 'NEON COAST TRADE CENTER', neon: 0x38bdf8, bg: '#0d1e33' },
    ];
    ncLandmarks.forEach((b, idx) => {
      this.createNeonBuilding(
        b.id,
        b.label,
        b.x,
        b.z,
        b.w,
        b.h,
        b.d,
        b.wall,
        b.jp,
        b.en,
        b.neon,
        b.bg,
        idx % 4,
        b.z < 0,
        b.h >= 24
      );
    });

    // Kingpin Estate (X: 1305, Z: 50) — White Perimeter Walls, Golden Gate, Stepped Mansion & Turquoise Pool
    const estateGroup = new THREE.Group();
    estateGroup.position.set(1305, 0, 50);
    const wallWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.72, roughness: 0.25 });
    const mansionBody = new THREE.Mesh(new THREE.BoxGeometry(26, 13, 18), wallWhiteMat);
    mansionBody.position.set(2, 6.5, -4);
    mansionBody.castShadow = true;
    const mansionCrown = new THREE.Mesh(new THREE.BoxGeometry(16, 5, 12), wallWhiteMat);
    mansionCrown.position.set(2, 15.5, -4);
    const mansionNeon = new THREE.Mesh(new THREE.BoxGeometry(26.4, 0.35, 18.4), pinkRailMat);
    mansionNeon.position.set(2, 13.0, -4);
    const poolWater = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 9),
      new THREE.MeshStandardMaterial({
        color: 0x06b6d4,
        emissive: new THREE.Color(0x00f5d4),
        emissiveIntensity: 0.55,
        roughness: 0.1,
      })
    );
    poolWater.rotation.x = -Math.PI / 2;
    poolWater.position.set(0, 0.08, 12);
    const wallBack = new THREE.Mesh(new THREE.BoxGeometry(44, 3.2, 0.9), wallWhiteMat);
    wallBack.position.set(0, 1.6, -21);
    const wallEast = new THREE.Mesh(new THREE.BoxGeometry(0.9, 3.2, 42), wallWhiteMat);
    wallEast.position.set(22, 1.6, 0);
    const gateL = new THREE.Mesh(new THREE.BoxGeometry(1.4, 4.6, 1.4), goldMat);
    gateL.position.set(-22, 2.3, -6);
    const gateR = gateL.clone();
    gateR.position.set(-22, 2.3, 6);
    const gateArch = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.8, 13.4), goldMat);
    gateArch.position.set(-22, 4.8, 0);
    estateGroup.add(mansionBody, mansionCrown, mansionNeon, poolWater, wallBack, wallEast, gateL, gateR, gateArch);
    this.scene.add(estateGroup);
    this.addCollider('bld_kingpin_estate', 'Kingpin Estate Mansion', 1307, 46, 26.5, 18.5);
    this.registerDestructibleBuilding('bld_kingpin_estate', 'Kingpin Estate Mansion', 1307, 46, 26, 18, 18, estateGroup, mansionBody);

    // 2 Circular Fountain Parks on Neon Coast Island (X: 1110, Z: -50 and X: 1210, Z: 50)
    for (const [fx, fz] of [[1110, -50], [1210, 50]]) {
      const park = new THREE.Group();
      park.position.set(fx, 0, fz);
      const plaza = new THREE.Mesh(
        new THREE.CylinderGeometry(16, 16.5, 0.18, 24),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.78 })
      );
      plaza.position.y = 0.06;
      const basin = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.0, 0.9, 20), wallWhiteMat);
      basin.position.y = 0.45;
      const water = new THREE.Mesh(
        new THREE.CylinderGeometry(5.0, 5.0, 0.95, 20),
        new THREE.MeshBasicMaterial({ color: 0x00f5d4 })
      );
      water.position.y = 0.48;
      const jet = new THREE.Mesh(
        new THREE.CylinderGeometry(0.5, 1.1, 3.8, 10),
        new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.78 })
      );
      jet.position.y = 2.4;
      park.add(plaza, basin, water, jet);
      this.scene.add(park);
      this.addCollider(`col_nc_fountain_${fx}_${fz}`, 'Neon Coast Fountain', fx, fz, 11.5, 11.5);
    }

    // Neon Coast International Airport (South Runway Z = 245, X = 970..1360) + Control Tower + 2 Hangars
    const runwayMat = new THREE.MeshStandardMaterial({
      color: 0x1e2430,
      roughness: 0.78,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const runway = new THREE.Mesh(new THREE.PlaneGeometry(390, 28), runwayMat);
    runway.rotation.x = -Math.PI / 2;
    runway.position.set(1165, 0.04, 245);
    runway.receiveShadow = true;
    this.scene.add(runway);

    const stripeMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    for (let rx = 985; rx <= 1345; rx += 22) {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(11, 1.1), stripeMat);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(rx, 0.055, 245);
      this.scene.add(dash);
    }
    const towerGrp = new THREE.Group();
    towerGrp.position.set(1305, 0, 155);
    const towerShaft = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 4.4, 26, 10), wallWhiteMat);
    towerShaft.position.y = 13;
    const towerCab = new THREE.Mesh(
      new THREE.CylinderGeometry(5.6, 4.2, 4.2, 10),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: new THREE.Color(0x00f5d4), emissiveIntensity: 0.65 })
    );
    towerCab.position.y = 27.5;
    towerGrp.add(towerShaft, towerCab);
    this.scene.add(towerGrp);
    this.addCollider('bld_nc_atc', 'Airport Control Tower', 1305, 155, 9, 9);

    const hangarMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.45, roughness: 0.5 });
    for (const hx of [1040, 1100]) {
      const hangar = new THREE.Mesh(new THREE.CylinderGeometry(11, 11, 24, 14, 1, false, 0, Math.PI), hangarMat);
      hangar.rotation.z = Math.PI / 2;
      hangar.rotation.y = Math.PI / 2;
      hangar.position.set(hx, 0, 218);
      this.scene.add(hangar);
      this.addCollider(`bld_nc_hangar_${hx}`, 'Airport Hangar', hx, 218, 22, 22);
    }

    // Lightweight InstancedMesh Tropical Palms (~64 trees = 2 draw calls) & Coastal Streetlamps (~48 lamps = 2 draw calls)
    const palmPoints: Array<[number, number]> = [];
    const lampPoints: Array<[number, number]> = [];
    const aveXs = [960, 1060, 1160, 1260, 1350];
    const aveZs = [-200, -100, 0, 100, 200];
    for (const ax of aveXs) {
      for (let z = -180; z <= 180; z += 45) {
        if (Math.abs(z % 100) < 12) continue;
        palmPoints.push([ax + 7.5, z]);
        lampPoints.push([ax - 7.0, z + 14]);
      }
    }
    for (const az of aveZs) {
      for (let x = 985; x <= 1335; x += 65) {
        if (Math.abs((x - 960) % 100) < 14) continue;
        palmPoints.push([x, az + 7.5]);
      }
    }

    const dummy = new THREE.Object3D();
    const trunkInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.18, 0.3, 7.6, 6),
      new THREE.MeshStandardMaterial({ color: 0x7c5838, roughness: 0.88 }),
      palmPoints.length
    );
    const crownInst = new THREE.InstancedMesh(
      new THREE.ConeGeometry(2.6, 1.9, 7),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.68 }),
      palmPoints.length
    );
    palmPoints.forEach(([px, pz], idx) => {
      dummy.position.set(px, 3.8, pz);
      dummy.rotation.set(0, idx * 0.7, (idx % 2 === 0 ? 1 : -1) * 0.08);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      trunkInst.setMatrixAt(idx, dummy.matrix);
      dummy.position.set(px + (idx % 2 === 0 ? -0.3 : 0.3), 7.9, pz);
      dummy.rotation.set(0, idx * 0.9, 0);
      dummy.updateMatrix();
      crownInst.setMatrixAt(idx, dummy.matrix);
    });
    trunkInst.instanceMatrix.needsUpdate = true;
    crownInst.instanceMatrix.needsUpdate = true;
    this.scene.add(trunkInst, crownInst);

    const poleInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.1, 0.14, 6.8, 6),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.55, roughness: 0.4 }),
      lampPoints.length
    );
    const bulbInst = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.32, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xffd27d }),
      lampPoints.length
    );
    lampPoints.forEach(([lx, lz], idx) => {
      dummy.position.set(lx, 3.4, lz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      poleInst.setMatrixAt(idx, dummy.matrix);
      dummy.position.set(lx, 6.9, lz);
      dummy.updateMatrix();
      bulbInst.setMatrixAt(idx, dummy.matrix);
    });
    poleInst.instanceMatrix.needsUpdate = true;
    bulbInst.instanceMatrix.needsUpdate = true;
    this.scene.add(poleInst, bulbInst);
  }

  private buildEnterableDoorwayIndicators(): void {
    const seenPositions = new Set<string>();
    Object.values(INTERIORS).forEach((intDef, idx) => {
      const key = `${intDef.exteriorDoorPos.x}_${intDef.exteriorDoorPos.z}`;
      if (seenPositions.has(key)) return;
      seenPositions.add(key);

      const matMesh = new THREE.Mesh(
        new THREE.RingGeometry(0.45, 0.76, 18),
        new THREE.MeshBasicMaterial({
          color: intDef.elevatorBuildingId ? 0xffb833 : 0x42d9e8,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.88,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        })
      );
      matMesh.rotation.x = -Math.PI / 2;
      matMesh.position.set(
        intDef.exteriorDoorPos.x,
        0.095 + idx * 0.0002,
        intDef.exteriorDoorPos.z
      );
      this.scene.add(matMesh);
    });
  }

  private buildAllInteriors(): void {
    Object.values(INTERIORS).forEach((def) => {
      const room = new THREE.Group();
      room.position.set(def.roomCenter.x, def.roomCenter.y, def.roomCenter.z);

      const { width: w, depth: d, height: h } = def.roomSize;
      const wallMat = new THREE.MeshStandardMaterial({ color: def.wallColor, roughness: 0.72 });
      const floorStyle =
        def.id === 'int_arcade' || def.id === 'int_ramen' || def.id === 'int_konbini' || def.id === 'int_supermarket'
          ? 'checker_vice'
          : def.elevatorBuildingId
            ? 'marble_lobby'
            : 'wood_parquet';
      const floorHex = '#' + def.floorColor.toString(16).padStart(6, '0');
      const floorMat = new THREE.MeshStandardMaterial({
        map: ProceduralTextures.createInteriorFloorTexture(floorStyle, floorHex),
        roughness: 0.45,
        metalness: 0.12,
      });

      const floor = new THREE.Mesh(new THREE.BoxGeometry(w, 0.2, d), floorMat);
      floor.position.set(0, -0.1, 0);
      floor.receiveShadow = true;
      room.add(floor);

      // Dark matte void skirt around room so no grey terrain ever bleeds into the interior view
      if (!def.isRooftopOpenAir) {
        const skirt = new THREE.Mesh(
          new THREE.PlaneGeometry(140, 140),
          new THREE.MeshBasicMaterial({ color: 0x0b0914 })
        );
        skirt.rotation.x = -Math.PI / 2;
        skirt.position.set(0, -0.25, 0);
        room.add(skirt);

        // Vice City Art Deco neon cornice strip running around top of interior walls
        const neonStripMat = new THREE.MeshBasicMaterial({ color: def.accentColor || 0xff2a85 });
        const stripBack = new THREE.Mesh(new THREE.BoxGeometry(w - 0.3, 0.14, 0.14), neonStripMat);
        stripBack.position.set(0, h - 0.28, -d / 2 + 0.22);
        const stripLeft = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, d - 0.3), neonStripMat);
        stripLeft.position.set(-w / 2 + 0.22, h - 0.28, 0);
        const stripRight = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, d - 0.3), neonStripMat);
        stripRight.position.set(w / 2 - 0.22, h - 0.28, 0);
        room.add(stripBack, stripLeft, stripRight);

        // Timber wainscoting / baseboard trim around interior walls for real architectural depth
        const trimMat = new THREE.MeshStandardMaterial({ color: 0x2a1d17, roughness: 0.7 });
        const trimBack = new THREE.Mesh(new THREE.BoxGeometry(w - 0.2, 0.9, 0.14), trimMat);
        trimBack.position.set(0, 0.45, -d / 2 + 0.2);
        const trimLeft = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.9, d - 0.2), trimMat);
        trimLeft.position.set(-w / 2 + 0.2, 0.45, 0);
        const trimRight = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.9, d - 0.2), trimMat);
        trimRight.position.set(w / 2 - 0.2, 0.45, 0);
        room.add(trimBack, trimLeft, trimRight);

        // Overhead glowing pendant ceiling light fixture bar
        const lampBar = new THREE.Mesh(
          new THREE.BoxGeometry(Math.min(w * 0.45, 5.2), 0.14, 0.55),
          new THREE.MeshBasicMaterial({ color: 0xfff0c4 })
        );
        lampBar.position.set(0, h - 0.18, 0);
        room.add(lampBar);

        // Woven Vice City area rug in center of room
        const rug = new THREE.Mesh(
          new THREE.PlaneGeometry(Math.min(w * 0.48, 5.8), Math.min(d * 0.42, 4.2)),
          new THREE.MeshStandardMaterial({
            color: def.accentColor || 0x9d174d,
            roughness: 0.92,
            polygonOffset: true,
            polygonOffsetFactor: -1,
            polygonOffsetUnits: -1,
          })
        );
        rug.rotation.x = -Math.PI / 2;
        rug.position.set(0, 0.018, 0.6);
        room.add(rug);

        // Framed 80s Miami Vice artwork on side walls
        const frameMat = new THREE.MeshStandardMaterial({ color: 0xd9a84e, metalness: 0.5, roughness: 0.4 });
        const artMat = new THREE.MeshBasicMaterial({ color: def.accentColor || 0x00f5d4 });
        for (const side of [-1, 1]) {
          const frame = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.45, 2.05), frameMat);
          frame.position.set(side * (w / 2 - 0.22), 2.35, -0.5);
          const canvas = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.18, 1.78), artMat);
          canvas.position.set(side * (w / 2 - 0.23), 2.35, -0.5);
          room.add(frame, canvas);
        }

        // Potted tropical indoor palms in back corners (classic GTA Vice City interior touch)
        for (const px of [-w / 2 + 1.1, w / 2 - 1.1]) {
          const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.55, 8), this.sharedPotMat);
          pot.position.set(px, 0.28, -d / 2 + 1.1);
          const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.35, 7), this.sharedPlantMat);
          leaf.position.set(px, 1.1, -d / 2 + 1.1);
          room.add(pot, leaf);
        }
      }

      if (def.isRooftopOpenAir) {
        const railMat = new THREE.MeshStandardMaterial({
          color: 0x94a3b8,
          metalness: 0.65,
          roughness: 0.3,
        });
        const glassRailMat = new THREE.MeshBasicMaterial({
          color: 0x7ce8ff,
          transparent: true,
          opacity: 0.28,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const northRail = new THREE.Mesh(new THREE.BoxGeometry(w, 1.35, 0.18), glassRailMat);
        northRail.position.set(0, 0.68, -d / 2);
        const topBarN = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, 0.24), railMat);
        topBarN.position.set(0, 1.38, -d / 2);
        const westRail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.35, d), glassRailMat);
        westRail.position.set(-w / 2, 0.68, 0);
        const eastRail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.35, d), glassRailMat);
        eastRail.position.set(w / 2, 0.68, 0);
        room.add(northRail, topBarN, westRail, eastRail);
      } else {
        const backWall = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.35), wallMat);
        backWall.position.set(0, h / 2, -d / 2);
        const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, h, d), wallMat);
        leftWall.position.set(-w / 2, h / 2, 0);
        const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, h, d), wallMat);
        rightWall.position.set(w / 2, h / 2, 0);
        // Real enclosed 4th front wall + full 3D ceiling so you are genuinely INSIDE the building
        const frontWallL = new THREE.Mesh(new THREE.BoxGeometry(Math.max(1, (w - 2.6) / 2), h, 0.35), wallMat);
        frontWallL.position.set(-(w + 2.6) / 4, h / 2, d / 2);
        const frontWallR = new THREE.Mesh(new THREE.BoxGeometry(Math.max(1, (w - 2.6) / 2), h, 0.35), wallMat);
        frontWallR.position.set((w + 2.6) / 4, h / 2, d / 2);
        const frontTransom = new THREE.Mesh(new THREE.BoxGeometry(2.8, Math.max(0.5, h - 2.6), 0.35), wallMat);
        frontTransom.position.set(0, 2.6 + Math.max(0.5, h - 2.6) / 2, d / 2);
        const ceiling = new THREE.Mesh(
          new THREE.BoxGeometry(w + 0.2, 0.24, d + 0.2),
          new THREE.MeshStandardMaterial({ color: 0x1c1826, roughness: 0.85 })
        );
        ceiling.position.set(0, h + 0.08, 0);
        room.add(backWall, leftWall, rightWall, frontWallL, frontWallR, frontTransom, ceiling);
      }

      this.addCollider(
        `${def.id}_north`,
        'Wall',
        def.roomCenter.x,
        def.roomCenter.z - d / 2,
        w,
        0.8,
        def.id
      );
      this.addCollider(
        `${def.id}_south`,
        'Wall',
        def.roomCenter.x,
        def.roomCenter.z + d / 2,
        w,
        0.8,
        def.id
      );
      this.addCollider(
        `${def.id}_west`,
        'Wall',
        def.roomCenter.x - w / 2,
        def.roomCenter.z,
        0.8,
        d,
        def.id
      );
      this.addCollider(
        `${def.id}_east`,
        'Wall',
        def.roomCenter.x + w / 2,
        def.roomCenter.z,
        0.8,
        d,
        def.id
      );

      const signTex = ProceduralTextures.createSignTexture(
        def.nameJp,
        def.subtitle,
        '#1b2436',
        '#fff6d6',
        '#' + def.accentColor.toString(16).padStart(6, '0'),
        false
      );
      const signBoard = new THREE.Mesh(
        new THREE.PlaneGeometry(w * 0.62, 1.45),
        new THREE.MeshBasicMaterial({
          map: signTex,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        })
      );
      signBoard.position.set(0, h - 1.15, -d / 2 + 0.26);
      room.add(signBoard);

      const doorFrame = new THREE.Mesh(
        new THREE.BoxGeometry(2.5, 2.6, 0.24),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5, roughness: 0.35 })
      );
      doorFrame.position.set(0, 1.3, d / 2 - 0.12);
      const doorGlass = new THREE.Mesh(
        new THREE.BoxGeometry(2.05, 2.25, 0.28),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: new THREE.Color(0x00f5d4), emissiveIntensity: 0.22, roughness: 0.15 })
      );
      doorGlass.position.set(0, 1.22, d / 2 - 0.12);
      const exitSign = new THREE.Mesh(
        new THREE.PlaneGeometry(1.6, 0.58),
        new THREE.MeshBasicMaterial({ map: ProceduralTextures.createExitSignTexture(), side: THREE.DoubleSide })
      );
      exitSign.position.set(0, 2.95, d / 2 - 0.15);
      const exitRing = new THREE.Mesh(
        new THREE.RingGeometry(0.42, 0.68, 20),
        new THREE.MeshBasicMaterial({
          color: 0x00f5d4,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.85,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        })
      );
      exitRing.rotation.x = -Math.PI / 2;
      exitRing.position.set(0, 0.06, d / 2 - 1.1);
      room.add(doorFrame, doorGlass, exitSign, exitRing);

      this.populateInteriorFurniture(def.id, room);

      room.visible = false;
      this.scene.add(room);
      this.interiorGroups.set(def.id, room);
    });
  }

  private populateInteriorFurniture(id: InteriorId, room: THREE.Group): void {
    const def = INTERIORS[id];
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3824, roughness: 0.75 });
    const counterMat = new THREE.MeshStandardMaterial({ color: 0x7d4e2d, roughness: 0.68 });
    const velvetMat = new THREE.MeshStandardMaterial({ color: 0x8f2d38, roughness: 0.8 });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd9a84e,
      metalness: 0.65,
      roughness: 0.35,
    });

    if (def.elevatorBuildingId) {
      const elevShaft = new THREE.Group();
      elevShaft.position.set(0, 0, -def.roomSize.depth / 2 + 0.65);

      const frame = new THREE.Mesh(new THREE.BoxGeometry(3.1, 3.1, 0.45), brassMat);
      frame.position.y = 1.55;

      const leftDoor = new THREE.Mesh(
        new THREE.BoxGeometry(1.22, 2.65, 0.52),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.75, roughness: 0.25 })
      );
      leftDoor.position.set(-0.64, 1.35, 0.05);

      const rightDoor = new THREE.Mesh(
        new THREE.BoxGeometry(1.22, 2.65, 0.52),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.75, roughness: 0.25 })
      );
      rightDoor.position.set(0.64, 1.35, 0.05);

      const floorIndicator = new THREE.Mesh(
        new THREE.PlaneGeometry(1.8, 0.42),
        new THREE.MeshBasicMaterial({ color: 0x101827 })
      );
      floorIndicator.position.set(0, 2.88, 0.26);

      const elevRing = new THREE.Mesh(
        new THREE.RingGeometry(0.45, 0.75, 18),
        new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          side: THREE.DoubleSide,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        })
      );
      elevRing.rotation.x = -Math.PI / 2;
      elevRing.position.set(0, 0.06, 1.35);

      elevShaft.add(frame, leftDoor, rightDoor, floorIndicator, elevRing);
      room.add(elevShaft);
    }

    const mirrorDef = Object.values(INTERIORS).find((i) => i.id === id);
    if (mirrorDef) {
      if (
        id === 'int_residential_house' ||
        id === 'int_apartment' ||
        id === 'int_shopping_mall' ||
        id === 'int_mall_fashion' ||
        id === 'int_hotel_suite'
      ) {
        const wardrobeGroup = new THREE.Group();
        const wx =
          id === 'int_residential_house'
            ? 4.5
            : id === 'int_apartment'
              ? 4.2
              : id === 'int_shopping_mall'
                ? 5.0
                : id === 'int_mall_fashion'
                  ? 5.5
                  : 4.5;
        const wz =
          id === 'int_residential_house'
            ? -2.5
            : id === 'int_apartment'
              ? -2.8
              : id === 'int_shopping_mall'
                ? -2.8
                : id === 'int_mall_fashion'
                  ? -2.5
                  : -2.5;
        wardrobeGroup.position.set(wx, 0, wz);

        const stand = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.3, 0.45), woodMat);
        stand.position.y = 1.15;
        const glass = new THREE.Mesh(
          new THREE.PlaneGeometry(1.15, 1.85),
          this.createWindowGlowMaterial(0xbae6fd)
        );
        glass.position.set(0, 1.2, 0.26);
        const wRing = new THREE.Mesh(
          new THREE.RingGeometry(0.38, 0.62, 16),
          new THREE.MeshBasicMaterial({
            color: 0xf472b6,
            side: THREE.DoubleSide,
            polygonOffset: true,
            polygonOffsetFactor: -2,
            polygonOffsetUnits: -2,
          })
        );
        wRing.rotation.x = -Math.PI / 2;
        wRing.position.set(0, 0.06, 0.95);
        wardrobeGroup.add(stand, glass, wRing);
        room.add(wardrobeGroup);
      }
    }

    if (id === 'int_kissaten') {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.1, 8.2), counterMat);
      bar.position.set(5.0, 0.55, -1.0);
      room.add(bar);
      for (const bz of [-2.0, 2.5]) {
        const table = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.75, 1.4), woodMat);
        table.position.set(-4.8, 0.38, bz);
        const sofa1 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.85, 0.65), velvetMat);
        sofa1.position.set(-4.8, 0.42, bz - 1.1);
        const sofa2 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.85, 0.65), velvetMat);
        sofa2.position.set(-4.8, 0.42, bz + 1.1);
        room.add(table, sofa1, sofa2);
      }
      const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.55, 10), velvetMat);
      stool.position.set(3.2, 0.28, -1.0);
      // Chrome espresso machine + glowing bar bottles + 80s jukebox
      const espresso = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.65, 0.72), brassMat);
      espresso.position.set(5.0, 1.42, -2.8);
      const jukebox = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 1.85, 0.85),
        new THREE.MeshStandardMaterial({ color: 0x3b173a, emissive: new THREE.Color(0xff2e93), emissiveIntensity: 0.45 })
      );
      jukebox.position.set(4.8, 0.92, 4.2);
      room.add(stool, espresso, jukebox);
      for (let b = 0; b < 5; b++) {
        const bottle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.09, 0.36, 7),
          new THREE.MeshBasicMaterial({ color: b % 2 === 0 ? 0x00f5d4 : 0xffb833 })
        );
        bottle.position.set(5.2, 1.28, -0.8 + b * 0.42);
        room.add(bottle);
      }
    } else if (id === 'int_ramen') {
      const redCounter = new THREE.Mesh(
        new THREE.BoxGeometry(8.8, 1.05, 1.6),
        new THREE.MeshStandardMaterial({ color: 0xb82828 })
      );
      redCounter.position.set(0, 0.52, -2.2);
      room.add(redCounter);
      for (const sx of [-2.2, 0.2, 2.4]) {
        const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 0.52, 10), velvetMat);
        stool.position.set(sx, 0.26, -0.5);
        room.add(stool);
      }
    } else if (id === 'int_konbini') {
      const regCounter = new THREE.Mesh(
        new THREE.BoxGeometry(4.2, 1.0, 1.4),
        new THREE.MeshStandardMaterial({ color: 0x2c8c56 })
      );
      regCounter.position.set(3.2, 0.5, -2.0);
      room.add(regCounter);
      for (const gx of [-3.5, -0.5]) {
        const shelf = new THREE.Mesh(
          new THREE.BoxGeometry(1.4, 1.6, 5.2),
          new THREE.MeshStandardMaterial({ color: 0xd9d4c5 })
        );
        shelf.position.set(gx, 0.8, -0.5);
        room.add(shelf);
      }
    } else if (id === 'int_record_shop') {
      for (const rx of [-1.2, 1.8]) {
        const bin = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.05, 3.6), woodMat);
        bin.position.set(rx, 0.52, -1.2);
        room.add(bin);
      }
      const chair = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.85, 1.2), velvetMat);
      chair.position.set(-4.2, 0.42, -2.0);
      room.add(chair);
    } else if (id === 'int_arcade') {
      for (const ax of [-4.5, -2.0, 0.5, 3.0]) {
        const cab = new THREE.Mesh(
          new THREE.BoxGeometry(1.3, 2.0, 1.2),
          new THREE.MeshStandardMaterial({ color: 0x1e2640 })
        );
        cab.position.set(ax, 1.0, -3.5);
        const crt = new THREE.Mesh(
          new THREE.PlaneGeometry(0.95, 0.75),
          new THREE.MeshBasicMaterial({ color: ax < 0 ? 0x29e3ff : 0xff4da6 })
        );
        crt.position.set(0, 0.3, 0.62);
        cab.add(crt);
        room.add(cab);
      }
      const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.5, 10), velvetMat);
      stool.position.set(-3.5, 0.25, -2.0);
      room.add(stool);
    } else if (id === 'int_residential_house') {
      const kotatsu = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.55, 2.2), woodMat);
      kotatsu.position.set(-1.5, 0.28, -0.5);
      const zabuton = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.95), velvetMat);
      zabuton.position.set(-1.5, 0.08, 0.8);
      const kitchen = new THREE.Mesh(
        new THREE.BoxGeometry(3.8, 0.95, 1.2),
        new THREE.MeshStandardMaterial({ color: 0xc8cfd8 })
      );
      kitchen.position.set(4.2, 0.48, -3.8);
      const futon = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 0.22, 3.2),
        new THREE.MeshStandardMaterial({ color: 0x3b6e8c })
      );
      futon.position.set(-5.2, 0.11, -1.2);
      room.add(kotatsu, zabuton, kitchen, futon);
    } else if (id === 'int_apartment') {
      const sofa = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.78, 0.95), velvetMat);
      sofa.position.set(-2.8, 0.39, -0.5);
      const lowTable = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.45, 1.1), woodMat);
      lowTable.position.set(-0.6, 0.22, -0.5);
      const kitchenette = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 0.95, 1.1),
        new THREE.MeshStandardMaterial({ color: 0xd6dee6 })
      );
      kitchenette.position.set(3.5, 0.48, -3.5);
      const balconyWindow = new THREE.Mesh(
        new THREE.PlaneGeometry(4.8, 2.1),
        this.createWindowGlowMaterial(0x9be6ff)
      );
      balconyWindow.position.set(0, 2.1, -5.75);
      room.add(sofa, lowTable, kitchenette, balconyWindow);
    } else if (id === 'int_shopping_mall') {
      const fountain = new THREE.Mesh(
        new THREE.CylinderGeometry(2.1, 2.3, 0.65, 16),
        new THREE.MeshStandardMaterial({ color: 0x3b82a6 })
      );
      fountain.position.set(0, 0.32, -1.2);
      const escalator = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 0.45, 5.8),
        new THREE.MeshStandardMaterial({ color: 0x646d7a, metalness: 0.5 })
      );
      escalator.position.set(-6.5, 1.8, -2.2);
      escalator.rotation.x = 0.42;
      const bench = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.5, 2.8), woodMat);
      bench.position.set(-4.5, 0.25, 0.5);
      const showcase = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.2, 1.4), brassMat);
      showcase.position.set(3.5, 0.6, -3.0);
      room.add(fountain, escalator, bench, showcase);
    } else if (id === 'int_station_concourse') {
      for (const gx of [-1.8, 0, 1.8]) {
        const gate = new THREE.Mesh(
          new THREE.BoxGeometry(0.45, 1.05, 1.8),
          new THREE.MeshStandardMaterial({ color: 0x8c96a6, metalness: 0.6 })
        );
        gate.position.set(gx, 0.52, -1.8);
        room.add(gate);
      }
      const waitBench = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.5, 3.2), woodMat);
      waitBench.position.set(-4.5, 0.25, 0.2);
      room.add(waitBench);
    } else if (id === 'int_supermarket') {
      for (const ax of [-4.8, -1.2, 2.4]) {
        const aisle = new THREE.Mesh(
          new THREE.BoxGeometry(1.5, 1.65, 5.6),
          new THREE.MeshStandardMaterial({ color: 0xe6dec8 })
        );
        aisle.position.set(ax, 0.82, -1.5);
        room.add(aisle);
      }
      const checkout = new THREE.Mesh(
        new THREE.BoxGeometry(4.4, 0.98, 1.5),
        new THREE.MeshStandardMaterial({ color: 0xd93838 })
      );
      checkout.position.set(3.5, 0.49, 2.2);
      const basketStack = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 0.75, 0.9),
        new THREE.MeshStandardMaterial({ color: 0xe63946 })
      );
      basketStack.position.set(-2.5, 0.38, 3.5);
      room.add(checkout, basketStack);
    } else if (id === 'int_school') {
      const blackboard = new THREE.Mesh(
        new THREE.BoxGeometry(7.8, 2.1, 0.18),
        new THREE.MeshStandardMaterial({ color: 0x1e4631, roughness: 0.8 })
      );
      blackboard.position.set(0, 2.2, -7.2);
      const podium = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.95, 1.1), woodMat);
      podium.position.set(0, 0.48, -5.2);
      room.add(blackboard, podium);
      for (const dx of [-3.2, 0, 3.2]) {
        for (const dz of [-1.8, 1.2]) {
          const desk = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.72, 0.9), woodMat);
          desk.position.set(dx, 0.36, dz);
          room.add(desk);
        }
      }
    } else if (id === 'int_shrine_hall') {
      const altar = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.35, 1.8), woodMat);
      altar.position.set(0, 0.68, -4.2);
      const offeringBox = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 0.88, 1.2),
        new THREE.MeshStandardMaterial({ color: 0x8c4a27 })
      );
      offeringBox.position.set(0, 0.44, -2.0);
      room.add(altar, offeringBox);
    } else if (id === 'int_office_lobby') {
      const desk = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.1, 1.5), brassMat);
      desk.position.set(3.8, 0.55, -2.0);
      const sofa = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.85, 1.1), velvetMat);
      sofa.position.set(-5.2, 0.42, 1.0);
      room.add(desk, sofa);
    } else if (id === 'int_office_floor') {
      const modelTable = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.95, 2.4), woodMat);
      modelTable.position.set(-3.5, 0.48, 0);
      const cityModel = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, 0.35, 1.8),
        this.createWindowGlowMaterial(0x38bdf8)
      );
      cityModel.position.set(-3.5, 1.05, 0);
      const desk1 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.8, 1.4), brassMat);
      desk1.position.set(3.5, 0.4, -1.5);
      room.add(modelTable, cityModel, desk1);
    } else if (id === 'int_office_rooftop') {
      const telePost = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.16, 1.4, 10),
        brassMat
      );
      telePost.position.set(4.0, 0.7, 3.5);
      const bench = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.5, 0.95), woodMat);
      bench.position.set(-4.5, 0.25, 1.5);
      room.add(telePost, bench);
    } else if (id === 'int_hotel_lobby') {
      const frontDesk = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.15, 1.5), woodMat);
      frontDesk.position.set(4.0, 0.58, -1.8);
      const lounge = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.85, 1.2), velvetMat);
      lounge.position.set(-5.0, 0.42, 1.0);
      room.add(frontDesk, lounge);
    } else if (id === 'int_hotel_suite') {
      const kingBed = new THREE.Mesh(
        new THREE.BoxGeometry(3.4, 0.68, 2.8),
        new THREE.MeshStandardMaterial({ color: 0xf7f2e7 })
      );
      kingBed.position.set(-4.2, 0.34, 1.2);
      const teaTable = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.48, 1.2), woodMat);
      teaTable.position.set(2.5, 0.24, 1.5);
      room.add(kingBed, teaTable);
    } else if (id === 'int_hotel_sky_lounge') {
      const grandPiano = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 1.0, 2.2),
        new THREE.MeshStandardMaterial({ color: 0x111520, roughness: 0.2, metalness: 0.6 })
      );
      grandPiano.position.set(-3.8, 0.5, 0.5);
      const barTable = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.82, 1.4), brassMat);
      barTable.position.set(4.5, 0.41, 0.0);
      room.add(grandPiano, barTable);
    } else if (id === 'int_mall_fashion') {
      for (const rx of [-4.5, -1.2, 2.2]) {
        const kimonoRack = new THREE.Mesh(
          new THREE.BoxGeometry(2.2, 1.65, 0.8),
          new THREE.MeshStandardMaterial({ color: rx < 0 ? 0xb8334a : 0x23395d })
        );
        kimonoRack.position.set(rx, 0.82, -1.2);
        room.add(kimonoRack);
      }
    } else if (id === 'int_mall_rooftop') {
      const arch = new THREE.Mesh(
        new THREE.RingGeometry(2.4, 3.1, 18),
        new THREE.MeshBasicMaterial({ color: 0xff4da6, side: THREE.DoubleSide })
      );
      arch.position.set(-4.0, 3.2, 1.5);
      const bench = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.5, 0.95), woodMat);
      bench.position.set(4.5, 0.25, 1.0);
      room.add(arch, bench);
    }
  }

  // ============================================================================
  // 5 CONTROLLABLE VEHICLES: CAR, BICYCLE, MILITARY TANK, HELICOPTER, SPEEDBOAT
  // ============================================================================
  private buildControllableVehicles(state: GameSaveData): void {
    // 1. Retro Sedan Car
    this.carMeshGroup = new THREE.Group();
    this.carMeshGroup.position.set(state.carState.x, 0, state.carState.z);
    this.carMeshGroup.rotation.y = state.carState.rotationY;

    const paintMat = new THREE.MeshStandardMaterial({ color: 0xff2a85, roughness: 0.14, metalness: 0.72 });
    const trimDarkMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.45, metalness: 0.35 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.08, metalness: 0.88 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.15, metalness: 0.92 });

    const lowerChassis = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.42, 4.5), trimDarkMat);
    lowerChassis.position.y = 0.4;

    const mainBody = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.46, 4.35), paintMat);
    mainBody.position.y = 0.76;

    // Sloped aerodynamic 80s supercar nose / hood
    const hoodSlope = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.26, 1.5), paintMat);
    hoodSlope.position.set(0, 0.88, 1.35);
    hoodSlope.rotation.x = 0.14;

    // Sleek angled cabin & tinted windshield
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.56, 1.92), glassMat);
    cabin.position.set(0, 1.24, -0.18);
    const roofCap = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.1, 1.45), paintMat);
    roofCap.position.set(0, 1.54, -0.22);

    // 1986 GT Rear Spoiler & Dual Chrome Exhausts
    const spoilerWing = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.08, 0.36), paintMat);
    spoilerWing.position.set(0, 1.24, -2.02);
    const spoilerL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.28, 0.2), trimDarkMat);
    spoilerL.position.set(-0.78, 1.08, -2.02);
    const spoilerR = spoilerL.clone();
    spoilerR.position.x = 0.78;
    const exhaustL = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.25, 8), chromeMat);
    exhaustL.rotation.x = Math.PI / 2;
    exhaustL.position.set(-0.55, 0.34, -2.28);
    const exhaustR = exhaustL.clone();
    exhaustR.position.x = 0.55;

    // Glowing Twin Headlights + Wide 80s Vice Taillight Bar
    const headlightMat = new THREE.MeshBasicMaterial({ color: 0xfff8cc });
    const taillightMat = new THREE.MeshBasicMaterial({ color: 0xff1e42 });
    for (const hx of [-0.68, 0.68]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.12), headlightMat);
      hl.position.set(hx, 0.78, 2.2);
      this.carMeshGroup.add(hl);
    }
    const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.18, 0.1), taillightMat);
    tailBar.position.set(0, 0.82, -2.18);

    const wheelGeo = new THREE.CylinderGeometry(0.39, 0.39, 0.28, 14);
    const rimGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.3, 10);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.75 });
    this.carWheelMeshes = [];
    for (const [wx, wz] of [
      [-1.04, 1.36],
      [1.04, 1.36],
      [-1.04, -1.36],
      [1.04, -1.36],
    ]) {
      const wheel = new THREE.Mesh(wheelGeo, wheelMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.39, wz);
      const rim = new THREE.Mesh(rimGeo, chromeMat);
      wheel.add(rim);
      this.carMeshGroup.add(wheel);
      this.carWheelMeshes.push(wheel);
    }

    this.carMeshGroup.add(lowerChassis, mainBody, hoodSlope, cabin, roofCap, spoilerWing, spoilerL, spoilerR, exhaustL, exhaustR, tailBar);
    this.scene.add(this.carMeshGroup);

    // 2. Retro Bicycle
    this.bicycleMeshGroup = this.createRetroBicycle(
      state.bicycleState.x,
      state.bicycleState.z,
      state.bicycleState.rotationY,
      0xd94838
    );

    // 3. Type-74 Military Tank (Armored Hull + Treads + Turret + 105mm Cannon)
    this.tankMeshGroup = new THREE.Group();
    const ts = state.tankState || { x: 445, z: 18, rotationY: -Math.PI / 2 };
    this.tankMeshGroup.position.set(ts.x, 0, ts.z);
    this.tankMeshGroup.rotation.y = ts.rotationY;

    const armorMat = new THREE.MeshStandardMaterial({
      color: 0x3b4d36,
      roughness: 0.68,
      metalness: 0.35,
    });
    const treadMat = new THREE.MeshStandardMaterial({
      color: 0x1e2229,
      roughness: 0.85,
    });

    const leftTread = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.88, 5.4), treadMat);
    leftTread.position.set(-1.35, 0.44, 0);
    const rightTread = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.88, 5.4), treadMat);
    rightTread.position.set(1.35, 0.44, 0);
    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.92, 5.1), armorMat);
    hull.position.set(0, 0.78, 0);

    this.tankTurretGroup = new THREE.Group();
    this.tankTurretGroup.position.set(0, 1.38, -0.2);
    const turretDome = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.32, 0.72, 10),
      armorMat
    );
    const cannonBarrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.16, 3.8, 10),
      new THREE.MeshStandardMaterial({ color: 0x283624, metalness: 0.5 })
    );
    cannonBarrel.rotation.x = Math.PI / 2;
    cannonBarrel.position.set(0, 0.1, 2.2);
    this.tankTurretGroup.add(turretDome, cannonBarrel);

    this.tankMeshGroup.add(leftTread, rightTread, hull, this.tankTurretGroup);
    this.scene.add(this.tankMeshGroup);

    // 4. Vice Chopper Helicopter (Fuselage, Skids, Spinning Main & Tail Rotors)
    this.helicopterMeshGroup = new THREE.Group();
    const hs = state.helicopterState || { x: 475, y: 0, z: -32, rotationY: 0 };
    this.helicopterMeshGroup.position.set(hs.x, hs.y || 0, hs.z);
    this.helicopterMeshGroup.rotation.y = hs.rotationY;

    const heliBodyMat = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      roughness: 0.25,
      metalness: 0.45,
    });
    const heliGlassMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.15,
      metalness: 0.8,
    });
    const skidMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7 });

    for (const sx of [-1.05, 1.05]) {
      const skid = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 3.8), skidMat);
      skid.position.set(sx, 0.12, 0);
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.75, 0.12), skidMat);
      strut.position.set(sx * 0.85, 0.48, 0);
      this.helicopterMeshGroup.add(skid, strut);
    }

    const heliCabin = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.55, 3.6), heliBodyMat);
    heliCabin.position.set(0, 1.35, 0.2);
    const cockpitWindshield = new THREE.Mesh(
      new THREE.BoxGeometry(1.92, 1.15, 1.5),
      heliGlassMat
    );
    cockpitWindshield.position.set(0, 1.42, 1.45);
    const tailBoom = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.58, 3.8), heliBodyMat);
    tailBoom.position.set(0, 1.52, -3.1);
    const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.35, 0.85), heliBodyMat);
    tailFin.position.set(0, 2.05, -4.75);

    const mainRotorGroup = new THREE.Group();
    mainRotorGroup.position.set(0, 2.35, 0.1);
    const rotorMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6 });
    const blade1 = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.06, 0.34), rotorMat);
    const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.06, 7.8), rotorMat);
    mainRotorGroup.add(blade1, blade2);
    this.heliMainRotor = mainRotorGroup;

    const tailRotorGroup = new THREE.Group();
    tailRotorGroup.position.set(0.22, 2.15, -4.75);
    const tBlade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.45, 0.22), rotorMat);
    tailRotorGroup.add(tBlade);
    this.heliTailRotor = tailRotorGroup;

    this.helicopterMeshGroup.add(
      heliCabin,
      cockpitWindshield,
      tailBoom,
      tailFin,
      mainRotorGroup,
      tailRotorGroup
    );
    this.scene.add(this.helicopterMeshGroup);

    // 5. Vice Bay Speedboat
    this.boatMeshGroup = new THREE.Group();
    const bs = state.boatState || { x: 740, z: 20, rotationY: 0 };
    this.boatMeshGroup.position.set(bs.x, 0.05, bs.z);
    this.boatMeshGroup.rotation.y = bs.rotationY;

    const hullMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.22,
      metalness: 0.3,
    });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.3 });
    const boatHull = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.78, 5.2), hullMat);
    boatHull.position.set(0, 0.42, 0);
    const boatBow = new THREE.Mesh(new THREE.ConeGeometry(1.62, 2.2, 4), hullMat);
    boatBow.rotation.x = Math.PI / 2;
    boatBow.rotation.z = Math.PI / 4;
    boatBow.position.set(0, 0.45, 3.3);
    const boatStripe = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.24, 4.9), stripeMat);
    boatStripe.position.set(0, 0.62, 0);
    const windshield = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 0.55, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 })
    );
    windshield.position.set(0, 0.98, 0.5);

    this.boatMeshGroup.add(boatHull, boatBow, boatStripe, windshield);
    this.scene.add(this.boatMeshGroup);
  }

  // ============================================================================
  // MINECRAFT-STYLE CUSTOM RAILWAY TRACK BUILDER RENDERER
  // ============================================================================
  public buildCustomRailwaySystem(rails: CustomRailSegment[]): void {
    if (this.customRailGroup) {
      this.scene.remove(this.customRailGroup);
    }
    this.customRailGroup = new THREE.Group();
    this.scene.add(this.customRailGroup);
    rails.forEach((seg) => this.addCustomRailMesh(seg));
  }

  public addCustomRailMesh(seg: CustomRailSegment): void {
    if (!this.customRailGroup) {
      this.customRailGroup = new THREE.Group();
      this.scene.add(this.customRailGroup);
    }
    const segGroup = new THREE.Group();
    segGroup.position.set(seg.x, seg.y + 0.08, seg.z);
    segGroup.rotation.y = seg.rotationY;

    // Tilt ramp segments smoothly
    if (seg.pieceType === "ramp_up") {
      segGroup.rotation.x = -Math.atan2(2.4, 4.0);
    } else if (seg.pieceType === "slope_down") {
      segGroup.rotation.x = Math.atan2(2.4, 4.0);
    }

    // Gravel ballast pad + 3 wooden sleepers + 2 steel rails (4.0m segment length)
    const ballast = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.12, 4.15),
      new THREE.MeshStandardMaterial({ color: 0x524c46, roughness: 0.92 })
    );
    segGroup.add(ballast);

    const sleeperGeo = new THREE.BoxGeometry(2.5, 0.12, 0.36);
    for (const sz of [-1.4, -0.45, 0.45, 1.4]) {
      const sleeper = new THREE.Mesh(sleeperGeo, this.sharedTimberMat);
      sleeper.position.set(0, 0.09, sz);
      segGroup.add(sleeper);
    }

    const railGeo = new THREE.BoxGeometry(0.15, 0.18, 4.25);
    for (const rx of [-0.68, 0.68]) {
      const rail = new THREE.Mesh(railGeo, this.sharedRailSteelMat);
      rail.position.set(rx, 0.18, 0);
      segGroup.add(rail);
    }

    // Automatic 3D Concrete Viaduct Pillars & Guardrails when elevated!
    if (seg.y > 0.45) {
      const pillarH = seg.y + 0.1;
      const pillarMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.75 });
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, pillarH, 10), pillarMat);
      pillar.position.set(0, -pillarH / 2, 0);
      segGroup.add(pillar);

      for (const gx of [-1.28, 1.28]) {
        const guardrail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.55, 4.15), pillarMat);
        guardrail.position.set(gx, 0.32, 0);
        segGroup.add(guardrail);
      }
    }

    this.customRailGroup.add(segGroup);
  }

  public updateGhostRailPreview(
    x: number,
    y: number,
    z: number,
    rotationY: number,
    pieceType: RailPieceType = "straight",
    visible: boolean = false
  ): void {
    if (!this.ghostRailGroup) {
      this.ghostRailGroup = new THREE.Group();
      const ghostMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
      });
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.18, 4.1), ghostMat);
      const rL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.28, 4.2), ghostMat);
      rL.position.set(-0.68, 0.18, 0);
      const rR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.28, 4.2), ghostMat);
      rR.position.set(0.68, 0.18, 0);
      this.ghostRailGroup.add(base, rL, rR);
      this.scene.add(this.ghostRailGroup);
    }
    this.ghostRailGroup.visible = visible;
    if (!visible) return;
    this.ghostRailGroup.position.set(x, y + 0.12, z);
    this.ghostRailGroup.rotation.y = rotationY;
    if (pieceType === "ramp_up") {
      this.ghostRailGroup.rotation.x = -Math.atan2(2.4, 4.0);
    } else if (pieceType === "slope_down") {
      this.ghostRailGroup.rotation.x = Math.atan2(2.4, 4.0);
    } else {
      this.ghostRailGroup.rotation.x = 0;
    }
  }

  private buildPowerLinesAndStreetlights(): void {
    const poleXPositions = [
      -490, -430, -370, -162, -132, -108, -86, -62, -46, -28, -12, 4, 18, 34, 52, 94, 126, 154,
      360, 410, 460, 510, 560, 610,
    ];

    poleXPositions.forEach((px, idx) => {
      const zPos = idx % 2 === 0 ? -6.5 : 6.5;
      const poleGroup = new THREE.Group();
      poleGroup.position.set(px, 0, zPos);

      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.13, 0.17, 7.6, 8),
        new THREE.MeshStandardMaterial({ color: 0x4a3b2c, roughness: 0.9 })
      );
      pole.position.y = 3.8;
      poleGroup.add(pole);

      if (idx % 2 === 0) {
        const transformer = new THREE.Mesh(
          new THREE.CylinderGeometry(0.24, 0.24, 0.85, 8),
          new THREE.MeshStandardMaterial({ color: 0x5c6470, roughness: 0.6 })
        );
        transformer.position.set(0.26, 5.8, 0);
        poleGroup.add(transformer);
      }

      const crossArm = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.16, 1.8),
        new THREE.MeshStandardMaterial({ color: 0x3b2f24 })
      );
      crossArm.position.set(0, 7.1, 0);
      poleGroup.add(crossArm);

      const armDir = zPos < 0 ? 1 : -1;
      const lampArm = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.1, 1.35),
        new THREE.MeshStandardMaterial({ color: 0x5c6470 })
      );
      lampArm.position.set(0, 5.2, armDir * 0.62);
      poleGroup.add(lampArm);

      const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe4a0 });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), bulbMat);
      bulb.position.set(0, 5.05, armDir * 1.18);
      poleGroup.add(bulb);

      const coneMat = new THREE.MeshBasicMaterial({
        color: 0xffd27d,
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
      });
      const cone = new THREE.Mesh(new THREE.ConeGeometry(2.1, 5.0, 12), coneMat);
      cone.position.set(0, 2.5, armDir * 1.18);
      poleGroup.add(cone);

      const poolMat = new THREE.MeshBasicMaterial({
        color: 0xffcf78,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.18,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });
      const pool = new THREE.Mesh(new THREE.RingGeometry(0.05, 2.8, 18), poolMat);
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(0, 0.08 + idx * 0.0002, armDir * 1.18);
      poleGroup.add(pool);

      this.streetlights.push({ bulbMat, coneMat, poolMat });
      this.scene.add(poleGroup);
      this.foregroundOccluders.push(poleGroup);

      if (idx < poleXPositions.length - 1 && Math.abs(poleXPositions[idx + 1] - px) < 90) {
        const nextX = poleXPositions[idx + 1];
        const nextZ = (idx + 1) % 2 === 0 ? -6.5 : 6.5;
        const points: THREE.Vector3[] = [];
        for (let s = 0; s <= 8; s++) {
          const t = s / 8;
          const wx = px + (nextX - px) * t;
          const wz = zPos + (nextZ - zPos) * t;
          const sag = Math.sin(t * Math.PI) * 0.55;
          points.push(new THREE.Vector3(wx, 7.1 - sag, wz));
        }
        const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
        const wire = new THREE.Line(
          lineGeo,
          new THREE.LineBasicMaterial({ color: 0x1b1e26 })
        );
        this.scene.add(wire);
      }
    });
  }

  private buildTreesAndProps(): void {
    const treePlacements = [
      { x: -145, y: 0, z: -6.5, color: 0x3b6e4c, scale: 1.25 },
      { x: -115, y: 0, z: -6.5, color: 0x3b6e4c, scale: 1.25 },
      { x: -70, y: 0, z: -6.5, color: 0x3b6e4c, scale: 1.35 },
      { x: -74, y: 0, z: -22.0, color: 0x3b6e4c, scale: 1.4 },
      { x: -64, y: 0, z: 10.5, color: 0x487a52, scale: 1.15 },
      { x: -45, y: 0, z: -15.5, color: 0x3e6b48, scale: 1.1 },
      { x: -16, y: 0, z: 7.5, color: 0x42734d, scale: 1.05 },
      { x: -26, y: 0, z: 46.0, color: 0x487a52, scale: 1.2 },
      { x: -52, y: 0, z: 74.0, color: 0xd98cb3, scale: 1.3 },
      { x: -84, y: 0, z: 74.0, color: 0x487a52, scale: 1.25 },
      { x: 8, y: 0, z: 62.0, color: 0xd98cb3, scale: 1.25 },
      { x: 21, y: 0, z: 62.0, color: 0x4d8055, scale: 1.2 },
      { x: 58, y: 0, z: -12.5, color: 0x4d8055, scale: 1.25 },
      { x: 62.5, y: 0, z: 15.2, color: 0x528c5c, scale: 1.3 },
      { x: 57, y: 0, z: 16.2, color: 0xd98cb3, scale: 1.15 },
      { x: 98, y: 0, z: -16.0, color: 0x487a52, scale: 1.25 },
      { x: 98, y: 0, z: 18.0, color: 0xd98cb3, scale: 1.2 },
      { x: -124, y: 14.0, z: -92.0, color: 0xd98cb3, scale: 1.35 },
      { x: -88, y: 14.0, z: -92.0, color: 0x487a52, scale: 1.3 },
      { x: 6, y: 0, z: -44.0, color: 0x487a52, scale: 1.2 },
      { x: -18, y: 0, z: -44.0, color: 0xd98cb3, scale: 1.2 },
      // Fujiyoshida cherry blossom & pine trees framing Mount Fuji
      { x: -468, y: 0, z: -58.0, color: 0xd98cb3, scale: 1.45 },
      { x: -498, y: 0, z: -58.0, color: 0xd98cb3, scale: 1.45 },
      { x: -512, y: 0, z: -28.0, color: 0x487a52, scale: 1.35 },
      { x: -425, y: 0, z: -28.0, color: 0xd98cb3, scale: 1.35 },
    ];

    treePlacements.forEach((tp, idx) => {
      const tree = new THREE.Group();
      tree.position.set(tp.x, tp.y, tp.z);
      tree.scale.set(tp.scale, tp.scale, tp.scale);
      tree.userData.baseScale = tp.scale;

      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.36, 2.6, 8),
        new THREE.MeshStandardMaterial({ color: 0x4d3624, roughness: 0.9 })
      );
      trunk.position.y = 1.3;
      trunk.castShadow = true;
      tree.add(trunk);

      const summerHex = tp.color === 0xd98cb3 ? 0x487a52 : tp.color;
      const springHex = idx % 3 === 0 ? 0xff9ec4 : idx % 2 === 0 ? 0xffb7d5 : 0xffd1e6;
      const winterHex = idx % 2 === 0 ? 0xdbeafe : 0xeff6ff;

      const foliageMat = new THREE.MeshStandardMaterial({ color: summerHex, roughness: 0.78 });
      this.treeFoliageMaterials.push({
        mat: foliageMat,
        summerHex,
        springHex,
        winterHex,
      });

      const canopy1 = new THREE.Mesh(new THREE.SphereGeometry(1.7, 10, 10), foliageMat);
      canopy1.position.set(0, 3.2, 0);
      canopy1.castShadow = true;
      const canopy2 = new THREE.Mesh(new THREE.SphereGeometry(1.3, 10, 10), foliageMat);
      canopy2.position.set(0.8, 2.7, 0.5);
      const canopy3 = new THREE.Mesh(new THREE.SphereGeometry(1.25, 10, 10), foliageMat);
      canopy3.position.set(-0.7, 2.8, -0.4);
      tree.add(canopy1, canopy2, canopy3);

      const petalCarpet = new THREE.Mesh(
        new THREE.RingGeometry(0.2, 2.4, 16),
        this.sharedSakuraPetalMat
      );
      petalCarpet.rotation.x = -Math.PI / 2;
      petalCarpet.position.set(0, 0.08 + idx * 0.0003, 0);
      petalCarpet.visible = false;
      tree.add(petalCarpet);
      this.sakuraCarpetMeshes.push(petalCarpet);

      this.scene.add(tree);
      this.foregroundOccluders.push(tree);
    });

    // Vice City Coastal Palm Trees lining Central Town & Downtown Boulevards
    const centralPalms = [
      [-58, -7.2], [-42, -7.2], [-22, -7.2], [-10, -7.2], [6, -7.2], [22, -7.2], [44, -7.2],
      [-58, 7.2], [-32, 7.2], [-12, 7.2], [4, 7.2], [24, 7.2], [44, 7.2],
      [-20, -34], [4, -34], [22, -34], [64, -8], [64, 18], [92, -12], [92, 14],
    ];
    const pTrunkMat = new THREE.MeshStandardMaterial({ color: 0x7c5838, roughness: 0.85 });
    const pFrondMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.65 });
    centralPalms.forEach(([px, pz], idx) => {
      const palm = new THREE.Group();
      palm.position.set(px, 0, pz);
      const leanDir = (idx % 2 === 0 ? 1 : -1) * 0.12;
      let curX = 0;
      let curY = 0;
      for (let seg = 0; seg < 4; seg++) {
        const segH = 2.05;
        const rTop = 0.28 - seg * 0.032;
        const rBot = 0.31 - seg * 0.032;
        const trunkSeg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, segH, 8), pTrunkMat);
        trunkSeg.position.set(curX + leanDir * seg * 0.42, curY + segH / 2, 0);
        trunkSeg.rotation.z = -leanDir * (seg + 1) * 0.35;
        palm.add(trunkSeg);
        curX += leanDir * seg * 0.18;
        curY += segH - 0.08;
      }
      const crownX = curX + leanDir * 1.25;
      for (let f = 0; f < 8; f++) {
        const angle = (f / 8) * Math.PI * 2;
        const frondGroup = new THREE.Group();
        frondGroup.position.set(crownX, curY, 0);
        frondGroup.rotation.y = -angle;
        const inner = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 0.58), pFrondMat);
        inner.position.set(0.85, 0.15, 0);
        inner.rotation.z = 0.16;
        const outer = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.07, 0.44), pFrondMat);
        outer.position.set(2.25, -0.22, 0);
        outer.rotation.z = -0.42;
        frondGroup.add(inner, outer);
        palm.add(frondGroup);
      }
      this.scene.add(palm);
    });
  }

  private buildImmersiveOpenWorldSetpieces(): void {
    this.mooredYachts = [];
    const curvedAsphaltMat = new THREE.MeshStandardMaterial({
      color: 0x2b313e,
      roughness: 0.72,
      metalness: 0.14,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    this.roadMaterials.push(curvedAsphaltMat);
    const dashMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const palmTrunkMat = new THREE.MeshStandardMaterial({ color: 0x7c5838, roughness: 0.85 });
    const palmLeafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.65 });

    // 1. Sweeping Curved Scenic Loops & Coastal Parkways
    CURVED_ROAD_ARCS.forEach((arc, arcIdx) => {
      const dTheta = (arc.endAngle - arc.startAngle) / arc.segments;
      const segLen = Math.abs(dTheta) * arc.radius + 1.35;
      for (let i = 0; i < arc.segments; i++) {
        const midAngle = arc.startAngle + (i + 0.5) * dTheta;
        const sx = arc.centerX + Math.cos(midAngle) * arc.radius;
        const sz = arc.centerZ + Math.sin(midAngle) * arc.radius;
        const segMesh = new THREE.Mesh(new THREE.PlaneGeometry(arc.roadWidth, segLen), curvedAsphaltMat);
        segMesh.rotation.x = -Math.PI / 2;
        segMesh.rotation.z = midAngle;
        segMesh.position.set(sx, 0.042 + arcIdx * 0.0004 + (i % 5) * 0.0001, sz);
        segMesh.receiveShadow = true;
        this.scene.add(segMesh);

        // Yellow dashed center stripe
        if (i % 2 === 0) {
          const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.24, segLen * 0.52), dashMat);
          dash.rotation.x = -Math.PI / 2;
          dash.rotation.z = midAngle;
          dash.position.set(sx, 0.052, sz);
          this.scene.add(dash);
        }

        // Scenic palm or sakura tree along outer edge every 3rd segment
        if (i % 3 === 1) {
          const outR = arc.radius + arc.roadWidth * 0.78;
          const tx = arc.centerX + Math.cos(midAngle) * outR;
          const tz = arc.centerZ + Math.sin(midAngle) * outR;
          const tree = new THREE.Group();
          tree.position.set(tx, 0, tz);
          const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 6.2, 7), palmTrunkMat);
          trunk.position.y = 3.1;
          tree.add(trunk);
          const crownColor = arc.centerX < 0 ? 0xff9ec4 : 0x22c55e;
          const crownMat = arc.centerX < 0 ? new THREE.MeshStandardMaterial({ color: crownColor, roughness: 0.7 }) : palmLeafMat;
          const crown = new THREE.Mesh(new THREE.SphereGeometry(2.1, 8, 8), crownMat);
          crown.position.y = 6.4;
          tree.add(crown);
          this.scene.add(tree);
        }
      }
    });

    // 2. Drivable Elevated Highway Overpasses (Flyovers) matching PlayerController.computeGroundHeight
    const concreteMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.8 });
    const railSteelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.65, roughness: 0.35 });
    ELEVATED_FLYOVERS.forEach((fly, fIdx) => {
      const spanLen = fly.maxX - fly.minX - fly.rampLength * 2;
      const midX = (fly.minX + fly.maxX) / 2;
      const neonCol = fIdx % 2 === 0 ? 0x00f5d4 : 0xff2e93;
      const neonGlowMat = new THREE.MeshBasicMaterial({ color: neonCol });

      // Flat upper highway deck
      const deck = new THREE.Mesh(new THREE.BoxGeometry(spanLen + 0.6, 0.55, fly.width), curvedAsphaltMat);
      deck.position.set(midX, fly.deckHeight - 0.28, fly.z);
      deck.receiveShadow = true;
      this.scene.add(deck);

      // Side guardrails + neon underglow edge strips
      for (const side of [-1, 1]) {
        const gz = fly.z + side * (fly.width / 2 - 0.16);
        const rail = new THREE.Mesh(new THREE.BoxGeometry(spanLen + 0.6, 0.78, 0.22), railSteelMat);
        rail.position.set(midX, fly.deckHeight + 0.38, gz);
        const glow = new THREE.Mesh(new THREE.BoxGeometry(spanLen + 0.6, 0.16, 0.18), neonGlowMat);
        glow.position.set(midX, fly.deckHeight - 0.45, gz);
        this.scene.add(rail, glow);
      }

      // Concrete support columns under the elevated span
      for (let px = fly.minX + fly.rampLength + 6; px <= fly.maxX - fly.rampLength - 6; px += 22) {
        const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.78, fly.deckHeight - 0.4, 10), concreteMat);
        pier.position.set(px, (fly.deckHeight - 0.4) / 2, fly.z);
        this.scene.add(pier);
      }

      // West & East sloped approach ramps
      const slopeLen = Math.hypot(fly.rampLength, fly.deckHeight);
      const slopeAngle = Math.atan2(fly.deckHeight, fly.rampLength);
      const westRamp = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.5, fly.width), curvedAsphaltMat);
      westRamp.position.set(fly.minX + fly.rampLength / 2, fly.deckHeight / 2 - 0.24, fly.z);
      westRamp.rotation.z = slopeAngle;
      const eastRamp = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.5, fly.width), curvedAsphaltMat);
      eastRamp.position.set(fly.maxX - fly.rampLength / 2, fly.deckHeight / 2 - 0.24, fly.z);
      eastRamp.rotation.z = -slopeAngle;
      this.scene.add(westRamp, eastRamp);
    });

    // 3. 8 Playable GTA Vice City Stunt Ramps
    const rampBodyMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65, metalness: 0.25 });
    STUNT_RAMPS.forEach((ramp) => {
      const grp = new THREE.Group();
      grp.position.set(ramp.x, 0, ramp.z);
      grp.rotation.y = ramp.yaw;
      const slopeLen = Math.hypot(ramp.length, ramp.height);
      const pitch = Math.atan2(ramp.height, ramp.length);

      const deck = new THREE.Mesh(new THREE.BoxGeometry(ramp.width, 0.35, slopeLen), rampBodyMat);
      deck.position.set(0, ramp.height / 2 - 0.12, 0);
      deck.rotation.x = -pitch;
      grp.add(deck);

      const neonMat = new THREE.MeshBasicMaterial({ color: ramp.accentHex });
      for (const sx of [-ramp.width / 2 + 0.2, ramp.width / 2 - 0.2]) {
        const edge = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, slopeLen), neonMat);
        edge.position.set(sx, ramp.height / 2 + 0.08, 0);
        edge.rotation.x = -pitch;
        grp.add(edge);
      }
      const lip = new THREE.Mesh(new THREE.BoxGeometry(ramp.width, 0.28, 0.28), neonMat);
      lip.position.set(0, ramp.height + 0.06, ramp.length / 2 - 0.1);
      const backWall = new THREE.Mesh(new THREE.BoxGeometry(ramp.width - 0.3, ramp.height, 0.35), rampBodyMat);
      backWall.position.set(0, ramp.height / 2, ramp.length / 2 - 0.2);
      grp.add(lip, backWall);
      this.scene.add(grp);
    });

    // 4. Palm Lagoon, Boardwalk Pier & 36m Rotating Neon Ferris Wheel (X: 245, Z: 138)
    const lagoonWater = new THREE.Mesh(
      new THREE.CircleGeometry(46, 32),
      new THREE.MeshStandardMaterial({
        color: 0x06b6d4,
        emissive: new THREE.Color(0x0891b2),
        emissiveIntensity: 0.35,
        roughness: 0.14,
        metalness: 0.72,
      })
    );
    lagoonWater.rotation.x = -Math.PI / 2;
    lagoonWater.position.set(245, -0.02, 148);
    this.scene.add(lagoonWater);

    const boardwalk = new THREE.Mesh(new THREE.BoxGeometry(10, 0.4, 34), this.sharedTimberMat);
    boardwalk.position.set(245, 0.22, 122);
    this.scene.add(boardwalk);

    // Giant Rotating Neon Ferris Wheel at (245, 134)
    const fwBase = new THREE.Group();
    fwBase.position.set(245, 0, 134);
    const legMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.5, roughness: 0.35 });
    for (const side of [-1, 1]) {
      const legA = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.45, 22, 8), legMat);
      legA.position.set(side * 4.5, 10.5, -2.5);
      legA.rotation.z = side * 0.22;
      const legB = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.45, 22, 8), legMat);
      legB.position.set(side * 4.5, 10.5, 2.5);
      legB.rotation.z = side * 0.22;
      fwBase.add(legA, legB);
    }
    const wheelSpin = new THREE.Group();
    wheelSpin.position.set(0, 20.5, 0);
    const rimMat = new THREE.MeshBasicMaterial({ color: 0xff2e93 });
    const rimOuter = new THREE.Mesh(new THREE.TorusGeometry(15.5, 0.32, 8, 32), rimMat);
    const rimInner = new THREE.Mesh(new THREE.TorusGeometry(10.5, 0.22, 8, 28), new THREE.MeshBasicMaterial({ color: 0x00f5d4 }));
    wheelSpin.add(rimOuter, rimInner);
    const gondolaCols = [0xff2e93, 0x00f5d4, 0xfacc15, 0x38bdf8, 0xa855f7, 0xfb923c];
    for (let g = 0; g < 12; g++) {
      const a = (g / 12) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.16, 31.0, 0.16), legMat);
      spoke.rotation.z = a;
      wheelSpin.add(spoke);
      const cab = new THREE.Mesh(
        new THREE.BoxGeometry(1.7, 1.9, 1.5),
        new THREE.MeshStandardMaterial({
          color: gondolaCols[g % gondolaCols.length],
          emissive: new THREE.Color(gondolaCols[g % gondolaCols.length]),
          emissiveIntensity: 0.45,
        })
      );
      cab.position.set(Math.cos(a) * 15.5, Math.sin(a) * 15.5, 0);
      wheelSpin.add(cab);
    }
    fwBase.add(wheelSpin);
    this.scene.add(fwBase);
    this.ferrisWheelGroup = wheelSpin;

    // 5. Vice Sunset Drive-In Theater (X: 215, Z: -76)
    const driveIn = new THREE.Group();
    driveIn.position.set(215, 0, -82);
    const screenFrame = new THREE.Mesh(new THREE.BoxGeometry(26, 15, 1.4), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 }));
    screenFrame.position.set(0, 9.5, 0);
    const screenTex = ProceduralTextures.createSignTexture(
      'STARLIGHT DRIVE-IN ’86',
      'MIDNIGHT DOUBLE FEATURE • VICE SUNSET',
      '#1e1038',
      '#ffe299',
      '#ff2e93',
      false
    );
    const screenGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(23.5, 12.6),
      new THREE.MeshBasicMaterial({ map: screenTex })
    );
    screenGlow.position.set(0, 9.6, 0.78);
    const postL = new THREE.Mesh(new THREE.BoxGeometry(1.1, 16, 1.2), concreteMat);
    postL.position.set(-11, 8, -0.4);
    const postR = postL.clone();
    postR.position.x = 11;
    driveIn.add(screenFrame, screenGlow, postL, postR);
    this.scene.add(driveIn);
    this.addCollider('bld_drivein_screen', 'Starlight Drive-In Screen', 215, -82, 26, 2.2);
    // Parked classic cars watching the Drive-In
    const driveInCols = [0xff2e93, 0x38bdf8, 0xfacc15, 0x22c55e, 0xf97316, 0xa855f7];
    for (let dc = 0; dc < 6; dc++) {
      this.createParkedSedan(201 + (dc % 3) * 12, -62 + Math.floor(dc / 3) * 9, Math.PI, driveInCols[dc], false);
    }

    // 6. Route 86 Neon Gas Station & Pitstop (X: 215, Z: 36)
    const gasStation = new THREE.Group();
    gasStation.position.set(215, 0, 36);
    const canopyRoof = new THREE.Mesh(new THREE.BoxGeometry(18, 0.9, 10), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 }));
    canopyRoof.position.y = 5.4;
    const canopyNeon = new THREE.Mesh(new THREE.BoxGeometry(18.3, 0.28, 10.3), new THREE.MeshBasicMaterial({ color: 0x00f5d4 }));
    canopyNeon.position.y = 5.15;
    gasStation.add(canopyRoof, canopyNeon);
    for (const [cx, cz] of [[-7, -3.5], [7, -3.5], [-7, 3.5], [7, 3.5]]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 5.4, 8), railSteelMat);
      col.position.set(cx, 2.7, cz);
      gasStation.add(col);
    }
    for (const px of [-4.2, -1.4, 1.4, 4.2]) {
      const pump = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.85, 0.72), new THREE.MeshStandardMaterial({ color: 0xff2e93, roughness: 0.35 }));
      pump.position.set(px, 0.92, 0);
      gasStation.add(pump);
    }
    this.scene.add(gasStation);

    // 7. Senbon Torii Tunnel curving toward Fujiyoshida (X: -202..-288, Z: -36)
    const toriiRed = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.48 });
    for (let t = 0; t < 18; t++) {
      const frac = t / 17;
      const tx = -202 - frac * 86;
      const tz = -32 - Math.sin(frac * Math.PI) * 18;
      const gate = new THREE.Group();
      gate.position.set(tx, 0, tz);
      gate.rotation.y = Math.PI / 2 + Math.cos(frac * Math.PI) * 0.35;
      const pL = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 4.4, 8), toriiRed);
      pL.position.set(-1.7, 2.2, 0);
      const pR = pL.clone();
      pR.position.x = 1.7;
      const topB = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.32, 0.4), toriiRed);
      topB.position.set(0, 4.3, 0);
      gate.add(pL, pR, topB);
      this.scene.add(gate);
    }

    // 8. Sakura Canal, Floating Lanterns & Red Arch Footbridge (X: -245, Z: 48)
    const canalWater = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 128),
      new THREE.MeshStandardMaterial({
        color: 0x0ea5e9,
        emissive: new THREE.Color(0x0369a1),
        emissiveIntensity: 0.32,
        roughness: 0.14,
        metalness: 0.74,
      })
    );
    canalWater.rotation.x = -Math.PI / 2;
    canalWater.position.set(-245, -0.02, 48);
    this.scene.add(canalWater);

    const archBridge = new THREE.Mesh(new THREE.BoxGeometry(22, 0.45, 5.2), toriiRed);
    archBridge.position.set(-245, 0.45, 48);
    this.scene.add(archBridge);
    for (let fl = 0; fl < 8; fl++) {
      const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.52, 0.45), new THREE.MeshBasicMaterial({ color: 0xffd485 }));
      lantern.position.set(-245 + (fl % 2 === 0 ? -3.5 : 3.5), 0.28, 12 + fl * 10);
      this.scene.add(lantern);
    }

    // 9. Fuji Highway Ramen Yatai Night Market (X: -220..-268, Z: -14)
    for (let y = 0; y < 5; y++) {
      const stall = new THREE.Group();
      stall.position.set(-220 - y * 11, 0, -14);
      const counter = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.1, 2.2), this.sharedTimberMat);
      counter.position.y = 0.55;
      const awning = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.25, 2.8), new THREE.MeshStandardMaterial({ color: y % 2 === 0 ? 0xdc2626 : 0x1d4ed8 }));
      awning.position.y = 2.65;
      const glowLantern = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffcf78 }));
      glowLantern.position.set(0, 2.25, 1.25);
      stall.add(counter, awning, glowLantern);
      this.scene.add(stall);
    }

    // 10. Vice Bay Striped Lighthouse with Rotating Searchlight Beam (X: 745, Z: -95) + Moored Yachts
    const lhGroup = new THREE.Group();
    lhGroup.position.set(745, 0, -95);
    for (let band = 0; band < 6; band++) {
      const rBot = 3.2 - band * 0.28;
      const rTop = 2.92 - band * 0.28;
      const seg = new THREE.Mesh(
        new THREE.CylinderGeometry(rTop, rBot, 4.6, 16),
        new THREE.MeshStandardMaterial({ color: band % 2 === 0 ? 0xf8fafc : 0xdc2626, roughness: 0.45 })
      );
      seg.position.y = 2.3 + band * 4.6;
      lhGroup.add(seg);
    }
    const lanternRoom = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 2.4, 14), new THREE.MeshBasicMaterial({ color: 0xfff3b0 }));
    lanternRoom.position.y = 28.8;
    const beamPivot = new THREE.Group();
    beamPivot.position.y = 29.0;
    const beamCone = new THREE.Mesh(
      new THREE.ConeGeometry(8.5, 68, 14, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xfff3b0, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })
    );
    beamCone.rotation.z = Math.PI / 2;
    beamCone.position.x = 34;
    beamPivot.add(beamCone);
    lhGroup.add(lanternRoom, beamPivot);
    this.scene.add(lhGroup);
    this.lighthouseBeamGroup = beamPivot;

    // 6 Floating Luxury Yachts bobbing in Vice Bay & Palm Lagoon
    const yachtCoords: Array<[number, number, number]> = [
      [718, -32, 0.3], [735, 42, -0.4], [755, 18, 0.1], [728, -64, 0.8], [234, 152, 0.5], [258, 158, -0.6],
    ];
    const yachtHullMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22, metalness: 0.2 });
    const yachtTrimMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.3 });
    yachtCoords.forEach(([yx, yz, yRot]) => {
      const yacht = new THREE.Group();
      yacht.position.set(yx, 0.2, yz);
      yacht.rotation.y = yRot;
      const hull = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.1, 9.4), yachtHullMat);
      hull.position.y = 0.55;
      const deck = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.15, 4.4), yachtTrimMat);
      deck.position.set(0, 1.45, -0.6);
      yacht.add(hull, deck);
      this.scene.add(yacht);
      this.mooredYachts.push(yacht);
    });
  }

  private buildViceStreetDetails(): void {
    // 1. Classic Red Fire Hydrants & Street Bins along main boulevards
    const hydrantMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4, metalness: 0.3 });
    const binMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65, metalness: 0.35 });
    const hydrantX = [-120, -84, -46, -14, 18, 48, 355, 425, 495, 565, 635];
    hydrantX.forEach((hx, i) => {
      const zSide = i % 2 === 0 ? -6.2 : 6.2;
      const hyd = new THREE.Group();
      hyd.position.set(hx, 0, zSide);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.78, 8), hydrantMat);
      body.position.y = 0.39;
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), hydrantMat);
      cap.position.y = 0.78;
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.44, 6), hydrantMat);
      nozzle.rotation.z = Math.PI / 2;
      nozzle.position.y = 0.56;
      hyd.add(body, cap, nozzle);
      this.scene.add(hyd);

      const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.88, 10), binMat);
      bin.position.set(hx + 2.4, 0.44, zSide);
      this.scene.add(bin);
    });

    // 2. Glowing Neon Vice City Boulevard Arches & Billboards
    const archPositions = [-28, 12, 380, 520];
    const archNeonColors = [0xff2e93, 0x00f5d4, 0xff2e93, 0x38bdf8];
    const billboardLabels = [
      { jp: 'サンセットFM 86.5', en: 'SUNSET FM 86.5 • NON-STOP 80s', bg: '#2d0e28', neon: 0xff2e93 },
      { jp: 'サンセットモータース', en: 'SUNSET MOTORS • IMPORT TURBO', bg: '#0c2438', neon: 0x00f5d4 },
      { jp: 'ハーバービューホテル', en: 'HARBOR VIEW • ROOMS $50', bg: '#2b1236', neon: 0xff4da6 },
      { jp: 'フラミンゴクラブ 1986', en: 'FLAMINGO CLUB • OPEN ALL NIGHT', bg: '#0e1f33', neon: 0x38bdf8 },
    ];
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.35 });
    archPositions.forEach((ax, idx) => {
      const col = archNeonColors[idx % archNeonColors.length];
      const lbl = billboardLabels[idx % billboardLabels.length];
      const arch = new THREE.Group();
      arch.position.set(ax, 0, 0);
      const pL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 9.2, 0.45), pillarMat);
      pL.position.set(0, 4.6, -7.2);
      const pR = pL.clone();
      pR.position.z = 7.2;
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 14.8), pillarMat);
      beam.position.set(0, 9.0, 0);
      const neonTube = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.22, 14.4),
        new THREE.MeshBasicMaterial({ color: col })
      );
      neonTube.position.set(0, 8.65, 0);

      const signTex = ProceduralTextures.createSignTexture(
        lbl.jp,
        lbl.en,
        lbl.bg,
        '#ffffff',
        '#' + lbl.neon.toString(16).padStart(6, '0'),
        false
      );
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 2.2, 8.6),
        new THREE.MeshStandardMaterial({
          map: signTex,
          emissive: new THREE.Color(lbl.neon),
          emissiveIntensity: 0.72,
        })
      );
      board.position.set(0, 10.2, 0);
      arch.add(pL, pR, beam, neonTube, board);
      this.scene.add(arch);
    });

    // 3. Glass Neon Bus Shelters along Central & Saitama Avenues
    const shelterCoords = [[-40, -7.2], [22, 7.2], [410, -7.8], [550, 7.8]];
    const shelterFrameMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.55, roughness: 0.35 });
    const shelterGlassMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.28, side: THREE.DoubleSide });
    shelterCoords.forEach(([sx, sz]) => {
      const sh = new THREE.Group();
      sh.position.set(sx, 0, sz);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.16, 1.9), shelterFrameMat);
      roof.position.y = 2.65;
      const backGlass = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 2.3), shelterGlassMat);
      backGlass.position.set(0, 1.35, sz < 0 ? -0.85 : 0.85);
      const neonEdge = new THREE.Mesh(new THREE.BoxGeometry(4.65, 0.1, 0.1), new THREE.MeshBasicMaterial({ color: 0x00f5d4 }));
      neonEdge.position.set(0, 2.74, sz < 0 ? 0.92 : -0.92);
      const bench = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 0.55), this.sharedTimberMat);
      bench.position.set(0, 0.52, sz < 0 ? -0.35 : 0.35);
      sh.add(roof, backGlass, neonEdge, bench);
      this.scene.add(sh);
    });

    // 4. Vice Bay Beach Umbrellas & Sun Loungers along Ocean Drive Sand (X: 668)
    const umbColors = [0xff2e93, 0x00f5d4, 0xfacc15, 0x38bdf8, 0xfb923c];
    for (let b = 0; b < 14; b++) {
      const bz = -130 + b * 20;
      const bx = 666 + (b % 2) * 8;
      const col = umbColors[b % umbColors.length];
      const spot = new THREE.Group();
      spot.position.set(bx, 0, bz);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 6), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 }));
      pole.position.y = 1.2;
      const top = new THREE.Mesh(new THREE.ConeGeometry(1.55, 0.65, 8), new THREE.MeshStandardMaterial({ color: col, roughness: 0.55 }));
      top.position.y = 2.4;
      const lounger = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.24, 2.05), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 }));
      lounger.position.set(1.2, 0.16, 0);
      spot.add(pole, top, lounger);
      this.scene.add(spot);
    }
  }

  public knockPedestrian(
    ped: AmbientPedestrianNode,
    impactDirX: number,
    impactDirZ: number,
    launchSpeed: number = 14.0
  ): void {
    const len = Math.max(0.01, Math.hypot(impactDirX, impactDirZ));
    ped.knockedTimer = 6.0;
    ped.velX = (impactDirX / len) * launchSpeed + (Math.random() - 0.5) * 3.0;
    ped.velY = 6.8 + Math.random() * 3.2;
    ped.velZ = (impactDirZ / len) * launchSpeed + (Math.random() - 0.5) * 3.0;
    ped.spinVel = (Math.random() > 0.5 ? 1 : -1) * (9.5 + Math.random() * 4.5);
  }

  private buildNPCs(): void {
    NPCS.forEach((npc, idx) => {
      const rig = buildViceCharacterRig({
        palette: npc.palette,
        garmentStyle: 'casual',
        accessory: idx % 3 === 0 ? 'shades' : npc.accessory,
        hawaiianShirt: idx % 4 === 1,
        scale: 1.05,
      });
      rig.root.position.set(npc.position.x, npc.position.y, npc.position.z);
      rig.root.rotation.y = npc.facingAngle || 0;
      this.scene.add(rig.root);

      const shadowMesh = new THREE.Mesh(this.sharedShadowGeo, this.sharedShadowMat);
      shadowMesh.rotation.x = -Math.PI / 2;
      shadowMesh.position.set(npc.position.x, npc.position.y + 0.075, npc.position.z);
      this.scene.add(shadowMesh);

      const markerMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 8, 8),
        new THREE.MeshBasicMaterial({
          color: npc.id === 'npc_kenji' ? 0xffb833 : 0xff2a85,
        })
      );
      markerMesh.position.set(npc.position.x, npc.position.y + 2.45, npc.position.z);
      this.scene.add(markerMesh);

      this.npcNodes.set(npc.id, {
        id: npc.id,
        sprite: rig.root,
        rig,
        markerMesh,
        shadowMesh,
        baseY: npc.position.y,
      });
    });
  }

  private buildAmbientPedestrians(): void {
    const palettes = [
      { hair: '#1c1917', top: '#18a8b8', bottom: '#2a528a', accent: '#ff4da6', skin: '#e8b996' },
      { hair: '#facc15', top: '#ff5ca8', bottom: '#f8fafc', accent: '#00f5d4', skin: '#ecc19c' },
      { hair: '#27272a', top: '#f8fafc', bottom: '#e2e8f0', accent: '#00e5d4', skin: '#c68642' },
      { hair: '#451a03', top: '#fb923c', bottom: '#1e3a5f', accent: '#fef08a', skin: '#e0ac69' },
      { hair: '#18181b', top: '#a855f7', bottom: '#1e1b4b', accent: '#f472b6', skin: '#f1c27d' },
      { hair: '#78350f', top: '#2dd4bf', bottom: '#f5f5f4', accent: '#fb7185', skin: '#d2996c' },
    ];

    const outdoorRoutes: Array<{
      id?: string;
      startX: number;
      endX: number;
      startZ: number;
      endZ: number;
      baseY?: number;
      speed: number;
      stationary?: boolean;
    }> = [
      // Town 1: Natsukage Central Town (45 pedestrians)
      { id: 'ped_shotengai', startX: -112, endX: -76, startZ: 3.4, endZ: 3.4, speed: 1.7 },
      { id: 'ped_neon', startX: -14, endX: 16, startZ: -4.8, endZ: -4.8, speed: 2.1 },
      { id: 'ped_residential', startX: -28, endX: 10, startZ: 38.5, endZ: 38.5, speed: 1.6 },
      { id: 'ped_riverfront', startX: 95, endX: 97, startZ: 14.0, endZ: 14.0, speed: 1.2 },
      { startX: -78, endX: -110, startZ: -3.4, endZ: -3.4, speed: 1.5 },
      { startX: -62, endX: -24, startZ: 5.1, endZ: 5.1, speed: 1.8 },
      { startX: -26, endX: -58, startZ: -5.1, endZ: -5.1, speed: 1.6 },
      { startX: -44, endX: -44, startZ: 6, endZ: 32, speed: 1.5 },
      { startX: -82, endX: -82, startZ: -16, endZ: 30, speed: 1.7 },
      { startX: -66, endX: -66, startZ: -26, endZ: -7, speed: 1.3 },
      { startX: -36, endX: 12, startZ: 24.8, endZ: 24.8, speed: 1.6 },
      { startX: 10, endX: -34, startZ: 34.2, endZ: 34.2, speed: 1.8 },
      { startX: -14, endX: -14, startZ: 4, endZ: 34, speed: 1.9 },
      { startX: -25.5, endX: -25.5, startZ: 24.5, endZ: 24.5, speed: 0, stationary: true },
      { startX: -24.2, endX: -24.2, startZ: 24.5, endZ: 24.5, speed: 0, stationary: true },
      { startX: 6.5, endX: 6.5, startZ: 24.5, endZ: 24.5, speed: 0, stationary: true },
      { startX: -14, endX: 16, startZ: -5.1, endZ: -5.1, speed: 2.0 },
      { startX: 16, endX: -14, startZ: 5.1, endZ: 5.1, speed: 1.9 },
      { startX: -12, endX: 14, startZ: -30.5, endZ: -30.5, speed: 1.7 },
      { startX: -24, endX: 14, startZ: -46.5, endZ: -46.5, speed: 1.8 },
      { startX: 2.2, endX: 2.2, startZ: -12.5, endZ: -12.5, speed: 0, stationary: true },
      { startX: 3.4, endX: 3.4, startZ: -12.5, endZ: -12.5, speed: 0, stationary: true },
      { startX: -80, endX: -48, startZ: 56.5, endZ: 56.5, speed: 1.8 },
      { startX: -45, endX: 18, startZ: 56.5, endZ: 56.5, speed: 1.6 },
      { startX: -76, endX: -58, startZ: 66.5, endZ: 66.5, speed: 2.3 },
      { startX: -60, endX: -74, startZ: 69.5, endZ: 69.5, speed: 2.1 },
      { startX: -98, endX: -88, startZ: 74.0, endZ: 74.0, speed: 2.0 },
      { startX: 7.2, endX: 7.2, startZ: 63.5, endZ: 63.5, speed: 0, stationary: true },
      { startX: 8.4, endX: 8.4, startZ: 63.5, endZ: 63.5, speed: 0, stationary: true },
      { startX: -38, endX: 10, startZ: 86.2, endZ: 86.2, speed: 1.5 },
      { startX: -14, endX: -14, startZ: 38, endZ: 84, speed: 1.7 },
      { startX: 24, endX: 48, startZ: -5.1, endZ: -5.1, speed: 1.9 },
      { startX: 30, endX: 42, startZ: -17.5, endZ: -17.5, speed: 1.4 },
      { startX: -86, endX: -76, startZ: -17.5, endZ: -17.5, speed: 1.3 },
      { startX: -6, endX: 4, startZ: -17.5, endZ: -17.5, speed: 1.4 },
      { startX: 35, endX: 35, startZ: -8, endZ: 32, speed: 1.7 },
      { startX: 59, endX: 59, startZ: -28, endZ: 28, speed: 1.5 },
      { startX: 62, endX: 92, startZ: 0.8, endZ: 0.8, speed: 1.4 },
      { startX: 95, endX: 95, startZ: -26, endZ: 26, speed: 1.5 },
      { startX: -112, endX: -94, startZ: -86.5, endZ: -86.5, baseY: 14.0, speed: 1.2 },
      { startX: -106.5, endX: -106.5, startZ: -84.5, endZ: -84.5, baseY: 14.0, speed: 0, stationary: true },

      // Town 2: Saitama-Shintoshin Vice Metropolis & Bay Marina (32 pedestrians)
      { startX: 330, endX: 440, startZ: -6.5, endZ: -6.5, speed: 1.9 },
      { startX: 440, endX: 330, startZ: 6.5, endZ: 6.5, speed: 1.8 },
      { startX: 450, endX: 560, startZ: -6.5, endZ: -6.5, speed: 2.0 },
      { startX: 560, endX: 450, startZ: 6.5, endZ: 6.5, speed: 1.7 },
      { startX: 560, endX: 660, startZ: -6.5, endZ: -6.5, speed: 1.8 },
      { startX: 660, endX: 560, startZ: 6.5, endZ: 6.5, speed: 1.9 },
      { startX: 360, endX: 360, startZ: -90, endZ: 90, speed: 1.7 },
      { startX: 460, endX: 460, startZ: -110, endZ: 110, speed: 2.1 },
      { startX: 560, endX: 560, startZ: -95, endZ: 95, speed: 1.8 },
      { startX: 660, endX: 660, startZ: -120, endZ: 120, speed: 1.6 },
      { startX: 380, endX: 520, startZ: -78, endZ: -78, speed: 1.7 },
      { startX: 520, endX: 380, startZ: 78, endZ: 78, speed: 1.8 },
      { startX: 685, endX: 745, startZ: 0.5, endZ: 0.5, speed: 1.3 },
      { startX: 452, endX: 468, startZ: -17.5, endZ: -17.5, speed: 1.4 },
      { startX: 422, endX: 422, startZ: -38, endZ: -38, speed: 0, stationary: true },
      { startX: 512, endX: 512, startZ: -34, endZ: -34, speed: 0, stationary: true },
      { startX: 615, endX: 615, startZ: -22, endZ: -22, speed: 0, stationary: true },
      { startX: 662, endX: 662, startZ: 28, endZ: -28, speed: 1.4 },

      // Town 3: Fujiyoshida Lake Town & Mount Fuji Approach (28 pedestrians)
      { startX: -320, endX: -430, startZ: -6.5, endZ: -6.5, speed: 1.6 },
      { startX: -430, endX: -320, startZ: 6.5, endZ: 6.5, speed: 1.7 },
      { startX: -440, endX: -540, startZ: -6.5, endZ: -6.5, speed: 1.5 },
      { startX: -540, endX: -440, startZ: 6.5, endZ: 6.5, speed: 1.6 },
      { startX: -350, endX: -350, startZ: -80, endZ: 80, speed: 1.5 },
      { startX: -450, endX: -450, startZ: -95, endZ: 95, speed: 1.7 },
      { startX: -520, endX: -520, startZ: -110, endZ: 110, speed: 1.6 },
      { startX: -468, endX: -452, startZ: -17.5, endZ: -17.5, speed: 1.3 },
      { startX: -480, endX: -505, startZ: -64, endZ: -64, speed: 1.2 },
      { startX: -540, endX: -590, startZ: -135, endZ: -135, speed: 1.4 },
      { startX: -485, endX: -485, startZ: -66, endZ: -66, speed: 0, stationary: true },
      { startX: -555, endX: -555, startZ: -26, endZ: -26, speed: 0, stationary: true },
      // --- 80+ EXTRA CROWD PEDESTRIans ACROSS ALL 3 TOWNS FOR BUSTLING CITY LIFE ---
      { startX: -135, endX: -45, startZ: 5.2, endZ: 5.2, speed: 1.9 },
      { startX: -45, endX: -135, startZ: -5.2, endZ: -5.2, speed: 1.8 },
      { startX: -95, endX: -15, startZ: 19.0, endZ: 19.0, speed: 1.7 },
      { startX: -15, endX: 45, startZ: 5.2, endZ: 5.2, speed: 2.0 },
      { startX: 45, endX: -15, startZ: -5.2, endZ: -5.2, speed: 1.9 },
      { startX: -30, endX: 35, startZ: -31.0, endZ: -31.0, speed: 1.8 },
      { startX: 35, endX: -30, startZ: -33.0, endZ: -33.0, speed: 1.7 },
      { startX: -25, endX: 25, startZ: -47.0, endZ: -47.0, speed: 1.9 },
      { startX: -50, endX: 30, startZ: 35.5, endZ: 35.5, speed: 1.8 },
      { startX: 30, endX: -50, startZ: 37.0, endZ: 37.0, speed: 1.7 },
      { startX: -65, endX: 15, startZ: 57.5, endZ: 57.5, speed: 1.6 },
      { startX: -65, endX: 15, startZ: 87.5, endZ: 87.5, speed: 1.7 },
      { startX: 58, endX: 58, startZ: -65, endZ: 65, speed: 1.8 },
      { startX: 96, endX: 96, startZ: -65, endZ: 65, speed: 1.9 },
      { startX: 128, endX: 128, startZ: -55, endZ: 55, speed: 1.7 },
      // Bustling Saitama Vice Metropolis & Ocean Drive Crowds
      { startX: 310, endX: 490, startZ: -5.8, endZ: -5.8, speed: 2.1 },
      { startX: 490, endX: 310, startZ: 5.8, endZ: 5.8, speed: 2.0 },
      { startX: 420, endX: 640, startZ: -5.8, endZ: -5.8, speed: 2.2 },
      { startX: 640, endX: 420, startZ: 5.8, endZ: 5.8, speed: 1.9 },
      { startX: 340, endX: 620, startZ: -118, endZ: -118, speed: 1.8 },
      { startX: 620, endX: 340, startZ: 118, endZ: 118, speed: 1.9 },
      { startX: 458, endX: 458, startZ: -160, endZ: 160, speed: 2.0 },
      { startX: 462, endX: 462, startZ: 160, endZ: -160, speed: 1.9 },
      { startX: 618, endX: 618, startZ: -150, endZ: 150, speed: 1.8 },
      { startX: 622, endX: 622, startZ: 150, endZ: -150, speed: 2.0 },
      { startX: 665, endX: 665, startZ: -140, endZ: 140, speed: 1.6 },
      { startX: 670, endX: 670, startZ: 140, endZ: -140, speed: 1.5 },
      // Bustling Fujiyoshida & Mount Fuji Foothill Crowds
      { startX: -310, endX: -520, startZ: -5.8, endZ: -5.8, speed: 1.8 },
      { startX: -520, endX: -310, startZ: 5.8, endZ: 5.8, speed: 1.9 },
      { startX: -360, endX: -560, startZ: 118, endZ: 118, speed: 1.7 },
      { startX: -560, endX: -360, startZ: -158, endZ: -158, speed: 1.7 },
      { startX: -458, endX: -458, startZ: -140, endZ: 140, speed: 1.8 },
      { startX: -462, endX: -462, startZ: 140, endZ: -140, speed: 1.7 },
      // Ultra-dense crowds for Vice City vibe
      { startX: 120, endX: 200, startZ: -5.5, endZ: -5.5, speed: 2.2 },
      { startX: 200, endX: 120, startZ: 5.5, endZ: 5.5, speed: 2.1 },
      { startX: -200, endX: -120, startZ: -5.5, endZ: -5.5, speed: 2.0 },
      { startX: -120, endX: -200, startZ: 5.5, endZ: 5.5, speed: 1.9 },
      { startX: 380, endX: 680, startZ: -5.6, endZ: -5.6, speed: 2.3 },
      { startX: 680, endX: 380, startZ: 5.6, endZ: 5.6, speed: 2.2 },
      { startX: -280, endX: -580, startZ: -5.6, endZ: -5.6, speed: 2.1 },
      { startX: -580, endX: -280, startZ: 5.6, endZ: 5.6, speed: 2.0 },
      { startX: 500, endX: 500, startZ: -200, endZ: 200, speed: 2.1 },
      { startX: 504, endX: 504, startZ: 200, endZ: -200, speed: 2.0 },
      { startX: 580, endX: 580, startZ: -180, endZ: 180, speed: 1.9 },
      { startX: -400, endX: -400, startZ: -160, endZ: 160, speed: 2.0 },
      { startX: -404, endX: -404, startZ: 160, endZ: -160, speed: 1.9 },
      // Beyond mountains district crowds
      { startX: -660, endX: -880, startZ: -5.5, endZ: -5.5, speed: 2.0 },
      { startX: -880, endX: -660, startZ: 5.5, endZ: 5.5, speed: 1.9 },
      { startX: -720, endX: -720, startZ: -150, endZ: 150, speed: 1.8 },
      { startX: -780, endX: -780, startZ: 150, endZ: -150, speed: 1.9 },
      { startX: -850, endX: -850, startZ: -120, endZ: 120, speed: 1.8 },
      { startX: -900, endX: -900, startZ: 120, endZ: -120, speed: 1.7 },
      { startX: -660, endX: -660, startZ: -60, endZ: -150, speed: 1.6 },
      { startX: -720, endX: -780, startZ: -85, endZ: -85, speed: 1.7 },
    ];

    outdoorRoutes.forEach((r, idx) => {
      const pal = palettes[idx % palettes.length];
      const rig = buildViceCharacterRig({
        palette: pal,
        garmentStyle: idx % 5 === 2 ? 'summer_shorts' : 'casual',
        accessory: idx % 3 === 0 ? 'shades' : idx % 5 === 0 ? 'cap' : undefined,
        hawaiianShirt: idx % 3 === 1,
        scale: 0.98,
      });
      const by = r.baseY || 0;
      rig.root.position.set(r.startX, by, r.startZ);
      this.scene.add(rig.root);

      const shadowMesh = new THREE.Mesh(this.sharedShadowGeo, this.sharedShadowMat);
      shadowMesh.rotation.x = -Math.PI / 2;
      shadowMesh.position.set(r.startX, by + 0.075, r.startZ);
      this.scene.add(shadowMesh);

      this.ambientPedestrians.push({
        sprite: rig.root,
        rig,
        shadowMesh,
        startX: r.startX,
        endX: r.endX,
        startZ: r.startZ,
        endZ: r.endZ,
        baseY: by,
        speed: r.speed,
        phaseOffset: idx * 1.1,
        isStationary: r.stationary,
        interiorId: null,
      });
    });

    const interiorOccupants: Array<{
      interiorId: InteriorId;
      x: number;
      z: number;
      seated: boolean;
    }> = [
      { interiorId: 'int_kissaten', x: -164.8, z: -207.5, seated: true },
      { interiorId: 'int_kissaten', x: -156.8, z: -209.0, seated: true },
      { interiorId: 'int_ramen', x: -122.6, z: -210.5, seated: true },
      { interiorId: 'int_konbini', x: -92.0, z: -210.0, seated: false },
      { interiorId: 'int_record_shop', x: -53.5, z: -210.5, seated: false },
      { interiorId: 'int_arcade', x: -22.0, z: -212.2, seated: false },
      { interiorId: 'int_arcade', x: -17.0, z: -212.2, seated: false },
      { interiorId: 'int_residential_house', x: 16.5, z: -210.2, seated: true },
      { interiorId: 'int_apartment', x: -192.2, z: -211.0, seated: false },
      { interiorId: 'int_shopping_mall', x: 49.0, z: -211.0, seated: false },
      { interiorId: 'int_shopping_mall', x: 55.0, z: -209.5, seated: false },
      { interiorId: 'int_station_concourse', x: 85.5, z: -208.5, seated: true },
      { interiorId: 'int_supermarket', x: 123.0, z: -211.0, seated: false },
      { interiorId: 'int_supermarket', x: 127.0, z: -210.0, seated: false },
      { interiorId: 'int_school', x: 158.8, z: -211.8, seated: true },
      { interiorId: 'int_school', x: 165.2, z: -211.8, seated: true },
      { interiorId: 'int_shrine_hall', x: 194.5, z: -211.5, seated: false },
      { interiorId: 'int_office_lobby', x: -146.5, z: -246.5, seated: false },
      { interiorId: 'int_office_floor', x: -115.0, z: -246.8, seated: false },
      { interiorId: 'int_office_rooftop', x: -76.5, z: -242.5, seated: false },
      { interiorId: 'int_hotel_lobby', x: -32.5, z: -246.5, seated: false },
      { interiorId: 'int_hotel_sky_lounge', x: 36.8, z: -243.5, seated: true },
      { interiorId: 'int_mall_fashion', x: 75.5, z: -246.0, seated: false },
      { interiorId: 'int_mall_rooftop', x: 115.5, z: -243.5, seated: false },
    ];

    interiorOccupants.forEach((occ, idx) => {
      const pal = palettes[(idx + 2) % palettes.length];
      const rig = buildViceCharacterRig({
        palette: pal,
        garmentStyle: 'casual',
        accessory: idx % 2 === 0 ? 'shades' : undefined,
        hawaiianShirt: idx % 3 === 0,
        scale: 0.98,
      });
      rig.root.position.set(occ.x, 0, occ.z);
      if (occ.seated) {
        animateViceCharacter(rig, 0, false, false, true, false);
      }
      this.scene.add(rig.root);

      const shadowMesh = new THREE.Mesh(this.sharedShadowGeo, this.sharedShadowMat);
      shadowMesh.rotation.x = -Math.PI / 2;
      shadowMesh.position.set(occ.x, 0.06, occ.z);
      this.scene.add(shadowMesh);

      this.ambientPedestrians.push({
        sprite: rig.root,
        rig,
        shadowMesh,
        startX: occ.x,
        endX: occ.x,
        startZ: occ.z,
        endZ: occ.z,
        baseY: 0,
        speed: 0,
        phaseOffset: idx,
        isStationary: true,
        isSeated: occ.seated,
        interiorId: occ.interiorId,
      });
    });

    // Generate 75 procedural neighborhood walkers across all 3 towns (205+ total living pedestrians, distance-culled for 60fps!)
    for (let p = 0; p < 75; p++) {
      const pal = palettes[p % palettes.length];
      const rig = buildViceCharacterRig({
        palette: pal,
        garmentStyle: p % 4 === 0 ? 'summer_shorts' : 'casual',
        accessory: p % 3 === 0 ? 'shades' : undefined,
        hawaiianShirt: p % 2 === 0,
        scale: 0.98,
      });
      const townBand = p % 3;
      const sx =
        townBand === 0
          ? -140 + (p * 17) % 260
          : townBand === 1
            ? 320 + (p * 23) % 340
            : -560 + (p * 19) % 240;
      const sz = ((p % 2 === 0 ? 1 : -1) * (5.4 + (p % 5) * 14));
      const ex = sx + (p % 2 === 0 ? 48 : -48);
      rig.root.position.set(sx, 0, sz);
      this.scene.add(rig.root);

      const shadowMesh = new THREE.Mesh(this.sharedShadowGeo, this.sharedShadowMat);
      shadowMesh.rotation.x = -Math.PI / 2;
      shadowMesh.position.set(sx, 0.075, sz);
      this.scene.add(shadowMesh);

      this.ambientPedestrians.push({
        sprite: rig.root,
        rig,
        shadowMesh,
        startX: sx,
        endX: ex,
        startZ: sz,
        endZ: sz,
        baseY: 0,
        speed: 1.5 + (p % 4) * 0.22,
        phaseOffset: p * 0.7,
        isStationary: false,
        interiorId: null,
      });
    }

    // Build 14 Moving Ambient Highway Traffic Cars cruising the 3-Town Expressways!
    const trafficColors = [0xef4444, 0x3b82f6, 0xf59e0b, 0x10b981, 0xe879f9, 0x38bdf8, 0xfbbf24];
    const trafficLanes: Array<{ startX: number; endX: number; z: number; speed: number; dir: number; axis?: 'x' | 'z' }> = [
      { startX: -620, endX: 680, z: 2.3, speed: 18, dir: 1, axis: 'x' },
      { startX: 680, endX: -620, z: -2.3, speed: 20, dir: -1, axis: 'x' },
      { startX: -220, endX: 640, z: 2.3, speed: 22, dir: 1, axis: 'x' },
      { startX: 640, endX: -220, z: -2.3, speed: 19, dir: -1, axis: 'x' },
      { startX: 280, endX: 720, z: -117.8, speed: 21, dir: 1, axis: 'x' },
      { startX: 720, endX: 280, z: -122.2, speed: 20, dir: -1, axis: 'x' },
      { startX: 280, endX: 720, z: 122.2, speed: 19, dir: 1, axis: 'x' },
      { startX: -620, endX: -260, z: 122.0, speed: 17, dir: 1, axis: 'x' },
      { startX: -260, endX: -620, z: 118.0, speed: 18, dir: -1, axis: 'x' },
      { startX: -580, endX: 580, z: -277.8, speed: 25, dir: 1, axis: 'x' },
      { startX: 580, endX: -580, z: -282.2, speed: 24, dir: -1, axis: 'x' },
      { startX: -580, endX: 580, z: 242.2, speed: 23, dir: 1, axis: 'x' },
      // North-South Cross-Avenue Traffic for true 4-way living city intersections!
      { startX: -220, endX: 220, z: -12.0, speed: 17, dir: 1, axis: 'z' },
      { startX: 220, endX: -220, z: -16.0, speed: 18, dir: -1, axis: 'z' },
      { startX: -210, endX: 210, z: 98.0, speed: 19, dir: 1, axis: 'z' },
      { startX: 210, endX: -210, z: 94.0, speed: 18, dir: -1, axis: 'z' },
      { startX: -320, endX: 320, z: 462.5, speed: 22, dir: 1, axis: 'z' },
      { startX: 320, endX: -320, z: 457.5, speed: 21, dir: -1, axis: 'z' },
      { startX: -290, endX: 290, z: 622.5, speed: 20, dir: 1, axis: 'z' },
      { startX: 290, endX: -290, z: 617.5, speed: 21, dir: -1, axis: 'z' },
      { startX: -280, endX: 280, z: -457.5, speed: 18, dir: 1, axis: 'z' },
      { startX: 280, endX: -280, z: -462.5, speed: 19, dir: -1, axis: 'z' },
    ];
    const hlMat = new THREE.MeshBasicMaterial({ color: 0xfff8cc });
    const tlMat = new THREE.MeshBasicMaterial({ color: 0xff1e42 });
    trafficLanes.forEach((tl, idx) => {
      const carGroup = new THREE.Group();
      const bodyMat = new THREE.MeshStandardMaterial({
        color: trafficColors[idx % trafficColors.length],
        roughness: 0.16,
        metalness: 0.66,
      });
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.72, 1.8), bodyMat);
      chassis.position.y = 0.52;
      const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(2.0, 0.58, 1.56),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.2 })
      );
      cabin.position.set(-0.2, 1.12, 0);
      const headBar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 1.5), hlMat);
      headBar.position.set(1.92, 0.56, 0);
      const tailBar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 1.5), tlMat);
      tailBar.position.set(-1.92, 0.56, 0);
      carGroup.add(chassis, cabin, headBar, tailBar);
      const initCoord = tl.startX + ((idx * 115) % Math.max(100, Math.abs(tl.endX - tl.startX))) * tl.dir;
      if (tl.axis === 'z') {
        carGroup.position.set(tl.z, 0.04, initCoord);
        carGroup.rotation.y = tl.dir > 0 ? -Math.PI / 2 : Math.PI / 2;
      } else {
        carGroup.position.set(initCoord, 0.04, tl.z);
        if (tl.dir < 0) carGroup.rotation.y = Math.PI;
      }
      this.scene.add(carGroup);
      this.ambientTrafficCars.push({
        group: carGroup,
        startX: tl.startX,
        endX: tl.endX,
        z: tl.z,
        speed: tl.speed,
        dir: tl.dir,
        axis: tl.axis || 'x',
      });
    });
  }

  private buildCollectibles(state: GameSaveData): void {
    COLLECTIBLES.forEach((item) => {
      const group = new THREE.Group();
      group.position.set(item.position.x, item.position.y, item.position.z);

      let mesh: THREE.Mesh;
      if (item.category === 'cassette') {
        mesh = new THREE.Mesh(
          new THREE.BoxGeometry(0.65, 0.14, 0.42),
          new THREE.MeshStandardMaterial({
            color: item.isQuestItem ? 0xff9233 : 0x3b82f6,
            emissive: new THREE.Color(item.isQuestItem ? 0xd96826 : 0x1d4ed8),
            emissiveIntensity: 0.65,
          })
        );
      } else if (item.category === 'photograph') {
        mesh = new THREE.Mesh(
          new THREE.BoxGeometry(0.55, 0.06, 0.65),
          new THREE.MeshStandardMaterial({
            color: 0xf7f2e7,
            emissive: new THREE.Color(0xd9b382),
            emissiveIntensity: 0.45,
          })
        );
      } else if (item.category === 'record') {
        mesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.42, 0.42, 0.06, 16),
          new THREE.MeshStandardMaterial({
            color: 0x1a1d24,
            emissive: new THREE.Color(0xe07a47),
            emissiveIntensity: 0.48,
          })
        );
      } else {
        mesh = new THREE.Mesh(
          new THREE.BoxGeometry(0.52, 0.08, 0.68),
          new THREE.MeshStandardMaterial({
            color: 0xf5e8c7,
            emissive: new THREE.Color(0xc29d52),
            emissiveIntensity: 0.45,
          })
        );
      }
      group.add(mesh);

      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.45, 0.62, 18),
        new THREE.MeshBasicMaterial({
          color: item.isQuestItem ? 0xffb833 : 0xffe599,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.78,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = -0.32;
      group.add(ring);

      const alreadyCollected =
        state.collectedObjectIds.includes(item.id) || state.inventoryIds.includes(item.id);
      group.visible = !alreadyCollected;

      this.scene.add(group);
      this.collectibleNodes.set(item.id, {
        id: item.id,
        group,
        ring,
        baseY: item.position.y,
      });
    });

    SEATS.forEach((seat, idx) => {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.22, 0.34, 12),
        new THREE.MeshBasicMaterial({
          color: 0x9be6c2,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.55,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(
        seat.position.x,
        (seat.position.y || 0.45) - 0.36 + idx * 0.0002,
        seat.position.z
      );
      this.scene.add(ring);
    });

    WORLD_ACTIVITIES.forEach((act, idx) => {
      const marker = new THREE.Mesh(
        new THREE.RingGeometry(0.28, 0.42, 14),
        new THREE.MeshBasicMaterial({
          color: 0xff922b,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.65,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        })
      );
      marker.rotation.x = -Math.PI / 2;
      marker.position.set(
        act.position.x,
        (act.position.y || 0) + 0.085 + idx * 0.0002,
        act.position.z
      );
      this.scene.add(marker);
    });
  }

  private buildQuestBeacon(): void {
    this.questBeaconGroup = new THREE.Group();
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xffb833,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 9.0, 12), beamMat);
    beam.position.y = 4.5;
    this.questBeaconGroup.add(beam);
    this.scene.add(this.questBeaconGroup);
  }

  public syncWithState(state: GameSaveData): void {
    this.interiorGroups.forEach((group, intId) => {
      group.visible = state.currentInterior === intId;
    });
    if (this.interiorPointLight) {
      if (state.currentInterior && INTERIORS[state.currentInterior]) {
        const def = INTERIORS[state.currentInterior];
        this.interiorPointLight.position.set(def.roomCenter.x, def.roomCenter.y + 3.8, def.roomCenter.z);
        this.interiorPointLight.intensity = 1.45;
      } else {
        this.interiorPointLight.intensity = 0;
      }
    }
    for (let i = 0; i < this.ambientPedestrians.length; i++) {
      const ped = this.ambientPedestrians[i];
      if (ped.interiorId) {
        const show = state.currentInterior === ped.interiorId;
        ped.sprite.visible = show;
        ped.shadowMesh.visible = show;
      }
    }
    this.collectibleNodes.forEach((node, itemId) => {
      const collected =
        state.collectedObjectIds.includes(itemId) || state.inventoryIds.includes(itemId);
      node.group.visible = !collected;
    });

    if (this.questBeaconGroup) {
      if (state.navigationTarget) {
        this.questBeaconGroup.visible = true;
        this.questBeaconGroup.position.set(
          state.navigationTarget.x,
          0,
          state.navigationTarget.z
        );
      } else if (state.questState === 'not_started' || state.questState === 'return_to_kenji') {
        this.questBeaconGroup.visible = true;
        this.questBeaconGroup.position.set(-36, 0, -6.5);
      } else if (state.questState === 'search_riverside') {
        this.questBeaconGroup.visible = true;
        this.questBeaconGroup.position.set(62, 0, 12);
      } else {
        this.questBeaconGroup.visible = false;
      }
    }
  }

  public updateAnimations(
    elapsedTime: number,
    trainOverridden: boolean = false,
    playerPos?: { x: number; z: number },
    chaosPos?: { x: number; z: number; time: number } | null
  ): void {
    const nowSec = performance.now() / 1000;
    const chaosActive = Boolean(chaosPos && nowSec - chaosPos.time < 5.0);
    this.collectibleNodes.forEach((node) => {
      if (!node.group.visible) return;
      node.group.position.y = node.baseY + Math.sin(elapsedTime * 2.6 + node.baseY) * 0.14;
      node.group.rotation.y = elapsedTime * 1.4;
      const pulse = 1 + Math.sin(elapsedTime * 3.5) * 0.12;
      node.ring.scale.set(pulse, pulse, 1);
    });

    let npcIdx = 0;
    this.npcNodes.forEach((npc) => {
      npc.markerMesh.position.y = npc.baseY + 2.45 + Math.sin(elapsedTime * 2.8 + npcIdx) * 0.12;
      animateViceCharacter(npc.rig, elapsedTime + npcIdx * 0.7, false, false, false, false);
      npcIdx++;
    });

    for (let i = 0; i < this.ambientPedestrians.length; i++) {
      const ped = this.ambientPedestrians[i];
      // Simulate ragdoll launch & tumble when rammed by a vehicle or hit by a weapon!
      if (ped.knockedTimer && ped.knockedTimer > 0) {
        const stepDt = 0.0167;
        ped.knockedTimer -= stepDt;
        if (ped.sprite.position.y > ped.baseY + 0.18 || (ped.velY || 0) > 0) {
          ped.sprite.position.x += (ped.velX || 0) * stepDt;
          ped.sprite.position.z += (ped.velZ || 0) * stepDt;
          ped.velY = (ped.velY || 0) - 22.0 * stepDt;
          ped.sprite.position.y = Math.max(ped.baseY + 0.18, ped.sprite.position.y + ped.velY * stepDt);
          ped.sprite.rotation.x += (ped.spinVel || 8) * stepDt;
          ped.sprite.rotation.z += (ped.spinVel || 8) * 0.65 * stepDt;
          ped.velX = (ped.velX || 0) * 0.96;
          ped.velZ = (ped.velZ || 0) * 0.96;
        } else {
          // Lying flat on the pavement
          ped.sprite.rotation.x = Math.PI / 2;
          ped.sprite.position.y = ped.baseY + 0.18;
        }
        ped.shadowMesh.position.x = ped.sprite.position.x;
        ped.shadowMesh.position.z = ped.sprite.position.z;
        if (ped.knockedTimer <= 0) {
          ped.knockedTimer = 0;
          ped.sprite.rotation.x = 0;
          ped.sprite.rotation.z = 0;
          ped.sprite.position.set(ped.startX, ped.baseY, ped.startZ);
        }
        continue;
      }
      if (playerPos && !ped.interiorId) {
        const dx = ped.sprite.position.x - playerPos.x;
        const dz = ped.sprite.position.z - playerPos.z;
        const withinRender = dx * dx + dz * dz <= 115 * 115;
        ped.sprite.visible = withinRender;
        ped.shadowMesh.visible = withinRender;
        if (!withinRender) continue;
      }
      if (ped.isStationary) continue;
      const prevX = ped.sprite.position.x;
      const prevZ = ped.sprite.position.z;
      let panicking = false;
      let x = prevX;
      let z = prevZ;
      if (chaosActive && chaosPos && !ped.interiorId) {
        const awayX = prevX - chaosPos.x;
        const awayZ = prevZ - chaosPos.z;
        const cDist = Math.hypot(awayX, awayZ);
        if (cDist < 26.0 && cDist > 0.1) {
          panicking = true;
          x = prevX + (awayX / cDist) * 0.22;
          z = prevZ + (awayZ / cDist) * 0.22;
        }
      }
      if (!panicking) {
        const t = (Math.sin(elapsedTime * 0.28 * ped.speed + ped.phaseOffset) + 1) * 0.5;
        x = ped.startX + (ped.endX - ped.startX) * t;
        z = ped.startZ + (ped.endZ - ped.startZ) * t;
      }
      ped.sprite.position.x = x;
      ped.sprite.position.z = z;
      ped.sprite.position.y = ped.baseY;
      const moveDx = x - prevX;
      const moveDz = z - prevZ;
      if (moveDx * moveDx + moveDz * moveDz > 0.00001) {
        ped.sprite.rotation.y = Math.atan2(moveDx, moveDz);
      }
      ped.shadowMesh.position.x = x;
      ped.shadowMesh.position.z = z;
      animateViceCharacter(ped.rig, elapsedTime + ped.phaseOffset, true, panicking, false, false);
    }

    for (let c = 0; c < this.ambientTrafficCars.length; c++) {
      const tc = this.ambientTrafficCars[c];
      const span = Math.abs(tc.endX - tc.startX);
      const offset = ((elapsedTime * tc.speed + c * 95) % span);
      if (tc.axis === 'z') {
        tc.group.position.z = tc.startX + offset * tc.dir;
      } else {
        tc.group.position.x = tc.startX + offset * tc.dir;
      }
      if (playerPos) {
        const tdx = tc.group.position.x - playerPos.x;
        const tdz = tc.group.position.z - playerPos.z;
        tc.group.visible = tdx * tdx + tdz * tdz <= 190 * 190;
      }
    }
    if (this.ferrisWheelGroup) {
      this.ferrisWheelGroup.rotation.z = elapsedTime * 0.24;
    }
    if (this.lighthouseBeamGroup) {
      this.lighthouseBeamGroup.rotation.y = elapsedTime * 0.65;
    }
    for (let y = 0; y < this.mooredYachts.length; y++) {
      const yt = this.mooredYachts[y];
      yt.position.y = 0.2 + Math.sin(elapsedTime * 1.9 + y * 1.4) * 0.14;
      yt.rotation.z = Math.sin(elapsedTime * 1.3 + y) * 0.035;
    }

    if (this.commuterTrainGroup && !trainOverridden) {
      this.commuterTrainGroup.position.z = -21.5;
    }

    this.cloudGroups.forEach((cg, idx) => {
      cg.position.x += Math.sin(elapsedTime * 0.15 + idx) * 0.008;
    });

    const waterPulse = 0.28 + Math.sin(elapsedTime * 1.8) * 0.08;
    if (this.riverWaterMesh && this.riverWaterMesh.material) {
      (this.riverWaterMesh.material as THREE.MeshStandardMaterial).emissiveIntensity = waterPulse;
    }
    if (this.viceBayWaterMesh && this.viceBayWaterMesh.material) {
      (this.viceBayWaterMesh.material as THREE.MeshStandardMaterial).emissiveIntensity =
        waterPulse + 0.08;
    }
    if (this.fujiLakeWaterMesh && this.fujiLakeWaterMesh.material) {
      (this.fujiLakeWaterMesh.material as THREE.MeshStandardMaterial).emissiveIntensity =
        waterPulse + 0.04;
    }

    // Spin helicopter rotors gently when parked, or rapidly when airborne
    if (this.heliMainRotor && this.helicopterMeshGroup) {
      const spinRate = this.helicopterMeshGroup.position.y > 0.25 ? 24.0 : 2.5;
      this.heliMainRotor.rotation.y = elapsedTime * spinRate;
    }
    if (this.heliTailRotor && this.helicopterMeshGroup) {
      const spinRate = this.helicopterMeshGroup.position.y > 0.25 ? 28.0 : 3.0;
      this.heliTailRotor.rotation.x = elapsedTime * spinRate;
    }
  }
}
