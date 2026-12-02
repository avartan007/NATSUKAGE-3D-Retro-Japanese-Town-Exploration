import {
  COLLECTIBLES,
  ELEVATED_FLYOVERS,
  ELEVATOR_BUILDINGS,
  INTERIORS,
  LANDMARKS,
  MOUNTAIN_PEAKS,
  NPCS,
  OUTFITS,
  SEATS,
  STUNT_RAMPS,
  TRAIN_STATIONS,
  WARDROBE_MIRRORS,
  WORLD_ACTIVITIES,
  WORLD_BOUNDS,
} from '../data/worldData';
import {
  ColliderBox,
  CustomRailSegment,
  ElevatorBuildingId,
  GameSaveData,
  InteractionCandidate,
  InteractionRegistryDiagnostics,
  InteriorId,
  OutfitDefinition,
  OutfitId,
  RailPieceType,
  TrainStationId,
  Vec3,
  VehicleType,
  WeaponId,
} from '../types';
import { AudioSystem } from './AudioSystem';
import {
  animateViceCharacter,
  buildViceCharacterRig,
  equipViceCharacterWeapon,
  ViceCharacterRig,
} from './ViceCharacterBuilder';

export type TrainJourneyState =
  | 'none'
  | 'boarded_stationary'
  | 'departing'
  | 'travelling'
  | 'arrived'
  | 'custom_rail_tour';

export class PlayerController {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private audio: AudioSystem;

  public position: Vec3 = { x: -44, y: 0, z: 0 };
  public rotationY = 0;
  public cameraYaw = 0;
  public cameraPitch = 0.36;
  public cameraDistance = 10.2;

  public isRunning = false;
  public isMoving = false;
  public controlsLocked = false;

  // Current Wardrobe Outfit
  public currentOutfit: OutfitDefinition = OUTFITS[0];

  // Active Seat, Vehicle & Train States
  public activeSeatId: string | null = null;
  public activeVehicle: VehicleType | null = null;
  public vehicleSpeed = 0;
  public vehicleVelY = 0;
  private stuntAirTime = 0;
  private stuntPeakHeight = 0;
  public onStuntJumpComplete?: (airTimeSec: number, peakH: number, bonusCash: number) => void;
  public carSpeedMultiplier = 1.0;
  public heliClimbInput = 0;
  public selectedRailPiece: RailPieceType = "straight";
  public autoLayRails = false;

  public carPos = { x: -16.5, z: 4.2, rotationY: Math.PI / 2 };
  public bicyclePos = { x: -41.0, z: 3.6, rotationY: 0.4 };
  public tankPos = { x: 445.0, z: 18.0, rotationY: -Math.PI / 2 };
  public helicopterPos = { x: 475.0, y: 0.0, z: -32.0, rotationY: 0.0 };
  public boatPos = { x: 740.0, z: 20.0, rotationY: 0.0 };

  // Train journey state
  public trainState: TrainJourneyState = 'none';
  public currentStationId: TrainStationId = 'st_harukawa';
  public destinationStationId: TrainStationId | null = null;
  public trainX = 36;
  public trainZ = -21.5;
  public trainSpeed = 0;
  private trainDepartTimer = 0;
  private customRailTourProgress = 0;

  // Startup registry diagnostics
  public diagnostics: InteractionRegistryDiagnostics | null = null;
  private lastTransitionTime = 0;

  public sprite: THREE.Object3D;
  public characterRig: ViceCharacterRig;
  private shadowMesh: THREE.Mesh;
  private activeWeaponId: WeaponId | null = 'fists';
  public onVehicleWheelRadio?: (delta: number) => void;

  private keysPressed: Set<string> = new Set();
  private touchMoveVector = { x: 0, z: 0 };

  private stepTimer = 0;
  private animTimer = 0;

  private isPointerDragging = false;
  private lastPointerX = 0;
  private lastPointerY = 0;

  private currentLookAtX = -44;
  private currentLookAtY = 1.45;
  private currentLookAtZ = 0;
  private moveLeadX = 0;
  private moveLeadZ = 0;

  constructor(scene: THREE.Scene, camera: THREE.PerspectiveCamera, audio: AudioSystem) {
    this.scene = scene;
    this.camera = camera;
    this.audio = audio;

    this.characterRig = this.createPlayerRig(this.currentOutfit);
    this.sprite = this.characterRig.root;
    this.scene.add(this.characterRig.root);

    this.shadowMesh = new THREE.Mesh(
      new THREE.RingGeometry(0.01, 0.62, 16),
      new THREE.MeshBasicMaterial({
        color: 0x0b0e17,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.46,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    this.shadowMesh.rotation.x = -Math.PI / 2;
    this.scene.add(this.shadowMesh);
  }

  private createPlayerRig(outfit: OutfitDefinition): ViceCharacterRig {
    const rig = buildViceCharacterRig({
      palette: outfit.palette,
      garmentStyle: outfit.garmentStyle,
      accessory: outfit.id === 'outfit_casual_retro' ? 'shades' : outfit.accessory,
      hawaiianShirt: outfit.id === 'outfit_casual_retro',
      isPlayer: true,
      scale: 1.08,
    });
    equipViceCharacterWeapon(rig, this.activeWeaponId);
    return rig;
  }

  public setWeaponVisual(weaponId: WeaponId | null): void {
    this.activeWeaponId = weaponId;
    equipViceCharacterWeapon(this.characterRig, weaponId);
  }

  public setOutfit(outfitId: OutfitId): void {
    const found = OUTFITS.find((o) => o.id === outfitId) || OUTFITS[0];
    this.currentOutfit = found;
    const wasVisible = this.characterRig.root.visible;
    this.scene.remove(this.characterRig.root);
    this.characterRig = this.createPlayerRig(found);
    this.characterRig.root.visible = wasVisible;
    this.sprite = this.characterRig.root;
    this.scene.add(this.characterRig.root);
    this.syncMeshes();
  }

  public validateInteractionRegistry(colliders: ColliderBox[]): InteractionRegistryDiagnostics {
    const seenIds = new Set<string>();
    const duplicateIds: string[] = [];
    const missingInteriorDestinations: string[] = [];
    const blockedExteriorReturns: string[] = [];

    const registerId = (id: string) => {
      if (seenIds.has(id)) {
        duplicateIds.push(id);
      } else {
        seenIds.add(id);
      }
    };

    const interiorList = Object.values(INTERIORS);
    for (const intDef of interiorList) {
      registerId(`interior_${intDef.id}`);
      if (
        !intDef.spawnPos ||
        !Number.isFinite(intDef.spawnPos.x) ||
        !Number.isFinite(intDef.spawnPos.z) ||
        !intDef.exitDoorPos
      ) {
        missingInteriorDestinations.push(intDef.id);
      }
      if (
        !intDef.exteriorReturnPos ||
        !Number.isFinite(intDef.exteriorReturnPos.x) ||
        !Number.isFinite(intDef.exteriorReturnPos.z)
      ) {
        blockedExteriorReturns.push(intDef.id);
      } else {
        for (const box of colliders) {
          if (box.interiorId) continue;
          if (
            intDef.exteriorReturnPos.x > box.minX + 0.25 &&
            intDef.exteriorReturnPos.x < box.maxX - 0.25 &&
            intDef.exteriorReturnPos.z > box.minZ + 0.25 &&
            intDef.exteriorReturnPos.z < box.maxZ - 0.25
          ) {
            blockedExteriorReturns.push(`${intDef.id}->${box.id}`);
          }
        }
      }
    }

    ELEVATOR_BUILDINGS.forEach((eb) => registerId(`elev_bldg_${eb.id}`));
    OUTFITS.forEach((o) => registerId(o.id));
    WARDROBE_MIRRORS.forEach((wm) => registerId(wm.id));
    SEATS.forEach((s) => registerId(s.id));
    WORLD_ACTIVITIES.forEach((a) => registerId(a.id));
    NPCS.forEach((n) => registerId(n.id));
    COLLECTIBLES.forEach((c) => registerId(c.id));
    TRAIN_STATIONS.forEach((st) => registerId(st.id));
    LANDMARKS.forEach((lm) => registerId(lm.id));

    const result: InteractionRegistryDiagnostics = {
      valid:
        duplicateIds.length === 0 &&
        missingInteriorDestinations.length === 0 &&
        blockedExteriorReturns.length === 0 &&
        interiorList.length >= 20 &&
        ELEVATOR_BUILDINGS.length >= 3 &&
        OUTFITS.length >= 8,
      totalEnterableBuildings: interiorList.length,
      totalElevatorBuildings: ELEVATOR_BUILDINGS.length,
      totalOutfits: OUTFITS.length,
      totalSeats: SEATS.length,
      totalActivities: WORLD_ACTIVITIES.length,
      totalNPCs: NPCS.length,
      totalCollectibles: COLLECTIBLES.length,
      totalStations: TRAIN_STATIONS.length,
      missingInteriorDestinations,
      blockedExteriorReturns,
      duplicateIds,
    };

    this.diagnostics = result;
    return result;
  }

  public syncVehiclesFromState(state: GameSaveData): void {
    this.carPos = { ...state.carState };
    this.bicyclePos = { ...state.bicycleState };
    if (state.tankState) {
      this.tankPos = { ...state.tankState };
    }
    if (state.helicopterState) {
      this.helicopterPos = {
        ...state.helicopterState,
        y: state.helicopterState.y ?? 0,
      };
    }
    if (state.boatState) {
      this.boatPos = { ...state.boatState };
    }
    this.carSpeedMultiplier = state.settings?.carSpeedMultiplier || 1.0;
    if (state.selectedOutfitId) {
      this.setOutfit(state.selectedOutfitId);
    }
  }

  public setPosition(pos: Vec3, rotY: number = 0, interiorId: InteriorId | null = null): void {
    const computedY =
      pos.y !== undefined && pos.y > 0.01 ? pos.y : this.computeGroundHeight(pos.x, pos.z, interiorId);
    this.position = { x: pos.x, y: computedY, z: pos.z };
    this.rotationY = rotY;
    this.moveLeadX = 0;
    this.moveLeadZ = 0;
    this.currentLookAtX = pos.x;
    this.currentLookAtY = computedY + 1.45;
    this.currentLookAtZ = pos.z;
    this.syncMeshes();
    this.updateCamera(1.0);
  }

  public triggerPanoramaView(): void {
    this.cameraYaw = -2.45;
    this.cameraPitch = 0.26;
    this.cameraDistance = 15.2;
    this.updateCamera(1.0);
  }

  public recoverToSafePosition(state?: any): void {
    if (this.activeSeatId) {
      this.standUp();
    }
    if (this.activeVehicle) {
      this.exitVehicle([]);
    }
    if (this.trainState !== 'none') {
      this.exitTrain();
    }
    if (state && typeof state.setCurrentInterior === 'function') {
      state.setCurrentInterior(null);
    } else if (state && state.currentInterior) {
      state.currentInterior = null;
    }
    this.position = { x: -44, y: 0, z: 0 };
    this.rotationY = 0;
    this.moveLeadX = 0;
    this.moveLeadZ = 0;
    this.syncMeshes();
    this.updateCamera(1.0);
  }

  public resetCarPosition(state?: any): void {
    this.carPos = { x: -16.5, z: 4.2, rotationY: Math.PI / 2 };
    this.vehicleSpeed = 0;
    if (this.activeVehicle === 'car') {
      this.position.x = this.carPos.x;
      this.position.z = this.carPos.z;
      this.position.y = 0;
      this.rotationY = this.carPos.rotationY;
    }
    if (state && typeof state.updateVehicleState === 'function') {
      state.updateVehicleState('car', this.carPos.x, this.carPos.z, this.carPos.rotationY);
      state.saveGame(true);
    }
  }

  public getSpeedKmh(): number {
    if (!this.activeVehicle) return 0;
    return Math.round(Math.abs(this.vehicleSpeed) * 3.6);
  }

  public enterInterior(interiorId: InteriorId, state: any): boolean {
    const def = INTERIORS[interiorId];
    if (!def) return false;
    this.lastTransitionTime = performance.now();

    if (this.activeSeatId) this.standUp();
    if (this.activeVehicle) this.exitVehicle([]);
    if (this.trainState !== 'none') return false;

    if (typeof state.setCurrentInterior === 'function') {
      state.setCurrentInterior(interiorId);
    } else if (state.data) {
      state.data.currentInterior = interiorId;
    }

    this.cameraYaw = 0;
    this.cameraPitch = 0.2;
    this.activeInteriorId = interiorId;
    this.isIndoorsCamera = !def.isRooftopOpenAir;
    this.setPosition({ ...def.spawnPos }, Math.PI, interiorId);
    return true;
  }

  public rideElevatorToFloor(
    buildingId: ElevatorBuildingId,
    targetFloorCode: string,
    state: any
  ): boolean {
    const bldg = ELEVATOR_BUILDINGS.find((b) => b.id === buildingId);
    if (!bldg) return false;
    const targetStop = bldg.floors.find(
      (f) =>
        f.floorCode.toUpperCase() === targetFloorCode.toUpperCase() ||
        f.interiorId === targetFloorCode
    );
    if (!targetStop) return false;

    if (this.activeSeatId) this.standUp();
    if (typeof state.setCurrentInterior === 'function') {
      state.setCurrentInterior(targetStop.interiorId);
    } else if (state.data) {
      state.data.currentInterior = targetStop.interiorId;
    }

    this.cameraYaw = 0;
    this.cameraPitch = 0.4;
    this.setPosition(
      {
        x: targetStop.elevatorPos.x,
        y: 0,
        z: targetStop.elevatorPos.z + 2.2,
      },
      0,
      targetStop.interiorId
    );
    return true;
  }

  public exitInterior(state: any): boolean {
    const currentInt: InteriorId | null = state.data
      ? state.data.currentInterior
      : state.currentInterior;
    if (!currentInt || !INTERIORS[currentInt]) return false;
    this.lastTransitionTime = performance.now();

    if (this.activeSeatId) this.standUp();
    const returnPos = { ...INTERIORS[currentInt].exteriorReturnPos };

    if (typeof state.setCurrentInterior === 'function') {
      state.setCurrentInterior(null);
    } else if (state.data) {
      state.data.currentInterior = null;
    }

    this.setPosition(returnPos, 0, null);
    return true;
  }

  public sitOnSeat(seatId: string): boolean {
    const seat = SEATS.find((s) => s.id === seatId);
    if (!seat) return false;
    if (this.activeVehicle || this.trainState !== 'none') return false;

    this.activeSeatId = seat.id;
    this.isMoving = false;
    this.position = { ...seat.position };
    this.rotationY = seat.facingYaw;
    animateViceCharacter(this.characterRig, this.animTimer, false, false, true, false);
    this.syncMeshes();
    this.updateCamera(1.0);
    return true;
  }

  public standUp(): boolean {
    if (!this.activeSeatId) return false;
    const seat = SEATS.find((s) => s.id === this.activeSeatId);
    this.activeSeatId = null;
    animateViceCharacter(this.characterRig, this.animTimer, false, false, false, false);
    if (seat) {
      this.position = { ...seat.dismountPos };
    }
    this.syncMeshes();
    this.updateCamera(1.0);
    return true;
  }

  public enterVehicle(type: VehicleType, state?: any): boolean {
    const currentInt = state?.data ? state.data.currentInterior : state?.currentInterior;
    if (currentInt || this.trainState !== 'none') return false;
    if (this.activeSeatId) this.standUp();

    this.activeVehicle = type;
    this.vehicleSpeed = 0;

    if (type === 'car') {
      this.position.x = this.carPos.x;
      this.position.z = this.carPos.z;
      this.position.y = this.computeGroundHeight(this.carPos.x, this.carPos.z, null);
      this.rotationY = this.carPos.rotationY;
      this.sprite.visible = false;
      this.shadowMesh.visible = false;
    } else if (type === 'bicycle') {
      this.position.x = this.bicyclePos.x;
      this.position.z = this.bicyclePos.z;
      this.position.y =
        this.computeGroundHeight(this.bicyclePos.x, this.bicyclePos.z, null) + 0.25;
      this.rotationY = this.bicyclePos.rotationY;
      this.sprite.visible = true;
      this.shadowMesh.visible = true;
      this.audio.playBicycleBell();
    } else if (type === 'tank') {
      this.position.x = this.tankPos.x;
      this.position.z = this.tankPos.z;
      this.position.y = this.computeGroundHeight(this.tankPos.x, this.tankPos.z, null);
      this.rotationY = this.tankPos.rotationY;
      this.sprite.visible = false;
      this.shadowMesh.visible = false;
    } else if (type === 'helicopter') {
      const groundH = this.computeGroundHeight(this.helicopterPos.x, this.helicopterPos.z, null);
      if (this.helicopterPos.y < groundH + 18.0) {
        this.helicopterPos.y = Math.max(groundH + 22.0, 24.0);
      }
      this.position.x = this.helicopterPos.x;
      this.position.z = this.helicopterPos.z;
      this.position.y = this.helicopterPos.y;
      this.rotationY = this.helicopterPos.rotationY;
      this.cameraPitch = Math.max(0.38, this.cameraPitch);
      this.sprite.visible = false;
      this.shadowMesh.visible = false;
    } else if (type === 'boat') {
      this.position.x = this.boatPos.x;
      this.position.z = this.boatPos.z;
      this.position.y = 0.1;
      this.rotationY = this.boatPos.rotationY;
      this.sprite.visible = false;
      this.shadowMesh.visible = false;
    }

    this.syncMeshes();
    this.updateCamera(1.0);
    return true;
  }

  public summonVehicleCheat(type: VehicleType, world?: any, state?: any): boolean {
    if (state?.data?.currentInterior) {
      this.exitInterior(state);
    }
    if (this.trainState !== 'none') {
      this.exitTrain(state);
    }
    if (this.activeSeatId) {
      this.standUp();
    }
    if (this.activeVehicle) {
      this.exitVehicle([], state);
    }

    const spawnX = this.position.x;
    const spawnZ = this.position.z;
    const spawnRot = this.rotationY;

    if (type === 'car') {
      this.carPos = { x: spawnX, z: spawnZ, rotationY: spawnRot };
      if (world?.carMeshGroup) {
        world.carMeshGroup.position.set(spawnX, 0, spawnZ);
        world.carMeshGroup.rotation.y = spawnRot;
      }
    } else if (type === 'bicycle') {
      this.bicyclePos = { x: spawnX, z: spawnZ, rotationY: spawnRot };
      if (world?.bicycleMeshGroup) {
        world.bicycleMeshGroup.position.set(spawnX, 0, spawnZ);
        world.bicycleMeshGroup.rotation.y = spawnRot;
      }
    } else if (type === 'tank') {
      this.tankPos = { x: spawnX, z: spawnZ, rotationY: spawnRot };
      if (world?.tankMeshGroup) {
        world.tankMeshGroup.position.set(spawnX, 0, spawnZ);
        world.tankMeshGroup.rotation.y = spawnRot;
      }
    } else if (type === 'helicopter') {
      const groundH = this.computeGroundHeight(spawnX, spawnZ, null);
      const liftY = Math.max(groundH + 22.0, 24.0);
      this.helicopterPos = { x: spawnX, y: liftY, z: spawnZ, rotationY: spawnRot };
      if (world?.helicopterMeshGroup) {
        world.helicopterMeshGroup.position.set(spawnX, liftY, spawnZ);
        world.helicopterMeshGroup.rotation.y = spawnRot;
      }
    } else if (type === 'boat') {
      this.boatPos = { x: spawnX, z: spawnZ, rotationY: spawnRot };
      if (world?.boatMeshGroup) {
        world.boatMeshGroup.position.set(spawnX, 0.08, spawnZ);
        world.boatMeshGroup.rotation.y = spawnRot;
      }
    }

    if (state && typeof state.updateVehicleState === 'function') {
      state.updateVehicleState(
        type,
        spawnX,
        spawnZ,
        spawnRot,
        type === 'helicopter' ? this.helicopterPos.y : 0
      );
    }

    this.audio.playCheatActivated();
    return this.enterVehicle(type, state);
  }

  public fireTankCannon(
    world: any
  ): { id: string; label: string; remainingSeconds: number } | null {
    if (!world || typeof world.igniteBuildingFire !== 'function') return null;
    this.audio.playTankCannonBoom();
    const baseRot = this.activeVehicle === 'tank' ? this.tankPos.rotationY : this.rotationY;
    const baseX = this.activeVehicle === 'tank' ? this.tankPos.x : this.position.x;
    const baseZ = this.activeVehicle === 'tank' ? this.tankPos.z : this.position.z;
    const aimX = baseX + Math.sin(baseRot) * 14.0;
    const aimZ = baseZ + Math.cos(baseRot) * 14.0;
    return world.igniteBuildingFire(aimX, aimZ, 95);
  }

  public adjustHelicopterAltitude(deltaY: number, world?: any, state?: any): number {
    if (this.activeVehicle !== "helicopter") {
      this.summonVehicleCheat("helicopter", world, state);
    }
    const groundH = this.computeGroundHeight(this.helicopterPos.x, this.helicopterPos.z, null);
    this.helicopterPos.y = Math.max(
      groundH,
      Math.min(340.0, this.helicopterPos.y + deltaY)
    );
    this.position.y = this.helicopterPos.y;
    if (world?.helicopterMeshGroup) {
      world.helicopterMeshGroup.position.set(
        this.helicopterPos.x,
        this.helicopterPos.y,
        this.helicopterPos.z
      );
    }
    this.syncMeshes();
    this.updateCamera(1.0);
    return this.helicopterPos.y;
  }

  public computeNextRailTransform(
    existing: CustomRailSegment[],
    pieceType: RailPieceType = this.selectedRailPiece
  ): { x: number; y: number; z: number; rotationY: number; pieceType: RailPieceType } {
    let spawnX = this.position.x + Math.sin(this.rotationY) * 3.2;
    let spawnZ = this.position.z + Math.cos(this.rotationY) * 3.2;
    let spawnRot = this.rotationY;
    let spawnY = this.computeGroundHeight(spawnX, spawnZ, null);

    if (pieceType === "curve_left") {
      spawnRot += Math.PI / 6;
    } else if (pieceType === "curve_right") {
      spawnRot -= Math.PI / 6;
    }

    if (existing.length > 0) {
      const last = existing[existing.length - 1];
      const distToLast = Math.hypot(this.position.x - last.x, this.position.z - last.z);
      if (distToLast < 14.0) {
        let nextRot = last.rotationY;
        if (pieceType === "curve_left") nextRot += Math.PI / 6;
        else if (pieceType === "curve_right") nextRot -= Math.PI / 6;
        spawnRot = nextRot;
        spawnX = last.x + Math.sin(nextRot) * 3.95;
        spawnZ = last.z + Math.cos(nextRot) * 3.95;
        const groundAtNext = this.computeGroundHeight(spawnX, spawnZ, null);
        if (pieceType === "ramp_up") {
          spawnY = Math.max(groundAtNext, last.y + 2.4);
        } else if (pieceType === "slope_down") {
          spawnY = Math.max(groundAtNext, last.y - 2.4);
        } else {
          spawnY = Math.max(groundAtNext, last.y);
        }
      } else if (pieceType === "ramp_up") {
        spawnY += 2.4;
      }
    } else if (pieceType === "ramp_up") {
      spawnY += 2.4;
    }

    return {
      x: Math.round(spawnX * 10) / 10,
      y: Math.round(spawnY * 10) / 10,
      z: Math.round(spawnZ * 10) / 10,
      rotationY: spawnRot,
      pieceType,
    };
  }

  public placeCustomRailSegment(
    world: any,
    state: any,
    overridePiece?: RailPieceType
  ): CustomRailSegment {
    const existing: CustomRailSegment[] = state?.data?.customRails || [];
    const piece = overridePiece || this.selectedRailPiece;
    const next = this.computeNextRailTransform(existing, piece);

    const seg: CustomRailSegment = {
      id: `rail_${Date.now()}_${existing.length}`,
      x: next.x,
      y: next.y,
      z: next.z,
      rotationY: next.rotationY,
      pieceType: next.pieceType,
    };

    if (state && typeof state.addCustomRailSegment === "function") {
      state.addCustomRailSegment(seg);
    }
    if (world && typeof world.addCustomRailMesh === "function") {
      world.addCustomRailMesh(seg);
    }
    this.audio.playRailPlaceClank();
    return seg;
  }

  public rideCustomRailway(state: any): boolean {
    const rails: CustomRailSegment[] = state?.data?.customRails || [];
    if (rails.length === 0) return false;

    if (this.activeSeatId) this.standUp();
    if (this.activeVehicle) this.exitVehicle([], state);
    if (state?.data?.currentInterior && typeof state.setCurrentInterior === 'function') {
      state.setCurrentInterior(null);
    }

    this.trainState = 'custom_rail_tour';
    this.customRailTourProgress = 0;
    const first = rails[0];
    this.trainX = first.x;
    this.trainZ = first.z;
    this.position = { x: first.x, y: first.y + 0.68, z: first.z };
    this.rotationY = first.rotationY;
    this.audio.playStationAnnouncement();
    this.syncMeshes();
    this.updateCamera(1.0);
    return true;
  }

  public exitVehicle(colliders: ColliderBox[], state?: any): boolean {
    if (!this.activeVehicle) return false;
    const prevType = this.activeVehicle;
    const vPos =
      prevType === 'car'
        ? this.carPos
        : prevType === 'bicycle'
          ? this.bicyclePos
          : prevType === 'tank'
            ? this.tankPos
            : prevType === 'helicopter'
              ? this.helicopterPos
              : this.boatPos;

    this.activeVehicle = null;
    this.vehicleSpeed = 0;
    this.sprite.visible = true;
    this.shadowMesh.visible = true;

    const sideOffsetX = Math.cos(vPos.rotationY) * 2.4;
    const sideOffsetZ = -Math.sin(vPos.rotationY) * 2.4;
    const safePos = this.resolveCollisions(
      vPos.x + sideOffsetX,
      vPos.z + sideOffsetZ,
      colliders,
      null,
      0.65
    );
    this.position.x = safePos.x;
    this.position.z = safePos.z;
    this.position.y = this.computeGroundHeight(safePos.x, safePos.z, null);

    if (prevType === 'helicopter') {
      this.helicopterPos.y = this.position.y;
    }

    if (state && typeof state.updateVehicleState === 'function') {
      state.updateVehicleState(prevType, vPos.x, vPos.z, vPos.rotationY, 0);
      state.saveGame(true);
    }

    this.syncMeshes();
    this.updateCamera(1.0);
    return true;
  }

  public boardTrain(stationId: TrainStationId, state?: any): boolean {
    const st = TRAIN_STATIONS.find((s) => s.id === stationId);
    if (!st) return false;
    if (this.activeSeatId) this.standUp();
    if (this.activeVehicle) this.exitVehicle([], state);
    if (state && typeof state.setCurrentInterior === 'function' && state.data?.currentInterior) {
      state.setCurrentInterior(null);
    }

    this.currentStationId = st.id;
    this.destinationStationId = null;
    this.trainState = 'boarded_stationary';
    this.trainX = st.trackX;
    this.trainZ = st.trackZ;
    this.trainSpeed = 0;

    this.position = { x: this.trainX - 4.0, y: 0.68, z: this.trainZ };
    animateViceCharacter(this.characterRig, this.animTimer, false, false, true, false);
    this.syncMeshes();
    this.updateCamera(1.0);
    return true;
  }

  public departTrainTo(destStationId: TrainStationId): boolean {
    if (this.trainState === 'none') return false;
    const dest = TRAIN_STATIONS.find((s) => s.id === destStationId);
    if (!dest || dest.id === this.currentStationId) return false;

    this.destinationStationId = dest.id;
    this.trainState = 'departing';
    this.trainDepartTimer = 0.9;
    this.trainSpeed = 0;
    this.audio.playStationAnnouncement();
    return true;
  }

  public exitTrain(state?: any): boolean {
    if (this.trainState === 'none') return false;
    const wasCustomTour = this.trainState === 'custom_rail_tour';
    const st = TRAIN_STATIONS.find((s) => s.id === this.currentStationId) || TRAIN_STATIONS[0];
    this.trainState = 'none';
    this.destinationStationId = null;
    this.trainSpeed = 0;
    animateViceCharacter(this.characterRig, this.animTimer, false, false, false, false);

    if (wasCustomTour) {
      this.position = {
        x: this.trainX + 2.2,
        y: this.computeGroundHeight(this.trainX + 2.2, this.trainZ, null),
        z: this.trainZ,
      };
    } else {
      this.position = { ...st.platformPos };
    }
    if (state && typeof state.updatePlayerTransform === 'function') {
      state.updatePlayerTransform(this.position, this.rotationY);
      state.saveGame(true);
    }
    this.syncMeshes();
    this.updateCamera(1.0);
    return true;
  }

  public handleKeyDown(code: string, shiftKey: boolean): void {
    this.keysPressed.add(code);
    if (shiftKey || code === 'ShiftLeft' || code === 'ShiftRight') {
      this.isRunning = true;
    }
  }

  public handleKeyUp(code: string, shiftKey: boolean): void {
    this.keysPressed.delete(code);
    if (!shiftKey && !this.keysPressed.has('ShiftLeft') && !this.keysPressed.has('ShiftRight')) {
      this.isRunning = false;
    }
  }

  public clearKeys(): void {
    this.keysPressed.clear();
    this.touchMoveVector = { x: 0, z: 0 };
    this.isRunning = false;
    this.isMoving = false;
  }

  public setTouchMove(dx: number, dz: number, run: boolean = false): void {
    this.touchMoveVector = { x: dx, z: dz };
    this.isRunning = run;
  }

  public attachPointerOrbit(canvas: HTMLElement): () => void {
    const onDown = (e: MouseEvent) => {
      if (e.button !== 0) return;
      this.isPointerDragging = true;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
    };
    const onMove = (e: MouseEvent) => {
      if (!this.isPointerDragging) return;
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      this.cameraYaw -= dx * 0.0065;
      this.cameraPitch = Math.max(0.16, Math.min(0.82, this.cameraPitch + dy * 0.0045));
    };
    const onUp = () => {
      this.isPointerDragging = false;
    };
    const onWheel = (e: WheelEvent) => {
      if (this.activeVehicle && this.onVehicleWheelRadio && Math.abs(e.deltaY) > 4) {
        this.onVehicleWheelRadio(e.deltaY > 0 ? 1 : -1);
        return;
      }
      this.cameraDistance = Math.max(6.2, Math.min(26.0, this.cameraDistance + e.deltaY * 0.008));
    };

    canvas.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    canvas.addEventListener('wheel', onWheel, { passive: true });

    return () => {
      canvas.removeEventListener('mousedown', onDown);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      canvas.removeEventListener('wheel', onWheel);
    };
  }

  public computeGroundHeight(x: number, z: number, interiorId: InteriorId | null = null): number {
    if (interiorId) return 0.0;

    let bestY = 0.0;

    // 0a. Drivable Elevated Highway Flyovers (Overpasses)
    for (const fly of ELEVATED_FLYOVERS) {
      if (x >= fly.minX && x <= fly.maxX && Math.abs(z - fly.z) <= fly.width * 0.54) {
        let flyH = fly.deckHeight;
        if (x < fly.minX + fly.rampLength) {
          flyH = ((x - fly.minX) / fly.rampLength) * fly.deckHeight;
        } else if (x > fly.maxX - fly.rampLength) {
          flyH = ((fly.maxX - x) / fly.rampLength) * fly.deckHeight;
        }
        bestY = Math.max(bestY, Math.max(0, flyH));
      }
    }

    // 0b. Playable GTA Vice City Stunt Ramps
    for (const ramp of STUNT_RAMPS) {
      const dx = x - ramp.x;
      const dz = z - ramp.z;
      const sinY = Math.sin(ramp.yaw);
      const cosY = Math.cos(ramp.yaw);
      const localFwd = dx * sinY + dz * cosY;
      const localSide = dx * cosY - dz * sinY;
      if (Math.abs(localSide) <= ramp.width * 0.56 && Math.abs(localFwd) <= ramp.length * 0.52) {
        const t = Math.max(0, Math.min(1, (localFwd + ramp.length * 0.5) / ramp.length));
        bestY = Math.max(bestY, t * ramp.height);
      }
    }

    // 1. Check all solid 3D climbable mountains (Mount Fuji + all 11 scenic mountain peaks)
    let maxMtnHeight = 0.0;
    for (const mp of MOUNTAIN_PEAKS) {
      const dist = Math.hypot(x - mp.x, z - mp.z);
      if (dist < mp.baseRadius) {
        if (dist <= mp.topRadius) {
          maxMtnHeight = Math.max(maxMtnHeight, mp.height);
        } else {
          const t = 1.0 - (dist - mp.topRadius) / (mp.baseRadius - mp.topRadius);
          maxMtnHeight = Math.max(maxMtnHeight, t * mp.height);
        }
      }
    }
    if (maxMtnHeight > 0.05) {
      return Math.max(bestY, maxMtnHeight);
    }
    if (bestY > 0.05) {
      return bestY;
    }

    // 2. Takamiyama Hilltop Viewpoint ramp & plateau
    if (x >= -155 && x <= -55 && z <= -36 && z >= -130) {
      if (z <= -82) {
        return 14.0;
      }
      const t = (-z - 36) / 46;
      return Math.max(0, Math.min(14.0, t * 14.0));
    }
    for (const st of TRAIN_STATIONS) {
      if (Math.abs(x - st.trackX) <= 7.5 && z >= -20.2 && z <= -16.4) {
        return 0.55;
      }
    }
    if (
      x >= 62.0 &&
      x <= 92.0 &&
      ((z >= -35.2 && z <= -28.8) || (z >= -3.1 && z <= 3.1) || (z >= 32.8 && z <= 39.2))
    ) {
      return 0.32;
    }
    if (x >= -175 && x <= 56 && ((z >= -6.4 && z <= -3.85) || (z >= 3.85 && z <= 6.4))) {
      return 0.08;
    }
    return 0.0;
  }

  public resolveCollisions(
    nextX: number,
    nextZ: number,
    colliders: ColliderBox[],
    interiorId: InteriorId | null = null,
    radius: number = 0.65,
    ignoreWaterColliders: boolean = false
  ): { x: number; z: number } {
    if (interiorId && INTERIORS[interiorId]) {
      const def = INTERIORS[interiorId];
      const minX = def.roomCenter.x - def.roomSize.width / 2 + radius;
      const maxX = def.roomCenter.x + def.roomSize.width / 2 - radius;
      const minZ = def.roomCenter.z - def.roomSize.depth / 2 + radius;
      const maxZ = def.roomCenter.z + def.roomSize.depth / 2 - radius;
      return {
        x: Math.max(minX, Math.min(maxX, nextX)),
        z: Math.max(minZ, Math.min(maxZ, nextZ)),
      };
    }

    let rx = Math.max(WORLD_BOUNDS.minX, Math.min(WORLD_BOUNDS.maxX, nextX));
    let rz = Math.max(WORLD_BOUNDS.minZ, Math.min(WORLD_BOUNDS.maxZ, nextZ));

    for (const box of colliders) {
      if (box.interiorId) continue;
      if (ignoreWaterColliders && box.id.startsWith('col_river_')) continue;

      const closestX = Math.max(box.minX, Math.min(rx, box.maxX));
      const closestZ = Math.max(box.minZ, Math.min(rz, box.maxZ));
      const dx = rx - closestX;
      const dz = rz - closestZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < radius * radius) {
        const dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          const overlap = radius - dist;
          rx += (dx / dist) * overlap;
          rz += (dz / dist) * overlap;
        } else {
          const leftPen = Math.abs(rx - box.minX);
          const rightPen = Math.abs(rx - box.maxX);
          const topPen = Math.abs(rz - box.minZ);
          const botPen = Math.abs(rz - box.maxZ);
          const minPen = Math.min(leftPen, rightPen, topPen, botPen);
          if (minPen === leftPen) rx = box.minX - radius;
          else if (minPen === rightPen) rx = box.maxX + radius;
          else if (minPen === topPen) rz = box.minZ - radius;
          else rz = box.maxZ + radius;
        }
      }
    }

    return {
      x: Math.max(WORLD_BOUNDS.minX, Math.min(WORLD_BOUNDS.maxX, rx)),
      z: Math.max(WORLD_BOUNDS.minZ, Math.min(WORLD_BOUNDS.maxZ, rz)),
    };
  }

  public update(
    dt: number,
    colliders: ColliderBox[],
    _foregroundOccluders?: THREE.Object3D[],
    state?: GameSaveData,
    world?: {
      carMeshGroup?: THREE.Group | null;
      carWheelMeshes?: THREE.Mesh[];
      bicycleMeshGroup?: THREE.Group | null;
      tankMeshGroup?: THREE.Group | null;
      helicopterMeshGroup?: THREE.Group | null;
      boatMeshGroup?: THREE.Group | null;
      commuterTrainGroup?: THREE.Group | null;
    },
    onTrainArrival?: (stationId: TrainStationId) => void
  ): void {
    const currentInterior = state ? state.currentInterior : null;
    this.activeInteriorId = currentInterior;
    this.isIndoorsCamera = Boolean(currentInterior && INTERIORS[currentInterior] && !INTERIORS[currentInterior].isRooftopOpenAir);
    this.carSpeedMultiplier = state?.settings?.carSpeedMultiplier || 1.0;

    if (
      !Number.isFinite(this.position.x) ||
      !Number.isFinite(this.position.z) ||
      this.position.y < -5
    ) {
      this.recoverToSafePosition();
      return;
    }

    if (this.activeVehicle !== 'helicopter') {
      if (this.keysPressed.has('KeyQ') || this.keysPressed.has('BracketLeft')) {
        this.cameraYaw += dt * 1.8;
      }
      if (this.keysPressed.has('KeyR') || this.keysPressed.has('BracketRight')) {
        this.cameraYaw -= dt * 1.8;
      }
    }

    if (this.trainState !== 'none') {
      this.updateTrainJourney(
        dt,
        world?.commuterTrainGroup,
        onTrainArrival,
        state?.customRails || []
      );
      this.syncMeshes();
      this.updateCamera(Math.min(1, dt * 8.5));
      return;
    }

    if (this.activeSeatId) {
      this.isMoving = false;
      this.syncMeshes();
      this.updateCamera(Math.min(1, dt * 8.5));
      return;
    }

    if (this.activeVehicle) {
      this.updateVehicleControl(dt, colliders, world);
      this.syncMeshes();
      this.updateCamera(Math.min(1, dt * 9.5));
      return;
    }

    let inputX = this.touchMoveVector.x;
    let inputZ = this.touchMoveVector.z;

    if (!this.controlsLocked) {
      if (this.keysPressed.has('KeyW') || this.keysPressed.has('ArrowUp')) inputZ -= 1;
      if (this.keysPressed.has('KeyS') || this.keysPressed.has('ArrowDown')) inputZ += 1;
      if (this.keysPressed.has('KeyA') || this.keysPressed.has('ArrowLeft')) inputX -= 1;
      if (this.keysPressed.has('KeyD') || this.keysPressed.has('ArrowRight')) inputX += 1;
    } else {
      inputX = 0;
      inputZ = 0;
    }

    const len = Math.hypot(inputX, inputZ);
    const isHoldingGun = Boolean(this.activeWeaponId && this.activeWeaponId !== 'fists');
    this.animTimer += dt;
    if (len > 0.01) {
      inputX /= len;
      inputZ /= len;
      this.isMoving = true;

      const sinY = Math.sin(this.cameraYaw);
      const cosY = Math.cos(this.cameraYaw);
      const worldDirX = inputX * cosY + inputZ * sinY;
      const worldDirZ = -inputX * sinY + inputZ * cosY;

      const speed = this.isRunning ? 10.6 : 6.4;
      const candidateX = this.position.x + worldDirX * speed * dt;
      const candidateZ = this.position.z + worldDirZ * speed * dt;

      const resolved = this.resolveCollisions(
        candidateX,
        candidateZ,
        colliders,
        currentInterior,
        0.65
      );
      this.position.x = resolved.x;
      this.position.z = resolved.z;
      this.rotationY = Math.atan2(worldDirX, worldDirZ);

      const leadDist = this.isRunning ? 1.45 : 0.95;
      this.moveLeadX += (worldDirX * leadDist - this.moveLeadX) * Math.min(1, dt * 6);
      this.moveLeadZ += (worldDirZ * leadDist - this.moveLeadZ) * Math.min(1, dt * 6);

      this.stepTimer += dt * (this.isRunning ? 1.55 : 1.0);
      if (this.stepTimer >= 0.36) {
        this.stepTimer = 0;
        this.audio.playFootstep(this.isRunning);
      }

      animateViceCharacter(this.characterRig, this.animTimer, true, this.isRunning, false, isHoldingGun);
    } else {
      this.isMoving = false;
      this.moveLeadX += (0 - this.moveLeadX) * Math.min(1, dt * 5);
      this.moveLeadZ += (0 - this.moveLeadZ) * Math.min(1, dt * 5);
      animateViceCharacter(this.characterRig, this.animTimer, false, false, false, isHoldingGun);
    }

    const targetY = this.computeGroundHeight(this.position.x, this.position.z, currentInterior);
    this.position.y += (targetY - this.position.y) * Math.min(1, dt * 14);

    this.syncMeshes();
    this.updateCamera(Math.min(1, dt * 9.5));
  }

  private updateVehicleControl(
    dt: number,
    colliders: ColliderBox[],
    world?: {
      carMeshGroup?: THREE.Group | null;
      carWheelMeshes?: THREE.Mesh[];
      bicycleMeshGroup?: THREE.Group | null;
      tankMeshGroup?: THREE.Group | null;
      helicopterMeshGroup?: THREE.Group | null;
      boatMeshGroup?: THREE.Group | null;
    }
  ): void {
    const vType = this.activeVehicle;
    if (!vType) return;

    // Special 3D flight control for Helicopter
    if (vType === 'helicopter') {
      let throttle = 0;
      let steer = 0;
      let climb = 0;
      if (!this.controlsLocked) {
        if (this.keysPressed.has('KeyW') || this.keysPressed.has('ArrowUp')) throttle += 1;
        if (this.keysPressed.has('KeyS') || this.keysPressed.has('ArrowDown')) throttle -= 1;
        if (this.keysPressed.has('KeyA') || this.keysPressed.has('ArrowLeft')) steer += 1;
        if (this.keysPressed.has('KeyD') || this.keysPressed.has('ArrowRight')) steer -= 1;
        if (
          this.keysPressed.has('Space') ||
          this.keysPressed.has('KeyR') ||
          this.keysPressed.has('PageUp')
        ) {
          climb += 1;
        }
        if (
          this.keysPressed.has('ShiftLeft') ||
          this.keysPressed.has('ShiftRight') ||
          this.keysPressed.has('KeyQ') ||
          this.keysPressed.has('KeyC') ||
          this.keysPressed.has('PageDown')
        ) {
          climb -= 1;
        }
        if (this.heliClimbInput !== 0) {
          climb = this.heliClimbInput;
        }
        if (this.touchMoveVector.z < -0.1) throttle = 1;
        else if (this.touchMoveVector.z > 0.1) throttle = -1;
        if (this.touchMoveVector.x < -0.1) steer = 1;
        else if (this.touchMoveVector.x > 0.1) steer = -1;
      }

      const maxHeliSpeed = 38.0;
      if (throttle !== 0) {
        this.vehicleSpeed += throttle * 26.0 * dt;
        this.vehicleSpeed = Math.max(-18.0, Math.min(maxHeliSpeed, this.vehicleSpeed));
      } else {
        this.vehicleSpeed *= Math.max(0, 1 - 3.5 * dt);
      }

      this.helicopterPos.rotationY += steer * 1.9 * dt;
      const forwardX = Math.sin(this.helicopterPos.rotationY);
      const forwardZ = Math.cos(this.helicopterPos.rotationY);
      const nextX = Math.max(
        WORLD_BOUNDS.minX,
        Math.min(WORLD_BOUNDS.maxX, this.helicopterPos.x + forwardX * this.vehicleSpeed * dt)
      );
      const nextZ = Math.max(
        WORLD_BOUNDS.minZ,
        Math.min(WORLD_BOUNDS.maxZ, this.helicopterPos.z + forwardZ * this.vehicleSpeed * dt)
      );
      const groundH = this.computeGroundHeight(nextX, nextZ, null);
      this.helicopterPos.x = nextX;
      this.helicopterPos.z = nextZ;
      this.helicopterPos.y = Math.max(
        groundH,
        Math.min(340.0, this.helicopterPos.y + climb * 38.0 * dt)
      );

      this.position.x = this.helicopterPos.x;
      this.position.y = this.helicopterPos.y;
      this.position.z = this.helicopterPos.z;
      this.rotationY = this.helicopterPos.rotationY;

      if (!this.isPointerDragging) {
        const desiredCamYaw = this.helicopterPos.rotationY + Math.PI;
        const diff = Math.atan2(
          Math.sin(desiredCamYaw - this.cameraYaw),
          Math.cos(desiredCamYaw - this.cameraYaw)
        );
        this.cameraYaw += diff * Math.min(1, dt * 3.0);
      }

      if (world?.helicopterMeshGroup) {
        world.helicopterMeshGroup.position.set(
          this.helicopterPos.x,
          this.helicopterPos.y,
          this.helicopterPos.z
        );
        world.helicopterMeshGroup.rotation.y = this.helicopterPos.rotationY;
      }
      return;
    }

    const mult = vType === 'car' || vType === 'tank' ? this.carSpeedMultiplier : 1.0;
    const maxForwardSpeed =
      vType === 'car'
        ? 22.0 * mult
        : vType === 'tank'
          ? 29.0 * Math.sqrt(mult)
          : vType === 'boat'
            ? 27.5
            : 11.5;
    const maxReverseSpeed =
      vType === 'car' ? -8.5 * mult : vType === 'tank' ? -12.5 : vType === 'boat' ? -9.0 : -4.0;
    const accelRate =
      vType === 'car'
        ? 21.0 * Math.sqrt(mult)
        : vType === 'tank'
          ? 24.0
          : vType === 'boat'
            ? 20.0
            : 12.0;
    const brakeRate = vType === 'car' ? 30.0 : vType === 'tank' ? 24.0 : 18.0;
    const dragRate = vType === 'boat' ? 3.5 : 5.0;
    const baseSteerRate = vType === 'tank' ? 2.15 : vType === 'car' ? 2.25 : 2.55;

    let throttle = 0;
    let steer = 0;
    let handbrake = false;
    if (!this.controlsLocked) {
      if (this.keysPressed.has('KeyW') || this.keysPressed.has('ArrowUp')) throttle += 1;
      if (this.keysPressed.has('KeyS') || this.keysPressed.has('ArrowDown')) throttle -= 1;
      if (this.keysPressed.has('KeyA') || this.keysPressed.has('ArrowLeft')) steer += 1;
      if (this.keysPressed.has('KeyD') || this.keysPressed.has('ArrowRight')) steer -= 1;
      if (this.keysPressed.has('Space')) handbrake = true;
      if (this.touchMoveVector.z < -0.1) throttle = 1;
      else if (this.touchMoveVector.z > 0.1) throttle = -1;
      if (this.touchMoveVector.x < -0.1) steer = 1;
      else if (this.touchMoveVector.x > 0.1) steer = -1;
    }

    if (handbrake) {
      const sign = Math.sign(this.vehicleSpeed);
      this.vehicleSpeed -= sign * brakeRate * 1.45 * dt;
      if (Math.abs(this.vehicleSpeed) < 0.3) this.vehicleSpeed = 0;
    } else if (throttle > 0) {
      const rate = this.vehicleSpeed < 0 ? brakeRate : accelRate;
      this.vehicleSpeed = Math.min(maxForwardSpeed, this.vehicleSpeed + rate * dt);
    } else if (throttle < 0) {
      const rate = this.vehicleSpeed > 0 ? brakeRate : accelRate * 0.75;
      this.vehicleSpeed = Math.max(maxReverseSpeed, this.vehicleSpeed - rate * dt);
    } else {
      const sign = Math.sign(this.vehicleSpeed);
      this.vehicleSpeed -= sign * dragRate * dt;
      if (Math.abs(this.vehicleSpeed) < 0.15) this.vehicleSpeed = 0;
    }

    const vState =
      vType === 'car'
        ? this.carPos
        : vType === 'tank'
          ? this.tankPos
          : vType === 'boat'
            ? this.boatPos
            : this.bicyclePos;

    // Tank can pivot-turn in place; wheeled vehicles turn proportional to speed
    const speedRatio =
      vType === 'tank' ? 1.0 : Math.min(1, Math.abs(this.vehicleSpeed) / 2.2);
    if (speedRatio > 0.04 && Math.abs(steer) > 0.01) {
      const dirMult = this.vehicleSpeed >= 0 || vType === 'tank' ? 1 : -1;
      vState.rotationY += steer * baseSteerRate * speedRatio * dirMult * dt;
    }

    const forwardX = Math.sin(vState.rotationY);
    const forwardZ = Math.cos(vState.rotationY);
    const candX = vState.x + forwardX * this.vehicleSpeed * dt;
    const candZ = vState.z + forwardZ * this.vehicleSpeed * dt;

    const colRadius =
      vType === 'tank' ? 1.65 : vType === 'car' || vType === 'boat' ? 1.35 : 0.75;
    const resolved = this.resolveCollisions(
      candX,
      candZ,
      colliders,
      null,
      colRadius,
      vType === 'boat'
    );

    if (
      Math.hypot(resolved.x - candX, resolved.z - candZ) > 0.04 &&
      Math.abs(this.vehicleSpeed) > 3.5
    ) {
      this.vehicleSpeed *= 0.45;
    }

    const prevGroundH = vType === 'boat' ? 0.08 : this.computeGroundHeight(vState.x, vState.z, null);
    vState.x = resolved.x;
    vState.z = resolved.z;

    this.position.x = vState.x;
    this.position.z = vState.z;
    const bikeOff = vType === 'bicycle' ? 0.25 : 0;
    const targetGroundH =
      vType === 'boat' ? 0.08 : this.computeGroundHeight(vState.x, vState.z, null) + bikeOff;

    if (vType !== 'boat') {
      const climbedRamp = targetGroundH - (prevGroundH + bikeOff) > 0.08;
      if (climbedRamp && Math.abs(this.vehicleSpeed) > 9.5) {
        this.vehicleVelY = Math.max(this.vehicleVelY, Math.min(14.5, Math.abs(this.vehicleSpeed) * 0.42));
      }
      if (this.position.y > targetGroundH + 0.08 || this.vehicleVelY > 0.1) {
        this.vehicleVelY -= 21.5 * dt;
        this.position.y += this.vehicleVelY * dt;
        this.stuntAirTime += dt;
        this.stuntPeakHeight = Math.max(this.stuntPeakHeight, this.position.y - targetGroundH);
        if (this.position.y <= targetGroundH) {
          this.position.y = targetGroundH;
          if (this.stuntAirTime >= 0.45 && this.stuntPeakHeight >= 1.6 && this.onStuntJumpComplete) {
            const bonus = Math.round(250 + this.stuntAirTime * 400 + this.stuntPeakHeight * 80);
            this.onStuntJumpComplete(this.stuntAirTime, this.stuntPeakHeight, bonus);
          }
          this.vehicleVelY = 0;
          this.stuntAirTime = 0;
          this.stuntPeakHeight = 0;
        }
      } else {
        this.position.y = targetGroundH;
        this.vehicleVelY = 0;
      }
    } else {
      this.position.y = 0.08;
    }
    this.rotationY = vState.rotationY;

    if (Math.abs(this.vehicleSpeed) > 0.8 && !this.isPointerDragging) {
      const desiredCamYaw = vState.rotationY + Math.PI;
      const diff = Math.atan2(
        Math.sin(desiredCamYaw - this.cameraYaw),
        Math.cos(desiredCamYaw - this.cameraYaw)
      );
      this.cameraYaw += diff * Math.min(1, dt * 3.2);
    }

    this.moveLeadX = forwardX * (this.vehicleSpeed * 0.14);
    this.moveLeadZ = forwardZ * (this.vehicleSpeed * 0.14);

    if (vType === 'car' && world?.carMeshGroup) {
      world.carMeshGroup.position.set(vState.x, this.position.y, vState.z);
      world.carMeshGroup.rotation.y = vState.rotationY;
      // Tactile suspension roll when steering & nose pitch when jumping or braking
      const targetRoll = -steer * Math.min(1, Math.abs(this.vehicleSpeed) / 14) * 0.085;
      const targetPitch = this.vehicleVelY !== 0 ? -Math.max(-0.26, Math.min(0.28, this.vehicleVelY * 0.022)) : (handbrake ? 0.055 : 0);
      world.carMeshGroup.rotation.z += (targetRoll - world.carMeshGroup.rotation.z) * Math.min(1, dt * 8);
      world.carMeshGroup.rotation.x += (targetPitch - world.carMeshGroup.rotation.x) * Math.min(1, dt * 8);
      if (world.carWheelMeshes) {
        world.carWheelMeshes.forEach((w) => {
          w.rotation.x += this.vehicleSpeed * dt * 2.2;
        });
      }
    } else if (vType === 'bicycle' && world?.bicycleMeshGroup) {
      world.bicycleMeshGroup.position.set(vState.x, this.position.y - 0.25, vState.z);
      world.bicycleMeshGroup.rotation.y = vState.rotationY - Math.PI / 2;
    } else if (vType === 'tank' && world?.tankMeshGroup) {
      world.tankMeshGroup.position.set(vState.x, this.position.y, vState.z);
      world.tankMeshGroup.rotation.y = vState.rotationY;
    } else if (vType === 'boat' && world?.boatMeshGroup) {
      world.boatMeshGroup.position.set(vState.x, this.position.y, vState.z);
      world.boatMeshGroup.rotation.y = vState.rotationY;
    }
  }

  private updateTrainJourney(
    dt: number,
    commuterTrainGroup?: THREE.Group | null,
    onTrainArrival?: (stationId: TrainStationId) => void,
    customRails: CustomRailSegment[] = []
  ): void {
    if (this.trainState === 'custom_rail_tour') {
      if (customRails.length === 0) {
        this.exitTrain();
        return;
      }
      this.customRailTourProgress += dt * 3.5;
      const idx = Math.floor(this.customRailTourProgress) % customRails.length;
      const nextIdx = (idx + 1) % customRails.length;
      const frac = this.customRailTourProgress - Math.floor(this.customRailTourProgress);
      const cur = customRails[idx];
      const nxt = customRails[nextIdx];
      this.trainX = cur.x + (nxt.x - cur.x) * frac;
      this.trainZ = cur.z + (nxt.z - cur.z) * frac;
      this.position.x = this.trainX;
      this.position.y = cur.y + 0.68;
      this.position.z = this.trainZ;
      if (commuterTrainGroup) {
        commuterTrainGroup.position.set(this.trainX, cur.y + 0.22, this.trainZ);
      }
      return;
    }

    if (this.trainState === 'departing') {
      this.trainDepartTimer -= dt;
      if (this.trainDepartTimer <= 0) {
        this.trainState = 'travelling';
      }
    } else if (this.trainState === 'travelling' && this.destinationStationId) {
      const dest = TRAIN_STATIONS.find((s) => s.id === this.destinationStationId);
      if (dest) {
        const diffX = dest.trackX - this.trainX;
        const dist = Math.abs(diffX);
        const dir = Math.sign(diffX);
        const targetSpeed = Math.min(48.0, Math.max(6.5, dist * 1.45));
        this.trainSpeed += (targetSpeed - this.trainSpeed) * Math.min(1, dt * 4.2);
        const step = dir * this.trainSpeed * dt;
        if (Math.abs(step) >= dist || dist < 0.25) {
          this.trainX = dest.trackX;
          this.trainSpeed = 0;
          this.currentStationId = dest.id;
          this.trainState = 'arrived';
          this.audio.playStationAnnouncement();
          if (onTrainArrival) {
            onTrainArrival(dest.id);
          }
        } else {
          this.trainX += step;
        }
      }
    }

    this.position.x = this.trainX - 4.0;
    this.position.y = 0.68;
    this.position.z = this.trainZ;

    if (commuterTrainGroup) {
      commuterTrainGroup.position.set(this.trainX, 0.22, this.trainZ);
    }
  }

  private syncMeshes(): void {
    this.characterRig.root.position.set(this.position.x, this.position.y, this.position.z);
    this.characterRig.root.rotation.y = this.rotationY;
    this.shadowMesh.position.set(this.position.x, this.position.y + 0.075, this.position.z);
  }

  public isIndoorsCamera = false;
  public activeInteriorId: InteriorId | null = null;

  public updateCamera(lerpAlpha: number): void {
    const isHeli = this.activeVehicle === "helicopter";
    const activeDist = this.isIndoorsCamera
      ? Math.min(this.cameraDistance, 4.4)
      : isHeli
        ? this.cameraDistance + 8.5
        : this.activeVehicle === "tank"
          ? this.cameraDistance + 3.8
          : this.activeVehicle === "car" || this.activeVehicle === "boat"
            ? this.cameraDistance + 2.4
            : this.trainState !== "none"
              ? 8.2
              : this.cameraDistance;
    const effectivePitch = this.isIndoorsCamera
      ? Math.max(0.14, Math.min(0.28, this.cameraPitch))
      : isHeli
        ? Math.max(0.38, this.cameraPitch)
        : this.cameraPitch;
    const horizontalDist = activeDist * Math.cos(effectivePitch);
    const verticalOffset = activeDist * Math.sin(effectivePitch) + (isHeli ? 4.2 : this.isIndoorsCamera ? 1.55 : 1.65);

    let desiredX = this.position.x + Math.sin(this.cameraYaw) * horizontalDist;
    let desiredZ = this.position.z + Math.cos(this.cameraYaw) * horizontalDist;
    let desiredY = this.position.y + verticalOffset;

    // Strictly clamp camera inside enclosed 3D room bounds (authentic GTA Vice City indoor camera)
    if (this.isIndoorsCamera && this.activeInteriorId && INTERIORS[this.activeInteriorId]) {
      const def = INTERIORS[this.activeInteriorId];
      const pad = 0.65;
      desiredX = Math.max(
        def.roomCenter.x - def.roomSize.width / 2 + pad,
        Math.min(def.roomCenter.x + def.roomSize.width / 2 - pad, desiredX)
      );
      desiredZ = Math.max(
        def.roomCenter.z - def.roomSize.depth / 2 + pad,
        Math.min(def.roomCenter.z + def.roomSize.depth / 2 - pad, desiredZ)
      );
      desiredY = Math.min(def.roomCenter.y + def.roomSize.height - 0.55, Math.max(1.4, desiredY));
    }

    this.camera.position.x += (desiredX - this.camera.position.x) * lerpAlpha;
    this.camera.position.y += (desiredY - this.camera.position.y) * lerpAlpha;
    this.camera.position.z += (desiredZ - this.camera.position.z) * lerpAlpha;

    // Dynamic speed-sensitive FOV (52° at rest -> 63° at top speed) for real sense of velocity
    const targetFov = this.isIndoorsCamera
      ? 50
      : this.activeVehicle
        ? 52 + Math.min(11, (Math.abs(this.vehicleSpeed) / 38) * 11)
        : this.isRunning && this.isMoving
          ? 54.5
          : 52;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, lerpAlpha * 0.65);
      this.camera.updateProjectionMatrix();
    }

    const targetLookX = this.position.x + this.moveLeadX;
    // When airborne in the Helicopter, look slightly downward past the rotor so the 3D city & mountains below are clearly visible!
    const targetLookY = isHeli ? this.position.y - 2.2 : this.position.y + 1.55;
    const targetLookZ = this.position.z + this.moveLeadZ;

    this.currentLookAtX += (targetLookX - this.currentLookAtX) * lerpAlpha;
    this.currentLookAtY += (targetLookY - this.currentLookAtY) * lerpAlpha;
    this.currentLookAtZ += (targetLookZ - this.currentLookAtZ) * lerpAlpha;

    this.camera.lookAt(this.currentLookAtX, this.currentLookAtY, this.currentLookAtZ);
  }

  public findNearestInteraction(state: GameSaveData): InteractionCandidate | null {
    if (this.activeSeatId) {
      const seat = SEATS.find((s) => s.id === this.activeSeatId);
      return {
        type: 'seat',
        id: this.activeSeatId,
        label: seat ? seat.label : 'Seat',
        labelJp: seat ? seat.labelJp : '座席',
        actionText: 'Stand Up',
        position: { ...this.position },
        distance: 0,
      };
    }

    if (this.activeVehicle) {
      const labels: Record<VehicleType, { en: string; jp: string; act: string }> = {
        car: {
          en: '1986 Compact Sports Coupe',
          jp: '86年式クーペ',
          act: 'Exit Car',
        },
        bicycle: {
          en: 'Retro City Bicycle',
          jp: 'レトロ自転車',
          act: 'Dismount Bicycle',
        },
        tank: {
          en: 'Type-74 Battle Tank ([F] Fire Cannon)',
          jp: '74式戦車（[F] 主砲発射）',
          act: 'Exit Tank',
        },
        helicopter: {
          en: 'Vice Sky Chopper ([Space/Shift] Altitude)',
          jp: 'スカイヘリ（高度昇降）',
          act: 'Land & Exit Helicopter',
        },
        boat: {
          en: 'Vice Bay Speedboat',
          jp: '高速モーターボート',
          act: 'Exit Speedboat',
        },
      };
      const info = labels[this.activeVehicle];
      return {
        type: 'vehicle',
        id: this.activeVehicle,
        label: info.en,
        labelJp: info.jp,
        actionText: info.act,
        position: { ...this.position },
        distance: 0,
      };
    }

    if (this.trainState !== 'none') {
      const st = TRAIN_STATIONS.find((s) => s.id === this.currentStationId) || TRAIN_STATIONS[0];
      return {
        type: 'train_board',
        id: st.id,
        label:
          this.trainState === 'custom_rail_tour'
            ? 'Custom Railway Track Tour'
            : `${st.nameEn} Platform`,
        labelJp: this.trainState === 'custom_rail_tour' ? 'カスタム線路ツアー' : st.nameJp,
        actionText:
          this.trainState === 'travelling' || this.trainState === 'departing'
            ? 'Train in Motion'
            : 'Exit Train / Select Station',
        position: { ...this.position },
        distance: 0,
      };
    }

    let best: InteractionCandidate | null = null;
    const currentInterior = state.currentInterior;

    if (currentInterior && INTERIORS[currentInterior]) {
      const intDef = INTERIORS[currentInterior];
      const exitDist = Math.hypot(
        this.position.x - intDef.exitDoorPos.x,
        this.position.z - intDef.exitDoorPos.z
      );
      if (exitDist <= 3.2) {
        best = {
          type: 'door_exit',
          id: currentInterior,
          label: intDef.nameEn.replace(' Interior', ''),
          labelJp: intDef.nameJp,
          actionText: 'Exit Building',
          position: intDef.exitDoorPos,
          distance: exitDist,
        };
      }

      if (intDef.elevatorBuildingId) {
        const bldg = ELEVATOR_BUILDINGS.find((b) => b.id === intDef.elevatorBuildingId);
        const stop = bldg?.floors.find((f) => f.interiorId === currentInterior);
        if (bldg && stop) {
          const elevDist = Math.hypot(
            this.position.x - stop.elevatorPos.x,
            this.position.z - stop.elevatorPos.z
          );
          if (elevDist <= 3.8 && (!best || elevDist < best.distance)) {
            best = {
              type: 'elevator',
              id: bldg.id,
              label: `${bldg.nameEn} Elevator (${stop.floorCode})`,
              labelJp: `${bldg.nameJp}・エレベーター`,
              actionText: 'Select Floor',
              position: stop.elevatorPos,
              distance: elevDist,
            };
          }
          if (stop.stairsPos) {
            const stairDist = Math.hypot(
              this.position.x - stop.stairsPos.x,
              this.position.z - stop.stairsPos.z
            );
            if (stairDist <= 3.2 && (!best || stairDist < best.distance)) {
              const curIdx = bldg.floors.findIndex((f) => f.interiorId === currentInterior);
              const nextStop = bldg.floors[(curIdx + 1) % bldg.floors.length];
              best = {
                type: 'stairs',
                id: `${bldg.id}:${nextStop.floorCode}`,
                label: `Stairwell to ${nextStop.floorCode} (${nextStop.floorLabelEn})`,
                labelJp: `階段で ${nextStop.floorLabelJp} へ`,
                actionText: `Take Stairs to ${nextStop.floorCode}`,
                position: stop.stairsPos,
                distance: stairDist,
              };
            }
          }
        }
      }

      for (const wm of WARDROBE_MIRRORS) {
        if (wm.interiorId !== currentInterior) continue;
        const dist = Math.hypot(
          this.position.x - wm.position.x,
          this.position.z - wm.position.z
        );
        if (dist <= 3.5 && (!best || dist < best.distance)) {
          best = {
            type: 'wardrobe',
            id: wm.id,
            label: wm.label,
            labelJp: wm.labelJp,
            actionText: 'Open Wardrobe & Change Outfit',
            position: wm.position,
            distance: dist,
          };
        }
      }

      for (const act of WORLD_ACTIVITIES) {
        if (act.interiorId !== currentInterior) continue;
        const dist = Math.hypot(
          this.position.x - act.position.x,
          this.position.z - act.position.z
        );
        if (dist <= 3.4 && (!best || dist < best.distance)) {
          best = {
            type: 'activity',
            id: act.id,
            label: act.label,
            labelJp: act.labelJp,
            actionText: act.actionText,
            position: act.position,
            distance: dist,
          };
        }
      }

      for (const seat of SEATS) {
        if (seat.interiorId !== currentInterior) continue;
        const dist = Math.hypot(
          this.position.x - seat.position.x,
          this.position.z - seat.position.z
        );
        if (dist <= 2.9 && (!best || dist < best.distance)) {
          best = {
            type: 'seat',
            id: seat.id,
            label: seat.label,
            labelJp: seat.labelJp,
            actionText: 'Sit Down',
            position: seat.position,
            distance: dist,
          };
        }
      }

      return best;
    }

    const maxNpcDist = 3.8;
    const maxItemDist = 3.5;

    for (const item of COLLECTIBLES) {
      if (state.collectedObjectIds.includes(item.id) || state.inventoryIds.includes(item.id)) {
        continue;
      }
      const dist = Math.hypot(
        this.position.x - item.position.x,
        this.position.z - item.position.z
      );
      if (dist <= maxItemDist && (!best || dist < best.distance)) {
        best = {
          type: 'item',
          id: item.id,
          label: item.name,
          labelJp: item.nameJp,
          actionText: 'Collect',
          position: item.position,
          distance: dist,
        };
      }
    }

    for (const npc of NPCS) {
      const dist = Math.hypot(
        this.position.x - npc.position.x,
        this.position.z - npc.position.z
      );
      if (dist <= maxNpcDist && (!best || dist < best.distance)) {
        best = {
          type: 'npc',
          id: npc.id,
          label: `${npc.name} (${npc.role})`,
          labelJp: npc.nameJp,
          actionText: 'Talk',
          position: npc.position,
          distance: dist,
        };
      }
    }

    for (const intDef of Object.values(INTERIORS)) {
      if (!intDef.spawnPos || !intDef.exitDoorPos) continue;
      if (intDef.floorTag && intDef.floorTag !== '1F' && intDef.floorTag !== '2F') continue;
      const dist = Math.hypot(
        this.position.x - intDef.exteriorDoorPos.x,
        this.position.z - intDef.exteriorDoorPos.z
      );
      if (dist <= 3.6 && (!best || dist < best.distance)) {
        best = {
          type: 'door_enter',
          id: intDef.id,
          label: intDef.nameEn.replace(' Interior', ''),
          labelJp: intDef.nameJp,
          actionText: 'Enter',
          position: intDef.exteriorDoorPos,
          distance: dist,
        };
      }
    }

    const vehicleChecks: Array<{
      id: VehicleType;
      x: number;
      z: number;
      maxDist: number;
      label: string;
      labelJp: string;
      actionText: string;
    }> = [
      {
        id: 'car',
        x: this.carPos.x,
        z: this.carPos.z,
        maxDist: 3.8,
        label: '1986 Sprinter Coupe',
        labelJp: '86年式スプリンター・クーペ',
        actionText: 'Drive Car',
      },
      {
        id: 'bicycle',
        x: this.bicyclePos.x,
        z: this.bicyclePos.z,
        maxDist: 3.2,
        label: 'Retro City Bicycle',
        labelJp: 'レトロ実用自転車',
        actionText: 'Ride Bicycle',
      },
      {
        id: 'tank',
        x: this.tankPos.x,
        z: this.tankPos.z,
        maxDist: 4.5,
        label: 'Type-74 Military Tank',
        labelJp: '74式戦車',
        actionText: 'Board Military Tank',
      },
      {
        id: 'helicopter',
        x: this.helicopterPos.x,
        z: this.helicopterPos.z,
        maxDist: 4.8,
        label: 'Vice Sky Helicopter',
        labelJp: 'ヴァイス・スカイヘリ',
        actionText: 'Pilot Helicopter',
      },
      {
        id: 'boat',
        x: this.boatPos.x,
        z: this.boatPos.z,
        maxDist: 4.5,
        label: 'Vice Bay Speedboat',
        labelJp: '高速モーターボート',
        actionText: 'Board Speedboat',
      },
    ];

    for (const vc of vehicleChecks) {
      const dist = Math.hypot(this.position.x - vc.x, this.position.z - vc.z);
      if (dist <= vc.maxDist && (!best || dist < best.distance)) {
        best = {
          type: 'vehicle',
          id: vc.id,
          label: vc.label,
          labelJp: vc.labelJp,
          actionText: vc.actionText,
          position: { x: vc.x, y: 0, z: vc.z },
          distance: dist,
        };
      }
    }

    for (const st of TRAIN_STATIONS) {
      const dist = Math.hypot(
        this.position.x - st.platformPos.x,
        this.position.z - st.platformPos.z
      );
      if (dist <= 4.5 && (!best || dist < best.distance)) {
        best = {
          type: 'train_board',
          id: st.id,
          label: `${st.nameEn} (Harukawa Line)`,
          labelJp: `${st.nameJp}・乗車ホーム`,
          actionText: 'Board Commuter Train',
          position: st.platformPos,
          distance: dist,
        };
      }
    }

    for (const act of WORLD_ACTIVITIES) {
      if (act.interiorId) continue;
      const dist = Math.hypot(
        this.position.x - act.position.x,
        this.position.z - act.position.z
      );
      if (dist <= 3.6 && (!best || dist < best.distance)) {
        best = {
          type: 'activity',
          id: act.id,
          label: act.label,
          labelJp: act.labelJp,
          actionText: act.actionText,
          position: act.position,
          distance: dist,
        };
      }
    }

    for (const seat of SEATS) {
      if (seat.interiorId) continue;
      const dist = Math.hypot(
        this.position.x - seat.position.x,
        this.position.z - seat.position.z
      );
      if (dist <= 2.9 && (!best || dist < best.distance)) {
        best = {
          type: 'seat',
          id: seat.id,
          label: seat.label,
          labelJp: seat.labelJp,
          actionText: 'Sit on Bench',
          position: seat.position,
          distance: dist,
        };
      }
    }

    if (!best) {
      for (const lm of LANDMARKS) {
        const dist = Math.hypot(
          this.position.x - lm.position.x,
          this.position.z - lm.position.z
        );
        if (dist <= 3.6 && (!best || dist < best.distance)) {
          best = {
            type: 'landmark',
            id: lm.id,
            label: lm.name,
            labelJp: lm.nameJp,
            actionText: 'Inspect Sign',
            position: lm.position,
            distance: dist,
          };
        }
      }
    }

    return best;
  }
}
