import { TRAIN_STATIONS } from './data/worldData';
import { GameStateManager } from './state/GameState';
import { AtmosphereSystem } from './systems/AtmosphereSystem';
import { AudioSystem } from './systems/AudioSystem';
import { PlayerController } from './systems/PlayerController';
import { ensureThreeAvailable } from './systems/ThreeFallback';
import { ViceSystems } from './systems/ViceSystems';
import { UIManager } from './ui/UIManager';
import { WorldBuilder } from './world/WorldBuilder';

export class NatsukageGame {
  public state: GameStateManager;
  public audio: AudioSystem;
  public scene: THREE.Scene;
  public camera: THREE.PerspectiveCamera;
  public renderer: THREE.WebGLRenderer;
  public world: WorldBuilder;
  public atmosphere: AtmosphereSystem;
  public player: PlayerController;
  public vice: ViceSystems;
  public ui: UIManager;

  private clock: THREE.Clock;
  private rafId: number | null = null;
  private cleanupFns: Array<() => void> = [];
  private minimapAccum = 0;
  private autosaveAccum = 0;

  constructor() {
    ensureThreeAvailable();

    const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    this.state = new GameStateManager();
    this.audio = new AudioSystem();

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      52,
      Math.max(1, window.innerWidth) / Math.max(1, window.innerHeight),
      0.75,
      3500
    );

    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        logarithmicDepthBuffer: true,
        powerPreference: 'high-performance',
      });
    } catch (_err) {
      this.renderer = {
        domElement: canvas,
        shadowMap: { enabled: false, type: 1 },
        setSize: (w: number, h: number) => {
          canvas.width = w;
          canvas.height = h;
        },
        setPixelRatio: () => {},
        render: () => {},
        dispose: () => {},
      } as unknown as THREE.WebGLRenderer;
    }

    this.renderer.setSize(window.innerWidth, window.innerHeight);
    if (this.renderer.setPixelRatio) {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    }
    if (this.renderer.shadowMap) {
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFShadowMap;
    }
    if ('toneMapping' in this.renderer && THREE.ACESFilmicToneMapping !== undefined) {
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.18;
    }

    this.world = new WorldBuilder(this.scene);
    this.world.buildWorld(this.state.data);

    this.atmosphere = new AtmosphereSystem(this.scene);
    this.player = new PlayerController(this.scene, this.camera, this.audio);
    this.player.validateInteractionRegistry(this.world.colliders);
    this.player.syncVehiclesFromState(this.state.data);
    this.player.setPosition(this.state.data.playerPosition, this.state.data.playerRotationY);

    this.ui = new UIManager(this.state, this.player, this.audio, () => {
      this.syncAtmosphereAndAudio();
    });
    this.ui.collidersRef = this.world.colliders;
    this.ui.worldRef = this.world;

    this.vice = new ViceSystems(this.scene, this.audio, {
      onToast: (msg, kind) => this.ui.showToast(msg, kind || 'info'),
      onBanner: (title, subtitle, theme) => this.ui.showViceOverlayBanner(title, subtitle, theme),
      onRespawnPlayer: (rx, rz) => {
        this.player.recoverToSafePosition(this.state);
        this.player.setPosition({ x: rx, y: 0, z: rz }, 0, null);
        this.ui.hideViceOverlayBanner();
      },
    });
    this.ui.viceRef = this.vice;
    this.player.onVehicleWheelRadio = (delta: number) => {
      const track = delta > 0 ? this.audio.nextTrack() : this.audio.prevTrack();
      this.state.setRadioTrackIndex(this.audio.currentTrackIndex);
      this.ui.showToast(`📻 VICE FM: ${track.titleEn}`, 'info');
      this.ui.updateLiveHud();
    };
    this.player.onStuntJumpComplete = (airTimeSec: number, peakH: number, bonusCash: number) => {
      this.vice.cash += bonusCash;
      this.audio.playPickupChime();
      this.ui.showToast(
        `INSANE STUNT BONUS! Air: ${airTimeSec.toFixed(1)}s • Height: ${peakH.toFixed(1)}m • +$${bonusCash}`,
        'quest'
      );
      this.ui.updateLiveHud();
    };

    this.clock = new THREE.Clock();
  }

  public start(): void {
    this.ui.init();
    this.syncAtmosphereAndAudio(true);

    this.state.subscribe((s) => {
      this.world.syncWithState(s);
      if (s.viceState && this.vice) {
        this.vice.cash = s.viceState.cash;
        this.vice.health = s.viceState.health;
        this.vice.armor = s.viceState.armor;
        this.vice.currentWeapon = s.viceState.currentWeapon;
        if (s.viceState.ammo) this.vice.ammo = { ...this.vice.ammo, ...s.viceState.ammo };
      }
      if (this.player.currentOutfit.id !== s.selectedOutfitId) {
        this.player.setOutfit(s.selectedOutfitId);
      }
      if (this.world.carMeshGroup && !this.player.activeVehicle) {
        this.world.carMeshGroup.position.set(s.carState.x, 0, s.carState.z);
        this.world.carMeshGroup.rotation.y = s.carState.rotationY;
      }
      if (this.world.bicycleMeshGroup && !this.player.activeVehicle) {
        this.world.bicycleMeshGroup.position.set(s.bicycleState.x, 0, s.bicycleState.z);
        this.world.bicycleMeshGroup.rotation.y = s.bicycleState.rotationY;
      }
      if (this.world.tankMeshGroup && !this.player.activeVehicle && s.tankState) {
        this.world.tankMeshGroup.position.set(s.tankState.x, 0, s.tankState.z);
        this.world.tankMeshGroup.rotation.y = s.tankState.rotationY;
      }
      if (this.world.helicopterMeshGroup && !this.player.activeVehicle && s.helicopterState) {
        this.world.helicopterMeshGroup.position.set(
          s.helicopterState.x,
          s.helicopterState.y || 0,
          s.helicopterState.z
        );
        this.world.helicopterMeshGroup.rotation.y = s.helicopterState.rotationY;
      }
      if (this.world.boatMeshGroup && !this.player.activeVehicle && s.boatState) {
        this.world.boatMeshGroup.position.set(s.boatState.x, 0.08, s.boatState.z);
        this.world.boatMeshGroup.rotation.y = s.boatState.rotationY;
      }
    });
    this.world.syncWithState(this.state.data);

    const canvas = document.getElementById('game-canvas');
    if (canvas) {
      this.cleanupFns.push(this.player.attachPointerOrbit(canvas));
      const onContextMenu = (e: MouseEvent) => {
        if (!this.ui.isTitleScreenOpen && this.ui.activeModal === 'none' && !this.ui.isDialogueOpen) {
          e.preventDefault();
          this.fireActiveWeaponOrCannon();
        }
      };
      canvas.addEventListener('contextmenu', onContextMenu);
      this.cleanupFns.push(() => canvas.removeEventListener('contextmenu', onContextMenu));
    }

    const onPointerUnlockAudio = () => {
      this.audio.unlock();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      this.audio.unlock();
      this.player.handleKeyDown(e.code, e.shiftKey);
      this.ui.handleGlobalKeyDown(e);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      this.player.handleKeyUp(e.code, e.shiftKey);
    };
    const onResize = () => {
      const w = Math.max(300, window.innerWidth);
      const h = Math.max(200, window.innerHeight);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    };

    const persistProgressNow = () => {
      if (this.ui.isTitleScreenOpen) return;
      this.state.data.viceState = {
        cash: this.vice.cash,
        health: this.vice.health,
        armor: this.vice.armor,
        currentWeapon: this.vice.currentWeapon,
        ammo: { ...this.vice.ammo },
      };
      this.state.saveGame(true);
    };
    const onVisibilityChange = () => {
      if (document.hidden) persistProgressNow();
    };

    window.addEventListener('pointerdown', onPointerUnlockAudio, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('resize', onResize);
    window.addEventListener('beforeunload', persistProgressNow);
    window.addEventListener('pagehide', persistProgressNow);
    document.addEventListener('visibilitychange', onVisibilityChange);

    this.cleanupFns.push(() => {
      window.removeEventListener('pointerdown', onPointerUnlockAudio);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('beforeunload', persistProgressNow);
      window.removeEventListener('pagehide', persistProgressNow);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    });

    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
    }
    const animate = () => {
      this.rafId = window.requestAnimationFrame(animate);
      this.tick();
    };
    this.rafId = window.requestAnimationFrame(animate);
  }

  public fireActiveWeaponOrCannon(): void {
    if (this.player.activeVehicle === 'tank') {
      this.ui.triggerTankCannonFire();
      this.vice.triggerTankBlast(
        this.player.tankPos.x,
        this.player.position.y,
        this.player.tankPos.z,
        this.player.tankPos.rotationY,
        this.world
      );
      this.vice.shakeTrauma = Math.min(1, this.vice.shakeTrauma + 0.85);
      return;
    }
    this.vice.fireCurrentWeapon(this.player.position, this.player.rotationY, this.world);
  }

  public syncAtmosphereAndAudio(instant: boolean = false): void {
    const s = this.state.data.settings;
    this.atmosphere.setSeason(s.season || 'summer');
    this.world.applySeasonVisuals(s.season || 'summer');
    this.atmosphere.setTimeOfDay(
      s.timeOfDay,
      this.world.streetlights,
      this.world.neonSigns,
      instant,
      this.world.windowGlowMaterials,
      this.world.distantHillMaterials,
      this.world.celestialDiscMesh
    );
    this.atmosphere.setRainEnabled(s.rainEnabled, this.world.roadMaterials);
    this.audio.setMuted(s.audioMuted);
    this.audio.setVolume(s.audioVolume);
    this.audio.setAmbientVolume(s.ambientVolume);
    this.audio.isRadioPlaying = s.radioPlaying;
    if (this.audio.currentTrackIndex !== s.radioTrackIndex) {
      this.audio.setTrackIndex(s.radioTrackIndex);
    }
    this.audio.setAtmosphere(this.state.data.currentDistrict, s.timeOfDay, s.rainEnabled);
  }

  public tick(overrideDt?: number): void {
    if (
      (typeof document !== 'undefined' && document.hidden && overrideDt === undefined) ||
      this.ui.isNeonCoastOpen
    ) {
      this.clock.getDelta();
      return;
    }
    const dt = overrideDt !== undefined ? overrideDt : Math.min(this.clock.getDelta(), 0.1);
    const elapsed = this.clock.getElapsedTime();

    if (this.ui.isTitleScreenOpen) {
      const camX = -20 + Math.cos(elapsed * 0.14) * 56;
      const camZ = 18 + Math.sin(elapsed * 0.14) * 44;
      this.camera.position.set(camX, 17.5, camZ);
      this.camera.lookAt(-12, 3.0, 0);
    } else if (this.vice.playerStatus === 'alive') {
      this.player.update(
        dt,
        this.world.colliders,
        this.world.foregroundOccluders,
        this.state.data,
        this.world,
        (arrivedStationId) => {
          const st = TRAIN_STATIONS.find((s) => s.id === arrivedStationId);
          if (st) {
            this.ui.showToast(
              `Train Arrived at ${st.nameEn} (${st.nameJp})! Press [E] to disembark.`,
              'district'
            );
            this.ui.updateLiveHud();
          }
        }
      );
    }

    const isPausedOrTitle = this.ui.isTitleScreenOpen || this.ui.activeModal !== 'none';
    this.vice.update(dt, elapsed, this.player, this.world, this.state, isPausedOrTitle);
    this.player.setWeaponVisual(this.vice.currentWeapon);

    if (!this.ui.isTitleScreenOpen && this.vice.shakeTrauma > 0.01) {
      const shake = this.vice.shakeTrauma * this.vice.shakeTrauma * 0.72;
      this.camera.position.x += (Math.random() - 0.5) * shake;
      this.camera.position.y += (Math.random() - 0.5) * shake;
      this.camera.position.z += (Math.random() - 0.5) * shake;
    }

    if (this.player.activeVehicle === 'car') {
      this.state.updateVehicleState(
        'car',
        this.player.carPos.x,
        this.player.carPos.z,
        this.player.carPos.rotationY
      );
    } else if (this.player.activeVehicle === 'bicycle') {
      this.state.updateVehicleState(
        'bicycle',
        this.player.bicyclePos.x,
        this.player.bicyclePos.z,
        this.player.bicyclePos.rotationY
      );
    } else if (this.player.activeVehicle === 'tank') {
      this.state.updateVehicleState(
        'tank',
        this.player.tankPos.x,
        this.player.tankPos.z,
        this.player.tankPos.rotationY
      );
    } else if (this.player.activeVehicle === 'helicopter') {
      this.state.updateVehicleState(
        'helicopter',
        this.player.helicopterPos.x,
        this.player.helicopterPos.z,
        this.player.helicopterPos.rotationY,
        this.player.helicopterPos.y
      );
    } else if (this.player.activeVehicle === 'boat') {
      this.state.updateVehicleState(
        'boat',
        this.player.boatPos.x,
        this.player.boatPos.z,
        this.player.boatPos.rotationY
      );
    }

    this.world.updateBuildingFires(dt, elapsed, (restoredLabel) => {
      this.ui.showToast(
        `🚒 Fire extinguished! "${restoredLabel}" has been automatically restored.`,
        'info'
      );
    });

    const changedDistrict = this.state.updatePlayerTransform(
      this.player.position,
      this.player.rotationY
    );
    if (changedDistrict) {
      this.ui.showDistrictTransitionBanner(changedDistrict);
      this.syncAtmosphereAndAudio(false);
    }

    if (this.ui.isTrackBuilderOpen || this.player.autoLayRails) {
      const existingRails = this.state.data.customRails || [];
      const nextPreview = this.player.computeNextRailTransform(
        existingRails,
        this.player.selectedRailPiece
      );
      this.world.updateGhostRailPreview(
        nextPreview.x,
        nextPreview.y,
        nextPreview.z,
        nextPreview.rotationY,
        nextPreview.pieceType,
        this.ui.isTrackBuilderOpen
      );

      if (this.player.autoLayRails && this.player.isMoving) {
        const last = existingRails[existingRails.length - 1];
        const distFromLast = last
          ? Math.hypot(this.player.position.x - last.x, this.player.position.z - last.z)
          : 999;
        if (distFromLast >= 3.85) {
          this.player.placeCustomRailSegment(this.world, this.state);
          this.ui.updateLiveHud();
        }
      }
    } else if (this.world.ghostRailGroup && this.world.ghostRailGroup.visible) {
      this.world.updateGhostRailPreview(0, 0, 0, 0, 'straight', false);
    }

    const nearest = this.player.findNearestInteraction(this.state.data);
    this.ui.updateInteractionPrompt(nearest);

    this.world.updateAnimations(elapsed, this.player.trainState !== 'none', this.player.position, this.vice.lastChaosPos);

    this.atmosphere.update(
      dt,
      this.player.position.x,
      this.player.position.z,
      this.state.data.settings.autoTimeCycle,
      this.world.streetlights,
      this.world.neonSigns,
      (nextTod) => {
        this.state.setTimeOfDay(nextTod);
      },
      this.world.windowGlowMaterials,
      this.world.distantHillMaterials,
      this.world.celestialDiscMesh
    );

    this.minimapAccum += dt;
    if (this.minimapAccum >= 0.066) {
      this.minimapAccum = 0;
      this.ui.updateMinimap();
    }
    if (!this.ui.isTitleScreenOpen) {
      this.autosaveAccum += dt;
      if (this.autosaveAccum >= 15.0) {
        this.autosaveAccum = 0;
        this.state.data.viceState = {
          cash: this.vice.cash,
          health: this.vice.health,
          armor: this.vice.armor,
          currentWeapon: this.vice.currentWeapon,
          ammo: { ...this.vice.ammo },
        };
        this.state.saveGame(true);
      }
    }
    if (this.player.isIndoorsCamera) {
      this.scene.background = new THREE.Color(0x0b0914);
      if (this.scene.fog) {
        (this.scene.fog as THREE.FogExp2).color.setHex(0x0b0914);
        (this.scene.fog as THREE.FogExp2).density = 0.008;
      }
    }
    this.renderer.render(this.scene, this.camera);
  }

  public dispose(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.cleanupFns.forEach((fn) => fn());
    this.cleanupFns = [];
    this.audio.dispose();
    if (this.renderer && this.renderer.dispose) {
      this.renderer.dispose();
    }
  }
}

function bootNatsukage(): void {
  const win = window as unknown as { __NATSUKAGE__?: NatsukageGame };
  if (win.__NATSUKAGE__) return;
  if (!document.getElementById('game-canvas')) return;
  const game = new NatsukageGame();
  game.start();
  win.__NATSUKAGE__ = game;
}
bootNatsukage();
window.addEventListener('DOMContentLoaded', bootNatsukage);
