import { WORLD_BOUNDS } from '../data/worldData';
import { ViceMissionDefinition, ViceMissionId, WeaponDefinition, WeaponId } from '../types';
import { AudioSystem } from './AudioSystem';

export const VICE_WEAPONS: Record<WeaponId, WeaponDefinition> = {
  fists: {
    id: 'fists',
    slot: 1,
    name: 'Brass Knuckles',
    icon: '👊',
    damage: 25,
    fireRate: 0.35,
    range: 4.5,
    spread: 0.05,
    pellets: 1,
    isMelee: true,
    maxAmmo: 999,
    color: 0xfacc15,
  },
  pistol: {
    id: 'pistol',
    slot: 2,
    name: 'Colt .45',
    icon: '🔫',
    damage: 34,
    fireRate: 0.28,
    range: 65,
    spread: 0.025,
    pellets: 1,
    maxAmmo: 120,
    color: 0xffe066,
  },
  uzi: {
    id: 'uzi',
    slot: 3,
    name: 'Mac-10 Uzi',
    icon: '⚡',
    damage: 19,
    fireRate: 0.095,
    range: 55,
    spread: 0.07,
    pellets: 1,
    maxAmmo: 240,
    color: 0x38bdf8,
  },
  shotgun: {
    id: 'shotgun',
    slot: 4,
    name: 'Chrome Shotgun',
    icon: '💥',
    damage: 24,
    fireRate: 0.65,
    range: 34,
    spread: 0.16,
    pellets: 5,
    maxAmmo: 48,
    color: 0xfb923c,
  },
  rifle: {
    id: 'rifle',
    slot: 5,
    name: 'M4 Carbine',
    icon: '🎯',
    damage: 32,
    fireRate: 0.12,
    range: 95,
    spread: 0.03,
    pellets: 1,
    maxAmmo: 180,
    color: 0x4ade80,
  },
  rpg: {
    id: 'rpg',
    slot: 6,
    name: 'Rocket Launcher',
    icon: '🚀',
    damage: 160,
    fireRate: 1.15,
    range: 140,
    spread: 0.01,
    pellets: 1,
    isExplosive: true,
    maxAmmo: 12,
    color: 0xff3b5c,
  },
};

export const WEAPON_ORDER: WeaponId[] = ['fists', 'pistol', 'uzi', 'shotgun', 'rifle', 'rpg'];

export const VICE_MISSIONS: ViceMissionDefinition[] = [
  {
    id: 'vm_street_race',
    title: 'Ocean Beach Midnight Race',
    giver: 'Kenji Vercetti',
    description: 'Blast through 5 neon checkpoints from Downtown to Saitama Vice Expressway!',
    startPos: { x: -24, z: 7.5 },
    rewardCash: 5000,
    timeLimitSec: 120,
    type: 'race',
    checkpoints: [
      { x: 45, y: 0, z: 0, label: 'Harukawa Bridge Sprint' },
      { x: 185, y: 0, z: 0, label: 'Kanto Corridor Straight' },
      { x: 380, y: 0, z: 0, label: 'Saitama Neon Gate' },
      { x: 460, y: 0, z: -110, label: 'Vice Palm Boulevard Turn' },
      { x: 645, y: 0, z: 0, label: 'Vice Bay Ocean Drive Finish' },
    ],
  },
  {
    id: 'vm_neon_rampage',
    title: 'Neon Strip Rampage',
    giver: 'Ricardo Diaz (80s Fixer)',
    description: 'Wreck 3 NCPD Patrol Cruisers or ignite buildings using your RPG, Uzi, or Tank!',
    startPos: { x: 10, z: -7.5 },
    rewardCash: 7500,
    timeLimitSec: 150,
    type: 'rampage',
    checkpoints: [],
    targetKills: 3,
  },
  {
    id: 'vm_heli_drop',
    title: 'Vice Bay Sky Chopper Run',
    giver: 'Lance Vance',
    description: 'Pilot the Vice Sky Chopper through 4 aerial sky rings over the Mega-Towers!',
    startPos: { x: 462, z: -24 },
    rewardCash: 10000,
    timeLimitSec: 160,
    type: 'heli_rings',
    checkpoints: [
      { x: 425, y: 60, z: -52, label: 'Saitama 65F Spire Ring' },
      { x: 565, y: 78, z: 46, label: 'Twin Tower Skyway Ring' },
      { x: 675, y: 42, z: 0, label: 'Vice Bay Marina Low Pass' },
      { x: 14, y: 55, z: -34, label: 'Chuo Landmark Tower Peak' },
    ],
  },
  {
    id: 'vm_syndicate_heist',
    title: 'Saitama Syndicate Heist',
    giver: 'Tommy Vance',
    description: 'Grab the syndicate cash drop, survive the 3-star NCPD chase, and escape to Kanto Respray Garage!',
    startPos: { x: 432, z: 12 },
    rewardCash: 15000,
    timeLimitSec: 180,
    type: 'heist',
    checkpoints: [
      { x: 515, y: 0, z: -30, label: 'Ocean View Vault Drop' },
      { x: 435, y: 0, z: -18, label: 'Escape to Saitama Pay ’n’ Spray' },
    ],
  },
  {
    id: 'vm_smuggler_run',
    title: 'Fuji Highway Smuggler Run',
    giver: 'Cortez Yacht Club',
    description: 'Deliver the hot cargo from Fujiyoshida all the way east to Vice Bay Marina Pier!',
    startPos: { x: -455, z: 10 },
    rewardCash: 12000,
    timeLimitSec: 180,
    type: 'delivery',
    checkpoints: [
      { x: -14, y: 0, z: 0, label: 'Natsukage Central Checkpoint' },
      { x: 460, y: 0, z: 0, label: 'Saitama Vice Rotary' },
      { x: 700, y: 0, z: 0, label: 'Vice Bay Marina Pier Drop' },
    ],
  },
];

export interface PoliceUnit {
  id: string;
  isSwat: boolean;
  group: THREE.Group;
  redLight: THREE.Mesh;
  blueLight: THREE.Mesh;
  x: number;
  z: number;
  rotationY: number;
  speed: number;
  hp: number;
  shootCooldown: number;
}

export interface WorldPickup {
  id: string;
  kind: 'health' | 'armor' | 'cash' | 'bribe' | 'weapon';
  weaponId?: WeaponId;
  x: number;
  z: number;
  group: THREE.Group;
  respawnTimer: number;
}

export interface PayNSprayGarage {
  id: string;
  label: string;
  x: number;
  z: number;
  cooldown: number;
}

interface ActiveTracer {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
}

interface ActiveExplosion {
  group: THREE.Group;
  sphere: THREE.Mesh;
  ring: THREE.Mesh;
  life: number;
  maxLife: number;
}

export interface ViceCallbacks {
  onToast: (msg: string, kind?: 'info' | 'quest' | 'item' | 'district') => void;
  onBanner: (title: string, subtitle: string, theme: 'passed' | 'wasted' | 'busted' | 'radio') => void;
  onRespawnPlayer: (x: number, z: number) => void;
}

export class ViceSystems {
  private scene: THREE.Scene;
  private audio: AudioSystem;
  private callbacks: ViceCallbacks;

  // Core GTA Vice City Player Stats
  public health = 100;
  public armor = 100;
  public cash = 2500;
  public wantedLevel = 0; // 0 to 6 stars
  public wantedHeat = 0;
  public gameClockMinutes = 20 * 60 + 30; // 20:30 Vice City Sunset
  public playerStatus: 'alive' | 'wasted' | 'busted' = 'alive';
  private respawnTimer = 0;
  private bustHoldTimer = 0;
  public bustProgress = 0;
  public escapeTimer = 0;
  public lastChaosPos: { x: number; z: number; time: number } | null = null;
  public hasTargetLock = false;
  public hitmarkerTimer = 0;
  public knockedPedsCount = 0;

  // Weapons & Combat
  public currentWeapon: WeaponId = 'pistol';
  public ammo: Record<WeaponId, number> = {
    fists: 999,
    pistol: 120,
    uzi: 240,
    shotgun: 48,
    rifle: 180,
    rpg: 12,
  };
  private fireCooldown = 0;
  public shakeTrauma = 0;

  // Police AI
  public policeUnits: PoliceUnit[] = [];
  private policeSpawnTimer = 0;
  private sirenTimer = 0;

  // Active VFX
  private tracers: ActiveTracer[] = [];
  private explosions: ActiveExplosion[] = [];

  // World Pickups, Pay 'n' Spray, and Missions
  public pickups: WorldPickup[] = [];
  public garages: PayNSprayGarage[] = [
    { id: 'pns_central', label: 'Natsukage Pay ’n’ Spray', x: -24, z: 14, cooldown: 0 },
    { id: 'pns_saitama', label: 'Saitama Vice Pay ’n’ Spray', x: 435, z: -18, cooldown: 0 },
  ];

  public completedMissions: Set<ViceMissionId> = new Set();
  public activeMission: ViceMissionDefinition | null = null;
  public missionCheckpointIndex = 0;
  public missionTimer = 0;
  public missionKills = 0;
  private missionStartMarkers: Map<ViceMissionId, THREE.Group> = new Map();
  private activeCheckpointBeam: THREE.Group | null = null;

  public viceStatsDestroyedCops = 0;

  constructor(scene: THREE.Scene, audio: AudioSystem, callbacks: ViceCallbacks) {
    this.scene = scene;
    this.audio = audio;
    this.callbacks = callbacks;
    this.buildWorldPickupsAndGarages();
    this.buildMissionMarkers();
  }

  private buildWorldPickupsAndGarages(): void {
    // 1. Build 2 Glowing Green Pay 'n' Spray Garage Arches
    this.garages.forEach((g) => {
      const grp = new THREE.Group();
      grp.position.set(g.x, 0, g.z);
      const neonGreen = new THREE.MeshBasicMaterial({ color: 0x00f5a0 });
      const postL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.6, 0.45), neonGreen);
      postL.position.set(-3.4, 2.3, 0);
      const postR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.6, 0.45), neonGreen);
      postR.position.set(3.4, 2.3, 0);
      const header = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.75, 0.65), neonGreen);
      header.position.set(0, 4.6, 0);
      const pad = new THREE.Mesh(
        new THREE.RingGeometry(2.2, 3.2, 24),
        new THREE.MeshBasicMaterial({
          color: 0x00f5a0,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
        })
      );
      pad.rotation.x = -Math.PI / 2;
      pad.position.y = 0.14;
      grp.add(postL, postR, header, pad);
      this.scene.add(grp);
    });

    // 2. Build Spinning GTA Pickups (Health, Armor, Cash, Police Bribes, Weapons)
    const pickupDefs: Array<{
      id: string;
      kind: WorldPickup['kind'];
      weaponId?: WeaponId;
      x: number;
      z: number;
    }> = [
      { id: 'pk_hp_1', kind: 'health', x: -34, z: 5.5 },
      { id: 'pk_armor_1', kind: 'armor', x: -10, z: 5.5 },
      { id: 'pk_uzi_1', kind: 'weapon', weaponId: 'uzi', x: -18, z: -7.0 },
      { id: 'pk_shotgun_1', kind: 'weapon', weaponId: 'shotgun', x: 26, z: 6.5 },
      { id: 'pk_rpg_1', kind: 'weapon', weaponId: 'rpg', x: 448, z: 6.5 },
      { id: 'pk_rifle_1', kind: 'weapon', weaponId: 'rifle', x: -420, z: 6.5 },
      { id: 'pk_bribe_1', kind: 'bribe', x: 60, z: -8.0 },
      { id: 'pk_bribe_2', kind: 'bribe', x: 355, z: -12.0 },
      { id: 'pk_bribe_3', kind: 'bribe', x: 540, z: 12.0 },
      { id: 'pk_bribe_4', kind: 'bribe', x: -340, z: -8.0 },
      { id: 'pk_cash_1', kind: 'cash', x: 4, z: 14.0 },
      { id: 'pk_cash_2', kind: 'cash', x: 472, z: 14.0 },
      { id: 'pk_cash_3', kind: 'cash', x: 660, z: 8.0 },
      { id: 'pk_hp_2', kind: 'health', x: 495, z: 6.5 },
      { id: 'pk_armor_2', kind: 'armor', x: 575, z: -8.0 },
    ];

    const colorMap: Record<WorldPickup['kind'], number> = {
      health: 0xff3b5c,
      armor: 0x38bdf8,
      cash: 0x22c55e,
      bribe: 0xfacc15,
      weapon: 0xff4da6,
    };

    pickupDefs.forEach((pd) => {
      const grp = new THREE.Group();
      grp.position.set(pd.x, 1.15, pd.z);
      const col = colorMap[pd.kind];
      const core = new THREE.Mesh(
        pd.kind === 'bribe'
          ? new THREE.OctahedronGeometry(0.62, 0)
          : pd.kind === 'weapon'
            ? new THREE.BoxGeometry(1.15, 0.42, 0.32)
            : new THREE.SphereGeometry(0.52, 12, 12),
        new THREE.MeshBasicMaterial({ color: col })
      );
      const halo = new THREE.Mesh(
        new THREE.RingGeometry(0.72, 1.02, 18),
        new THREE.MeshBasicMaterial({
          color: col,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.55,
          depthWrite: false,
        })
      );
      halo.rotation.x = -Math.PI / 2;
      halo.position.y = -0.95;
      grp.add(core, halo);
      this.scene.add(grp);

      this.pickups.push({
        id: pd.id,
        kind: pd.kind,
        weaponId: pd.weaponId,
        x: pd.x,
        z: pd.z,
        group: grp,
        respawnTimer: 0,
      });
    });
  }

  private buildMissionMarkers(): void {
    VICE_MISSIONS.forEach((m) => {
      const grp = new THREE.Group();
      grp.position.set(m.startPos.x, 0, m.startPos.z);

      const cylinder = new THREE.Mesh(
        new THREE.CylinderGeometry(1.85, 1.85, 5.2, 20, 1, true),
        new THREE.MeshBasicMaterial({
          color: 0xff2e93,
          transparent: true,
          opacity: 0.42,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      cylinder.position.y = 2.6;

      const ring = new THREE.Mesh(
        new THREE.RingGeometry(1.5, 2.2, 24),
        new THREE.MeshBasicMaterial({
          color: 0xffd43b,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.85,
          depthWrite: false,
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.14;

      grp.add(cylinder, ring);
      this.scene.add(grp);
      this.missionStartMarkers.set(m.id, grp);
    });

    // Reusable active checkpoint beacon
    this.activeCheckpointBeam = new THREE.Group();
    const cpCyl = new THREE.Mesh(
      new THREE.CylinderGeometry(3.2, 3.2, 42.0, 20, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0x00f5d4,
        transparent: true,
        opacity: 0.34,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    cpCyl.position.y = 21.0;
    const cpRing = new THREE.Mesh(
      new THREE.TorusGeometry(4.2, 0.32, 10, 24),
      new THREE.MeshBasicMaterial({ color: 0xff2e93 })
    );
    cpRing.position.y = 2.5;
    this.activeCheckpointBeam.add(cpCyl, cpRing);
    this.activeCheckpointBeam.visible = false;
    this.scene.add(this.activeCheckpointBeam);
  }

  public getFormattedClock(): string {
    const totalMins = Math.floor(this.gameClockMinutes) % (24 * 60);
    const h = Math.floor(totalMins / 60);
    const m = totalMins % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  public getFormattedCash(): string {
    return `$${String(Math.max(0, Math.floor(this.cash))).padStart(8, '0')}`;
  }

  public selectWeapon(id: WeaponId): void {
    this.currentWeapon = id;
    this.audio.playUiBlip(740);
  }

  public cycleWeapon(dir: number): WeaponId {
    const idx = WEAPON_ORDER.indexOf(this.currentWeapon);
    const next = WEAPON_ORDER[(idx + dir + WEAPON_ORDER.length) % WEAPON_ORDER.length];
    this.selectWeapon(next);
    return next;
  }

  public addWantedHeat(amount: number): void {
    this.wantedHeat = Math.min(600, this.wantedHeat + amount);
    const nextStars = Math.min(6, Math.max(this.wantedLevel, Math.ceil(this.wantedHeat / 80)));
    if (nextStars > this.wantedLevel) {
      this.wantedLevel = nextStars;
      this.callbacks.onToast(
        `WANTED LEVEL ${'★'.repeat(this.wantedLevel)} — NCPD Patrol Units Dispatched`,
        'quest'
      );
    }
  }

  public clearWantedLevel(): void {
    this.wantedLevel = 0;
    this.wantedHeat = 0;
    this.bustHoldTimer = 0;
    this.bustProgress = 0;
    this.escapeTimer = 0;
    this.policeUnits.forEach((p) => this.scene.remove(p.group));
    this.policeUnits = [];
  }

  public purchaseInteriorService(kind: 'food' | 'armor' | 'ammo'): boolean {
    if (kind === 'food') {
      const cost = 25;
      if (this.health >= 100) {
        this.callbacks.onToast('Health is already full (100 HP).', 'info');
        return false;
      }
      if (this.cash < cost) {
        this.callbacks.onToast(`Need $${cost} for a hot meal & espresso.`, 'info');
        return false;
      }
      this.cash -= cost;
      this.health = Math.min(100, this.health + 40);
      this.audio.playPickupChime();
      this.callbacks.onToast('Restored +40 HP (-$25). Ready for the streets!', 'item');
      return true;
    }
    if (kind === 'armor') {
      const cost = 120;
      if (this.armor >= 100) {
        this.callbacks.onToast('Body Armor is already full (100).', 'info');
        return false;
      }
      if (this.cash < cost) {
        this.callbacks.onToast(`Need $${cost} for Kevlar Body Armor.`, 'info');
        return false;
      }
      this.cash -= cost;
      this.armor = Math.min(100, this.armor + 50);
      this.audio.playPickupChime();
      this.callbacks.onToast('Equipped +50 Kevlar Body Armor (-$120).', 'item');
      return true;
    }
    const cost = 200;
    if (this.cash < cost) {
      this.callbacks.onToast(`Need $${cost} for full ammo resupply.`, 'info');
      return false;
    }
    this.cash -= cost;
    WEAPON_ORDER.forEach((w) => {
      this.ammo[w] = VICE_WEAPONS[w].maxAmmo;
    });
    this.audio.playCashChime();
    this.callbacks.onToast('All weapons restocked to max ammo (-$200).', 'item');
    return true;
  }

  public triggerTankBlast(
    originX: number,
    originY: number,
    originZ: number,
    yaw: number = 0,
    world?: any
  ): void {
    const dirX = Math.sin(yaw);
    const dirZ = Math.cos(yaw);
    let impactX = originX + dirX * 26.0;
    let impactZ = originZ + dirZ * 26.0;

    // Smart-lock onto nearest VCPD cruiser in front cone (up to 68m) so tank cannon reliably blasts cop cars!
    let bestCop: PoliceUnit | null = null;
    let bestDist = 68.0;
    for (const cop of this.policeUnits) {
      const dx = cop.x - originX;
      const dz = cop.z - originZ;
      const d = Math.hypot(dx, dz);
      if (d < bestDist && d > 1.0) {
        const dot = (dx / d) * dirX + (dz / d) * dirZ;
        if (dot > 0.65 || d < 14.0) {
          bestDist = d;
          bestCop = cop;
        }
      }
    }
    if (bestCop) {
      impactX = bestCop.x;
      impactZ = bestCop.z;
    }

    // Glowing 105mm tank shell tracer + massive fireball explosion
    this.spawnTracer(originX, originY + 1.6, originZ, impactX, originY + 1.1, impactZ, 0xffbe0b);
    this.spawnExplosion(impactX, originY + 1.0, impactZ, 1.75);
    this.lastChaosPos = { x: impactX, z: impactZ, time: performance.now() / 1000 };
    this.addWantedHeat(65);

    [...this.policeUnits].forEach((c) => {
      if (Math.hypot(c.x - impactX, c.z - impactZ) < 18.5) {
        this.hitmarkerTimer = 0.25;
        this.destroyPoliceUnit(c);
      }
    });

    // Also blast nearby outdoor pedestrians caught in the shockwave
    if (world && Array.isArray(world.ambientPedestrians) && typeof world.knockPedestrian === 'function') {
      for (const ped of world.ambientPedestrians) {
        if (ped.interiorId || (ped.knockedTimer && ped.knockedTimer > 0)) continue;
        const dx = ped.sprite.position.x - impactX;
        const dz = ped.sprite.position.z - impactZ;
        if (dx * dx + dz * dz < 14 * 14) {
          world.knockPedestrian(ped, dx, dz, 16.0);
        }
      }
    }
  }

  public applyCheat(code: string): boolean {
    const c = code.trim().toLowerCase();
    if (c === 'aspirine' || c === 'heal') {
      this.health = 100;
      this.audio.playCheatActivated();
      this.callbacks.onToast('💊 CHEAT ACTIVATED [ASPIRINE]: Health restored to 100%!', 'quest');
      return true;
    }
    if (c === 'preciousprotection' || c === 'armor') {
      this.armor = 100;
      this.audio.playCheatActivated();
      this.callbacks.onToast('🛡️ CHEAT ACTIVATED [PRECIOUSPROTECTION]: Full Body Armor 100%!', 'quest');
      return true;
    }
    if (c === 'nuttertools' || c === 'weapons' || c === 'thugstools') {
      WEAPON_ORDER.forEach((w) => {
        this.ammo[w] = VICE_WEAPONS[w].maxAmmo;
      });
      this.currentWeapon = 'rpg';
      this.audio.playCheatActivated();
      this.callbacks.onToast('🚀 CHEAT ACTIVATED [NUTTERTOOLS]: Full Vice Arsenal & Max Ammo!', 'quest');
      return true;
    }
    if (c === 'leavemealone' || c === 'nocops') {
      this.clearWantedLevel();
      this.audio.playCheatActivated();
      this.callbacks.onToast('🌟 CHEAT ACTIVATED [LEAVEMEALONE]: Wanted Level Cleared (0★)!', 'quest');
      return true;
    }
    if (c === 'youwonttakemealive' || c === 'wanted') {
      this.addWantedHeat(165);
      this.audio.playCheatActivated();
      return true;
    }
    if (c === 'cash' || c === 'money' || c === 'hesoyam') {
      this.cash += 50000;
      this.health = 100;
      this.armor = 100;
      this.audio.playCashChime();
      this.callbacks.onToast('💵 CHEAT ACTIVATED: +$50,000 Cash + Full Health & Armor!', 'quest');
      return true;
    }
    return false;
  }

  public fireCurrentWeapon(
    playerPos: { x: number; y: number; z: number },
    aimYaw: number,
    world: any
  ): boolean {
    if (this.playerStatus !== 'alive') return false;
    if (this.fireCooldown > 0) return false;

    const wep = VICE_WEAPONS[this.currentWeapon];
    if (!wep.isMelee && this.ammo[wep.id] <= 0) {
      this.callbacks.onToast(`Out of ammo for ${wep.name}! Switch weapon (1–6) or type NUTTERTOOLS.`, 'info');
      return false;
    }

    this.fireCooldown = wep.fireRate;
    if (!wep.isMelee) {
      this.ammo[wep.id] = Math.max(0, this.ammo[wep.id] - 1);
    }

    this.audio.playGunshot(wep.id);
    if (!wep.isMelee) {
      this.lastChaosPos = { x: playerPos.x, z: playerPos.z, time: performance.now() / 1000 };
    }
    this.shakeTrauma = Math.min(1.0, this.shakeTrauma + (wep.isExplosive ? 0.85 : wep.id === 'shotgun' ? 0.45 : 0.18));

    const startX = playerPos.x;
    const startY = playerPos.y + 1.55;
    const startZ = playerPos.z;

    // GTA Vice City Soft Auto-Aim: lock onto nearest VCPD cruiser in front cone (or within 14m)
    let resolvedAimYaw = aimYaw;
    let lockedCop: PoliceUnit | null = null;
    let bestLockDist = wep.range;
    const baseDirX = Math.sin(aimYaw);
    const baseDirZ = Math.cos(aimYaw);
    for (const cop of this.policeUnits) {
      const dx = cop.x - startX;
      const dz = cop.z - startZ;
      const d = Math.hypot(dx, dz);
      if (d < bestLockDist && d > 0.5) {
        const dot = (dx / d) * baseDirX + (dz / d) * baseDirZ;
        if (dot > 0.72 || d < 14.0) {
          bestLockDist = d;
          lockedCop = cop;
        }
      }
    }
    if (lockedCop) {
      resolvedAimYaw = Math.atan2(lockedCop.x - startX, lockedCop.z - startZ);
    }

    for (let p = 0; p < wep.pellets; p++) {
      const yaw = resolvedAimYaw + (Math.random() - 0.5) * wep.spread;
      const dirX = Math.sin(yaw);
      const dirZ = Math.cos(yaw);
      let hitDist = wep.range;
      let hitPoint = { x: startX + dirX * hitDist, y: startY, z: startZ + dirZ * hitDist };

      // Check hit against Police Units (generous 3.8m hitbox + lockedCop priority)
      let hitCop: PoliceUnit | null = null;
      for (const cop of this.policeUnits) {
        const toX = cop.x - startX;
        const toZ = cop.z - startZ;
        const proj = toX * dirX + toZ * dirZ;
        if (proj > 0 && proj < hitDist) {
          const perp = Math.abs(toX * dirZ - toZ * dirX);
          if (perp < 3.8) {
            hitDist = proj;
            hitCop = cop;
            hitPoint = { x: cop.x, y: 1.2, z: cop.z };
          }
        }
      }

      // Also check hit against nearby outdoor pedestrians
      if (!hitCop && world && Array.isArray(world.ambientPedestrians) && typeof world.knockPedestrian === 'function') {
        for (const ped of world.ambientPedestrians) {
          if (ped.interiorId || (ped.knockedTimer && ped.knockedTimer > 0)) continue;
          const toX = ped.sprite.position.x - startX;
          const toZ = ped.sprite.position.z - startZ;
          const proj = toX * dirX + toZ * dirZ;
          if (proj > 0 && proj < Math.min(hitDist, wep.range)) {
            const perp = Math.abs(toX * dirZ - toZ * dirX);
            if (perp < 1.65) {
              hitDist = proj;
              hitPoint = { x: ped.sprite.position.x, y: 1.2, z: ped.sprite.position.z };
              world.knockPedestrian(ped, dirX, dirZ, wep.isMelee ? 10.5 : 13.5);
              this.hitmarkerTimer = 0.22;
              this.cash += 35;
              this.knockedPedsCount++;
              this.addWantedHeat(22);
              break;
            }
          }
        }
      }

      // Render 3D Tracer Beam
      if (!wep.isMelee) {
        this.spawnTracer(startX, startY, startZ, hitPoint.x, hitPoint.y, hitPoint.z, wep.color);
      }

      if (hitCop) {
        this.hitmarkerTimer = 0.22;
        hitCop.hp -= wep.damage * 1.35;
        // Impact spark burst on police car
        this.spawnExplosion(hitCop.x, 1.3, hitCop.z, 0.35);
        if (hitCop.hp <= 0) {
          this.destroyPoliceUnit(hitCop);
        } else {
          this.addWantedHeat(20);
        }
      }

      if (wep.isExplosive) {
        // RPG Explosion directly blasts locked police car or area ahead + ignites nearest building
        const impactX = hitCop ? hitCop.x : startX + dirX * Math.min(hitDist, 38);
        const impactZ = hitCop ? hitCop.z : startZ + dirZ * Math.min(hitDist, 38);
        this.spawnExplosion(impactX, playerPos.y + 1.0, impactZ, 1.65);
        this.addWantedHeat(75);
        if (world && typeof world.igniteBuildingFire === 'function') {
          const hitBld = world.igniteBuildingFire(impactX, impactZ, 45);
          if (hitBld) {
            this.onChaosTargetDestroyed();
            this.callbacks.onToast(`RPG HIT: "${hitBld.label}" set ablaze!`, 'quest');
          }
        }
        [...this.policeUnits].forEach((c) => {
          if (Math.hypot(c.x - impactX, c.z - impactZ) < 18.5) {
            this.hitmarkerTimer = 0.25;
            this.destroyPoliceUnit(c);
          }
        });
      } else if (!wep.isMelee) {
        this.addWantedHeat(10);
      }
    }

    return true;
  }

  public onChaosTargetDestroyed(): void {
    if (this.activeMission && this.activeMission.type === 'rampage') {
      this.missionKills++;
      const target = this.activeMission.targetKills || 3;
      if (this.missionKills >= target) {
        this.completeActiveMission();
      } else {
        this.callbacks.onToast(
          `🔥 Rampage Progress: ${this.missionKills}/${target} targets wrecked!`,
          'quest'
        );
      }
    }
  }

  private destroyPoliceUnit(cop: PoliceUnit): void {
    const idx = this.policeUnits.indexOf(cop);
    if (idx === -1) return;
    this.policeUnits.splice(idx, 1);
    this.scene.remove(cop.group);
    this.spawnExplosion(cop.x, 1.0, cop.z, 1.25);
    this.cash += 350;
    this.viceStatsDestroyedCops++;
    this.addWantedHeat(90);
    this.audio.playCashChime();
    this.callbacks.onToast('NCPD Cruiser Wrecked — +$350 Bounty', 'quest');
    this.onChaosTargetDestroyed();
  }

  public spawnTracer(
    x0: number,
    y0: number,
    z0: number,
    x1: number,
    y1: number,
    z1: number,
    colorHex: number
  ): void {
    const dist = Math.max(0.5, Math.hypot(x1 - x0, y1 - y0, z1 - z0));
    const geo = new THREE.BoxGeometry(0.11, 0.11, Math.min(dist, 42));
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.92,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set((x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
    mesh.lookAt(x1, y1, z1);
    this.scene.add(mesh);
    this.tracers.push({ mesh, life: 0.08, maxLife: 0.08 });
  }

  public spawnExplosion(x: number, y: number, z: number, scale: number = 1.0): void {
    this.audio.playExplosion();
    this.lastChaosPos = { x, z, time: performance.now() / 1000 };
    this.shakeTrauma = Math.min(1.0, this.shakeTrauma + 0.75 * scale);
    const group = new THREE.Group();
    group.position.set(x, y, z);

    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(1.4 * scale, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xff6b2b, transparent: true, opacity: 0.95 })
    );
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.2 * scale, 2.2 * scale, 20),
      new THREE.MeshBasicMaterial({
        color: 0xffd43b,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    group.add(sphere, ring);
    this.scene.add(group);
    this.explosions.push({ group, sphere, ring, life: 0.55, maxLife: 0.55 });
  }

  public tryCarjackNearestTrafficCar(
    player: any,
    world: any,
    state: any
  ): boolean {
    if (!world || !Array.isArray(world.ambientTrafficCars)) return false;
    let bestCar: any = null;
    let bestDist = 8.5;
    for (const tc of world.ambientTrafficCars) {
      const d = Math.hypot(tc.group.position.x - player.position.x, tc.group.position.z - player.position.z);
      if (d < bestDist) {
        bestDist = d;
        bestCar = tc;
      }
    }
    if (!bestCar) return false;

    const tx = bestCar.group.position.x;
    const tz = bestCar.group.position.z;
    const tRot = bestCar.dir > 0 ? Math.PI / 2 : -Math.PI / 2;

    // Teleport player's controllable car to the hijacked traffic car and board immediately!
    player.carPos = { x: tx, z: tz, rotationY: tRot };
    if (world.carMeshGroup) {
      world.carMeshGroup.position.set(tx, 0, tz);
      world.carMeshGroup.rotation.y = tRot;
    }
    // Move the ambient traffic car far ahead so it doesn't overlap
    bestCar.group.position.x += bestCar.dir * 260;

    player.enterVehicle('car', state);
    this.addWantedHeat(65);
    this.audio.playCheatActivated();
    this.callbacks.onToast('Vehicle commandeered — move before NCPD arrives', 'quest');
    return true;
  }

  public damagePlayer(amount: number): void {
    if (this.playerStatus !== 'alive') return;
    let remaining = amount;
    if (this.armor > 0) {
      const absorbed = Math.min(this.armor, remaining);
      this.armor -= absorbed;
      remaining -= absorbed;
    }
    if (remaining > 0) {
      this.health = Math.max(0, this.health - remaining);
    }
    this.shakeTrauma = Math.min(1.0, this.shakeTrauma + 0.35);

    if (this.health <= 0) {
      this.triggerPlayerDown('wasted');
    }
  }

  public triggerPlayerDown(reason: 'wasted' | 'busted'): void {
    if (this.playerStatus !== 'alive') return;
    this.playerStatus = reason;
    this.respawnTimer = 3.2;
    this.audio.playWastedSound();
    if (this.activeMission) {
      this.activeMission = null;
      if (this.activeCheckpointBeam) this.activeCheckpointBeam.visible = false;
    }
    this.callbacks.onBanner(
      reason === 'wasted' ? 'WASTED' : 'BUSTED',
      reason === 'wasted'
        ? 'Respawning at Ocean View Hospital (-$100)...'
        : 'Released from Vice Police HQ (-$100)...',
      reason
    );
  }

  public startMission(mission: ViceMissionDefinition, player: any, world: any, state: any): void {
    this.activeMission = mission;
    this.missionCheckpointIndex = 0;
    this.missionTimer = mission.timeLimitSec;
    this.missionKills = 0;
    this.audio.playCheatActivated();

    if (mission.type === 'heli_rings' && player.activeVehicle !== 'helicopter') {
      player.summonVehicleCheat('helicopter', world, state);
    } else if ((mission.type === 'race' || mission.type === 'delivery') && !player.activeVehicle) {
      player.summonVehicleCheat('car', world, state);
    } else if (mission.type === 'heist') {
      this.addWantedHeat(240); // Instant 3-Star chase!
    } else if (mission.type === 'rampage') {
      this.ammo.rpg = Math.max(this.ammo.rpg, 12);
      this.currentWeapon = 'rpg';
      this.addWantedHeat(165); // Spawn police targets!
    }

    this.callbacks.onToast(`🎬 MISSION STARTED: ${mission.title} — ${mission.description}`, 'quest');
  }

  private completeActiveMission(): void {
    if (!this.activeMission) return;
    const m = this.activeMission;
    this.completedMissions.add(m.id);
    this.cash += m.rewardCash;
    if (m.type === 'heist') {
      this.clearWantedLevel();
    }
    this.activeMission = null;
    if (this.activeCheckpointBeam) this.activeCheckpointBeam.visible = false;
    this.audio.playMissionPassedFanfare();
    this.callbacks.onBanner(
      'MISSION PASSED!',
      `${m.title} • RESPECT + • +$${m.rewardCash.toLocaleString()}`,
      'passed'
    );
  }

  private spawnPoliceUnit(playerPos: { x: number; z: number }): void {
    const isSwat = this.wantedLevel >= 4;
    const group = new THREE.Group();

    const bodyColor = isSwat ? 0x1e293b : 0x0f172a;
    const roofColor = isSwat ? 0x334155 : 0xf8fafc;
    const stripeColor = isSwat ? 0x38bdf8 : 0x2dd4bf;

    const hull = new THREE.Mesh(
      new THREE.BoxGeometry(isSwat ? 2.6 : 2.15, isSwat ? 1.45 : 0.72, isSwat ? 5.6 : 4.4),
      new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.35, metalness: 0.4 })
    );
    hull.position.y = isSwat ? 0.95 : 0.56;

    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(isSwat ? 2.4 : 1.85, isSwat ? 0.85 : 0.65, isSwat ? 3.8 : 2.1),
      new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.3 })
    );
    cabin.position.set(0, isSwat ? 1.85 : 1.18, -0.1);

    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(isSwat ? 2.65 : 2.2, 0.22, isSwat ? 5.2 : 4.2),
      new THREE.MeshBasicMaterial({ color: stripeColor })
    );
    stripe.position.y = isSwat ? 0.95 : 0.66;

    // Flashing Red & Blue VCPD Lightbar
    const redLight = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.24, 0.36),
      new THREE.MeshBasicMaterial({ color: 0xff2244 })
    );
    redLight.position.set(-0.45, isSwat ? 2.38 : 1.62, 0.1);
    const blueLight = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.24, 0.36),
      new THREE.MeshBasicMaterial({ color: 0x2288ff })
    );
    blueLight.position.set(0.45, isSwat ? 2.38 : 1.62, 0.1);

    // Push-bumper ram bar, headlights, and 4 real VCPD wheels with chrome rims
    const bumper = new THREE.Mesh(
      new THREE.BoxGeometry(1.85, 0.42, 0.22),
      new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.7, roughness: 0.3 })
    );
    bumper.position.set(0, 0.52, isSwat ? 2.9 : 2.3);
    const hlMat = new THREE.MeshBasicMaterial({ color: 0xfff8cc });
    for (const hx of [-0.68, 0.68]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.1), hlMat);
      hl.position.set(hx, 0.64, isSwat ? 2.82 : 2.22);
      group.add(hl);
    }
    const wGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.26, 12);
    const wMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.78 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 });
    const wzOff = isSwat ? 1.85 : 1.4;
    const wxOff = isSwat ? 1.28 : 1.05;
    for (const [wx, wz] of [[-wxOff, wzOff], [wxOff, wzOff], [-wxOff, -wzOff], [wxOff, -wzOff]]) {
      const w = new THREE.Mesh(wGeo, wMat);
      w.rotation.z = Math.PI / 2;
      w.position.set(wx, 0.38, wz);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.28, 8), rimMat);
      w.add(hub);
      group.add(w);
    }
    group.add(hull, cabin, stripe, redLight, blueLight, bumper);

    const angle = Math.random() * Math.PI * 2;
    const dist = 64 + Math.random() * 32;
    const sx = Math.max(WORLD_BOUNDS.minX + 40, Math.min(WORLD_BOUNDS.maxX - 40, playerPos.x + Math.cos(angle) * dist));
    const sz = Math.max(WORLD_BOUNDS.minZ + 40, Math.min(WORLD_BOUNDS.maxZ - 40, playerPos.z + Math.sin(angle) * dist));
    group.position.set(sx, 0.05, sz);
    this.scene.add(group);

    this.policeUnits.push({
      id: `vcpd_${Date.now()}_${this.policeUnits.length}`,
      isSwat,
      group,
      redLight,
      blueLight,
      x: sx,
      z: sz,
      rotationY: 0,
      speed: 0,
      hp: isSwat ? 200 : 100,
      shootCooldown: 1.5,
    });
  }

  public update(
    dt: number,
    elapsed: number,
    player: any,
    world: any,
    state: any,
    isPausedOrTitle: boolean
  ): void {
    // 1. Decay Screen Shake Trauma
    if (this.shakeTrauma > 0) {
      this.shakeTrauma = Math.max(0, this.shakeTrauma - dt * 1.85);
    }
    if (this.fireCooldown > 0) {
      this.fireCooldown = Math.max(0, this.fireCooldown - dt);
    }
    if (this.hitmarkerTimer > 0) {
      this.hitmarkerTimer = Math.max(0, this.hitmarkerTimer - dt);
    }

    // 2. Update Tracers & Explosions
    for (let i = this.tracers.length - 1; i >= 0; i--) {
      const tr = this.tracers[i];
      tr.life -= dt;
      if (tr.life <= 0) {
        this.scene.remove(tr.mesh);
        this.tracers.splice(i, 1);
      } else {
        (tr.mesh.material as THREE.MeshBasicMaterial).opacity = tr.life / tr.maxLife;
      }
    }
    for (let i = this.explosions.length - 1; i >= 0; i--) {
      const ex = this.explosions[i];
      ex.life -= dt;
      if (ex.life <= 0) {
        this.scene.remove(ex.group);
        this.explosions.splice(i, 1);
      } else {
        const p = 1 - ex.life / ex.maxLife;
        const s = 1 + p * 3.8;
        ex.sphere.scale.set(s, s, s);
        ex.ring.scale.set(s * 1.4, s * 1.4, 1);
        (ex.sphere.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.9;
        (ex.ring.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.85;
      }
    }

    if (isPausedOrTitle) return;

    // 3. Advance 24h GTA Clock
    this.gameClockMinutes = (this.gameClockMinutes + dt * 1.5) % (24 * 60);

    // 4. Handle WASTED / BUSTED Respawn Countdown
    if (this.playerStatus !== 'alive') {
      this.respawnTimer -= dt;
      if (this.respawnTimer <= 0) {
        const wasBusted = this.playerStatus === 'busted';
        this.playerStatus = 'alive';
        this.health = 100;
        this.armor = 50;
        this.cash = Math.max(0, this.cash - 100);
        this.clearWantedLevel();
        const rx = wasBusted ? -14 : -44;
        const rz = wasBusted ? -28 : 0;
        this.callbacks.onRespawnPlayer(rx, rz);
      }
      return;
    }

    const px = player.position.x;
    const py = player.position.y;
    const pz = player.position.z;

    // Update target-lock indicator for HUD reticle
    this.hasTargetLock = false;
    if (this.policeUnits.length > 0 && !state?.data?.currentInterior) {
      const fDirX = Math.sin(player.rotationY);
      const fDirZ = Math.cos(player.rotationY);
      for (const cop of this.policeUnits) {
        const dx = cop.x - px;
        const dz = cop.z - pz;
        const d = Math.hypot(dx, dz);
        if (d < 62 && d > 0.5) {
          const dot = (dx / d) * fDirX + (dz / d) * fDirZ;
          if (dot > 0.68 || d < 14.0) {
            this.hasTargetLock = true;
            break;
          }
        }
      }
    }

    // Vehicle-vs-Pedestrian Ramming & Tank-vs-Police Instant Blast Physics!
    if (player.activeVehicle && player.activeVehicle !== 'helicopter' && !state?.data?.currentInterior) {
      const spd = Math.abs(player.vehicleSpeed || 0);
      const isTank = player.activeVehicle === 'tank';
      const ramRadius = isTank ? 3.1 : 2.35;

      // Ram over pedestrians!
      if ((spd > 3.2 || isTank) && world && Array.isArray(world.ambientPedestrians) && typeof world.knockPedestrian === 'function') {
        const fwdX = Math.sin(player.rotationY);
        const fwdZ = Math.cos(player.rotationY);
        for (const ped of world.ambientPedestrians) {
          if (ped.interiorId || (ped.knockedTimer && ped.knockedTimer > 0)) continue;
          const dx = ped.sprite.position.x - px;
          const dz = ped.sprite.position.z - pz;
          if (dx * dx + dz * dz < ramRadius * ramRadius) {
            world.knockPedestrian(ped, fwdX * 0.7 + dx, fwdZ * 0.7 + dz, Math.max(12.0, spd * 0.95));
            this.hitmarkerTimer = 0.22;
            this.shakeTrauma = Math.min(1.0, this.shakeTrauma + 0.2);
            const loot = 25 + Math.floor(Math.random() * 50);
            this.cash += loot;
            this.knockedPedsCount++;
            this.audio.playCashChime();
            this.addWantedHeat(28);
            this.lastChaosPos = { x: px, z: pz, time: performance.now() / 1000 };
            this.callbacks.onToast(`Roadkill! +$${loot} Street Loot`, 'item');
          }
        }
      }

      // Tank ramming ANY police car blasts it instantly into a fireball! High-speed car ramming damages/wrecks cops too!
      if (this.policeUnits.length > 0 && (isTank || spd > 13.0)) {
        const copRamDist = isTank ? 4.6 : 3.4;
        for (const cop of [...this.policeUnits]) {
          if (Math.hypot(cop.x - px, cop.z - pz) < copRamDist) {
            this.hitmarkerTimer = 0.28;
            if (isTank) {
              this.destroyPoliceUnit(cop);
            } else {
              cop.hp -= 45;
              this.spawnExplosion(cop.x, 1.1, cop.z, 0.55);
              if (cop.hp <= 0) {
                this.destroyPoliceUnit(cop);
              } else {
                // Shove cop cruiser back on impact
                cop.x += Math.sin(player.rotationY) * 4.5;
                cop.z += Math.cos(player.rotationY) * 4.5;
              }
            }
          }
        }
      }
    }

    // 5. Animate & Collect Pickups
    for (const pk of this.pickups) {
      if (pk.respawnTimer > 0) {
        pk.respawnTimer -= dt;
        pk.group.visible = pk.respawnTimer <= 0;
        continue;
      }
      pk.group.rotation.y = elapsed * 2.4;
      pk.group.position.y = 1.15 + Math.sin(elapsed * 3.2 + pk.x) * 0.18;
      if (Math.hypot(px - pk.x, pz - pk.z) < 2.6 && py < 3.5) {
        pk.respawnTimer = 35;
        pk.group.visible = false;
        if (pk.kind === 'health') {
          this.health = Math.min(100, this.health + 50);
          this.audio.playPickupChime();
          this.callbacks.onToast('♥ Picked up Medkit (+50 Health)!', 'item');
        } else if (pk.kind === 'armor') {
          this.armor = Math.min(100, this.armor + 50);
          this.audio.playPickupChime();
          this.callbacks.onToast('🛡️ Picked up Body Armor (+50 Armor)!', 'item');
        } else if (pk.kind === 'cash') {
          this.cash += 1000;
          this.audio.playCashChime();
          this.callbacks.onToast('💵 Collected Street Cash Stack (+$1,000)!', 'item');
        } else if (pk.kind === 'bribe') {
          if (this.wantedLevel > 0) {
            this.wantedLevel = Math.max(0, this.wantedLevel - 1);
            this.wantedHeat = this.wantedLevel * 75;
            if (this.wantedLevel === 0) this.clearWantedLevel();
          }
          this.audio.playPickupChime();
          this.callbacks.onToast('★ Police Bribe Collected! Wanted Level Reduced!', 'quest');
        } else if (pk.kind === 'weapon' && pk.weaponId) {
          this.ammo[pk.weaponId] = VICE_WEAPONS[pk.weaponId].maxAmmo;
          this.currentWeapon = pk.weaponId;
          this.audio.playPickupChime();
          this.callbacks.onToast(
            `${VICE_WEAPONS[pk.weaponId].icon} Picked up ${VICE_WEAPONS[pk.weaponId].name} (Max Ammo)!`,
            'item'
          );
        }
      }
    }

    // 6. Check Pay 'n' Spray Garages
    for (const g of this.garages) {
      if (g.cooldown > 0) {
        g.cooldown -= dt;
        continue;
      }
      if (Math.hypot(px - g.x, pz - g.z) < 4.2 && py < 4.0) {
        if (this.wantedLevel > 0 || this.health < 100 || this.armor < 100) {
          g.cooldown = 10.0;
          const fee = Math.min(this.cash, 100);
          this.cash -= fee;
          this.health = 100;
          this.armor = 100;
          this.clearWantedLevel();
          this.audio.playMissionPassedFanfare();
          this.callbacks.onToast(
            `🔧 PAY ’N’ SPRAY: Resprayed & Repaired! Wanted Stars Cleared (-$${fee}).`,
            'quest'
          );
        }
      }
    }

    // 7. Mission Start Markers & Active Mission Tracking
    this.missionStartMarkers.forEach((grp, mId) => {
      const mDef = VICE_MISSIONS.find((m) => m.id === mId);
      const show = !this.activeMission && !!mDef;
      grp.visible = show;
      if (show && mDef) {
        grp.rotation.y = elapsed * 1.4;
        if (Math.hypot(px - mDef.startPos.x, pz - mDef.startPos.z) < 3.0 && py < 5.0) {
          this.startMission(mDef, player, world, state);
        }
      }
    });

    if (this.activeMission) {
      this.missionTimer -= dt;
      if (this.missionTimer <= 0) {
        this.callbacks.onToast(`⏱️ MISSION FAILED: Time ran out on ${this.activeMission.title}!`, 'quest');
        this.activeMission = null;
        if (this.activeCheckpointBeam) this.activeCheckpointBeam.visible = false;
      } else if (this.activeMission.checkpoints.length > 0) {
        const cp = this.activeMission.checkpoints[this.missionCheckpointIndex];
        if (cp && this.activeCheckpointBeam) {
          this.activeCheckpointBeam.visible = true;
          this.activeCheckpointBeam.position.set(cp.x, cp.y, cp.z);
          this.activeCheckpointBeam.rotation.y = elapsed * 2.2;
          const dist2D = Math.hypot(px - cp.x, pz - cp.z);
          const distY = Math.abs(py - cp.y);
          const hitRadius = this.activeMission.type === 'heli_rings' ? 16.0 : 9.5;
          if (dist2D < hitRadius && (this.activeMission.type !== 'heli_rings' || distY < 18.0)) {
            this.audio.playPickupChime();
            this.missionCheckpointIndex++;
            if (this.missionCheckpointIndex >= this.activeMission.checkpoints.length) {
              this.completeActiveMission();
            } else {
              const nextCp = this.activeMission.checkpoints[this.missionCheckpointIndex];
              this.callbacks.onToast(
                `✓ Checkpoint Cleared! Next: ${nextCp.label} (${this.missionCheckpointIndex}/${this.activeMission.checkpoints.length})`,
                'quest'
              );
            }
          }
        }
      } else if (this.activeCheckpointBeam) {
        this.activeCheckpointBeam.visible = false;
      }
    }

    // 8. Wanted Level Police Chase AI (Fair GTA Vice City Pursuit & Escape Balance)
    const isIndoors = Boolean(state?.data?.currentInterior);
    if (this.wantedLevel > 0) {
      const desiredCops = Math.min(5, Math.max(1, this.wantedLevel));
      this.policeSpawnTimer -= dt;
      if (!isIndoors && this.policeUnits.length < desiredCops && this.policeSpawnTimer <= 0) {
        this.spawnPoliceUnit({ x: px, z: pz });
        this.policeSpawnTimer = 5.0;
      }

      this.sirenTimer -= dt;
      if (!isIndoors && this.sirenTimer <= 0 && this.policeUnits.length > 0) {
        this.audio.playPoliceSirenPulse();
        this.sirenTimer = 1.85;
      }

      let pinnedByCop = false;
      let nearestCopDist = Infinity;
      const flashRed = Math.floor(elapsed * 8) % 2 === 0;

      for (const cop of this.policeUnits) {
        // Flash VCPD Red/Blue Lightbar
        (cop.redLight.material as THREE.MeshBasicMaterial).color.setHex(flashRed ? 0xff1e42 : 0x330a12);
        (cop.blueLight.material as THREE.MeshBasicMaterial).color.setHex(flashRed ? 0x0a1c38 : 0x22aaff);

        if (isIndoors) continue;

        const dx = px - cop.x;
        const dz = pz - cop.z;
        const dist = Math.hypot(dx, dz);
        if (dist < nearestCopDist) nearestCopDist = dist;

        // If player gets > 175m ahead, reposition distant cop far ahead rather than right on top
        if (dist > 175) {
          const ang = Math.random() * Math.PI * 2;
          cop.x = px + Math.cos(ang) * 84;
          cop.z = pz + Math.sin(ang) * 84;
        }

        const targetYaw = Math.atan2(dx, dz);
        const yawDiff = Math.atan2(
          Math.sin(targetYaw - cop.rotationY),
          Math.cos(targetYaw - cop.rotationY)
        );
        cop.rotationY += yawDiff * Math.min(1, dt * 3.1);

        const maxCopSpeed = (12.2 + this.wantedLevel * 2.1) * (cop.isSwat ? 0.9 : 1.0);
        const targetSpeed = dist > 8.5 ? maxCopSpeed : dist > 4.2 ? maxCopSpeed * 0.42 : 0;
        cop.speed += (targetSpeed - cop.speed) * Math.min(1, dt * 3.4);

        cop.x += Math.sin(cop.rotationY) * cop.speed * dt;
        cop.z += Math.cos(cop.rotationY) * cop.speed * dt;

        const gy = player.computeGroundHeight ? player.computeGroundHeight(cop.x, cop.z, null) : 0;
        cop.group.position.set(cop.x, gy + 0.05, cop.z);
        cop.group.rotation.y = cop.rotationY;

        // Fair Arrest & Damage Check (tighter 3.6m radius, slower bust build-up)
        if (dist < 3.6 && py < 3.5) {
          if (!player.activeVehicle) {
            pinnedByCop = true;
          } else if (player.activeVehicle !== 'tank') {
            this.damagePlayer(dt * (2.5 + this.wantedLevel * 0.9));
          }
        }
        cop.shootCooldown -= dt;
        if (this.wantedLevel >= 2 && dist < 32 && py < 12 && cop.shootCooldown <= 0) {
          cop.shootCooldown = Math.max(1.3, 2.8 - this.wantedLevel * 0.25);
          this.spawnTracer(cop.x, gy + 1.5, cop.z, px, py + 1.2, pz, 0x38bdf8);
          this.damagePlayer(2 + Math.floor(this.wantedLevel * 0.7));
        }
      }

      if (pinnedByCop) {
        this.bustHoldTimer += dt;
        if (this.bustHoldTimer >= 4.5) {
          this.bustProgress = 1;
          this.triggerPlayerDown('busted');
        }
      } else {
        this.bustHoldTimer = Math.max(0, this.bustHoldTimer - dt * 2.4);
      }
      this.bustProgress = Math.min(1, this.bustHoldTimer / 4.5);

      // Wanted-Level Escape Cooldown: stay > 58m away (or lay low indoors) for 18s to lose a star
      if (isIndoors || nearestCopDist > 58) {
        this.escapeTimer += dt;
        if (this.escapeTimer >= 18.0) {
          this.escapeTimer = 0;
          this.wantedLevel = Math.max(0, this.wantedLevel - 1);
          this.wantedHeat = this.wantedLevel * 75;
          if (this.wantedLevel === 0) {
            this.clearWantedLevel();
            this.callbacks.onToast('Evaded NCPD — wanted level cleared', 'quest');
          } else {
            this.callbacks.onToast(`Police losing your trail — Wanted dropped to ${this.wantedLevel}★!`, 'info');
          }
        }
      } else {
        this.escapeTimer = Math.max(0, this.escapeTimer - dt * 1.5);
      }
    } else {
      this.bustHoldTimer = 0;
      this.bustProgress = 0;
      this.escapeTimer = 0;
    }
  }
}
