export type DistrictId =
  | 'showa_old_town'
  | 'downtown_district'
  | 'neon_district'
  | 'nightlife_district'
  | 'residential_district'
  | 'school_district'
  | 'shrine_district'
  | 'harukawa'
  | 'riverfront'
  | 'hilltop_viewpoint'
  | 'saitama_metropolis'
  | 'vice_bay_marina'
  | 'neon_coast_island'
  | 'mount_fuji_summit'
  | 'fuji_lake_town';

export type TimeOfDay = 'afternoon' | 'sunset' | 'evening' | 'night';

export type SeasonId = 'summer' | 'spring' | 'winter';

export type OutfitId =
  | 'outfit_casual_retro'
  | 'outfit_summer_breeze'
  | 'outfit_school_uniform'
  | 'outfit_yukata_indigo'
  | 'outfit_yukata_crimson'
  | 'outfit_kimono_silk'
  | 'outfit_winter_coat'
  | 'outfit_raincoat_yellow';

export type OutfitCategory =
  | 'casual'
  | 'summer'
  | 'school'
  | 'yukata'
  | 'kimono'
  | 'winter'
  | 'raincoat';

export type GarmentStyle =
  | 'casual'
  | 'summer_shorts'
  | 'school_uniform'
  | 'yukata'
  | 'kimono'
  | 'winter_coat'
  | 'raincoat';

export type QuestStateId =
  | 'not_started'
  | 'search_riverside'
  | 'return_to_kenji'
  | 'completed';

export type SideQuestId =
  | 'sq_bakery_delivery'
  | 'sq_old_town_photos'
  | 'sq_station_parcel'
  | 'sq_shrine_memory'
  | 'sq_special_record'
  | 'sq_skyline_panorama'
  | 'sq_yukata_festival';

export type SideQuestStatus = 'not_started' | 'active' | 'completed';

export type ItemCategory = 'cassette' | 'photograph' | 'record' | 'diary';

export type InteriorId =
  | 'int_kissaten'
  | 'int_supermarket'
  | 'int_school'
  | 'int_shrine_hall'
  | 'int_shopping_mall'
  | 'int_mall_fashion'
  | 'int_mall_rooftop'
  | 'int_ramen'
  | 'int_residential_house'
  | 'int_apartment'
  | 'int_arcade'
  | 'int_station_concourse'
  | 'int_record_shop'
  | 'int_konbini'
  | 'int_office_lobby'
  | 'int_office_floor'
  | 'int_office_rooftop'
  | 'int_hotel_lobby'
  | 'int_hotel_suite'
  | 'int_hotel_sky_lounge';

export type ElevatorBuildingId = 'bld_chuo_tower' | 'bld_grand_hotel' | 'bld_chuo_mall';

export type VehicleType = 'car' | 'bicycle' | 'tank' | 'helicopter' | 'boat';

export type RailPieceType =
  | 'straight'
  | 'curve_left'
  | 'curve_right'
  | 'ramp_up'
  | 'slope_down';

export type TrainStationId =
  | 'st_fuji'
  | 'st_hilltop_foot'
  | 'st_showa'
  | 'st_chuo'
  | 'st_harukawa'
  | 'st_saitama';

export type RadioTrackId =
  | 'saitama_midnight_blues'
  | 'omiya_neon_rain_blues'
  | 'vice_bay_86_anthem'
  | 'fuji_highway_ballad'
  | 'city_pop_night_drive'
  | 'high_energy_street_drive'
  | 'last_train_home'
  | 'arcade_fever'
  | 'rainy_kissaten'
  | 'summer_riverside';

export type LandmarkIconCategory =
  | 'shop'
  | 'cafe'
  | 'station'
  | 'school'
  | 'shrine'
  | 'mall'
  | 'supermarket'
  | 'viewpoint'
  | 'park'
  | 'home'
  | 'nightlife'
  | 'tower';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface MountainPeakDefinition {
  id: string;
  label: string;
  x: number;
  z: number;
  baseRadius: number;
  topRadius: number;
  height: number;
  color: number;
  isSnowCapped?: boolean;
}

export interface CustomRailSegment {
  id: string;
  x: number;
  y: number;
  z: number;
  rotationY: number;
  pieceType?: RailPieceType;
}

export interface RoadSegmentDefinition {
  id: string;
  label: string;
  x: number;
  z: number;
  w: number;
  d: number;
  angle?: number;
  isMain?: boolean;
  isPedestrianAlley?: boolean;
}

export interface RoundaboutDefinition {
  id: string;
  label: string;
  x: number;
  z: number;
  outerRadius: number;
  islandRadius: number;
}

export interface CurvedRoadArcDefinition {
  id: string;
  label: string;
  centerX: number;
  centerZ: number;
  radius: number;
  roadWidth: number;
  startAngle: number;
  endAngle: number;
  segments: number;
}

export interface ElevatedFlyoverDefinition {
  id: string;
  label: string;
  minX: number;
  maxX: number;
  z: number;
  width: number;
  rampLength: number;
  deckHeight: number;
}

export interface StuntRampDefinition {
  id: string;
  label: string;
  x: number;
  z: number;
  width: number;
  length: number;
  height: number;
  yaw: number;
  accentHex: number;
}

export interface OutfitDefinition {
  id: OutfitId;
  nameEn: string;
  nameJp: string;
  category: OutfitCategory;
  garmentStyle: GarmentStyle;
  eraTag: string;
  description: string;
  palette: {
    hair: string;
    top: string;
    bottom: string;
    accent: string;
    skin: string;
    obiOrScarf?: string;
    patternHex?: string;
  };
  accessory?: 'glasses' | 'apron' | 'cap' | 'headphones' | 'sketchbook' | 'bowtie';
}

export interface ElevatorFloorStop {
  floorCode: string;
  floorLabelEn: string;
  floorLabelJp: string;
  interiorId: InteriorId;
  elevatorPos: Vec3;
  stairsPos?: Vec3;
  isRooftop?: boolean;
}

export interface ElevatorBuildingDefinition {
  id: ElevatorBuildingId;
  nameEn: string;
  nameJp: string;
  district: DistrictId;
  floors: ElevatorFloorStop[];
}

export interface WardrobeMirrorDefinition {
  id: string;
  label: string;
  labelJp: string;
  interiorId: InteriorId;
  position: Vec3;
}

export interface DistrictInfo {
  id: DistrictId;
  nameEn: string;
  nameJp: string;
  eraTag: string;
  subtitle: string;
  townName?: string;
  bounds: {
    minX: number;
    maxX: number;
    minZ: number;
    maxZ: number;
  };
  accentColor: string;
  mapFillColor?: string;
}

export interface SideQuestDefinition {
  id: SideQuestId;
  title: string;
  titleJp: string;
  giverName: string;
  giverNpcId: string;
  district: DistrictId;
  description: string;
  objectiveNotStarted: string;
  objectiveActive: string;
  completedSummary: string;
  rewardText: string;
  rewardMemoryId?: string;
  targetPos: { x: number; z: number };
}

export interface DialogueLine {
  speaker: string;
  speakerJp: string;
  role: string;
  text: string;
  jpFlavor?: string;
}

export interface NPCDefinition {
  id: string;
  name: string;
  nameJp: string;
  role: string;
  district: DistrictId;
  position: Vec3;
  facingAngle: number;
  interiorId?: InteriorId;
  palette: {
    hair: string;
    top: string;
    bottom: string;
    accent: string;
    skin: string;
  };
  accessory?: 'glasses' | 'apron' | 'cap' | 'headphones' | 'sketchbook' | 'bowtie';
  getDialogue: (state: GameSaveData) => {
    lines: DialogueLine[];
    onComplete?: (state: GameSaveData) => string | null;
  };
}

export interface CollectibleDefinition {
  id: string;
  name: string;
  nameJp: string;
  category: ItemCategory;
  district: DistrictId;
  position: Vec3;
  year: string;
  description: string;
  memoryQuote: string;
  isQuestItem?: boolean;
  melodyNotes?: number[];
}

export interface LandmarkDefinition {
  id: string;
  name: string;
  nameJp: string;
  district: DistrictId;
  iconCategory?: LandmarkIconCategory;
  position: Vec3;
  radius: number;
  description: string;
}

export interface MemoryEntry {
  id: string;
  title: string;
  titleJp: string;
  era: string;
  unlockedByDefault?: boolean;
  text: string;
  poemJp: string;
}

export interface InteriorDefinition {
  id: InteriorId;
  nameEn: string;
  nameJp: string;
  subtitle: string;
  district: DistrictId;
  floorTag?: string;
  elevatorBuildingId?: ElevatorBuildingId;
  isRooftopOpenAir?: boolean;
  exteriorDoorPos: Vec3;
  exteriorReturnPos: Vec3;
  roomCenter: Vec3;
  roomSize: { width: number; depth: number; height: number };
  spawnPos: Vec3;
  exitDoorPos: Vec3;
  wallColor: number;
  floorColor: number;
  accentColor: number;
}

export interface SeatDefinition {
  id: string;
  label: string;
  labelJp: string;
  position: Vec3;
  dismountPos: Vec3;
  facingYaw: number;
  interiorId?: InteriorId | null;
}

export interface ActivityDefinition {
  id: string;
  label: string;
  labelJp: string;
  actionText: string;
  position: Vec3;
  interiorId?: InteriorId | null;
  toastMessage: string;
  dialogueTitle: string;
  dialogueJp: string;
  dialogueText: string;
  memoryToUnlock?: string;
  opensArcadeGame?: boolean;
  opensWardrobe?: boolean;
  triggersPanoramaCamera?: boolean;
  completesSideQuestId?: SideQuestId;
}

export interface TrainStationDefinition {
  id: TrainStationId;
  nameEn: string;
  nameJp: string;
  district: DistrictId;
  trackX: number;
  trackZ: number;
  platformPos: Vec3;
  description: string;
}

export interface RadioTrackDefinition {
  id: RadioTrackId;
  titleEn: string;
  titleJp: string;
  mood: string;
  bpm: number;
  chords: number[][];
  bassNotes: number[];
  melodyNotes: number[];
  leadWave: OscillatorType;
  padWave: OscillatorType;
  lyrics?: string[];
}

export interface ColliderBox {
  id: string;
  label: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  height?: number;
  interiorId?: InteriorId | null;
  buildingGroup?: THREE.Group;
}

export interface GameSettings {
  timeOfDay: TimeOfDay;
  season: SeasonId;
  autoTimeCycle: boolean;
  rainEnabled: boolean;
  audioMuted: boolean;
  audioVolume: number;
  ambientVolume: number;
  radioPlaying: boolean;
  radioTrackIndex: number;
  cameraSensitivity: number;
  renderQuality: 'balanced' | 'high';
  carSpeedMultiplier: number;
}

export interface VehicleSaveState {
  x: number;
  y?: number;
  z: number;
  rotationY: number;
}

export interface GameSaveData {
  version: number;
  savedAt: string;
  playerPosition: Vec3;
  playerRotationY: number;
  currentDistrict: DistrictId;
  currentInterior: InteriorId | null;
  selectedOutfitId: OutfitId;
  questState: QuestStateId;
  sideQuests: Record<SideQuestId, SideQuestStatus>;
  trackedQuestId: 'main' | SideQuestId;
  navigationTarget: { x: number; z: number; label: string } | null;
  inventoryIds: string[];
  collectedObjectIds: string[];
  discoveredLocationIds: string[];
  unlockedMemoryIds: string[];
  completedActivityIds: string[];
  carState: VehicleSaveState;
  bicycleState: VehicleSaveState;
  tankState: VehicleSaveState;
  helicopterState: VehicleSaveState;
  boatState: VehicleSaveState;
  customRails: CustomRailSegment[];
  storyFlags: Record<string, boolean>;
  viceState?: {
    cash: number;
    health: number;
    armor: number;
    currentWeapon: WeaponId;
    ammo: Record<WeaponId, number>;
  };
  settings: GameSettings;
}

export interface InteractionCandidate {
  type:
    | 'npc'
    | 'item'
    | 'landmark'
    | 'door_enter'
    | 'door_exit'
    | 'elevator'
    | 'stairs'
    | 'wardrobe'
    | 'seat'
    | 'vehicle'
    | 'train_board'
    | 'activity';
  id: string;
  label: string;
  labelJp: string;
  actionText: string;
  position: Vec3;
  distance: number;
}

export interface InteractionRegistryDiagnostics {
  valid: boolean;
  totalEnterableBuildings: number;
  totalElevatorBuildings: number;
  totalOutfits: number;
  totalSeats: number;
  totalActivities: number;
  totalNPCs: number;
  totalCollectibles: number;
  totalStations: number;
  missingInteriorDestinations: string[];
  blockedExteriorReturns: string[];
  duplicateIds: string[];
}

export type WeaponId = 'fists' | 'pistol' | 'uzi' | 'shotgun' | 'rifle' | 'rpg';

export interface WeaponDefinition {
  id: WeaponId;
  slot: number;
  name: string;
  icon: string;
  damage: number;
  fireRate: number;
  range: number;
  spread: number;
  pellets: number;
  isExplosive?: boolean;
  isMelee?: boolean;
  maxAmmo: number;
  color: number;
}

export type ViceMissionId =
  | 'vm_street_race'
  | 'vm_neon_rampage'
  | 'vm_heli_drop'
  | 'vm_syndicate_heist'
  | 'vm_smuggler_run';

export interface ViceMissionDefinition {
  id: ViceMissionId;
  title: string;
  giver: string;
  description: string;
  startPos: { x: number; z: number };
  rewardCash: number;
  timeLimitSec: number;
  type: 'race' | 'rampage' | 'heli_rings' | 'heist' | 'delivery';
  checkpoints: Array<{ x: number; y: number; z: number; label: string }>;
  targetKills?: number;
}

