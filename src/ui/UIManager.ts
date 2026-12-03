import {
  COLLECTIBLES,
  CURVED_ROAD_ARCS,
  DISTRICTS,
  ELEVATED_FLYOVERS,
  ELEVATOR_BUILDINGS,
  INTERIORS,
  LANDMARKS,
  MEMORIES,
  NPCS,
  OUTFITS,
  QUEST_INFO,
  RADIO_TRACKS,
  ROAD_SEGMENTS,
  ROUNDABOUTS,
  STUNT_RAMPS,
  SIDE_QUESTS,
  TRAIN_STATIONS,
  WORLD_ACTIVITIES,
  WORLD_BOUNDS,
} from '../data/worldData';
import { GameStateManager } from '../state/GameState';
import { AudioSystem } from '../systems/AudioSystem';
import { PlayerController } from '../systems/PlayerController';
import { ProceduralTextures } from '../systems/ProceduralTextures';
import { VICE_MISSIONS, VICE_WEAPONS, ViceSystems, WEAPON_ORDER } from '../systems/ViceSystems';
import {
  CollectibleDefinition,
  ColliderBox,
  DialogueLine,
  DistrictId,
  ElevatorBuildingId,
  InteractionCandidate,
  ItemCategory,
  OutfitCategory,
  OutfitId,
  RailPieceType,
  SeasonId,
  SideQuestId,
  TimeOfDay,
  TrainStationId,
  VehicleType,
} from '../types';

export type ModalId =
  | 'none'
  | 'quests'
  | 'inventory'
  | 'wardrobe'
  | 'map'
  | 'pause'
  | 'settings'
  | 'controls'
  | 'arcade';

export class UIManager {
  private state: GameStateManager;
  private player: PlayerController;
  private audio: AudioSystem;
  private onAtmosphereChange: () => void;
  public collidersRef: ColliderBox[] = [];
  public worldRef: any = null;
  public viceRef: ViceSystems | null = null;
  private viceBannerTimeout: number | null = null;

  public isTitleScreenOpen = true;
  public activeModal: ModalId = "none";
  public isDialogueOpen = false;
  public isTrackBuilderOpen = false;
  public isMenuDrawerOpen = false;
  public isLeftHudCollapsed = true;
  public isNeonCoastOpen = false;

  private cheatKeyBuffer = '';

  private currentDialogueLines: DialogueLine[] = [];
  private currentDialogueIndex = 0;
  private currentDialogueNpcId = '';
  private currentDialogueCompleteCb: (() => void) | null = null;

  private selectedInventoryFilter: 'all' | ItemCategory | 'memories' = 'all';
  private selectedItemId: string | null = null;

  private selectedQuestFilter: 'all' | 'main' | 'side' | 'completed' = 'all';
  private selectedQuestId: 'main' | SideQuestId = 'main';

  // Wardrobe UI state
  private selectedWardrobeCategory: 'all' | OutfitCategory = 'all';
  private previewOutfitId: OutfitId = 'outfit_casual_retro';

  // Elevator Panel UI state
  public activeElevatorBuildingId: ElevatorBuildingId | null = null;
  private isElevatorRiding = false;

  // Interactive Town Map Zoom, Pan & Selected Landmark State
  private mapZoom = 1.0;
  private mapPanX = 0;
  private mapPanY = 0;
  private isMapDragging = false;
  private mapDragStartX = 0;
  private mapDragStartY = 0;
  private selectedMapLandmarkId: string | null = 'loc_tasogare_records';

  private minimapCtx: CanvasRenderingContext2D | null = null;
  private townMapCtx: CanvasRenderingContext2D | null = null;
  private arcadeCtx: CanvasRenderingContext2D | null = null;
  private districtBannerTimeout: number | null = null;

  // Playable 1986 Arcade Minigame state
  private arcadeLane = 1;
  private arcadeScore = 0;
  private arcadeHiScore = 12500;
  private arcadeObstacles: Array<{ lane: number; y: number; color: string }> = [];
  private arcadeTimer: number | null = null;

  constructor(
    state: GameStateManager,
    player: PlayerController,
    audio: AudioSystem,
    onAtmosphereChange: () => void
  ) {
    this.state = state;
    this.player = player;
    this.audio = audio;
    this.onAtmosphereChange = onAtmosphereChange;
  }

  public init(): void {
    const minimapCanvas = document.getElementById('minimap-canvas') as HTMLCanvasElement | null;
    if (minimapCanvas) {
      this.minimapCtx = minimapCanvas.getContext('2d');
    }
    const townMapCanvas = document.getElementById('townmap-canvas') as HTMLCanvasElement | null;
    if (townMapCanvas) {
      this.townMapCtx = townMapCanvas.getContext('2d');
      this.bindTownMapCanvasInteractions(townMapCanvas);
    }
    const arcadeCanvas = document.getElementById('arcade-canvas') as HTMLCanvasElement | null;
    if (arcadeCanvas) {
      this.arcadeCtx = arcadeCanvas.getContext('2d');
    }

    this.audio.onLyricChange(() => {
      const lyr = this.audio.getCurrentLyric();
      this.setText('hud-lyric-en', `🎤 Sing-Along: ${lyr.en}`);
      this.setText('hud-lyric-jp', `「${lyr.jp}」`);
    });

    this.bindEvents();
    this.state.subscribe(() => this.renderAll());
    this.state.onToast((msg, kind) => this.showToast(msg, kind));

    this.refreshTitleScreenContinueState();
    this.renderAll();
  }

  private bindTownMapCanvasInteractions(canvas: HTMLCanvasElement): void {
    canvas.addEventListener('mousedown', (e) => {
      this.isMapDragging = true;
      this.mapDragStartX = e.clientX;
      this.mapDragStartY = e.clientY;
    });
    window.addEventListener('mousemove', (e) => {
      if (!this.isMapDragging || this.activeModal !== 'map') return;
      const dx = e.clientX - this.mapDragStartX;
      const dy = e.clientY - this.mapDragStartY;
      this.mapDragStartX = e.clientX;
      this.mapDragStartY = e.clientY;
      if (Math.hypot(dx, dy) > 1) {
        this.mapPanX = Math.max(-340, Math.min(340, this.mapPanX + dx));
        this.mapPanY = Math.max(-220, Math.min(220, this.mapPanY + dy));
        this.drawMapCanvas(this.townMapCtx, 760, 390, false);
      }
    });
    window.addEventListener('mouseup', () => {
      this.isMapDragging = false;
    });
    canvas.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const delta = e.deltaY < 0 ? 0.25 : -0.25;
        this.setMapZoom(this.mapZoom + delta);
      },
      { passive: false }
    );
    canvas.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      const clickX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * canvas.width;
      const clickY = ((e.clientY - rect.top) / Math.max(1, rect.height)) * canvas.height;
      const worldCoords = this.canvasToWorldCoords(clickX, clickY, canvas.width, canvas.height);

      let nearestLm = LANDMARKS[0];
      let nearestDist = Infinity;
      for (const lm of LANDMARKS) {
        const d = Math.hypot(worldCoords.x - lm.position.x, worldCoords.z - lm.position.z);
        if (d < nearestDist) {
          nearestDist = d;
          nearestLm = lm;
        }
      }
      if (nearestLm && nearestDist <= 65) {
        this.selectedMapLandmarkId = nearestLm.id;
        this.audio.playUiBlip(620);
        this.renderTownMapModal();
      }
    });
  }

  private setMapZoom(nextZoom: number): void {
    this.mapZoom = Math.max(1.0, Math.min(4.0, Number(nextZoom.toFixed(2))));
    if (this.mapZoom === 1.0) {
      this.mapPanX = 0;
      this.mapPanY = 0;
    }
    this.setText(
      'map-zoom-label',
      `Zoom: ${this.mapZoom.toFixed(1)}x • Drag to Pan • Click Spot to Inspect`
    );
    if (this.activeModal === 'map') {
      this.drawMapCanvas(this.townMapCtx, 760, 390, false);
    }
  }

  private canvasToWorldCoords(
    cx: number,
    cy: number,
    width: number,
    height: number
  ): { x: number; z: number } {
    const ux = (cx - width / 2 - this.mapPanX) / this.mapZoom + width / 2;
    const uy = (cy - height / 2 - this.mapPanY) / this.mapZoom + height / 2;
    const wx = WORLD_BOUNDS.minX + (ux / width) * (WORLD_BOUNDS.maxX - WORLD_BOUNDS.minX);
    const wz = WORLD_BOUNDS.minZ + (uy / height) * (WORLD_BOUNDS.maxZ - WORLD_BOUNDS.minZ);
    return { x: wx, z: wz };
  }

  public executeCheatCode(rawInput: string): boolean {
    const code = rawInput.trim().toLowerCase();
    if (!code) return false;

    if (this.viceRef && this.viceRef.applyCheat(code)) {
      this.isMenuDrawerOpen = false;
      this.updateLiveHud();
      return true;
    }

    if (this.activeModal !== 'none') {
      this.closeModal();
    }

    const summonMap: Record<string, { type: VehicleType; msg: string }> = {
      car: {
        type: 'car',
        msg: 'CHEAT ACTIVATED [CAR]: Summoned 1986 Sprinter Coupe! Press ⚡ Speed to boost up to 3.5x.',
      },
      bike: {
        type: 'bicycle',
        msg: 'CHEAT ACTIVATED [BIKE]: Summoned Retro City Bicycle!',
      },
      bicycle: {
        type: 'bicycle',
        msg: 'CHEAT ACTIVATED [BIKE]: Summoned Retro City Bicycle!',
      },
      tank: {
        type: 'tank',
        msg: 'CHEAT ACTIVATED [TANK]: Summoned Type-74 Military Tank! Press [F] to fire cannon & ignite buildings (restores in 30s).',
      },
      panzer: {
        type: 'tank',
        msg: 'CHEAT ACTIVATED [PANZER]: Summoned Type-74 Military Tank! Press [F] to fire cannon.',
      },
      heli: {
        type: 'helicopter',
        msg: 'CHEAT ACTIVATED [HELI]: Summoned Vice Sky Helicopter! Hold [Space]/[R] to climb, [Shift]/[Q] to descend.',
      },
      helicopter: {
        type: 'helicopter',
        msg: 'CHEAT ACTIVATED [HELI]: Summoned Vice Sky Helicopter! Hold [Space]/[R] to climb, [Shift]/[Q] to descend.',
      },
      boat: {
        type: 'boat',
        msg: 'CHEAT ACTIVATED [BOAT]: Summoned Vice Bay Twin-Outboard Speedboat!',
      },
      seaways: {
        type: 'boat',
        msg: 'CHEAT ACTIVATED [SEAWAYS]: Summoned Amphibious Vice Speedboat!',
      },
    };

    if (summonMap[code]) {
      this.isMenuDrawerOpen = false;
      const entry = summonMap[code];
      this.player.summonVehicleCheat(entry.type, this.worldRef, this.state);
      this.showToast(entry.msg, 'quest');
      this.renderAll();
      return true;
    }

    if (code === 'speed' || code === 'nitro' || code === 'fast') {
      this.cycleCarSpeedBoost();
      return true;
    }

    if (code === 'fuji') {
      this.teleportToSpot({ x: -485, y: 0, z: -55 }, 'fuji_lake_town');
      this.showToast('CHEAT ACTIVATED [FUJI]: Teleported to Mount Fuji & Chureito Pagoda!', 'quest');
      return true;
    }

    if (code === 'vice' || code === 'saitama') {
      this.teleportToSpot({ x: 460, y: 0, z: 0 }, 'saitama_metropolis');
      this.showToast(
        'CHEAT ACTIVATED [VICE]: Teleported to Saitama-Shintoshin Vice Metropolis!',
        'quest'
      );
      return true;
    }

    if (code === 'neoncity') {
      this.openNeonCoastCity();
      return true;
    }

    if (code === 'neon' || code === 'coast' || code === 'island') {
      this.teleportToSpot({ x: 1060, y: 0, z: 0 }, 'neon_coast_island');
      this.showToast(
        'CHEAT ACTIVATED [NEON]: Teleported to Town 4 — Neon Coast Island & Airport!',
        'quest'
      );
      return true;
    }

    return false;
  }

  public cycleCarSpeedBoost(): void {
    const steps = [1.0, 1.5, 2.0, 2.5, 3.0, 3.5];
    const current = this.state.data.settings.carSpeedMultiplier || 1.0;
    const idx = steps.findIndex((v) => Math.abs(v - current) < 0.12);
    const next = steps[(idx + 1) % steps.length];
    this.state.setCarSpeedMultiplier(next);
    this.player.carSpeedMultiplier = next;
    this.audio.playCheatActivated();
    this.showToast(`Car Speed Boost set to ${next.toFixed(1)}x!`, 'info');
    this.renderHudLabels();
    this.renderSettingsModal();
  }

  public triggerTankCannonFire(): void {
    if (!this.worldRef) return;
    const hit = this.player.fireTankCannon(this.worldRef);
    if (hit) {
      this.showToast(
        `🔥 TANK CANNON HIT: "${hit.label}" is ablaze! Fire will auto-extinguish & restore in 30s.`,
        'quest'
      );
    } else {
      this.showToast(
        '💥 Tank Cannon Fired! Drive closer to any building and press [F] to set it ablaze.',
        'info'
      );
    }
  }

  private bindEvents(): void {
    this.onClick('btn-title-new', () => {
      this.audio.unlock();
      this.audio.playUiBlip(660);
      this.state.startNewGame(true);
      this.player.recoverToSafePosition(this.state);
      this.player.syncVehiclesFromState(this.state.data);
      this.player.setPosition(this.state.data.playerPosition, this.state.data.playerRotationY);
      if (this.worldRef) {
        this.worldRef.buildCustomRailwaySystem(this.state.data.customRails || []);
      }
      this.onAtmosphereChange();
      this.closeTitleScreen();
      this.showDistrictTransitionBanner(this.state.data.currentDistrict);
      this.showToast('Started a new journey in Natsukage-cho (夏影町).', 'info');
    });

    this.onClick('btn-title-continue', () => {
      this.audio.unlock();
      this.audio.playUiBlip(720);
      const ok = this.state.loadGame();
      if (ok) {
        this.player.syncVehiclesFromState(this.state.data);
        this.player.setPosition(
          this.state.data.playerPosition,
          this.state.data.playerRotationY,
          this.state.data.currentInterior
        );
        if (this.worldRef) {
          this.worldRef.buildCustomRailwaySystem(this.state.data.customRails || []);
        }
        this.onAtmosphereChange();
        this.closeTitleScreen();
        this.showDistrictTransitionBanner(this.state.data.currentDistrict);
        this.showToast('Restored saved journey from LocalStorage.', 'info');
      } else {
        this.showToast('No valid save data found; starting a fresh journey.', 'info');
        this.state.startNewGame(true);
        this.player.syncVehiclesFromState(this.state.data);
        this.player.setPosition(this.state.data.playerPosition, 0);
        this.onAtmosphereChange();
        this.closeTitleScreen();
      }
    });

    this.onClick('btn-title-neoncoast', () => {
      this.audio.playUiBlip(680);
      this.openNeonCoastCity();
    });
    this.onClick('btn-hud-neoncoast', () => {
      this.audio.playUiBlip(680);
      this.isMenuDrawerOpen = false;
      this.openNeonCoastCity();
    });
    this.onClick('btn-map-goto-neoncoast-exact', () => {
      this.audio.playUiBlip(680);
      this.openNeonCoastCity();
    });
    this.onClick('btn-exit-neon-coast', () => {
      this.closeNeonCoastCity();
    });

    this.onClick('btn-title-settings', () => {
      this.audio.playUiBlip(580);
      this.openModal('settings');
    });

    this.onClick('btn-title-controls', () => {
      this.audio.playUiBlip(580);
      this.openModal('controls');
    });

    this.onClick('btn-title-music-toggle', () => {
      this.audio.unlock();
      const nextMuted = !this.state.data.settings.audioMuted;
      this.state.setAudioMuted(nextMuted);
      this.audio.setMuted(nextMuted);
      const btn = document.getElementById('btn-title-music-toggle');
      if (btn) {
        btn.textContent = nextMuted ? '📻 Radio & Ambience: OFF' : '📻 Radio & Ambience: ON';
        btn.classList.toggle('active-pill', !nextMuted);
      }
    });

    this.onClick('btn-title-tod-cycle', () => {
      this.audio.playUiBlip(580);
      const order: TimeOfDay[] = ['afternoon', 'sunset', 'evening', 'night'];
      const curIdx = order.indexOf(this.state.data.settings.timeOfDay);
      const nextTod = order[(curIdx + 1) % order.length];
      this.state.setTimeOfDay(nextTod);
      this.onAtmosphereChange();
      const btn = document.getElementById('btn-title-tod-cycle');
      if (btn) {
        btn.textContent = `🌆 Preview Sky: ${nextTod.toUpperCase()}`;
      }
    });

    this.onClick("btn-hud-menu-toggle", () => {
      this.audio.playUiBlip(600);
      this.isMenuDrawerOpen = !this.isMenuDrawerOpen;
      this.updateLiveHud();
    });
    this.onClick("btn-hud-drawer-close", () => {
      this.audio.playUiBlip(520);
      this.isMenuDrawerOpen = false;
      this.updateLiveHud();
    });
    this.onClick("btn-hud-collapse-left", () => {
      this.audio.playUiBlip(550);
      this.isLeftHudCollapsed = !this.isLeftHudCollapsed;
      const leftCol = document.getElementById("hud-left-column");
      const btn = document.getElementById("btn-hud-collapse-left");
      if (leftCol) leftCol.classList.toggle("hud-left-collapsed", this.isLeftHudCollapsed);
      if (btn) btn.textContent = this.isLeftHudCollapsed ? "▸ HUD" : "▾ HUD";
    });

    this.onClick("btn-hud-track-builder", () => {
      this.audio.playUiBlip(620);
      this.isMenuDrawerOpen = false;
      this.isTrackBuilderOpen = !this.isTrackBuilderOpen;
      this.updateLiveHud();
    });
    this.onClick("btn-close-track-builder", () => {
      this.audio.playUiBlip(520);
      this.isTrackBuilderOpen = false;
      if (this.worldRef && typeof this.worldRef.updateGhostRailPreview === "function") {
        this.worldRef.updateGhostRailPreview(0, 0, 0, 0, "straight", false);
      }
      this.updateLiveHud();
    });

    const railPieceButtons: Array<{ id: string; piece: RailPieceType; label: string }> = [
      { id: "btn-rail-piece-straight", piece: "straight", label: "Straight Track" },
      { id: "btn-rail-piece-left", piece: "curve_left", label: "Curve Left 30°" },
      { id: "btn-rail-piece-right", piece: "curve_right", label: "Curve Right 30°" },
      { id: "btn-rail-piece-up", piece: "ramp_up", label: "Elevated Viaduct Ramp (+2.4m)" },
      { id: "btn-rail-piece-down", piece: "slope_down", label: "Slope Down (-2.4m)" },
    ];
    railPieceButtons.forEach(({ id, piece, label }) => {
      this.onClick(id, () => {
        this.player.selectedRailPiece = piece;
        railPieceButtons.forEach((b) => {
          const el = document.getElementById(b.id);
          if (el) el.classList.toggle("active-pill", b.piece === piece);
        });
        const seg = this.player.placeCustomRailSegment(this.worldRef, this.state, piece);
        this.showToast(
          `🛤️ Placed ${label} #${this.state.data.customRails.length} at (${seg.x}, Y:${seg.y}m, ${seg.z})!`,
          "item"
        );
        this.updateLiveHud();
      });
    });

    this.onClick("btn-rail-autobuild", () => {
      this.audio.playUiBlip(640);
      this.player.autoLayRails = !this.player.autoLayRails;
      const btn = document.getElementById("btn-rail-autobuild");
      if (btn) {
        btn.textContent = this.player.autoLayRails
          ? "⚡ Auto-Lay Track: ON"
          : "⚡ Auto-Lay Track: OFF";
        btn.classList.toggle("active-pill", this.player.autoLayRails);
      }
      this.showToast(
        this.player.autoLayRails
          ? "⚡ Auto-Lay Track ON: Walk or drive to automatically build connected 3D railway tracks behind you!"
          : "⚡ Auto-Lay Track OFF.",
        "info"
      );
    });

    this.onClick("btn-place-rail", () => {
      const seg = this.player.placeCustomRailSegment(this.worldRef, this.state);
      this.showToast(
        `🛤️ Placed 3D Railway Track Segment #${this.state.data.customRails.length} at (${seg.x}, Y:${seg.y}m, ${seg.z})!`,
        "item"
      );
      this.updateLiveHud();
    });
    this.onClick('btn-undo-rail', () => {
      const removed = this.state.removeLastCustomRailSegment();
      if (removed && this.worldRef) {
        this.worldRef.buildCustomRailwaySystem(this.state.data.customRails);
        this.audio.playUiBlip(500);
        this.showToast(
          `Removed last rail segment (${this.state.data.customRails.length} remaining).`,
          'info'
        );
      } else {
        this.showToast('No custom railway segments to remove.', 'info');
      }
      this.updateLiveHud();
    });
    this.onClick('btn-clear-rails', () => {
      this.state.clearCustomRails();
      if (this.worldRef) {
        this.worldRef.buildCustomRailwaySystem([]);
      }
      this.audio.playUiBlip(480);
      this.showToast('Cleared all custom railway segments.', 'info');
      this.updateLiveHud();
    });
    this.onClick('btn-ride-custom-rail', () => {
      if (this.player.rideCustomRailway(this.state)) {
        this.isTrackBuilderOpen = false;
        this.showToast(
          `🚃 Riding Commuter Train along your custom ${this.state.data.customRails.length}-segment railway track! Press [E] to exit.`,
          'district'
        );
        this.updateLiveHud();
      } else {
        this.showToast('Place at least 1 rail segment with [T] first!', 'info');
      }
    });

    // Cheat Spawner Input & Quick Buttons
    const cheatInput = document.getElementById('input-cheat-code') as HTMLInputElement | null;
    this.onClick('btn-cheat-apply', () => {
      if (cheatInput && cheatInput.value.trim()) {
        const ok = this.executeCheatCode(cheatInput.value);
        if (!ok) {
          this.showToast('Try cheat codes: CAR, BIKE, TANK, HELI, BOAT, SPEED, or FUJI!', 'info');
        }
        cheatInput.value = '';
      }
    });
    if (cheatInput) {
      cheatInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          const ok = this.executeCheatCode(cheatInput.value);
          if (!ok) {
            this.showToast('Try cheat codes: CAR, BIKE, TANK, HELI, BOAT, SPEED, or FUJI!', 'info');
          }
          cheatInput.value = '';
          cheatInput.blur();
        }
      });
    }
    this.onClick('btn-cheat-car', () => this.executeCheatCode('car'));
    this.onClick('btn-cheat-bike', () => this.executeCheatCode('bike'));
    this.onClick('btn-cheat-tank', () => this.executeCheatCode('tank'));
    this.onClick('btn-cheat-heli', () => this.executeCheatCode('heli'));
    this.onClick('btn-cheat-boat', () => this.executeCheatCode('boat'));
    this.onClick('btn-car-speed-boost', () => this.cycleCarSpeedBoost());
    this.onClick("btn-tank-fire", () => {
      this.triggerTankCannonFire();
      if (this.viceRef) {
        this.viceRef.triggerTankBlast(
          this.player.tankPos.x,
          this.player.position.y,
          this.player.tankPos.z,
          this.player.tankPos.rotationY,
          this.worldRef
        );
      }
    });

    this.onClick("btn-vice-weapon-cycle", () => {
      if (this.viceRef) {
        const nextW = this.viceRef.cycleWeapon(1);
        this.showToast(`Switched weapon: ${VICE_WEAPONS[nextW].icon} ${VICE_WEAPONS[nextW].name}`, "info");
        this.updateLiveHud();
      }
    });
    this.onClick("btn-vice-fire", () => {
      if (this.player.activeVehicle === "tank") {
        this.triggerTankCannonFire();
        if (this.viceRef) {
          this.viceRef.triggerTankBlast(
            this.player.tankPos.x,
            this.player.position.y,
            this.player.tankPos.z,
            this.player.tankPos.rotationY,
            this.worldRef
          );
        }
      } else if (this.viceRef) {
        this.viceRef.fireCurrentWeapon(this.player.position, this.player.rotationY, this.worldRef);
        this.updateLiveHud();
      }
    });
    this.onClick("btn-vice-carjack", () => {
      if (this.viceRef) {
        const ok = this.viceRef.tryCarjackNearestTrafficCar(this.player, this.worldRef, this.state);
        if (!ok) {
          this.showToast("Walk closer to any moving street car and press [G] to carjack it!", "info");
        }
        this.updateLiveHud();
      }
    });

    // Vice Cheat Quick Buttons
    this.onClick("btn-cheat-weapons", () => this.executeCheatCode("nuttertools"));
    this.onClick("btn-cheat-heal", () => {
      this.executeCheatCode("aspirine");
      this.executeCheatCode("preciousprotection");
    });
    this.onClick("btn-cheat-nocops", () => this.executeCheatCode("leavemealone"));
    this.onClick("btn-cheat-wanted", () => this.executeCheatCode("youwonttakemealive"));
    this.onClick("btn-cheat-cash", () => this.executeCheatCode("cash"));

    // Instant GTA Vice City Mission Starters
    const missionButtons: Array<{ btnId: string; mId: string }> = [
      { btnId: "btn-vm-race", mId: "vm_street_race" },
      { btnId: "btn-vm-rampage", mId: "vm_neon_rampage" },
      { btnId: "btn-vm-heli", mId: "vm_heli_drop" },
      { btnId: "btn-vm-heist", mId: "vm_syndicate_heist" },
      { btnId: "btn-vm-smuggler", mId: "vm_smuggler_run" },
    ];
    missionButtons.forEach(({ btnId, mId }) => {
      this.onClick(btnId, () => {
        if (!this.viceRef) return;
        const mDef = VICE_MISSIONS.find((m) => m.id === mId);
        if (!mDef) return;
        this.isMenuDrawerOpen = false;
        this.player.setPosition({ x: mDef.startPos.x, y: 0, z: mDef.startPos.z }, 0, null);
        this.viceRef.startMission(mDef, this.player, this.worldRef, this.state);
        this.updateLiveHud();
      });
    });

    this.onClick("btn-heli-up", () => {
      this.audio.playUiBlip(680);
      const newY = this.player.adjustHelicopterAltitude(28.0, this.worldRef, this.state);
      this.showToast(`🚁 Helicopter climbed to ${newY.toFixed(0)}m sky altitude!`, "info");
      this.updateLiveHud();
    });
    this.onClick("btn-heli-down", () => {
      this.audio.playUiBlip(540);
      const newY = this.player.adjustHelicopterAltitude(-22.0, this.worldRef, this.state);
      this.showToast(`🚁 Helicopter descended to ${newY.toFixed(0)}m altitude.`, "info");
      this.updateLiveHud();
    });

    this.onClick("btn-hud-wardrobe", () => {
      this.isMenuDrawerOpen = false;
      this.openWardrobeModal();
    });
    this.onClick("btn-inv-open-wardrobe", () => this.openWardrobeModal());
    this.onClick("btn-hud-quests", () => {
      this.isMenuDrawerOpen = false;
      this.toggleModal("quests");
    });
    this.onClick("btn-hud-inventory", () => {
      this.isMenuDrawerOpen = false;
      this.toggleModal("inventory");
    });
    this.onClick("btn-hud-map", () => {
      this.isMenuDrawerOpen = false;
      this.toggleModal("map");
    });
    this.onClick("btn-hud-save", () => {
      this.audio.playUiBlip(740);
      this.isMenuDrawerOpen = false;
      this.state.saveGame(false);
      this.refreshTitleScreenContinueState();
    });
    this.onClick("btn-hud-pause", () => {
      this.isMenuDrawerOpen = false;
      this.toggleModal("pause");
    });

    // Season Selector Buttons
    const seasonButtons: Array<{ id: string; season: SeasonId; label: string }> = [
      { id: 'btn-season-summer', season: 'summer', label: 'Nostalgic Summer (夏・新緑)' },
      { id: 'btn-season-spring', season: 'spring', label: 'Cherry Blossom Spring (春・桜吹雪)' },
      { id: 'btn-season-winter', season: 'winter', label: 'Snowy Winter (冬・雪化粧)' },
    ];
    seasonButtons.forEach(({ id, season, label }) => {
      this.onClick(id, () => {
        this.audio.playUiBlip(620);
        this.state.setSeason(season);
        this.onAtmosphereChange();
        this.showToast(`Season changed to ${label}!`, 'info');
      });
    });

    const todButtons: Array<{ id: string; tod: TimeOfDay }> = [
      { id: 'btn-tod-afternoon', tod: 'afternoon' },
      { id: 'btn-tod-sunset', tod: 'sunset' },
      { id: 'btn-tod-evening', tod: 'evening' },
      { id: 'btn-tod-night', tod: 'night' },
    ];
    todButtons.forEach(({ id, tod }) => {
      this.onClick(id, () => {
        this.audio.playUiBlip(540);
        this.state.setTimeOfDay(tod);
        this.onAtmosphereChange();
      });
    });

    this.onClick('btn-hud-rain', () => {
      this.audio.playUiBlip(500);
      this.state.setRainEnabled(!this.state.data.settings.rainEnabled);
      this.onAtmosphereChange();
    });

    this.onClick('btn-hud-mute', () => {
      const nextMuted = !this.state.data.settings.audioMuted;
      this.state.setAudioMuted(nextMuted);
      this.audio.setMuted(nextMuted);
      if (!nextMuted) this.audio.playUiBlip(660);
    });

    this.onClick('btn-radio-prev', () => {
      this.audio.unlock();
      this.audio.playUiBlip(580);
      const track = this.audio.prevTrack();
      this.state.setRadioTrackIndex(this.audio.currentTrackIndex);
      this.showToast(`SAITAMA BLUES & RETRO FM: "${track.titleEn}" (${track.titleJp}) ♪`, 'info');
      this.renderHudLabels();
    });
    this.onClick('btn-radio-next', () => {
      this.audio.unlock();
      this.audio.playUiBlip(620);
      const track = this.audio.nextTrack();
      this.state.setRadioTrackIndex(this.audio.currentTrackIndex);
      this.showToast(`SAITAMA BLUES & RETRO FM: "${track.titleEn}" (${track.titleJp}) ♪`, 'info');
      this.renderHudLabels();
    });
    this.onClick('btn-radio-playpause', () => {
      this.audio.unlock();
      this.audio.playUiBlip(600);
      const nextPlaying = !this.state.data.settings.radioPlaying;
      this.state.setRadioPlaying(nextPlaying);
      this.audio.setRadioPlaying(nextPlaying);
      this.renderHudLabels();
    });
    this.onClick('btn-radio-singalong', () => {
      this.audio.unlock();
      this.audio.playUiBlip(650);
      const nextVocal = !this.audio.singAlongVocalEnabled;
      this.audio.setSingAlongVocal(nextVocal);
      const btn = document.getElementById('btn-radio-singalong');
      if (btn) {
        btn.textContent = nextVocal ? '🎤 Sing: Vocal ON' : '🎤 Sing: Lyrics';
        btn.classList.toggle('active-pill', nextVocal);
      }
      this.showToast(
        nextVocal
          ? '🎤 Sing-Along Vocal Mode ON: Singing 80s/90s Saitama Blues lyrics aloud!'
          : '🎤 Sing-Along Lyrics Ticker active (Vocal voice muted).',
        'info'
      );
    });

    const radioVol = document.getElementById('input-radio-volume') as HTMLInputElement | null;
    if (radioVol) {
      radioVol.addEventListener('input', () => {
        this.audio.unlock();
        const val = parseFloat(radioVol.value);
        this.state.setAudioVolume(val);
        this.audio.setVolume(val);
      });
    }

    this.onClick('btn-mode-exit', () => {
      this.audio.playUiBlip(560);
      if (this.player.activeVehicle) {
        this.player.exitVehicle(this.collidersRef, this.state);
        this.showToast('Exited vehicle.', 'info');
      } else if (this.player.activeSeatId) {
        this.player.standUp();
        this.showToast('Stood up.', 'info');
      } else if (this.state.data.currentInterior) {
        this.activeElevatorBuildingId = null;
        this.triggerDoorFade(() => {
          this.player.exitInterior(this.state);
          this.showToast('Exited building to street.', 'info');
          this.renderAll();
        });
        return;
      }
      this.updateLiveHud();
    });

    // Vice City Interior Service Bar buttons
    this.onClick('btn-int-buy-food', () => {
      if (this.viceRef && this.viceRef.purchaseInteriorService('food')) {
        this.updateLiveHud();
      }
    });
    this.onClick('btn-int-buy-armor', () => {
      if (this.viceRef && this.viceRef.purchaseInteriorService('armor')) {
        this.updateLiveHud();
      }
    });
    this.onClick('btn-int-buy-ammo', () => {
      if (this.viceRef && this.viceRef.purchaseInteriorService('ammo')) {
        this.updateLiveHud();
      }
    });
    this.onClick('btn-int-wardrobe', () => this.openWardrobeModal());
    this.onClick('btn-int-save', () => {
      this.audio.playUiBlip(740);
      this.state.saveGame(false);
      this.refreshTitleScreenContinueState();
    });
    this.onClick('btn-int-exit', () => {
      if (this.state.data.currentInterior) {
        this.audio.playUiBlip(560);
        this.activeElevatorBuildingId = null;
        this.triggerDoorFade(() => {
          this.player.exitInterior(this.state);
          this.showToast('Stepped back onto the street.', 'info');
          this.renderAll();
        });
      }
    });

    this.onClick('btn-car-reset', () => {
      this.audio.playUiBlip(520);
      this.player.resetCarPosition(this.state);
      this.showToast('Reset 1986 Coupe to Downtown Boulevard parking.', 'info');
      this.updateLiveHud();
    });

    this.onClick('btn-elevator-close', () => {
      this.audio.playUiBlip(520);
      this.activeElevatorBuildingId = null;
      this.updateLiveHud();
    });

    this.onClick('btn-train-dest-fuji', () => this.handleTrainDestinationSelect('st_fuji'));
    this.onClick('btn-train-dest-hilltop', () =>
      this.handleTrainDestinationSelect('st_hilltop_foot')
    );
    this.onClick('btn-train-dest-showa', () => this.handleTrainDestinationSelect('st_showa'));
    this.onClick('btn-train-dest-chuo', () => this.handleTrainDestinationSelect('st_chuo'));
    this.onClick('btn-train-dest-harukawa', () =>
      this.handleTrainDestinationSelect('st_harukawa')
    );
    this.onClick('btn-train-dest-saitama', () =>
      this.handleTrainDestinationSelect('st_saitama')
    );
    this.onClick('btn-train-disembark', () => {
      this.audio.playUiBlip(560);
      if (this.player.exitTrain(this.state)) {
        this.showToast('Disembarked train onto station platform.', 'info');
        this.updateLiveHud();
      }
    });

    // Wardrobe Modal Controls
    this.onClick('btn-close-wardrobe', () => this.closeModal());
    this.onClick('btn-wardrobe-cancel', () => this.closeModal());
    this.onClick('btn-wardrobe-apply', () => {
      this.audio.playPickupChime();
      this.state.setOutfit(this.previewOutfitId);
      this.player.setOutfit(this.previewOutfitId);
      const outfit = OUTFITS.find((o) => o.id === this.previewOutfitId) || OUTFITS[0];
      this.showToast(`Equipped Outfit: ${outfit.nameEn} (${outfit.nameJp})!`, 'item');
      this.closeModal();
    });

    const wardrobeTabs: Array<{ id: string; cat: 'all' | OutfitCategory }> = [
      { id: 'tab-wardrobe-all', cat: 'all' },
      { id: 'tab-wardrobe-casual', cat: 'casual' },
      { id: 'tab-wardrobe-summer', cat: 'summer' },
      { id: 'tab-wardrobe-school', cat: 'school' },
      { id: 'tab-wardrobe-yukata', cat: 'yukata' },
      { id: 'tab-wardrobe-kimono', cat: 'kimono' },
      { id: 'tab-wardrobe-winter', cat: 'winter' },
      { id: 'tab-wardrobe-raincoat', cat: 'raincoat' },
    ];
    wardrobeTabs.forEach(({ id, cat }) => {
      this.onClick(id, () => {
        this.audio.playUiBlip(600);
        this.selectedWardrobeCategory = cat;
        this.renderWardrobeModal();
      });
    });

    this.onClick('btn-close-arcade', () => {
      this.stopArcadeMinigame();
      this.closeModal();
    });
    this.onClick('btn-arcade-left', () => {
      this.arcadeLane = Math.max(0, this.arcadeLane - 1);
      this.audio.playUiBlip(520);
    });
    this.onClick('btn-arcade-right', () => {
      this.arcadeLane = Math.min(2, this.arcadeLane + 1);
      this.audio.playUiBlip(580);
    });

    this.onClick('interaction-prompt-btn', () => {
      this.triggerPrimaryInteraction();
    });

    this.onClick('btn-dialogue-next', () => {
      this.advanceDialogue();
    });
    this.onClick('btn-dialogue-close', () => {
      this.closeDialogue();
    });

    this.onClick('btn-close-quests', () => this.closeModal());
    this.onClick('btn-close-inventory', () => this.closeModal());
    this.onClick('btn-close-map', () => this.closeModal());
    this.onClick('btn-close-settings', () => this.closeModal());
    this.onClick('btn-close-controls', () => this.closeModal());

    const questTabs: Array<{ id: string; filter: 'all' | 'main' | 'side' | 'completed' }> = [
      { id: 'tab-quest-all', filter: 'all' },
      { id: 'tab-quest-main', filter: 'main' },
      { id: 'tab-quest-side', filter: 'side' },
      { id: 'tab-quest-completed', filter: 'completed' },
    ];
    questTabs.forEach(({ id, filter }) => {
      this.onClick(id, () => {
        this.audio.playUiBlip(600);
        this.selectedQuestFilter = filter;
        this.renderQuestJournalModal();
      });
    });

    this.onClick('btn-map-zoom-in', () => {
      this.audio.playUiBlip(620);
      this.setMapZoom(this.mapZoom + 0.4);
    });
    this.onClick('btn-map-zoom-out', () => {
      this.audio.playUiBlip(560);
      this.setMapZoom(this.mapZoom - 0.4);
    });
    this.onClick('btn-map-zoom-reset', () => {
      this.audio.playUiBlip(580);
      this.mapPanX = 0;
      this.mapPanY = 0;
      this.setMapZoom(1.0);
    });
    this.onClick('btn-map-clear-route', () => {
      this.audio.playUiBlip(520);
      this.state.setNavigationTarget(null);
      this.showToast('Cleared map navigation route.', 'info');
      this.renderTownMapModal();
    });

    this.onClick('btn-pause-resume', () => this.closeModal());
    this.onClick('btn-pause-save', () => {
      this.audio.playUiBlip(740);
      this.state.saveGame(false);
      this.refreshTitleScreenContinueState();
    });
    this.onClick('btn-pause-settings', () => this.openModal('settings'));
    this.onClick('btn-pause-controls', () => this.openModal('controls'));
    this.onClick('btn-pause-unstuck', () => {
      this.audio.playUiBlip(520);
      this.activeElevatorBuildingId = null;
      this.player.recoverToSafePosition(this.state);
      this.state.setCurrentInterior(null);
      this.state.updatePlayerTransform(this.player.position, this.player.rotationY);
      this.closeModal();
      this.showToast('Reset player position to Showa Old Town square.', 'info');
    });
    this.onClick('btn-pause-title', () => {
      this.audio.playUiBlip(480);
      this.state.saveGame(true);
      this.closeModal();
      this.openTitleScreen();
    });

    const filterButtons: Array<{
      id: string;
      filter: 'all' | ItemCategory | 'memories';
    }> = [
      { id: 'tab-inv-all', filter: 'all' },
      { id: 'tab-inv-cassette', filter: 'cassette' },
      { id: 'tab-inv-photograph', filter: 'photograph' },
      { id: 'tab-inv-record', filter: 'record' },
      { id: 'tab-inv-diary', filter: 'diary' },
      { id: 'tab-inv-memories', filter: 'memories' },
    ];
    filterButtons.forEach(({ id, filter }) => {
      this.onClick(id, () => {
        this.audio.playUiBlip(600);
        this.selectedInventoryFilter = filter;
        this.renderInventoryModal();
      });
    });

    const carSpeedInput = document.getElementById(
      'input-setting-carspeed'
    ) as HTMLInputElement | null;
    if (carSpeedInput) {
      carSpeedInput.addEventListener('input', () => {
        const val = parseFloat(carSpeedInput.value);
        this.state.setCarSpeedMultiplier(val);
        this.player.carSpeedMultiplier = val;
        this.renderSettingsModal();
        this.renderHudLabels();
      });
    }

    const volInput = document.getElementById('input-setting-volume') as HTMLInputElement | null;
    if (volInput) {
      volInput.addEventListener('input', () => {
        const val = parseFloat(volInput.value);
        this.state.setAudioVolume(val);
        this.audio.setVolume(val);
        this.renderSettingsModal();
      });
    }
    const ambVolInput = document.getElementById(
      'input-setting-ambient-volume'
    ) as HTMLInputElement | null;
    if (ambVolInput) {
      ambVolInput.addEventListener('input', () => {
        const val = parseFloat(ambVolInput.value);
        this.state.setAmbientVolume(val);
        this.audio.setAmbientVolume(val);
        this.renderSettingsModal();
      });
    }
    this.onClick('btn-setting-mute-toggle', () => {
      const next = !this.state.data.settings.audioMuted;
      this.state.setAudioMuted(next);
      this.audio.setMuted(next);
      this.renderSettingsModal();
    });
    this.onClick('btn-setting-rain-toggle', () => {
      this.state.setRainEnabled(!this.state.data.settings.rainEnabled);
      this.onAtmosphereChange();
      this.renderSettingsModal();
    });
    this.onClick('btn-setting-autocycle-toggle', () => {
      this.state.setAutoTimeCycle(!this.state.data.settings.autoTimeCycle);
      this.renderSettingsModal();
    });
    const todSelect = document.getElementById('select-setting-tod') as HTMLSelectElement | null;
    if (todSelect) {
      todSelect.addEventListener('change', () => {
        this.state.setTimeOfDay(todSelect.value as TimeOfDay);
        this.onAtmosphereChange();
      });
    }
    const seasonSelect = document.getElementById(
      'select-setting-season'
    ) as HTMLSelectElement | null;
    if (seasonSelect) {
      seasonSelect.addEventListener('change', () => {
        this.state.setSeason(seasonSelect.value as SeasonId);
        this.onAtmosphereChange();
      });
    }

    this.onClick('btn-map-goto-neoncoast', () =>
      this.teleportToSpot({ x: 1060, y: 0, z: 0 }, 'neon_coast_island')
    );
    this.onClick('btn-map-goto-fuji', () =>
      this.teleportToSpot({ x: -485, y: 0, z: -55 }, 'fuji_lake_town')
    );
    this.onClick('btn-map-goto-saitama', () =>
      this.teleportToSpot({ x: 425, y: 0, z: 0 }, 'saitama_metropolis')
    );
    this.onClick('btn-map-goto-marina', () =>
      this.teleportToSpot({ x: 675, y: 0, z: 0 }, 'vice_bay_marina')
    );
    this.onClick('btn-map-goto-showa', () =>
      this.teleportToSpot({ x: -40, y: 0, z: 0 }, 'showa_old_town')
    );
    this.onClick('btn-map-goto-downtown', () =>
      this.teleportToSpot({ x: 14, y: 0, z: -31 }, 'downtown_district')
    );
    this.onClick('btn-map-goto-neon', () =>
      this.teleportToSpot({ x: 2, y: 0, z: 0 }, 'nightlife_district')
    );
    this.onClick('btn-map-goto-supermarket', () =>
      this.teleportToSpot({ x: -16, y: 0, z: 24 }, 'neon_district')
    );
    this.onClick('btn-map-goto-residential', () =>
      this.teleportToSpot({ x: -12, y: 0, z: 54 }, 'residential_district')
    );
    this.onClick('btn-map-goto-school', () =>
      this.teleportToSpot({ x: -68, y: 0, z: 72 }, 'school_district')
    );
    this.onClick('btn-map-goto-shrine', () =>
      this.teleportToSpot({ x: -66.5, y: 0, z: -8 }, 'shrine_district')
    );
    this.onClick('btn-map-goto-harukawa', () =>
      this.teleportToSpot({ x: 36, y: 0, z: 0 }, 'harukawa')
    );
    this.onClick('btn-map-goto-riverfront', () =>
      this.teleportToSpot({ x: 60, y: 0, z: 0 }, 'riverfront')
    );
    this.onClick('btn-map-goto-hilltop', () => {
      this.teleportToSpot({ x: -105, y: 14.0, z: -86 }, 'hilltop_viewpoint');
      this.player.triggerPanoramaView();
    });

    this.bindHoldButton('btn-dpad-up', 0, -1);
    this.bindHoldButton('btn-dpad-down', 0, 1);
    this.bindHoldButton('btn-dpad-left', -1, 0);
    this.bindHoldButton('btn-dpad-right', 1, 0);
    this.onClick('btn-touch-interact', () => this.triggerPrimaryInteraction());
  }

  public openWardrobeModal(): void {
    this.audio.playUiBlip(640);
    this.previewOutfitId = this.state.data.selectedOutfitId || 'outfit_casual_retro';
    this.openModal('wardrobe');
  }

  public openElevatorPanel(buildingId: ElevatorBuildingId): void {
    this.audio.playUiBlip(660);
    this.activeElevatorBuildingId = buildingId;
    this.renderElevatorPanel();
    this.updateLiveHud();
  }

  private renderElevatorPanel(): void {
    const panel = document.getElementById('elevator-panel');
    if (!panel) return;
    if (!this.activeElevatorBuildingId || !this.state.data.currentInterior) {
      panel.classList.add('hidden');
      return;
    }

    const bldg = ELEVATOR_BUILDINGS.find((b) => b.id === this.activeElevatorBuildingId);
    if (!bldg) {
      panel.classList.add('hidden');
      return;
    }

    panel.classList.remove('hidden');
    const curStop =
      bldg.floors.find((f) => f.interiorId === this.state.data.currentInterior) || bldg.floors[0];
    this.setText('elevator-building-title', `🛗 ${bldg.nameEn.toUpperCase()} (${bldg.nameJp})`);
    this.setText(
      'elevator-current-floor',
      this.isElevatorRiding ? 'DOORS CLOSING...' : `CURRENT: ${curStop.floorCode}`
    );

    const btnContainer = document.getElementById('elevator-floor-buttons');
    if (!btnContainer) return;
    btnContainer.innerHTML = '';

    bldg.floors.forEach((fl) => {
      const isCurrent = fl.interiorId === this.state.data.currentInterior;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `retro-btn ${isCurrent ? 'retro-btn-primary' : ''}`;
      btn.textContent = `${fl.floorCode} • ${fl.floorLabelEn.replace(/^[0-9A-Z]+\s*•\s*/, '')}`;
      btn.addEventListener('click', () => {
        this.handleElevatorFloorSelect(bldg.id, fl.floorCode);
      });
      btnContainer.appendChild(btn);
    });
  }

  public handleElevatorFloorSelect(buildingId: ElevatorBuildingId, targetFloorCode: string): void {
    const bldg = ELEVATOR_BUILDINGS.find((b) => b.id === buildingId);
    if (!bldg) return;
    const targetStop = bldg.floors.find((f) => f.floorCode === targetFloorCode);
    if (!targetStop) return;

    if (this.state.data.currentInterior === targetStop.interiorId) {
      this.showToast(`Already on ${targetStop.floorLabelEn}.`, 'info');
      return;
    }

    this.isElevatorRiding = true;
    this.audio.playStationAnnouncement();
    this.setText(
      'elevator-status-text',
      `🛗 Doors closing... Riding elevator to ${targetStop.floorLabelEn} (${targetStop.floorLabelJp})...`
    );
    this.player.rideElevatorToFloor(buildingId, targetFloorCode, this.state);
    this.isElevatorRiding = false;
    this.showToast(
      `Ding! Arrived at ${targetStop.floorLabelEn} (${targetStop.floorLabelJp})`,
      'district'
    );
    this.renderElevatorPanel();
    this.renderAll();
  }

  private startArcadeMinigame(): void {
    this.arcadeLane = 1;
    this.arcadeScore = 0;
    this.arcadeObstacles = [
      { lane: 0, y: 20, color: '#ff4da6' },
      { lane: 2, y: -90, color: '#ffd43b' },
    ];
    this.openModal('arcade');
    if (this.arcadeTimer !== null) window.clearInterval(this.arcadeTimer);
    this.arcadeTimer = window.setInterval(() => this.tickArcadeMinigame(), 45);
  }

  private stopArcadeMinigame(): void {
    if (this.arcadeTimer !== null) {
      window.clearInterval(this.arcadeTimer);
      this.arcadeTimer = null;
    }
  }

  private tickArcadeMinigame(): void {
    if (this.activeModal !== 'arcade' || !this.arcadeCtx) return;
    const ctx = this.arcadeCtx;
    const w = 420;
    const h = 250;

    this.arcadeScore += 25;
    if (this.arcadeScore > this.arcadeHiScore) {
      this.arcadeHiScore = this.arcadeScore;
    }
    this.setText('arcade-score-val', String(this.arcadeScore));
    this.setText('arcade-hiscore-val', String(this.arcadeHiScore));

    ctx.fillStyle = '#181030';
    ctx.fillRect(0, 0, w, 72);
    ctx.fillStyle = '#ff5c33';
    ctx.beginPath();
    ctx.arc(w / 2, 72, 34, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#242b3d';
    ctx.fillRect(0, 72, w, h - 72);

    const laneX = [115, 210, 305];
    ctx.strokeStyle = '#42d9e8';
    ctx.lineWidth = 2;
    ctx.strokeRect(68, 72, 284, h - 72);

    ctx.strokeStyle = '#ffd43b';
    ctx.setLineDash([12, 10]);
    for (const divX of [162, 258]) {
      ctx.beginPath();
      ctx.moveTo(divX, 72);
      ctx.lineTo(divX, h);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    for (let i = 0; i < this.arcadeObstacles.length; i++) {
      const obs = this.arcadeObstacles[i];
      obs.y += 7.5;
      if (obs.y > h) {
        obs.y = 75;
        obs.lane = (obs.lane + 1 + Math.floor(Math.random() * 2)) % 3;
      }
      const ox = laneX[obs.lane];
      ctx.fillStyle = obs.color;
      ctx.fillRect(ox - 18, obs.y, 36, 26);

      if (obs.lane === this.arcadeLane && obs.y > 188 && obs.y < 228) {
        this.arcadeScore = Math.max(0, this.arcadeScore - 150);
      }
    }

    const px = laneX[this.arcadeLane];
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px - 20, 202, 40, 30);
    ctx.fillStyle = '#171f2c';
    ctx.fillRect(px - 16, 208, 32, 14);
    ctx.fillStyle = '#ff2e2e';
    ctx.fillRect(px - 18, 228, 10, 4);
    ctx.fillRect(px + 8, 228, 10, 4);
  }

  private handleTrainDestinationSelect(destId: TrainStationId): void {
    const dest = TRAIN_STATIONS.find((s) => s.id === destId);
    if (!dest) return;
    if (this.player.currentStationId === destId && this.player.trainState !== 'travelling') {
      this.showToast(`Train is already at ${dest.nameEn} (${dest.nameJp}).`, 'info');
      return;
    }
    if (this.player.departTrainTo(destId)) {
      this.showToast(`Departing for ${dest.nameEn} (${dest.nameJp}) — Doors closing!`, 'district');
      this.updateLiveHud();
    }
  }

  private bindHoldButton(id: string, dx: number, dz: number): void {
    const el = document.getElementById(id);
    if (!el) return;
    const start = (e: Event) => {
      e.preventDefault();
      this.player.setTouchMove(dx, dz, false);
    };
    const end = (e: Event) => {
      e.preventDefault();
      this.player.setTouchMove(0, 0, false);
    };
    el.addEventListener('mousedown', start);
    el.addEventListener('mouseup', end);
    el.addEventListener('mouseleave', end);
    el.addEventListener('touchstart', start, { passive: false });
    el.addEventListener('touchend', end, { passive: false });
  }

  private onClick(id: string, handler: () => void): void {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('click', handler);
    }
  }

  private teleportToSpot(
    target: { x: number; y: number; z: number },
    district: DistrictId
  ): void {
    if (this.player.activeSeatId) this.player.standUp();
    if (this.player.activeVehicle) this.player.exitVehicle(this.collidersRef, this.state);
    if (this.player.trainState !== 'none') this.player.exitTrain(this.state);
    if (this.state.data.currentInterior) this.state.setCurrentInterior(null);
    this.activeElevatorBuildingId = null;

    this.player.setPosition({ x: target.x, y: target.y, z: target.z }, 0);
    this.state.updatePlayerTransform(this.player.position, this.player.rotationY);
    this.closeModal();
    this.showDistrictTransitionBanner(district);
  }

  public refreshTitleScreenContinueState(): void {
    const continueBtn = document.getElementById(
      'btn-title-continue'
    ) as HTMLButtonElement | null;
    const saveMetaEl = document.getElementById('title-save-meta');
    const summary = this.state.getSaveSummary();

    if (continueBtn) {
      continueBtn.disabled = !summary;
      continueBtn.classList.toggle('btn-disabled', !summary);
    }

    if (saveMetaEl) {
      if (summary) {
        const questLabel =
          QUEST_INFO[summary.questState as keyof typeof QUEST_INFO]?.stepLabel ||
          summary.questState;
        saveMetaEl.textContent = `Saved Journey Available • ${summary.districtName} • ${questLabel} • ${summary.itemCount}/${COLLECTIBLES.length} Items`;
      } else {
        saveMetaEl.textContent =
          'No previous save file found in LocalStorage. Start a New Game to begin.';
      }
    }
  }

  public openTitleScreen(): void {
    this.isTitleScreenOpen = true;
    this.activeModal = 'none';
    this.isDialogueOpen = false;
    this.activeElevatorBuildingId = null;
    this.stopArcadeMinigame();
    this.syncControlsLock();
    this.refreshTitleScreenContinueState();
    this.renderAll();
  }

  public closeTitleScreen(): void {
    this.isTitleScreenOpen = false;
    this.syncControlsLock();
    this.renderAll();
  }

  public openModal(modal: ModalId): void {
    this.activeModal = modal;
    this.syncControlsLock();
    this.renderAll();
  }

  public closeModal(): void {
    this.audio.playUiBlip(480);
    this.stopArcadeMinigame();
    this.activeModal = 'none';
    this.syncControlsLock();
    this.renderAll();
  }

  public toggleModal(modal: ModalId): void {
    this.audio.playUiBlip(580);
    if (this.isDialogueOpen) return;
    if (this.activeModal === modal) {
      this.closeModal();
    } else {
      this.openModal(modal);
    }
  }

  public openNeonCoastCity(): void {
    if (this.isNeonCoastOpen) return;
    if (!this.isTitleScreenOpen) {
      this.state.saveGame(true);
    }
    this.activeModal = 'none';
    this.isMenuDrawerOpen = false;
    this.isNeonCoastOpen = true;
    this.audio.setMuted(true);
    this.syncControlsLock();
    const overlay = document.getElementById('neon-coast-overlay');
    const frame = document.getElementById('neon-coast-frame') as HTMLIFrameElement | null;
    if (frame) {
      frame.src = '/neon-coast/index.html';
    }
    if (overlay) {
      overlay.classList.remove('hidden');
    }
    if (frame) {
      window.setTimeout(() => frame.focus(), 80);
    }
  }

  public closeNeonCoastCity(): void {
    if (!this.isNeonCoastOpen) return;
    const overlay = document.getElementById('neon-coast-overlay');
    const frame = document.getElementById('neon-coast-frame') as HTMLIFrameElement | null;
    if (overlay) {
      overlay.classList.add('hidden');
    }
    if (frame) {
      frame.src = 'about:blank';
    }
    this.isNeonCoastOpen = false;
    this.audio.setMuted(this.state.data.settings.audioMuted);
    this.syncControlsLock();
    this.renderAll();
    this.showToast('Returned to NATSUKAGE ’86.', 'info');
  }

  private syncControlsLock(): void {
    this.player.controlsLocked =
      this.isTitleScreenOpen || this.isDialogueOpen || this.activeModal !== 'none' || this.isNeonCoastOpen;
    if (this.player.controlsLocked) {
      this.player.clearKeys();
    }
  }

  public handleGlobalKeyDown(e: KeyboardEvent): void {
    if (this.isNeonCoastOpen) {
      return;
    }
    const targetTag = (e.target as HTMLElement | null)?.tagName;
    if (targetTag === 'INPUT' || targetTag === 'TEXTAREA' || targetTag === 'SELECT') {
      return;
    }

    if (this.isTitleScreenOpen) {
      if (e.code === 'Escape' && this.activeModal !== 'none') {
        e.preventDefault();
        this.closeModal();
      }
      return;
    }

    // Track GTA Vice City-style typed cheat codes even if an earlier letter opened a modal
    if (e.key && e.key.length === 1 && /[a-zA-Z]/.test(e.key) && !e.ctrlKey && !e.metaKey) {
      this.cheatKeyBuffer = (this.cheatKeyBuffer + e.key.toLowerCase()).slice(-20);
      const cheatMatches = [
        'preciousprotection', 'youwonttakemealive', 'leavemealone', 'nuttertools',
        'thugstools', 'aspirine', 'hesoyam', 'helicopter', 'panzer', 'seaways',
        'neoncity', 'car', 'bike', 'tank', 'heli', 'boat', 'speed', 'fuji', 'neon', 'coast', 'cash', 'nocops', 'weapons'
      ];
      for (const word of cheatMatches) {
        if (this.cheatKeyBuffer.endsWith(word)) {
          this.cheatKeyBuffer = '';
          this.executeCheatCode(word);
          return;
        }
      }
    }

    if (this.activeModal === 'arcade') {
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') {
        e.preventDefault();
        this.arcadeLane = Math.max(0, this.arcadeLane - 1);
      } else if (e.code === 'KeyD' || e.code === 'ArrowRight') {
        e.preventDefault();
        this.arcadeLane = Math.min(2, this.arcadeLane + 1);
      } else if (e.code === 'Escape') {
        e.preventDefault();
        this.closeModal();
      }
      return;
    }

    if (this.isDialogueOpen) {
      if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        this.advanceDialogue();
      } else if (e.code === 'Escape') {
        e.preventDefault();
        this.closeDialogue();
      }
      return;
    }

    if (e.code === "Tab" && this.activeModal === "none") {
      e.preventDefault();
      this.audio.playUiBlip(600);
      this.isMenuDrawerOpen = !this.isMenuDrawerOpen;
      this.updateLiveHud();
      return;
    }

    if (e.code === "Escape") {
      e.preventDefault();
      if (this.isMenuDrawerOpen) {
        this.isMenuDrawerOpen = false;
        this.updateLiveHud();
        return;
      }
      if (this.isTrackBuilderOpen) {
        this.isTrackBuilderOpen = false;
        this.updateLiveHud();
        return;
      }
      if (this.activeElevatorBuildingId) {
        this.activeElevatorBuildingId = null;
        this.updateLiveHud();
        return;
      }
      if (this.activeModal !== 'none') {
        this.closeModal();
      } else {
        this.openModal('pause');
      }
      return;
    }

    // [1]-[6] Switch GTA Weapons
    if (this.activeModal === "none" && this.viceRef) {
      const digitMap: Record<string, number> = {
        Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Digit5: 4, Digit6: 5,
      };
      if (e.code in digitMap) {
        const wId = WEAPON_ORDER[digitMap[e.code]];
        if (wId) {
          e.preventDefault();
          this.viceRef.selectWeapon(wId);
          this.showToast(`Equipped: ${VICE_WEAPONS[wId].icon} ${VICE_WEAPONS[wId].name}`, "info");
          this.updateLiveHud();
          return;
        }
      }
    }

    // [G] Carjack any nearby moving traffic car GTA-style!
    if (e.code === "KeyG" && this.activeModal === "none" && this.viceRef) {
      e.preventDefault();
      if (!this.viceRef.tryCarjackNearestTrafficCar(this.player, this.worldRef, this.state)) {
        this.showToast("Get closer to a moving traffic car and press [G] to carjack it!", "info");
      }
      this.updateLiveHud();
      return;
    }

    // [F] fires Equipped GTA Weapon (or Tank 105mm Cannon when in Tank!)
    if (e.code === "KeyF" && this.activeModal === "none") {
      e.preventDefault();
      if (this.player.activeVehicle === "tank") {
        this.triggerTankCannonFire();
        if (this.viceRef) {
          this.viceRef.triggerTankBlast(
            this.player.tankPos.x,
            this.player.position.y,
            this.player.tankPos.z,
            this.player.tankPos.rotationY,
            this.worldRef
          );
        }
      } else if (this.viceRef) {
        this.viceRef.fireCurrentWeapon(this.player.position, this.player.rotationY, this.worldRef);
        this.updateLiveHud();
      }
      return;
    }

    // [B] toggles the Minecraft-style Railway Track Builder panel
    if (e.code === 'KeyB' && this.activeModal === 'none') {
      e.preventDefault();
      this.audio.playUiBlip(600);
      this.isTrackBuilderOpen = !this.isTrackBuilderOpen;
      this.updateLiveHud();
      return;
    }

    // [T] places a 3D Railway Track segment right in front of the player
    if (e.code === 'KeyT' && this.activeModal === 'none') {
      e.preventDefault();
      const seg = this.player.placeCustomRailSegment(this.worldRef, this.state);
      this.showToast(
        `🛤️ Placed 3D Railway Track Segment #${this.state.data.customRails.length} at (${seg.x}, ${seg.z})!`,
        'item'
      );
      this.updateLiveHud();
      return;
    }

    if (e.code === 'KeyC') {
      e.preventDefault();
      if (this.activeModal === 'wardrobe') {
        this.closeModal();
      } else {
        this.openWardrobeModal();
      }
      return;
    }

    if (e.code === 'KeyJ') {
      e.preventDefault();
      this.toggleModal('quests');
      return;
    }

    if (e.code === 'KeyI') {
      e.preventDefault();
      this.toggleModal('inventory');
      return;
    }

    if (e.code === 'KeyM') {
      e.preventDefault();
      this.toggleModal('map');
      return;
    }

    if (e.code === 'Space' && this.player.activeSeatId && this.activeModal === 'none') {
      e.preventDefault();
      this.player.standUp();
      this.showToast('Stood up.', 'info');
      this.updateLiveHud();
      return;
    }

    if (e.code === 'KeyE' && this.activeModal === 'none') {
      e.preventDefault();
      this.triggerPrimaryInteraction();
    }
  }

  public triggerPrimaryInteraction(): void {
    if (this.isTitleScreenOpen || this.activeModal !== 'none') return;
    if (this.isDialogueOpen) {
      this.advanceDialogue();
      return;
    }

    const candidate = this.player.findNearestInteraction(this.state.data);
    if (!candidate) return;

    if (candidate.type === 'item') {
      const collected = this.state.collectItem(candidate.id);
      if (collected) {
        this.audio.playPickupChime();
        this.selectedItemId = candidate.id;
      }
      return;
    }

    if (candidate.type === 'door_enter') {
      const intId = candidate.id as keyof typeof INTERIORS;
      const intDef = INTERIORS[intId];
      if (intDef) {
        this.audio.playUiBlip(700);
        this.activeElevatorBuildingId = null;
        this.triggerDoorFade(() => {
          if (this.player.enterInterior(intId, this.state)) {
            this.showToast(`Entered ${intDef.nameEn} (${intDef.nameJp})`, 'district');
            this.renderAll();
          }
        });
      }
      return;
    }

    if (candidate.type === 'door_exit') {
      this.activeElevatorBuildingId = null;
      this.audio.playUiBlip(560);
      this.triggerDoorFade(() => {
        if (this.player.exitInterior(this.state)) {
          const dInfo = DISTRICTS[this.state.data.currentDistrict];
          this.showToast(`Stepped outside into ${dInfo.nameEn} (${dInfo.nameJp})`, 'info');
          this.renderAll();
        }
      });
      return;
    }

    if (candidate.type === 'elevator') {
      const bldgId = candidate.id as ElevatorBuildingId;
      this.openElevatorPanel(bldgId);
      return;
    }

    if (candidate.type === 'stairs') {
      const [bldgId, floorCode] = candidate.id.split(':') as [ElevatorBuildingId, string];
      this.handleElevatorFloorSelect(bldgId, floorCode);
      return;
    }

    if (candidate.type === 'wardrobe') {
      this.openWardrobeModal();
      return;
    }

    if (candidate.type === 'seat') {
      if (this.player.activeSeatId) {
        this.audio.playUiBlip(540);
        this.player.standUp();
        this.showToast('Stood up.', 'info');
      } else if (this.player.sitOnSeat(candidate.id)) {
        this.audio.playUiBlip(620);
        this.showToast(
          `Sitting at ${candidate.label} (${candidate.labelJp}). Press [E] or [Space] to stand up.`,
          'info'
        );
      }
      this.updateLiveHud();
      return;
    }

    if (candidate.type === 'vehicle') {
      if (this.player.activeVehicle) {
        this.audio.playUiBlip(520);
        this.player.exitVehicle(this.collidersRef, this.state);
        this.showToast('Exited vehicle.', 'info');
      } else {
        const vType = candidate.id as VehicleType;
        if (this.player.enterVehicle(vType, this.state)) {
          this.audio.playUiBlip(680);
          const msgs: Record<VehicleType, string> = {
            car: 'Driving 1986 Sprinter Coupe! W/S: Accel/Brake, A/D: Steer, Space: Handbrake, E: Exit',
            bicycle: 'Riding Retro Bicycle! W/S: Pedal/Brake, A/D: Steer, E: Dismount',
            tank: 'Boarded Type-74 Military Tank! W/S/A/D: Drive, [F]: Fire 105mm Cannon (Ignites buildings for 30s), E: Exit',
            helicopter: 'Piloting Vice Sky Helicopter! W/S/A/D: Fly, Space/R: Ascend, Shift/Q: Descend, E: Land & Exit',
            boat: 'Cruising Vice Bay Speedboat! W/S/A/D: Sail across River, Bay & Crater Lake, E: Exit',
          };
          this.showToast(msgs[vType], 'info');
        }
      }
      this.updateLiveHud();
      return;
    }

    if (candidate.type === 'train_board') {
      if (this.player.trainState !== 'none') {
        if (
          this.player.trainState === 'boarded_stationary' ||
          this.player.trainState === 'arrived' ||
          this.player.trainState === 'custom_rail_tour'
        ) {
          this.audio.playUiBlip(560);
          this.player.exitTrain(this.state);
          this.showToast('Stepped off the train.', 'info');
        }
      } else {
        const stId = candidate.id as TrainStationId;
        if (this.player.boardTrain(stId, this.state)) {
          this.audio.playStationAnnouncement();
          this.showToast(
            'Boarded 3-Town Express Train! Choose any of the 6 stations (Mt. Fuji to Saitama Vice) to depart.',
            'district'
          );
        }
      }
      this.updateLiveHud();
      return;
    }

    if (candidate.type === 'activity') {
      const act = WORLD_ACTIVITIES.find((a) => a.id === candidate.id);
      if (!act) return;
      this.audio.playPickupChime();
      this.state.completeActivity(act.id, act.memoryToUnlock, act.completesSideQuestId);
      this.showToast(act.toastMessage, 'item');
      if (act.triggersPanoramaCamera) {
        this.player.triggerPanoramaView();
      }
      if (act.opensArcadeGame) {
        this.startArcadeMinigame();
        return;
      }
      if (act.opensWardrobe) {
        this.openWardrobeModal();
        return;
      }
      this.startDialogue(
        'activity',
        [
          {
            speaker: act.dialogueTitle,
            speakerJp: act.dialogueJp,
            role: act.label,
            text: act.dialogueText,
            jpFlavor: `【${act.labelJp}】`,
          },
        ],
        null
      );
      return;
    }

    if (candidate.type === 'npc') {
      const npc = NPCS.find((n) => n.id === candidate.id);
      if (!npc) return;
      this.audio.playUiBlip(680);
      const dialoguePack = npc.getDialogue(this.state.data);
      this.startDialogue(npc.id, dialoguePack.lines, () => {
        if (dialoguePack.onComplete) {
          const prevQuest = this.state.data.questState;
          const toastMsg = dialoguePack.onComplete(this.state.data);
          this.state.saveGame(true);
          this.state.notify();
          if (this.state.data.questState === 'completed' && prevQuest !== 'completed') {
            this.audio.playQuestCompleteFanfare();
          }
          if (toastMsg) {
            this.showToast(toastMsg, 'quest');
          }
        }
      });
      return;
    }

    if (candidate.type === 'landmark') {
      const lm = LANDMARKS.find((l) => l.id === candidate.id);
      if (!lm) return;
      this.audio.playUiBlip(610);
      this.startDialogue(
        'signpost',
        [
          {
            speaker: lm.name,
            speakerJp: lm.nameJp,
            role: DISTRICTS[lm.district].nameEn,
            text: lm.description,
            jpFlavor: `【${lm.nameJp}】 — ${DISTRICTS[lm.district].nameJp}`,
          },
        ],
        null
      );
    }
  }

  public startDialogue(
    npcId: string,
    lines: DialogueLine[],
    onComplete: (() => void) | null
  ): void {
    this.isDialogueOpen = true;
    this.currentDialogueNpcId = npcId;
    this.currentDialogueLines = lines;
    this.currentDialogueIndex = 0;
    this.currentDialogueCompleteCb = onComplete;
    this.syncControlsLock();
    this.renderDialogueBox();
  }

  public advanceDialogue(): void {
    if (!this.isDialogueOpen) return;
    this.audio.playUiBlip(640);
    if (this.currentDialogueIndex < this.currentDialogueLines.length - 1) {
      this.currentDialogueIndex++;
      this.renderDialogueBox();
    } else {
      const cb = this.currentDialogueCompleteCb;
      this.closeDialogue();
      if (cb) cb();
    }
  }

  public closeDialogue(): void {
    this.isDialogueOpen = false;
    this.currentDialogueLines = [];
    this.currentDialogueIndex = 0;
    this.currentDialogueCompleteCb = null;
    this.syncControlsLock();
    this.renderDialogueBox();
  }

  public showViceOverlayBanner(
    title: string,
    subtitle: string,
    theme: "passed" | "wasted" | "busted" | "radio"
  ): void {
    const el = document.getElementById("vice-overlay-banner");
    if (!el) return;
    this.setText("vice-overlay-title", title);
    this.setText("vice-overlay-sub", subtitle);
    el.className = `vice-overlay-banner theme-${theme}`;
    el.classList.remove("hidden");
    if (this.viceBannerTimeout !== null) {
      window.clearTimeout(this.viceBannerTimeout);
    }
    if (theme === "passed" || theme === "radio") {
      this.viceBannerTimeout = window.setTimeout(() => {
        el.classList.add("hidden");
      }, 3600);
    }
  }

  public hideViceOverlayBanner(): void {
    const el = document.getElementById("vice-overlay-banner");
    if (el) el.classList.add("hidden");
  }

  public showDistrictTransitionBanner(districtId: DistrictId): void {
    const banner = document.getElementById("district-transition-banner");
    const jpEl = document.getElementById("banner-district-jp");
    const enEl = document.getElementById("banner-district-en");
    const subEl = document.getElementById("banner-district-sub");
    if (!banner || !jpEl || !enEl || !subEl) return;

    // Never overlap center panels (Train, Track Builder, Elevator)
    if (this.player.trainState !== "none" || this.isTrackBuilderOpen || this.activeElevatorBuildingId) {
      banner.classList.add("hidden");
      return;
    }

    const info = DISTRICTS[districtId] || DISTRICTS.showa_old_town;
    jpEl.textContent = info.nameJp;
    enEl.textContent = info.nameEn;
    subEl.textContent = info.eraTag;

    banner.classList.remove("hidden");
    banner.classList.add("banner-visible");

    if (this.districtBannerTimeout !== null) {
      window.clearTimeout(this.districtBannerTimeout);
    }
    this.districtBannerTimeout = window.setTimeout(() => {
      banner.classList.remove("banner-visible");
      banner.classList.add("hidden");
    }, 1700);
  }

  public showToast(
    message: string,
    kind: "info" | "quest" | "item" | "district" = "info"
  ): void {
    const container = document.getElementById("toast-container");
    if (!container) return;

    // Keep at most 1 single compact toast on screen so toasts never stack up!
    container.innerHTML = "";

    const toast = document.createElement("div");
    toast.className = `toast-card toast-${kind}`;
    toast.textContent = message;
    container.appendChild(toast);

    window.setTimeout(() => {
      toast.classList.add("toast-fade");
      window.setTimeout(() => toast.remove(), 250);
    }, 2400);
  }

  public renderAll(): void {
    const titleEl = document.getElementById('title-screen');
    const hudEl = document.getElementById('game-hud');
    if (titleEl) titleEl.classList.toggle('hidden', !this.isTitleScreenOpen);
    if (hudEl) hudEl.classList.toggle('hidden', this.isTitleScreenOpen);

    this.renderHudLabels();
    this.updateLiveHud();
    this.renderDialogueBox();
    this.renderModals();
  }

  private renderHudLabels(): void {
    const currentInt = this.state.data.currentInterior;
    const floorBadge = document.getElementById('hud-floor-badge');
    if (currentInt && INTERIORS[currentInt]) {
      const intDef = INTERIORS[currentInt];
      this.setText('hud-district-jp', intDef.nameJp);
      this.setText('hud-district-en', intDef.nameEn);
      this.setText('hud-district-era', intDef.subtitle);
      if (floorBadge) {
        floorBadge.classList.remove('hidden');
        floorBadge.textContent = intDef.floorTag || '1F';
      }
    } else {
      const dInfo = DISTRICTS[this.state.data.currentDistrict] || DISTRICTS.showa_old_town;
      this.setText('hud-district-jp', dInfo.nameJp);
      this.setText('hud-district-en', dInfo.nameEn);
      this.setText('hud-district-era', dInfo.eraTag);
      if (floorBadge) {
        floorBadge.classList.add('hidden');
      }
    }

    const qInfo = QUEST_INFO[this.state.data.questState];
    this.setText('hud-quest-title', `${qInfo.title} (${qInfo.titleJp})`);
    this.setText('hud-quest-step', qInfo.stepLabel);
    this.setText('hud-quest-obj', qInfo.objective);
    this.setText('hud-quest-hint', qInfo.hint);

    const questBadge = document.getElementById('hud-quest-status-pill');
    if (questBadge) {
      questBadge.textContent =
        this.state.data.questState === 'completed' ? 'COMPLETED' : 'ACTIVE QUEST';
      questBadge.className =
        this.state.data.questState === 'completed'
          ? 'quest-pill quest-pill-done'
          : 'quest-pill quest-pill-active';
    }

    this.setText(
      'hud-inventory-count',
      `${this.state.data.inventoryIds.length}/${COLLECTIBLES.length}`
    );
    this.setText(
      'hud-landmarks-count',
      `${this.state.data.discoveredLocationIds.length}/${LANDMARKS.length}`
    );

    // Season Pills
    const seasons: SeasonId[] = ['summer', 'spring', 'winter'];
    seasons.forEach((sec) => {
      const btn = document.getElementById(`btn-season-${sec}`);
      if (btn) {
        btn.classList.toggle('active-pill', this.state.data.settings.season === sec);
      }
    });

    // Time of Day Pills
    const tods: TimeOfDay[] = ['afternoon', 'sunset', 'evening', 'night'];
    tods.forEach((t) => {
      const btn = document.getElementById(`btn-tod-${t}`);
      if (btn) {
        btn.classList.toggle('active-pill', this.state.data.settings.timeOfDay === t);
      }
    });

    const rainBtn = document.getElementById('btn-hud-rain');
    if (rainBtn) {
      rainBtn.classList.toggle('active-pill', this.state.data.settings.rainEnabled);
      rainBtn.textContent = this.state.data.settings.rainEnabled ? 'Rain: ON ☔' : 'Rain: OFF ☁';
    }

    const muteBtn = document.getElementById('btn-hud-mute');
    if (muteBtn) {
      muteBtn.textContent = this.state.data.settings.audioMuted ? 'Audio: Muted 🔇' : 'Audio: ON 🔊';
    }

    const speedMult = this.state.data.settings.carSpeedMultiplier || 1.0;
    const speedBtn = document.getElementById('btn-car-speed-boost');
    if (speedBtn) {
      speedBtn.textContent = `⚡ Speed: ${speedMult.toFixed(1)}x`;
      speedBtn.classList.toggle('active-pill', speedMult > 1.0);
    }

    const track = RADIO_TRACKS[this.state.data.settings.radioTrackIndex] || RADIO_TRACKS[0];
    this.setText('hud-radio-title', `${track.titleEn} (${track.titleJp})`);
    this.setText('hud-radio-mood', track.mood);
    const lyric = this.audio.getCurrentLyric();
    this.setText('hud-lyric-en', `🎤 Sing-Along: ${lyric.en}`);
    this.setText('hud-lyric-jp', `「${lyric.jp}」`);

    const radioPlaying =
      this.state.data.settings.radioPlaying && !this.state.data.settings.audioMuted;
    this.setText('hud-radio-status', radioPlaying ? 'ON AIR' : 'PAUSED');
    const playPauseBtn = document.getElementById('btn-radio-playpause');
    if (playPauseBtn) {
      playPauseBtn.textContent = this.state.data.settings.radioPlaying ? '⏸ Pause' : '▶ Play';
      playPauseBtn.classList.toggle('active-pill', this.state.data.settings.radioPlaying);
    }
    const radioVol = document.getElementById('input-radio-volume') as HTMLInputElement | null;
    if (radioVol) {
      radioVol.value = String(this.state.data.settings.audioVolume);
    }
  }

  public updateLiveHud(): void {
    const menuDrawer = document.getElementById("hud-menu-drawer");
    if (menuDrawer) {
      menuDrawer.classList.toggle("hidden", !this.isMenuDrawerOpen);
    }
    const menuToggleBtn = document.getElementById("btn-hud-menu-toggle");
    if (menuToggleBtn) {
      menuToggleBtn.innerHTML = this.isMenuDrawerOpen
        ? 'Close <kbd>Tab</kbd>'
        : 'Menu <kbd>Tab</kbd>';
    }

    // Update Authentic GTA Vice City Top-Right HUD & Mission Bar
    if (this.viceRef) {
      this.setText("vice-clock", this.viceRef.getFormattedClock());
      this.setText("vice-cash", this.viceRef.getFormattedCash());
      const hp = Math.round(this.viceRef.health);
      const ar = Math.round(this.viceRef.armor);
      this.setText("vice-health-val", String(hp));
      this.setText("vice-armor-val", String(ar));
      const hpBar = document.getElementById("vice-health-fill");
      if (hpBar) hpBar.style.width = `${Math.max(0, Math.min(100, hp))}%`;
      const arBar = document.getElementById("vice-armor-fill");
      if (arBar) arBar.style.width = `${Math.max(0, Math.min(100, ar))}%`;

      const starsWrap = document.getElementById("vice-wanted-stars");
      if (starsWrap) {
        const stars = starsWrap.querySelectorAll(".vice-star");
        stars.forEach((el, idx) => {
          el.classList.toggle("star-active", idx < this.viceRef!.wantedLevel);
        });
      }

      const wep = VICE_WEAPONS[this.viceRef.currentWeapon];
      this.renderViceWeaponIcon(wep.id);
      this.setText("vice-weapon-name", wep.name);
      this.setText("vice-weapon-ammo", wep.isMelee ? "∞" : String(this.viceRef.ammo[wep.id]));

      const missionBar = document.getElementById("vice-mission-bar");
      if (missionBar) {
        const m = this.viceRef.activeMission;
        missionBar.classList.toggle("hidden", !m);
        if (m) {
          const secs = Math.max(0, Math.ceil(this.viceRef.missionTimer));
          const mm = String(Math.floor(secs / 60)).padStart(2, "0");
          const ss = String(secs % 60).padStart(2, "0");
          this.setText("vice-mission-title", `MISSION: ${m.title}`);
          this.setText("vice-mission-timer", `${mm}:${ss}`);
          if (m.type === "rampage") {
            this.setText(
              "vice-mission-obj",
              `Wreck NCPD Cruisers or ignite buildings: ${this.viceRef.missionKills} / ${m.targetKills || 3} (Press [F] to Fire)`
            );
          } else {
            const cp = m.checkpoints[this.viceRef.missionCheckpointIndex];
            this.setText(
              "vice-mission-obj",
              cp
                ? `Target (${this.viceRef.missionCheckpointIndex + 1}/${m.checkpoints.length}): ${cp.label}`
                : m.description
            );
          }
        }
      }
    }

    const modeCard = document.getElementById("hud-mode-card");
    const resetCarBtn = document.getElementById("btn-car-reset");
    const tankFireBtn = document.getElementById("btn-tank-fire");
    const heliUpBtn = document.getElementById("btn-heli-up");
    const heliDownBtn = document.getElementById("btn-heli-down");
    if (modeCard) {
      const vType = this.player.activeVehicle;
      const hasVehicle = vType !== null;
      const hasSeat = this.player.activeSeatId !== null;
      const hasInterior = this.state.data.currentInterior !== null;

      if (hasVehicle && vType) {
        modeCard.classList.remove('hidden');
        const badges: Record<VehicleType, string> = {
          car: `DRIVING CAR (${(this.state.data.settings.carSpeedMultiplier || 1).toFixed(1)}x)`,
          bicycle: 'RIDING BICYCLE',
          tank: 'MILITARY TANK',
          helicopter: `AIRBORNE (${this.player.position.y.toFixed(0)}m ALT)`,
          boat: 'SAILING BOAT',
        };
        const titles: Record<VehicleType, string> = {
          car: '1986 Sprinter Coupe (AE86)',
          bicycle: 'Retro City Bicycle',
          tank: 'Type-74 Armored Battle Tank',
          helicopter: 'Vice Sky Chopper Helicopter',
          boat: 'Vice Bay Twin-Outboard Speedboat',
        };
        const subs: Record<VehicleType, string> = {
          car: 'W/S: Accel/Reverse • A/D: Steer • Space: Handbrake • E: Exit',
          bicycle: 'W/S: Pedal/Brake • A/D: Steer • E: Dismount',
          tank: 'W/S/A/D: Drive • [F]: Fire Cannon (Ignites Building for 30s) • E: Exit',
          helicopter: 'W/S/A/D: Fly • Space/R: Ascend • Shift/Q: Descend • E: Land & Exit',
          boat: 'W/S/A/D: Cruise Water & Coast • Space: Brake • E: Exit',
        };
        this.setText('hud-mode-badge', badges[vType]);
        this.setText('hud-speed-display', `${this.player.getSpeedKmh()} km/h`);
        this.setText('hud-mode-label', titles[vType]);
        this.setText('hud-mode-sub', subs[vType]);
        this.setText('btn-mode-exit', `[E] Exit ${vType.toUpperCase()}`);
        if (resetCarBtn) resetCarBtn.classList.toggle("hidden", vType !== "car");
        if (tankFireBtn) tankFireBtn.classList.toggle("hidden", vType !== "tank");
        if (heliUpBtn) heliUpBtn.classList.toggle("hidden", vType !== "helicopter");
        if (heliDownBtn) heliDownBtn.classList.toggle("hidden", vType !== "helicopter");
      } else if (hasSeat) {
        modeCard.classList.remove('hidden');
        this.setText('hud-mode-badge', 'SEATED');
        this.setText('hud-speed-display', 'RESTING');
        this.setText('hud-mode-label', 'Seated & Relaxing');
        this.setText('hud-mode-sub', 'Enjoy the atmosphere • Press [E] or [Space] to stand up');
        this.setText('btn-mode-exit', '[E / Space] Stand Up');
        if (resetCarBtn) resetCarBtn.classList.add("hidden");
        if (tankFireBtn) tankFireBtn.classList.add("hidden");
        if (heliUpBtn) heliUpBtn.classList.add("hidden");
        if (heliDownBtn) heliDownBtn.classList.add("hidden");
      } else {
        modeCard.classList.add('hidden');
      }

      // Live Busted Warning Meter
      const bustWrap = document.getElementById('vice-bust-warning');
      const bustFill = document.getElementById('vice-bust-fill');
      if (bustWrap && bustFill && this.viceRef) {
        const showBust = this.viceRef.bustProgress > 0.05 && this.viceRef.playerStatus === 'alive';
        bustWrap.classList.toggle('hidden', !showBust);
        if (showBust) {
          bustFill.style.width = `${Math.round(this.viceRef.bustProgress * 100)}%`;
        }
      }

      // Combat Target-Lock Crosshair & Hitmarker Feedback
      const reticleEl = document.getElementById('vice-reticle');
      const hitmarkerEl = document.getElementById('vice-hitmarker');
      const lockBadgeEl = document.getElementById('vice-lock-badge');
      if (reticleEl && this.viceRef) {
        const showReticle =
          this.viceRef.playerStatus === 'alive' &&
          !this.isTitleScreenOpen &&
          this.activeModal === 'none' &&
          !this.isDialogueOpen &&
          !hasInterior &&
          (this.viceRef.hasTargetLock || this.viceRef.hitmarkerTimer > 0 || vType === 'tank');
        reticleEl.classList.toggle('hidden', !showReticle);
        reticleEl.classList.toggle('lock-active', this.viceRef.hasTargetLock);
        if (hitmarkerEl) {
          hitmarkerEl.classList.toggle('hit-active', this.viceRef.hitmarkerTimer > 0);
        }
        if (lockBadgeEl) {
          lockBadgeEl.classList.toggle('hidden', !this.viceRef.hasTargetLock);
        }
      }

      // Digital Speedometer & Gear/Altitude Gauge (Bottom-Right when in Vehicle)
      const speedoEl = document.getElementById('vice-speedo');
      if (speedoEl) {
        const showSpeedo = Boolean(hasVehicle && vType && !this.isTitleScreenOpen && this.activeModal === 'none');
        speedoEl.classList.toggle('hidden', !showSpeedo);
        if (showSpeedo && vType) {
          const kmh = this.player.getSpeedKmh();
          this.setText('vice-speedo-val', String(kmh));
          const fillEl = document.getElementById('vice-speedo-fill');
          if (fillEl) {
            const pct = Math.max(0, Math.min(100, Math.round((kmh / 160) * 100)));
            fillEl.style.width = `${pct}%`;
          }
          const vNames: Record<VehicleType, string> = {
            car: 'Sports Coupe',
            bicycle: 'City Bike',
            tank: 'Type-74 Tank',
            helicopter: 'Sky Chopper',
            boat: 'Bay Speedboat',
          };
          this.setText('vice-speedo-vehicle', vNames[vType]);
          const gearText =
            vType === 'helicopter'
              ? `${Math.max(0, Math.round(this.player.position.y))}m ALT`
              : kmh < 2
                ? 'N'
                : kmh < 30
                  ? 'G1'
                  : kmh < 60
                    ? 'G2'
                    : kmh < 95
                      ? 'G3'
                      : kmh < 130
                        ? 'G4'
                        : 'G5';
          this.setText('vice-speedo-gear', gearText);
        }
      }

      // Clean Bottom-Center Vice City Interior Service Bar
      const intBar = document.getElementById('vice-interior-bar');
      if (intBar) {
        const showIntBar = Boolean(
          hasInterior &&
          this.state.data.currentInterior &&
          INTERIORS[this.state.data.currentInterior] &&
          !this.isDialogueOpen &&
          this.activeModal === 'none'
        );
        intBar.classList.toggle('hidden', !showIntBar);
        if (showIntBar && this.state.data.currentInterior) {
          const intDef = INTERIORS[this.state.data.currentInterior];
          this.setText('vice-int-title', intDef.nameEn);
          this.setText('vice-int-floor', intDef.floorTag || '1F');
          this.setText('vice-int-sub', intDef.subtitle);
        }
      }
    }

    // Track Builder Panel visibility
    const trackPanel = document.getElementById('track-builder-panel');
    if (trackPanel) {
      trackPanel.classList.toggle('hidden', !this.isTrackBuilderOpen);
      const railCount = (this.state.data.customRails || []).length;
      this.setText('track-builder-count', `${railCount} Rails Placed`);
    }

    // Elevator Panel visibility
    const elevPanel = document.getElementById('elevator-panel');
    if (elevPanel) {
      if (!this.activeElevatorBuildingId || !this.state.data.currentInterior) {
        elevPanel.classList.add('hidden');
      } else {
        this.renderElevatorPanel();
      }
    }

    const trainPanel = document.getElementById('train-journey-panel');
    if (trainPanel) {
      if (this.player.trainState === 'none') {
        trainPanel.classList.add('hidden');
      } else {
        trainPanel.classList.remove('hidden');
        const curSt =
          TRAIN_STATIONS.find((s) => s.id === this.player.currentStationId) || TRAIN_STATIONS[0];
        const destSt = TRAIN_STATIONS.find((s) => s.id === this.player.destinationStationId);
        if (this.player.trainState === 'custom_rail_tour') {
          this.setText('train-status-badge', 'CUSTOM RAIL TOUR');
          this.setText(
            'train-current-station',
            `Riding Player-Built Custom Railway (${(this.state.data.customRails || []).length} segments)`
          );
          this.setText(
            'train-announcement-text',
            'Cruising along your custom 3D tracks! Press [E] or click Exit Train at any time.'
          );
        } else if (this.player.trainState === 'boarded_stationary') {
          this.setText('train-status-badge', 'BOARDED');
          this.setText('train-current-station', `Stationed at: ${curSt.nameEn} (${curSt.nameJp})`);
          this.setText(
            'train-announcement-text',
            'Select any of the 6 stations across all 3 towns (Mt. Fuji, Natsukage, Saitama Vice) to depart:'
          );
        } else if (this.player.trainState === 'departing') {
          this.setText('train-status-badge', 'DEPARTING');
          this.setText(
            'train-current-station',
            `Departing ${curSt.nameEn} → Bound for ${destSt ? destSt.nameEn : ''}`
          );
          this.setText(
            'train-announcement-text',
            '「ドアが閉まります。ご注意ください。」 Doors closing — departure chime sounding...'
          );
        } else if (this.player.trainState === 'travelling') {
          this.setText('train-status-badge', 'IN TRANSIT');
          this.setText(
            'train-current-station',
            `Travelling to ${destSt ? destSt.nameEn : ''} (${destSt ? destSt.nameJp : ''}) • X: ${this.player.trainX.toFixed(0)}`
          );
          this.setText(
            'train-announcement-text',
            'Enjoy the 3-town panorama outside the carriage windows as the train travels along the track...'
          );
        } else if (this.player.trainState === 'arrived') {
          this.setText('train-status-badge', 'ARRIVED');
          this.setText('train-current-station', `Arrived at: ${curSt.nameEn} (${curSt.nameJp})`);
          this.setText(
            'train-announcement-text',
            `「まもなく、${curSt.nameJp}です。」 Press [E] or click Exit Train to step onto the platform, or choose another station.`
          );
        }
      }
    }
  }

  public updateInteractionPrompt(candidate: InteractionCandidate | null): void {
    const promptEl = document.getElementById('interaction-prompt');
    if (!promptEl) return;

    if (
      this.isTitleScreenOpen ||
      this.isDialogueOpen ||
      this.activeModal !== 'none' ||
      !candidate
    ) {
      promptEl.classList.add('hidden');
      return;
    }

    promptEl.classList.remove('hidden');
    this.setText('prompt-action-key', '[E]');
    this.setText('prompt-action-text', `${candidate.actionText}: ${candidate.label}`);
    this.setText('prompt-action-jp', candidate.labelJp);
  }

  private renderDialogueBox(): void {
    const box = document.getElementById('dialogue-overlay');
    if (!box) return;
    if (!this.isDialogueOpen || this.currentDialogueLines.length === 0) {
      box.classList.add('hidden');
      return;
    }
    box.classList.remove('hidden');

    const line = this.currentDialogueLines[this.currentDialogueIndex];
    this.setText('dialogue-speaker-en', line.speaker);
    this.setText('dialogue-speaker-jp', line.speakerJp);
    this.setText('dialogue-speaker-role', line.role);
    this.setText('dialogue-text-body', line.text);
    this.setText('dialogue-text-jp', line.jpFlavor || '');
    this.setText(
      'dialogue-page-indicator',
      `${this.currentDialogueIndex + 1} / ${this.currentDialogueLines.length}`
    );

    const nextBtn = document.getElementById('btn-dialogue-next');
    if (nextBtn) {
      nextBtn.textContent =
        this.currentDialogueIndex < this.currentDialogueLines.length - 1
          ? 'Next [E / Space] ▸'
          : 'Finish [E / Space] ✓';
    }

    const portraitImg = document.getElementById(
      'dialogue-portrait-img'
    ) as HTMLImageElement | null;
    if (portraitImg) {
      const npc = NPCS.find((n) => n.id === this.currentDialogueNpcId);
      if (npc) {
        portraitImg.src = ProceduralTextures.getPortraitDataUrl(
          npc.id,
          npc.palette,
          npc.accessory
        );
        portraitImg.style.display = 'block';
      } else {
        portraitImg.style.display = 'none';
      }
    }
  }

  private renderModals(): void {
    const modalIds: Record<Exclude<ModalId, 'none'>, string> = {
      quests: 'modal-quests',
      inventory: 'modal-inventory',
      wardrobe: 'modal-wardrobe',
      map: 'modal-map',
      pause: 'modal-pause',
      settings: 'modal-settings',
      controls: 'modal-controls',
      arcade: 'modal-arcade',
    };

    (Object.keys(modalIds) as Array<Exclude<ModalId, 'none'>>).forEach((key) => {
      const el = document.getElementById(modalIds[key]);
      if (el) {
        el.classList.toggle('hidden', this.activeModal !== key);
      }
    });

    if (this.activeModal === 'quests') {
      this.renderQuestJournalModal();
    } else if (this.activeModal === 'inventory') {
      this.renderInventoryModal();
    } else if (this.activeModal === 'wardrobe') {
      this.renderWardrobeModal();
    } else if (this.activeModal === 'map') {
      this.renderTownMapModal();
    } else if (this.activeModal === 'settings') {
      this.renderSettingsModal();
    }
  }

  private renderWardrobeModal(): void {
    const cats: Array<'all' | OutfitCategory> = [
      'all',
      'casual',
      'summer',
      'school',
      'yukata',
      'kimono',
      'winter',
      'raincoat',
    ];
    cats.forEach((c) => {
      const btn = document.getElementById(`tab-wardrobe-${c}`);
      if (btn) {
        btn.classList.toggle('active-tab', this.selectedWardrobeCategory === c);
      }
    });

    const gridEl = document.getElementById('wardrobe-grid');
    if (!gridEl) return;
    gridEl.innerHTML = '';

    const filtered = OUTFITS.filter((o) =>
      this.selectedWardrobeCategory === 'all' ? true : o.category === this.selectedWardrobeCategory
    );

    filtered.forEach((outfit) => {
      const isEquipped = this.state.data.selectedOutfitId === outfit.id;
      const isSelected = this.previewOutfitId === outfit.id;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `inv-card ${isSelected ? 'inv-card-selected' : ''}`;
      card.innerHTML = `
        <div class="inv-card-badge">${isEquipped ? '★ EQUIPPED • ' : ''}${outfit.category.toUpperCase()}</div>
        <div class="inv-card-title">${outfit.nameEn}</div>
        <div class="inv-card-jp">${outfit.nameJp}</div>
        <div style="display:flex; gap:4px; margin-top:6px;">
          <span style="width:14px; height:14px; border-radius:3px; background:${outfit.palette.top}; border:1px solid #fff;"></span>
          <span style="width:14px; height:14px; border-radius:3px; background:${outfit.palette.bottom}; border:1px solid #fff;"></span>
          <span style="width:14px; height:14px; border-radius:3px; background:${outfit.palette.accent}; border:1px solid #fff;"></span>
        </div>
      `;
      card.addEventListener('click', () => {
        this.audio.playUiBlip(620);
        this.previewOutfitId = outfit.id;
        this.renderWardrobeModal();
      });
      gridEl.appendChild(card);
    });

    const activeOutfit = OUTFITS.find((o) => o.id === this.previewOutfitId) || OUTFITS[0];
    this.setText('wardrobe-detail-era', activeOutfit.eraTag);
    this.setText('wardrobe-detail-title', activeOutfit.nameEn);
    this.setText('wardrobe-detail-jp', activeOutfit.nameJp);
    this.setText('wardrobe-detail-desc', activeOutfit.description);

    const previewCanvas = document.getElementById(
      'wardrobe-preview-canvas'
    ) as HTMLCanvasElement | null;
    if (previewCanvas) {
      ProceduralTextures.drawCharacterPreviewToCanvas(previewCanvas, activeOutfit, 0);
    }
  }

  private renderQuestJournalModal(): void {
    const tabs = ['all', 'main', 'side', 'completed'];
    tabs.forEach((t) => {
      const btn = document.getElementById(`tab-quest-${t}`);
      if (btn) {
        btn.classList.toggle('active-tab', this.selectedQuestFilter === t);
      }
    });

    const listEl = document.getElementById('quest-journal-list');
    const detailEl = document.getElementById('quest-journal-detail');
    if (!listEl || !detailEl) return;

    listEl.innerHTML = '';

    const mainDone = this.state.data.questState === 'completed';
    const qInfo = QUEST_INFO[this.state.data.questState];

    interface QuestListEntry {
      id: 'main' | SideQuestId;
      isMain: boolean;
      title: string;
      titleJp: string;
      statusLabel: string;
      isDone: boolean;
      districtName: string;
    }

    const entries: QuestListEntry[] = [];
    if (
      this.selectedQuestFilter === 'all' ||
      this.selectedQuestFilter === 'main' ||
      (this.selectedQuestFilter === 'completed' && mainDone)
    ) {
      entries.push({
        id: 'main',
        isMain: true,
        title: qInfo.title,
        titleJp: qInfo.titleJp,
        statusLabel: mainDone ? 'COMPLETED' : 'MAIN QUEST • ACTIVE',
        isDone: mainDone,
        districtName: 'Showa Old Town & Riverside',
      });
    }

    SIDE_QUESTS.forEach((sq) => {
      const st = this.state.data.sideQuests[sq.id] || 'not_started';
      const isDone = st === 'completed';
      if (
        this.selectedQuestFilter === 'all' ||
        this.selectedQuestFilter === 'side' ||
        (this.selectedQuestFilter === 'completed' && isDone)
      ) {
        entries.push({
          id: sq.id,
          isMain: false,
          title: sq.title,
          titleJp: sq.titleJp,
          statusLabel:
            st === 'completed'
              ? 'COMPLETED'
              : st === 'active'
                ? 'SIDE QUEST • ACTIVE'
                : 'SIDE QUEST • AVAILABLE',
          isDone,
          districtName: DISTRICTS[sq.district].nameEn,
        });
      }
    });

    entries.forEach((entry) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `inv-card ${this.selectedQuestId === entry.id ? 'inv-card-selected' : ''}`;
      card.innerHTML = `
        <div class="inv-card-badge">${entry.statusLabel} • ${entry.districtName}</div>
        <div class="inv-card-title">${entry.title}</div>
        <div class="inv-card-jp">${entry.titleJp}</div>
      `;
      card.addEventListener('click', () => {
        this.audio.playUiBlip(620);
        this.selectedQuestId = entry.id;
        this.renderQuestJournalModal();
      });
      listEl.appendChild(card);
    });

    this.renderQuestDetailPane(this.selectedQuestId, detailEl);
  }

  private renderQuestDetailPane(questId: 'main' | SideQuestId, detailEl: HTMLElement): void {
    if (questId === 'main') {
      const qInfo = QUEST_INFO[this.state.data.questState];
      const isDone = this.state.data.questState === 'completed';
      detailEl.innerHTML = `
        <div class="detail-header">
          <span class="detail-category-tag">MAIN QUEST • ${qInfo.stepLabel}</span>
          <h3>${qInfo.title}</h3>
          <p class="detail-jp">${qInfo.titleJp}</p>
        </div>
        <p class="detail-desc"><strong>Current Objective:</strong> ${qInfo.objective}</p>
        <p class="detail-desc"><strong>Location / Guidance:</strong> ${qInfo.hint}</p>
        <blockquote class="detail-quote">Reward: "Echoes of Summer 1984" Memory Entry &amp; Playable Tape Cassette ("Harukawa Evening Breeze '84")</blockquote>
        ${
          !isDone && qInfo.targetPos
            ? `<button type="button" id="btn-track-selected-quest" class="retro-btn retro-btn-primary" style="margin-top:12px;">◎ Track Objective on Map &amp; Beacon</button>`
            : ''
        }
      `;
      const trackBtn = document.getElementById('btn-track-selected-quest');
      if (trackBtn) {
        trackBtn.addEventListener('click', () => {
          this.audio.playUiBlip(660);
          this.state.setTrackedQuest('main');
          this.showToast(
            'Tracking Main Quest: The Forgotten Cassette on map & 3D beacon!',
            'quest'
          );
        });
      }
      return;
    }

    const sq = SIDE_QUESTS.find((q) => q.id === questId) || SIDE_QUESTS[0];
    const st = this.state.data.sideQuests[sq.id] || 'not_started';
    const objText =
      st === 'completed'
        ? sq.completedSummary
        : st === 'active'
          ? sq.objectiveActive
          : sq.objectiveNotStarted;

    detailEl.innerHTML = `
      <div class="detail-header">
        <span class="detail-category-tag">SIDE QUEST • ${st.toUpperCase()} • ${DISTRICTS[sq.district].nameEn}</span>
        <h3>${sq.title}</h3>
        <p class="detail-jp">${sq.titleJp} — Giver: ${sq.giverName}</p>
      </div>
      <p class="detail-desc">${sq.description}</p>
      <p class="detail-desc"><strong>Objective:</strong> ${objText}</p>
      <blockquote class="detail-quote">Reward: ${sq.rewardText}</blockquote>
      <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:12px;">
        ${
          st !== 'completed'
            ? `<button type="button" id="btn-track-selected-quest" class="retro-btn retro-btn-primary">◎ Start / Track Side Quest on Map (X: ${sq.targetPos.x}, Z: ${sq.targetPos.z})</button>`
            : `<span class="quest-pill quest-pill-done">✓ SIDE QUEST COMPLETED</span>`
        }
      </div>
    `;
    const trackBtn = document.getElementById('btn-track-selected-quest');
    if (trackBtn) {
      trackBtn.addEventListener('click', () => {
        this.audio.playUiBlip(660);
        this.state.setTrackedQuest(sq.id);
        this.showToast(`Tracking Side Quest: "${sq.title}" on map & 3D beacon!`, 'quest');
        this.renderQuestJournalModal();
      });
    }
  }

  private renderInventoryModal(): void {
    const tabs = ['all', 'cassette', 'photograph', 'record', 'diary', 'memories'];
    tabs.forEach((t) => {
      const btn = document.getElementById(`tab-inv-${t}`);
      if (btn) {
        btn.classList.toggle('active-tab', this.selectedInventoryFilter === t);
      }
    });

    const gridEl = document.getElementById('inventory-grid');
    const detailEl = document.getElementById('inventory-detail-pane');
    if (!gridEl || !detailEl) return;

    gridEl.innerHTML = '';

    if (this.selectedInventoryFilter === 'memories') {
      MEMORIES.forEach((mem) => {
        const unlocked =
          mem.unlockedByDefault || this.state.data.unlockedMemoryIds.includes(mem.id);
        const card = document.createElement('div');
        card.className = `inv-card ${unlocked ? 'inv-card-collected' : 'inv-card-locked'}`;
        card.innerHTML = `
          <div class="inv-card-badge">${unlocked ? 'UNLOCKED MEMORY' : 'LOCKED MEMORY'}</div>
          <div class="inv-card-title">${unlocked ? mem.title : '??? (Unexplored Memory)'}</div>
          <div class="inv-card-jp">${unlocked ? mem.titleJp : '未発見の記憶'}</div>
          <div class="inv-card-era">${mem.era}</div>
        `;
        card.addEventListener('click', () => {
          this.audio.playUiBlip(620);
          if (unlocked) {
            detailEl.innerHTML = `
              <div class="detail-header">
                <span class="detail-category-tag">MEMORY ENTRY • ${mem.era}</span>
                <h3>${mem.title}</h3>
                <p class="detail-jp">${mem.titleJp}</p>
              </div>
              <p class="detail-desc">${mem.text}</p>
              <blockquote class="detail-quote">「${mem.poemJp}」</blockquote>
            `;
          } else {
            detailEl.innerHTML = `
              <div class="detail-header">
                <span class="detail-category-tag">LOCKED MEMORY</span>
                <h3>Memory Not Yet Unlocked</h3>
              </div>
              <p class="detail-desc">Explore the 14 districts across all 3 towns, ride the high-rise elevators, change outfits, or complete Side Quests to unlock this memory.</p>
            `;
          }
        });
        gridEl.appendChild(card);
      });

      const firstUnlocked = MEMORIES.find(
        (m) => m.unlockedByDefault || this.state.data.unlockedMemoryIds.includes(m.id)
      );
      if (firstUnlocked) {
        detailEl.innerHTML = `
          <div class="detail-header">
            <span class="detail-category-tag">MEMORY ENTRY • ${firstUnlocked.era}</span>
            <h3>${firstUnlocked.title}</h3>
            <p class="detail-jp">${firstUnlocked.titleJp}</p>
          </div>
          <p class="detail-desc">${firstUnlocked.text}</p>
          <blockquote class="detail-quote">「${firstUnlocked.poemJp}」</blockquote>
        `;
      }
      return;
    }

    const filtered = COLLECTIBLES.filter((item) =>
      this.selectedInventoryFilter === 'all'
        ? true
        : item.category === this.selectedInventoryFilter
    );

    filtered.forEach((item) => {
      const owned = this.state.data.inventoryIds.includes(item.id);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `inv-card ${owned ? 'inv-card-collected' : 'inv-card-locked'} ${
        this.selectedItemId === item.id ? 'inv-card-selected' : ''
      }`;
      const iconUrl = ProceduralTextures.createItemIconDataUrl(item.category, item.isQuestItem);
      card.innerHTML = `
        <img src="${iconUrl}" alt="${item.name}" class="inv-card-img ${owned ? '' : 'img-silhouette'}" />
        <div class="inv-card-badge">${item.category.toUpperCase()} • ${item.year}</div>
        <div class="inv-card-title">${owned ? item.name : 'Uncollected (' + DISTRICTS[item.district].nameEn + ')'}</div>
        <div class="inv-card-jp">${owned ? item.nameJp : '未収集アイテム'}</div>
      `;
      card.addEventListener('click', () => {
        this.audio.playUiBlip(640);
        this.selectedItemId = item.id;
        this.renderItemDetail(item, owned, detailEl);
      });
      gridEl.appendChild(card);
    });

    const initialItem =
      filtered.find((i) => i.id === this.selectedItemId) ||
      filtered.find((i) => this.state.data.inventoryIds.includes(i.id)) ||
      filtered[0];
    if (initialItem) {
      this.renderItemDetail(
        initialItem,
        this.state.data.inventoryIds.includes(initialItem.id),
        detailEl
      );
    }
  }

  private renderItemDetail(
    item: CollectibleDefinition,
    owned: boolean,
    detailEl: HTMLElement
  ): void {
    const iconUrl = ProceduralTextures.createItemIconDataUrl(item.category, item.isQuestItem);
    const dName = DISTRICTS[item.district].nameEn;

    if (!owned) {
      detailEl.innerHTML = `
        <div class="detail-header">
          <span class="detail-category-tag">${item.category.toUpperCase()} • NOT YET COLLECTED</span>
          <h3>Uncollected ${item.category}</h3>
          <p class="detail-jp">Location Hint: ${dName} (X: ${item.position.x.toFixed(0)}, Z: ${item.position.z.toFixed(0)})</p>
        </div>
        <p class="detail-desc">Explore ${dName} and look for a warm golden ring on the ground to collect this keepsake.</p>
      `;
      return;
    }

    detailEl.innerHTML = `
      <div class="detail-header">
        <img src="${iconUrl}" alt="${item.name}" class="detail-hero-img" />
        <span class="detail-category-tag">${item.category.toUpperCase()} • ${item.year} • ${dName}</span>
        <h3>${item.name}</h3>
        <p class="detail-jp">${item.nameJp}</p>
      </div>
      <p class="detail-desc">${item.description}</p>
      <blockquote class="detail-quote">${item.memoryQuote}</blockquote>
      ${
        item.melodyNotes
          ? `<button type="button" id="btn-play-cassette-melody" class="retro-btn retro-btn-accent">Play Tape on Portable Deck</button>`
          : ''
      }
    `;

    if (item.melodyNotes) {
      const playBtn = document.getElementById('btn-play-cassette-melody');
      if (playBtn) {
        playBtn.addEventListener('click', () => {
          this.audio.playCassetteMelody(item.melodyNotes!);
          this.showToast(`Playing "${item.name}" on portable cassette player ♪`, 'item');
        });
      }
    }
  }

  private renderTownMapModal(): void {
    this.drawMapCanvas(this.townMapCtx, 760, 390, false);

    const selectedCard = document.getElementById('map-selected-location-card');
    const selectedLm =
      LANDMARKS.find((l) => l.id === this.selectedMapLandmarkId) || LANDMARKS[0];
    if (selectedCard && selectedLm) {
      const distInfo = DISTRICTS[selectedLm.district];
      selectedCard.innerHTML = `
        <div style="flex:1;">
          <strong style="color:#ffd43b;">${selectedLm.name} (${selectedLm.nameJp})</strong>
          <span style="font-size:11px; color:#c8b99e; margin-left:8px;">${distInfo.nameEn} • (X: ${selectedLm.position.x}, Z: ${selectedLm.position.z})</span>
          <div style="margin-top:3px; color:#f6eedb;">${selectedLm.description}</div>
        </div>
        <button type="button" id="btn-map-route-selected" class="pill-btn active-pill">◎ Set Navigation Route</button>
      `;
      const routeBtn = document.getElementById('btn-map-route-selected');
      if (routeBtn) {
        routeBtn.addEventListener('click', () => {
          this.audio.playUiBlip(640);
          this.state.setNavigationTarget({
            x: selectedLm.position.x,
            z: selectedLm.position.z,
            label: selectedLm.name,
          });
          this.showToast(`Navigation route set to ${selectedLm.name}!`, 'info');
          this.drawMapCanvas(this.townMapCtx, 760, 390, false);
        });
      }
    }

    const listEl = document.getElementById('map-landmarks-list');
    if (!listEl) return;
    listEl.innerHTML = '';

    LANDMARKS.forEach((lm) => {
      const discovered = this.state.data.discoveredLocationIds.includes(lm.id);
      const pill = document.createElement('div');
      pill.className = `map-landmark-item ${discovered ? 'lm-discovered' : 'lm-undiscovered'}`;
      if (this.selectedMapLandmarkId === lm.id) {
        pill.style.borderColor = '#e8a849';
      }
      pill.innerHTML = `
        <strong>${discovered ? lm.name : lm.name + ' (Unvisited)'}</strong>
        <span>${lm.nameJp} • ${DISTRICTS[lm.district].nameEn} (${lm.position.x}, ${lm.position.z})</span>
      `;
      pill.addEventListener('click', () => {
        this.audio.playUiBlip(600);
        this.selectedMapLandmarkId = lm.id;
        this.renderTownMapModal();
      });
      listEl.appendChild(pill);
    });
  }

  private renderSettingsModal(): void {
    const s = this.state.data.settings;
    const speedInput = document.getElementById(
      'input-setting-carspeed'
    ) as HTMLInputElement | null;
    if (speedInput) speedInput.value = String(s.carSpeedMultiplier || 1.0);
    this.setText('label-setting-carspeed', `${(s.carSpeedMultiplier || 1.0).toFixed(1)}x`);

    const volInput = document.getElementById('input-setting-volume') as HTMLInputElement | null;
    if (volInput) volInput.value = String(s.audioVolume);
    this.setText('label-setting-volume', `${Math.round(s.audioVolume * 100)}%`);

    const ambInput = document.getElementById(
      'input-setting-ambient-volume'
    ) as HTMLInputElement | null;
    if (ambInput) ambInput.value = String(s.ambientVolume);
    this.setText('label-setting-ambient-volume', `${Math.round(s.ambientVolume * 100)}%`);

    const muteBtn = document.getElementById('btn-setting-mute-toggle');
    if (muteBtn)
      muteBtn.textContent = s.audioMuted ? 'Muted (Click to Unmute)' : 'Active (Click to Mute)';

    const rainBtn = document.getElementById('btn-setting-rain-toggle');
    if (rainBtn) rainBtn.textContent = s.rainEnabled ? 'Rain Particles: ON' : 'Rain Particles: OFF';

    const autoBtn = document.getElementById('btn-setting-autocycle-toggle');
    if (autoBtn)
      autoBtn.textContent = s.autoTimeCycle ? 'Auto Time Cycle: ON' : 'Auto Time Cycle: OFF';

    const todSelect = document.getElementById('select-setting-tod') as HTMLSelectElement | null;
    if (todSelect) todSelect.value = s.timeOfDay;

    const seasonSelect = document.getElementById(
      'select-setting-season'
    ) as HTMLSelectElement | null;
    if (seasonSelect) seasonSelect.value = s.season || 'summer';
  }

  public updateMinimap(): void {
    if (this.isTitleScreenOpen) return;
    this.updateLiveHud();
    this.drawMapCanvas(this.minimapCtx, 164, 164, true);
  }

  private drawMapCanvas(
    ctx: CanvasRenderingContext2D | null,
    width: number,
    height: number,
    isCompact: boolean
  ): void {
    if (!ctx) return;

    ctx.save();
    ctx.fillStyle = '#1b2620';
    ctx.fillRect(0, 0, width, height);

    if (!isCompact) {
      ctx.translate(width / 2 + this.mapPanX, height / 2 + this.mapPanY);
      ctx.scale(this.mapZoom, this.mapZoom);
      ctx.translate(-width / 2, -height / 2);
    }

    // For the circular HUD radar (isCompact), zoom in tightly around the player (±210m) just like a real Vice City radar!
    let focusX = this.player.position.x;
    let focusZ = this.player.position.z;
    if (this.state.data.currentInterior && INTERIORS[this.state.data.currentInterior]) {
      focusX = INTERIORS[this.state.data.currentInterior].exteriorDoorPos.x;
      focusZ = INTERIORS[this.state.data.currentInterior].exteriorDoorPos.z;
    }
    const radarSpan = 420; // ±210m view around player so every street, avenue & intersection is crisp and readable!
    const mapX = (wx: number) =>
      isCompact
        ? ((wx - (focusX - radarSpan / 2)) / radarSpan) * width
        : ((wx - WORLD_BOUNDS.minX) / (WORLD_BOUNDS.maxX - WORLD_BOUNDS.minX)) * width;
    const mapZ = (wz: number) =>
      isCompact
        ? ((wz - (focusZ - radarSpan / 2)) / radarSpan) * height
        : ((wz - WORLD_BOUNDS.minZ) / (WORLD_BOUNDS.maxZ - WORLD_BOUNDS.minZ)) * height;

    Object.values(DISTRICTS).forEach((d) => {
      ctx.fillStyle = d.mapFillColor || '#2c352d';
      const x0 = mapX(d.bounds.minX);
      const z0 = mapZ(d.bounds.minZ);
      const w = mapX(d.bounds.maxX) - x0;
      const h = mapZ(d.bounds.maxZ) - z0;
      ctx.fillRect(x0, z0, w, h);
      if (!isCompact) {
        ctx.strokeStyle = 'rgba(246, 238, 219, 0.16)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x0, z0, w, h);
      }
    });

    // Draw Harukawa River, Vice Bay Ocean, Neon Coast Island, Airport Runway & Fuji Crater Lake on Map
    ctx.fillStyle = '#246b82';
    ctx.fillRect(mapX(64), mapZ(-150), mapX(90) - mapX(64), mapZ(150) - mapZ(-150));
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(mapX(675), mapZ(-340), mapX(1520) - mapX(675), mapZ(340) - mapZ(-340));
    ctx.fillStyle = '#d4b483';
    ctx.fillRect(mapX(910), mapZ(-290), mapX(1410) - mapX(910), mapZ(305) - mapZ(-290));
    ctx.fillStyle = '#2c4738';
    ctx.fillRect(mapX(932), mapZ(-260), mapX(1388) - mapX(932), mapZ(280) - mapZ(-260));
    ctx.fillStyle = '#1e2430';
    ctx.fillRect(mapX(970), mapZ(231), mapX(1360) - mapX(970), mapZ(259) - mapZ(231));
    ctx.fillStyle = '#1d7091';
    ctx.fillRect(mapX(-642), mapZ(-142), mapX(-478) - mapX(-642), mapZ(-28) - mapZ(-142));

    // Draw Mount Fuji Snow Cone on Map
    const fujiCx = mapX(-680);
    const fujiCz = mapZ(-220);
    const fujiRad = Math.max(12, mapX(-420) - fujiCx);
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.arc(fujiCx, fujiCz, fujiRad, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(fujiCx, fujiCz, fujiRad * 0.48, 0, Math.PI * 2);
    ctx.fill();

    ROAD_SEGMENTS.forEach((seg) => {
      ctx.save();
      ctx.fillStyle = seg.isMain ? '#4a5262' : seg.isPedestrianAlley ? '#6b5b4c' : '#39404f';
      const cx = mapX(seg.x);
      const cz = mapZ(seg.z);
      const rw = Math.max(1.5, mapX(seg.x + seg.w / 2) - mapX(seg.x - seg.w / 2));
      const rh = Math.max(1.5, mapZ(seg.z + seg.d / 2) - mapZ(seg.z - seg.d / 2));
      ctx.translate(cx, cz);
      if (seg.angle) {
        ctx.rotate(-seg.angle);
      }
      ctx.fillRect(-rw / 2, -rh / 2, rw, rh);
      ctx.restore();
    });

    // Render Palm Lagoon & Sakura Canal water features on Map/Radar
    ctx.fillStyle = '#06b6d4';
    ctx.beginPath();
    ctx.arc(mapX(245), mapZ(148), Math.max(4, mapX(291) - mapX(245)), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(mapX(-254), mapZ(-16), Math.max(2, mapX(-236) - mapX(-254)), mapZ(112) - mapZ(-16));

    // Render Sweeping Curved Coastal & Scenic Road Loops
    ctx.strokeStyle = '#5a657a';
    ctx.lineWidth = isCompact ? 1.8 : 3.2;
    CURVED_ROAD_ARCS.forEach((arc) => {
      ctx.beginPath();
      const dTheta = (arc.endAngle - arc.startAngle) / arc.segments;
      for (let i = 0; i <= arc.segments; i++) {
        const a = arc.startAngle + i * dTheta;
        const ax = mapX(arc.centerX + Math.cos(a) * arc.radius);
        const az = mapZ(arc.centerZ + Math.sin(a) * arc.radius);
        if (i === 0) ctx.moveTo(ax, az);
        else ctx.lineTo(ax, az);
      }
      ctx.stroke();
    });

    // Render Elevated Highway Overpasses (Flyovers) in glowing cyan
    ctx.strokeStyle = '#00f5d4';
    ctx.lineWidth = isCompact ? 2.0 : 3.6;
    ELEVATED_FLYOVERS.forEach((fly) => {
      ctx.beginPath();
      ctx.moveTo(mapX(fly.minX), mapZ(fly.z));
      ctx.lineTo(mapX(fly.maxX), mapZ(fly.z));
      ctx.stroke();
    });

    // Render Playable Stunt Ramps as hot-pink diamonds on the City Map
    if (!isCompact) {
      ctx.fillStyle = '#ff2e93';
      STUNT_RAMPS.forEach((r) => {
        const sx = mapX(r.x);
        const sz = mapZ(r.z);
        ctx.beginPath();
        ctx.moveTo(sx, sz - 4);
        ctx.lineTo(sx + 4, sz);
        ctx.lineTo(sx, sz + 4);
        ctx.lineTo(sx - 4, sz);
        ctx.closePath();
        ctx.fill();
      });
    }

    ROUNDABOUTS.forEach((rb) => {
      const rx = mapX(rb.x);
      const rz = mapZ(rb.z);
      const rRad = Math.max(2.5, mapX(rb.x + rb.outerRadius) - rx);
      ctx.fillStyle = '#4a5262';
      ctx.beginPath();
      ctx.arc(rx, rz, rRad, 0, Math.PI * 2);
      ctx.fill();
    });

    // Main Trans-Regional Railway Line (-500 to +500)
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(mapX(-500), mapZ(-21.5));
    ctx.lineTo(mapX(500), mapZ(-21.5));
    ctx.stroke();
    ctx.setLineDash([]);

    // Custom Player-Built Railway Segments
    const customRails = this.state.data.customRails || [];
    if (customRails.length > 0) {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      customRails.forEach((seg, idx) => {
        if (idx === 0) ctx.moveTo(mapX(seg.x), mapZ(seg.z));
        else ctx.lineTo(mapX(seg.x), mapZ(seg.z));
      });
      ctx.stroke();
    }

    TRAIN_STATIONS.forEach((st) => {
      ctx.fillStyle = '#ffd43b';
      ctx.fillRect(mapX(st.trackX) - 3.5, mapZ(st.trackZ) - 3.5, 7, 7);
    });

    Object.values(INTERIORS).forEach((intDef) => {
      ctx.fillStyle = intDef.elevatorBuildingId ? '#ffb833' : '#42d9e8';
      ctx.fillRect(
        mapX(intDef.exteriorDoorPos.x) - 2.2,
        mapZ(intDef.exteriorDoorPos.z) - 2.2,
        4.4,
        4.4
      );
    });

    LANDMARKS.forEach((lm) => {
      const lx = mapX(lm.position.x);
      const lz = mapZ(lm.position.z);
      if (!isCompact && this.selectedMapLandmarkId === lm.id) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(lx, lz, 8, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle =
        lm.iconCategory === 'viewpoint' || lm.iconCategory === 'shrine'
          ? '#c882ff'
          : lm.iconCategory === 'tower'
            ? '#42d9e8'
            : '#ff922b';
      ctx.beginPath();
      ctx.moveTo(lx, lz - 3.8);
      ctx.lineTo(lx - 3.8, lz + 2.8);
      ctx.lineTo(lx + 3.8, lz + 2.8);
      ctx.closePath();
      ctx.fill();
    });

    if (!isCompact) {
      ctx.fillStyle = 'rgba(246, 238, 219, 0.94)';
      ctx.font = 'bold 9.5px monospace';
      ctx.fillText('🗻 TOWN 3: MOUNT FUJI (富士山 220m)', mapX(-780), mapZ(-235));
      ctx.fillText('⛩ FUJIYOSHIDA & LAKE (富士吉田・河口湖)', mapX(-570), mapZ(25));
      ctx.fillText('🏮 TOWN 1: NATSUKAGE CENTRAL (夏影町)', mapX(-140), mapZ(-125));
      ctx.fillText('🌆 TOWN 2: SAITAMA VICE (さいたま新都心)', mapX(310), mapZ(-135));
      ctx.fillText('🚤 VICE BAY', mapX(680), mapZ(95));
      ctx.fillText('🏝️ TOWN 4: NEON COAST ISLAND', mapX(960), mapZ(-230));
      ctx.fillText('✈️ AIRPORT RUNWAY', mapX(1040), mapZ(278));
    }

    COLLECTIBLES.forEach((item) => {
      if (this.state.data.inventoryIds.includes(item.id)) return;
      ctx.fillStyle = item.isQuestItem ? '#ffb833' : '#63e6be';
      ctx.beginPath();
      ctx.arc(mapX(item.position.x), mapZ(item.position.z), isCompact ? 2.5 : 4, 0, Math.PI * 2);
      ctx.fill();
    });

    let rawPx = this.player.position.x;
    let rawPz = this.player.position.z;
    if (this.state.data.currentInterior && INTERIORS[this.state.data.currentInterior]) {
      rawPx = INTERIORS[this.state.data.currentInterior].exteriorDoorPos.x;
      rawPz = INTERIORS[this.state.data.currentInterior].exteriorDoorPos.z;
    }
    const px = mapX(rawPx);
    const pz = mapZ(rawPz);

    const qInfo = QUEST_INFO[this.state.data.questState];
    const activeTarget = this.state.data.navigationTarget || qInfo.targetPos;
    if (activeTarget) {
      const tx = mapX(activeTarget.x);
      const tz = mapZ(activeTarget.z);
      ctx.strokeStyle = '#ffd43b';
      ctx.lineWidth = isCompact ? 1.5 : 2.2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(px, pz);
      ctx.lineTo(tx, tz);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.beginPath();
      ctx.arc(tx, tz, isCompact ? 5.5 : 8.5, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = '#ff4d6d';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(px, pz, isCompact ? 4.2 : 5.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const dirX = Math.sin(this.player.rotationY);
    const dirZ = Math.cos(this.player.rotationY);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px, pz);
    ctx.lineTo(px + dirX * (isCompact ? 7 : 10), pz + dirZ * (isCompact ? 7 : 10));
    ctx.stroke();

    // GTA Vice City Radar Blips: Pay 'n' Spray (Green), Missions (Pink), VCPD Cops (Flashing Red/Blue)
    if (this.viceRef) {
      // Pay 'n' Spray Garages
      for (const [gx, gz] of [[-24, 14], [435, -18]]) {
        const bx = mapX(gx);
        const bz = mapZ(gz);
        ctx.fillStyle = '#22c55e';
        ctx.strokeStyle = '#052e16';
        ctx.lineWidth = 1.5;
        ctx.fillRect(bx - 4, bz - 4, 8, 8);
        ctx.strokeRect(bx - 4, bz - 4, 8, 8);
      }
      // Vice Mission Start Markers
      for (const m of VICE_MISSIONS) {
        const mx = mapX(m.startPos.x);
        const mz = mapZ(m.startPos.z);
        ctx.fillStyle = '#ff2a85';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(mx, mz, isCompact ? 3.5 : 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Active Police Units
      const flashRed = Math.floor(performance.now() / 160) % 2 === 0;
      for (const cop of this.viceRef.policeUnits) {
        const cx = mapX(cop.group.position.x);
        const cz = mapZ(cop.group.position.z);
        ctx.fillStyle = flashRed ? '#ef4444' : '#3b82f6';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(cx, cz, isCompact ? 3.2 : 4.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Classic HQ Vice City Radar 'N' North Indicator Badge on top rim
    if (isCompact) {
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#ff2a85';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(width / 2, 13, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px Impact, Arial Narrow, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('N', width / 2, 13.5);
    }

    ctx.restore();
  }

  private lastRenderedWeaponIconId: string | null = null;

  private renderViceWeaponIcon(weaponId: string): void {
    if (this.lastRenderedWeaponIconId === weaponId) return;
    this.lastRenderedWeaponIconId = weaponId;
    const el = document.getElementById("vice-weapon-icon");
    if (!el) return;
    const svgs: Record<string, string> = {
      fists: `<svg viewBox="0 0 64 42" class="vice-wep-svg"><path d="M12 22c0-7 6-12 14-12h12c8 0 14 5 14 12v4c0 5-4 8-9 8H21c-5 0-9-3-9-8v-4zm8-4a3 3 0 100 6 3 3 0 000-6zm8 0a3 3 0 100 6 3 3 0 000-6zm8 0a3 3 0 100 6 3 3 0 000-6zm8 0a3 3 0 100 6 3 3 0 000-6z" fill="#ffd452" stroke="#111" stroke-width="2.2"/></svg>`,
      pistol: `<svg viewBox="0 0 64 42" class="vice-wep-svg"><path d="M10 11h38v9H28l-4 14H14l4-14h-8v-9zm38 2h6v5h-6z" fill="#e2e8f0" stroke="#111" stroke-width="2.2"/><rect x="15" y="21" width="9" height="12" rx="1" fill="#8b5a2b" stroke="#111" stroke-width="1.8"/></svg>`,
      uzi: `<svg viewBox="0 0 64 42" class="vice-wep-svg"><path d="M12 11h34v10H36v14h-8V21H12v-10zm34 3h10v4H46z" fill="#94a3b8" stroke="#111" stroke-width="2.2"/><rect x="29" y="21" width="6" height="15" fill="#1e293b" stroke="#111" stroke-width="1.8"/></svg>`,
      shotgun: `<svg viewBox="0 0 64 42" class="vice-wep-svg"><path d="M4 22l12-6h42v5H32l-4 4H18l-8 7-6-4z" fill="#e2e8f0" stroke="#111" stroke-width="2.2"/><rect x="24" y="20" width="14" height="5" fill="#92400e" stroke="#111" stroke-width="1.6"/></svg>`,
      rifle: `<svg viewBox="0 0 64 42" class="vice-wep-svg"><path d="M4 18l10-3h12v-4h10v4h14v2h10v3H46l-2 4h-6l3 10h-7l-4-10h-8l-2 7h-6l2-7H4v-6z" fill="#64748b" stroke="#111" stroke-width="2"/></svg>`,
      rpg: `<svg viewBox="0 0 64 42" class="vice-wep-svg"><rect x="10" y="15" width="38" height="10" rx="2" fill="#4d7c0f" stroke="#111" stroke-width="2.2"/><path d="M48 13l12 7-12 7V13z" fill="#ef4444" stroke="#111" stroke-width="2"/><rect x="24" y="25" width="6" height="9" fill="#1e293b" stroke="#111" stroke-width="1.8"/></svg>`,
    };
    el.innerHTML = svgs[weaponId] || svgs.pistol;
  }

  private triggerDoorFade(onMidpoint: () => void): void {
    const curtain = document.getElementById('vice-fade-curtain');
    if (!curtain) {
      onMidpoint();
      return;
    }
    curtain.classList.add('fade-active');
    window.setTimeout(() => {
      onMidpoint();
      window.setTimeout(() => {
        curtain.classList.remove('fade-active');
      }, 90);
    }, 150);
  }

  private setText(id: string, text: string): void {
    const el = document.getElementById(id);
    if (el && el.textContent !== text) {
      el.textContent = text;
    }
  }
}
