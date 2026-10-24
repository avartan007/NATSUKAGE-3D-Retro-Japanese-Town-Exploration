import { COLLECTIBLES, DISTRICTS, INTERIORS, LANDMARKS, OUTFITS, QUEST_INFO, RADIO_TRACKS, SAVE_SCHEMA_VERSION, SAVE_STORAGE_KEY, SIDE_QUESTS, WORLD_BOUNDS, createInitialSaveData } from '../data/worldData';
export class GameStateManager {
  listeners = new Set();
  toastListeners = new Set();
  fallbackStorage = {};
  constructor() {
    this.data = createInitialSaveData();
  }
  readRawSave(key = SAVE_STORAGE_KEY) {
    try {
      const val = window.localStorage.getItem(key);
      if (val !== null) return val;
    } catch (_err) {}
    return Object.prototype.hasOwnProperty.call(this.fallbackStorage, key) ? this.fallbackStorage[key] : null;
  }
  writeRawSave(val, key = SAVE_STORAGE_KEY) {
    this.fallbackStorage[key] = val;
    try {
      window.localStorage.setItem(key, val);
      return true;
    } catch (_err) {
      return true;
    }
  }
  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  onToast(listener) {
    this.toastListeners.add(listener);
    return () => this.toastListeners.delete(listener);
  }
  emitToast(message, kind = 'info') {
    this.toastListeners.forEach(cb => cb(message, kind));
  }
  notify() {
    this.listeners.forEach(cb => cb(this.data));
  }
  hasValidSave() {
    try {
      const raw = this.readRawSave(SAVE_STORAGE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      return this.validateSaveObject(parsed);
    } catch (_err) {
      return false;
    }
  }
  getSaveSummary() {
    try {
      const raw = this.readRawSave(SAVE_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!this.validateSaveObject(parsed)) return null;
      const dist = DISTRICTS[parsed.currentDistrict] || DISTRICTS.showa_old_town;
      return {
        savedAt: parsed.savedAt || '',
        districtName: `${dist.nameEn} (${dist.nameJp})`,
        questState: parsed.questState,
        itemCount: Array.isArray(parsed.inventoryIds) ? parsed.inventoryIds.length : 0
      };
    } catch (_err) {
      return null;
    }
  }
  validateSaveObject(obj) {
    if (!obj || typeof obj !== 'object') return false;
    const candidate = obj;
    if (candidate.version !== SAVE_SCHEMA_VERSION && candidate.version !== 3 && candidate.version !== 4 && candidate.version !== 5) {
      return false;
    }
    const pos = candidate.playerPosition;
    if (!pos || typeof pos.x !== 'number' || !Number.isFinite(pos.x) || typeof pos.y !== 'number' || !Number.isFinite(pos.y) || typeof pos.z !== 'number' || !Number.isFinite(pos.z)) {
      return false;
    }
    const validDistricts = Object.keys(DISTRICTS);
    if (!validDistricts.includes(candidate.currentDistrict)) {
      return false;
    }
    if (candidate.questState !== 'not_started' && candidate.questState !== 'search_riverside' && candidate.questState !== 'return_to_kenji' && candidate.questState !== 'completed') {
      return false;
    }
    if (!Array.isArray(candidate.inventoryIds) || !Array.isArray(candidate.collectedObjectIds) || !Array.isArray(candidate.discoveredLocationIds)) {
      return false;
    }
    return true;
  }
  sanitizePosition(pos, interiorId = null) {
    if (!Number.isFinite(pos.x) || !Number.isFinite(pos.y) || !Number.isFinite(pos.z)) {
      return {
        x: -44,
        y: 0,
        z: 0
      };
    }
    if (interiorId && INTERIORS[interiorId]) {
      const def = INTERIORS[interiorId];
      const halfW = def.roomSize.width / 2 - 0.8;
      const halfD = def.roomSize.depth / 2 - 0.8;
      if (Math.abs(pos.x - def.roomCenter.x) <= halfW + 4 && Math.abs(pos.z - def.roomCenter.z) <= halfD + 4) {
        return {
          x: Math.max(def.roomCenter.x - halfW, Math.min(def.roomCenter.x + halfW, pos.x)),
          y: 0,
          z: Math.max(def.roomCenter.z - halfD, Math.min(def.roomCenter.z + halfD, pos.z))
        };
      }
      return {
        ...def.spawnPos
      };
    }
    if (pos.x < WORLD_BOUNDS.minX - 20 || pos.x > WORLD_BOUNDS.maxX + 20 || pos.z < WORLD_BOUNDS.minZ - 20 || pos.z > WORLD_BOUNDS.maxZ + 20 || pos.y < -5 || pos.y > 260) {
      return {
        x: -44,
        y: 0,
        z: 0
      };
    }
    return {
      x: Math.max(WORLD_BOUNDS.minX, Math.min(WORLD_BOUNDS.maxX, pos.x)),
      y: Math.max(0, Math.min(240, pos.y)),
      z: Math.max(WORLD_BOUNDS.minZ, Math.min(WORLD_BOUNDS.maxZ, pos.z))
    };
  }
  startNewGame(preserveSettings = true) {
    const prevSettings = {
      ...this.data.settings
    };
    this.data = createInitialSaveData();
    if (preserveSettings) {
      this.data.settings = prevSettings;
    }
    this.saveGame(true);
    this.notify();
  }
  loadGame() {
    try {
      const raw = this.readRawSave(SAVE_STORAGE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (!this.validateSaveObject(parsed)) {
        return false;
      }
      const defaults = createInitialSaveData();
      const rawInterior = typeof parsed.currentInterior === 'string' && Object.prototype.hasOwnProperty.call(INTERIORS, parsed.currentInterior) ? parsed.currentInterior : null;
      const validOutfitIds = OUTFITS.map(o => o.id);
      const savedOutfit = typeof parsed.selectedOutfitId === 'string' && validOutfitIds.includes(parsed.selectedOutfitId) ? parsed.selectedOutfitId : defaults.selectedOutfitId;
      const mergedSideQuests = {
        ...defaults.sideQuests,
        ...(parsed.sideQuests && typeof parsed.sideQuests === 'object' ? parsed.sideQuests : {})
      };
      const rawSettings = parsed.settings || {};
      const validSeasons = ['summer', 'spring', 'winter'];
      const resolvedSeason = validSeasons.includes(rawSettings.season) ? rawSettings.season : 'summer';
      const sanitizeVeh = (v, fallback) => v && typeof v.x === 'number' && Number.isFinite(v.x) && typeof v.z === 'number' && Number.isFinite(v.z) ? {
        x: Math.max(WORLD_BOUNDS.minX, Math.min(WORLD_BOUNDS.maxX, v.x)),
        y: typeof v.y === 'number' && Number.isFinite(v.y) ? v.y : 0,
        z: Math.max(WORLD_BOUNDS.minZ, Math.min(WORLD_BOUNDS.maxZ, v.z)),
        rotationY: Number(v.rotationY) || 0
      } : {
        ...fallback
      };
      this.data = {
        ...defaults,
        ...parsed,
        version: SAVE_SCHEMA_VERSION,
        currentInterior: rawInterior,
        selectedOutfitId: savedOutfit,
        sideQuests: mergedSideQuests,
        trackedQuestId: parsed.trackedQuestId || 'main',
        navigationTarget: parsed.navigationTarget || null,
        playerPosition: this.sanitizePosition(parsed.playerPosition, rawInterior),
        inventoryIds: Array.from(new Set(parsed.inventoryIds)),
        collectedObjectIds: Array.from(new Set(parsed.collectedObjectIds)),
        discoveredLocationIds: Array.from(new Set(parsed.discoveredLocationIds)),
        unlockedMemoryIds: Array.from(new Set(Array.isArray(parsed.unlockedMemoryIds) ? parsed.unlockedMemoryIds : ['mem_arrival'])),
        completedActivityIds: Array.from(new Set(Array.isArray(parsed.completedActivityIds) ? parsed.completedActivityIds : [])),
        carState: sanitizeVeh(parsed.carState, defaults.carState),
        bicycleState: sanitizeVeh(parsed.bicycleState, defaults.bicycleState),
        tankState: sanitizeVeh(parsed.tankState, defaults.tankState),
        helicopterState: sanitizeVeh(parsed.helicopterState, defaults.helicopterState),
        boatState: sanitizeVeh(parsed.boatState, defaults.boatState),
        customRails: Array.isArray(parsed.customRails) ? parsed.customRails : [],
        storyFlags: parsed.storyFlags && typeof parsed.storyFlags === 'object' ? {
          ...parsed.storyFlags
        } : {},
        settings: {
          ...defaults.settings,
          ...rawSettings,
          season: resolvedSeason,
          carSpeedMultiplier: typeof rawSettings.carSpeedMultiplier === 'number' ? Math.max(1.0, Math.min(3.5, rawSettings.carSpeedMultiplier)) : defaults.settings.carSpeedMultiplier
        }
      };
      this.notify();
      return true;
    } catch (_err) {
      return false;
    }
  }
  saveGame(silent = false) {
    this.data.savedAt = new Date().toISOString();
    this.data.playerPosition = this.sanitizePosition(this.data.playerPosition, this.data.currentInterior);
    const serialized = JSON.stringify(this.data);
    this.writeRawSave(serialized, SAVE_STORAGE_KEY);
    if (!silent) {
      this.emitToast('Progress saved to journal (LocalStorage).', 'info');
    }
    this.notify();
    return true;
  }
  resolveDistrictForX(x, z = 0) {
    if (this.data.currentInterior && INTERIORS[this.data.currentInterior]) {
      return INTERIORS[this.data.currentInterior].district;
    }
    if (x < -560) return 'mount_fuji_summit';
    if (x < -255) return 'fuji_lake_town';
    if (x >= 680) return 'vice_bay_marina';
    if (x >= 250) return 'saitama_metropolis';
    if (x < -48 && z < -36) return 'hilltop_viewpoint';
    if (x >= -88 && x <= -48 && z >= -36 && z <= -6) return 'shrine_district';
    if (x >= 56) return 'riverfront';
    if (z >= 34 && x <= 55) {
      if (x < -48) return 'school_district';
      return 'residential_district';
    }
    if (x >= -52 && x <= 22 && z <= -24) return 'downtown_district';
    if (x >= -52 && x <= 22 && z >= 18 && z < 36) return 'neon_district';
    if (x < -18) return 'showa_old_town';
    if (x <= 22) {
      if (z < 4) return 'nightlife_district';
      return 'neon_district';
    }
    return 'harukawa';
  }
  setCurrentInterior(interiorId) {
    this.data.currentInterior = interiorId;
    if (interiorId && INTERIORS[interiorId]) {
      const def = INTERIORS[interiorId];
      this.data.currentDistrict = def.district;
      if ((interiorId === 'int_office_rooftop' || interiorId === 'int_hotel_sky_lounge') && this.data.sideQuests.sq_skyline_panorama === 'not_started') {
        this.data.sideQuests.sq_skyline_panorama = 'active';
      }
    }
    this.saveGame(true);
    this.notify();
  }
  setOutfit(outfitId) {
    const exists = OUTFITS.some(o => o.id === outfitId);
    if (!exists) return;
    this.data.selectedOutfitId = outfitId;
    if (!this.data.unlockedMemoryIds.includes('mem_wardrobe_seasons')) {
      this.data.unlockedMemoryIds.push('mem_wardrobe_seasons');
    }
    if (outfitId !== 'outfit_casual_retro' && this.data.sideQuests.sq_yukata_festival !== 'completed') {
      this.data.sideQuests.sq_yukata_festival = 'completed';
      this.emitToast('Side Quest Completed: Festival Attire & Seasonal Stroll!', 'quest');
    }
    this.saveGame(true);
    this.notify();
  }
  setSeason(season) {
    this.data.settings.season = season;
    if (season === 'winter') {
      this.data.settings.rainEnabled = false;
    }
    if (season !== 'summer' && !this.data.unlockedMemoryIds.includes('mem_wardrobe_seasons')) {
      this.data.unlockedMemoryIds.push('mem_wardrobe_seasons');
    }
    this.saveGame(true);
    this.notify();
  }
  setCarSpeedMultiplier(mult) {
    this.data.settings.carSpeedMultiplier = Math.max(1.0, Math.min(3.5, mult));
    this.saveGame(true);
    this.notify();
  }
  addCustomRail(rail) {
    this.data.customRails.push(rail);
    this.saveGame(true);
    this.notify();
  }
  popCustomRail() {
    const popped = this.data.customRails.pop();
    this.saveGame(true);
    this.notify();
    return popped;
  }
  addCustomRailSegment(seg) {
    this.data.customRails.push(seg);
    this.saveGame(true);
    this.notify();
  }
  removeLastCustomRailSegment() {
    return this.popCustomRail();
  }
  clearCustomRails() {
    this.data.customRails = [];
    this.saveGame(true);
    this.notify();
  }
  updateVehicleState(type, x, z, rotationY, y = 0) {
    if (type === 'car') {
      this.data.carState = {
        x,
        z,
        rotationY
      };
    } else if (type === 'bicycle') {
      this.data.bicycleState = {
        x,
        z,
        rotationY
      };
    } else if (type === 'tank') {
      this.data.tankState = {
        x,
        z,
        rotationY
      };
    } else if (type === 'helicopter') {
      this.data.helicopterState = {
        x,
        y,
        z,
        rotationY
      };
    } else if (type === 'boat') {
      this.data.boatState = {
        x,
        z,
        rotationY
      };
    }
  }
  completeSideQuest(questId) {
    if (this.data.sideQuests[questId] === 'completed') return false;
    this.data.sideQuests[questId] = 'completed';
    const def = SIDE_QUESTS.find(q => q.id === questId);
    if (def?.rewardMemoryId && !this.data.unlockedMemoryIds.includes(def.rewardMemoryId)) {
      this.data.unlockedMemoryIds.push(def.rewardMemoryId);
    }
    this.saveGame(true);
    this.notify();
    return true;
  }
  setNavigationTarget(target) {
    this.data.navigationTarget = target;
    this.saveGame(true);
    this.notify();
  }
  setTrackedQuest(questId) {
    this.data.trackedQuestId = questId;
    if (questId === 'main') {
      const qInfo = QUEST_INFO[this.data.questState];
      this.data.navigationTarget = qInfo.targetPos ? {
        x: qInfo.targetPos.x,
        z: qInfo.targetPos.z,
        label: qInfo.title
      } : null;
    } else {
      const sq = SIDE_QUESTS.find(q => q.id === questId);
      if (sq) {
        if (this.data.sideQuests[questId] === 'not_started') {
          this.data.sideQuests[questId] = 'active';
        }
        this.data.navigationTarget = {
          x: sq.targetPos.x,
          z: sq.targetPos.z,
          label: sq.title
        };
      }
    }
    this.saveGame(true);
    this.notify();
  }
  completeActivity(activityId, memoryToUnlock, completesSideQuestId) {
    if (!this.data.completedActivityIds.includes(activityId)) {
      this.data.completedActivityIds.push(activityId);
    }
    if (memoryToUnlock && !this.data.unlockedMemoryIds.includes(memoryToUnlock)) {
      this.data.unlockedMemoryIds.push(memoryToUnlock);
    }
    if (completesSideQuestId) {
      this.completeSideQuest(completesSideQuestId);
    }
    this.saveGame(true);
    this.notify();
  }
  updatePlayerTransform(pos, rotationY) {
    this.data.playerPosition = {
      x: pos.x,
      y: pos.y,
      z: pos.z
    };
    this.data.playerRotationY = rotationY;
    if (this.data.currentInterior) {
      return null;
    }
    const newDistrict = this.resolveDistrictForX(pos.x, pos.z);
    let changedDistrict = null;
    if (newDistrict !== this.data.currentDistrict) {
      this.data.currentDistrict = newDistrict;
      changedDistrict = newDistrict;
      const dInfo = DISTRICTS[newDistrict];
      this.emitToast(`Entered ${dInfo.nameEn} • ${dInfo.nameJp}`, 'district');
      this.saveGame(true);
    }
    for (const lm of LANDMARKS) {
      if (!this.data.discoveredLocationIds.includes(lm.id)) {
        const dx = pos.x - lm.position.x;
        const dz = pos.z - lm.position.z;
        if (dx * dx + dz * dz <= lm.radius * lm.radius) {
          this.data.discoveredLocationIds.push(lm.id);
          this.emitToast(`Discovered Landmark: ${lm.name} (${lm.nameJp})`, 'info');
          this.saveGame(true);
        }
      }
    }
    return changedDistrict;
  }
  collectItem(itemId) {
    if (this.data.collectedObjectIds.includes(itemId) || this.data.inventoryIds.includes(itemId)) {
      return false;
    }
    const itemDef = COLLECTIBLES.find(c => c.id === itemId);
    if (!itemDef) return false;
    this.data.collectedObjectIds.push(itemId);
    this.data.inventoryIds.push(itemId);
    if (itemDef.isQuestItem && this.data.questState !== 'completed') {
      this.data.questState = 'return_to_kenji';
      this.data.storyFlags.foundQuestCassette = true;
      this.emitToast(`Collected "${itemDef.name}"! Return it to Kenji at Tasogare Records.`, 'quest');
    } else {
      this.emitToast(`Collected ${itemDef.category.toUpperCase()}: ${itemDef.name}`, 'item');
    }
    if (itemId === 'item_record_twilight') {
      this.completeSideQuest('sq_special_record');
      this.emitToast('Side Quest Completed: The 1982 Amber City-Pop Pressing!', 'quest');
    }
    const photoCount = ['item_photo_showa', 'item_photo_arcade', 'item_photo_residential'].filter(id => this.data.inventoryIds.includes(id)).length;
    if (photoCount >= 1 && this.data.sideQuests.sq_old_town_photos === 'not_started') {
      this.data.sideQuests.sq_old_town_photos = 'active';
    }
    if (photoCount >= 2 && this.data.sideQuests.sq_old_town_photos !== 'completed') {
      this.completeSideQuest('sq_old_town_photos');
      this.emitToast('Side Quest Completed: Sepia Snapshots of Natsukage!', 'quest');
    }
    this.saveGame(true);
    this.notify();
    return true;
  }
  setTimeOfDay(tod) {
    this.data.settings.timeOfDay = tod;
    this.saveGame(true);
    this.notify();
  }
  setRainEnabled(enabled) {
    this.data.settings.rainEnabled = enabled;
    this.saveGame(true);
    this.notify();
  }
  setAutoTimeCycle(enabled) {
    this.data.settings.autoTimeCycle = enabled;
    this.saveGame(true);
    this.notify();
  }
  setAudioMuted(muted) {
    this.data.settings.audioMuted = muted;
    this.saveGame(true);
    this.notify();
  }
  setAudioVolume(vol) {
    this.data.settings.audioVolume = Math.max(0, Math.min(1, vol));
    this.saveGame(true);
    this.notify();
  }
  setAmbientVolume(vol) {
    this.data.settings.ambientVolume = Math.max(0, Math.min(1, vol));
    this.saveGame(true);
    this.notify();
  }
  setRadioPlaying(playing) {
    this.data.settings.radioPlaying = playing;
    this.saveGame(true);
    this.notify();
  }
  setRadioTrackIndex(index) {
    const total = RADIO_TRACKS.length;
    this.data.settings.radioTrackIndex = (index % total + total) % total;
    this.saveGame(true);
    this.notify();
  }
}