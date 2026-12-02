import { GarmentStyle, WeaponId } from '../types';

export interface ViceCharacterPalette {
  hair: string;
  top: string;
  bottom: string;
  accent: string;
  skin: string;
  obiOrScarf?: string;
  patternHex?: string;
}

export interface ViceCharacterRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  weaponMount: THREE.Group;
  currentWeaponId: WeaponId | null;
}

export interface ViceCharacterOptions {
  palette: ViceCharacterPalette;
  garmentStyle?: GarmentStyle;
  accessory?: 'glasses' | 'apron' | 'cap' | 'headphones' | 'sketchbook' | 'bowtie' | 'shades';
  hawaiianShirt?: boolean;
  isPlayer?: boolean;
  scale?: number;
}

// Smooth PS2/Xbox GTA Vice City humanoid geometries (shared & cached for 60 FPS with 300+ peds)
let sharedGeosInitialized = false;
let geoHead: THREE.SphereGeometry;
let geoHairCrown: THREE.SphereGeometry;
let geoHairBack: THREE.CylinderGeometry;
let geoShadesLens: THREE.BoxGeometry;
let geoNeck: THREE.CylinderGeometry;
let geoTorso: THREE.CylinderGeometry;
let geoShoulders: THREE.SphereGeometry;
let geoPelvis: THREE.CylinderGeometry;
let geoUpperArm: THREE.CylinderGeometry;
let geoForearm: THREE.CylinderGeometry;
let geoHand: THREE.SphereGeometry;
let geoThigh: THREE.CylinderGeometry;
let geoCalf: THREE.CylinderGeometry;
let geoShoe: THREE.BoxGeometry;
let geoRobeSkirt: THREE.CylinderGeometry;
let geoCapCrown: THREE.SphereGeometry;
let geoCapBrim: THREE.BoxGeometry;

const hawaiianTexCache = new Map<string, THREE.CanvasTexture>();
const suitTexCache = new Map<string, THREE.CanvasTexture>();
const faceTexCache = new Map<string, THREE.CanvasTexture>();
const matCache = new Map<string, THREE.MeshStandardMaterial>();

function initSharedGeos(): void {
  if (sharedGeosInitialized) return;
  sharedGeosInitialized = true;
  // Realistic GTA Vice City PS2/PC humanoid proportions (~1.86m tall, smooth rounded silhouettes)
  geoHead = new THREE.SphereGeometry(0.165, 14, 12);
  geoHairCrown = new THREE.SphereGeometry(0.175, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56);
  geoHairBack = new THREE.CylinderGeometry(0.165, 0.14, 0.18, 12, 1, false, Math.PI * 0.5, Math.PI);
  geoShadesLens = new THREE.BoxGeometry(0.28, 0.068, 0.06);
  geoNeck = new THREE.CylinderGeometry(0.068, 0.082, 0.12, 10);
  // Athletic V-tapered 80s torso (wider shoulders, trim waist)
  geoTorso = new THREE.CylinderGeometry(0.25, 0.2, 0.62, 12);
  geoShoulders = new THREE.SphereGeometry(0.115, 10, 8);
  geoPelvis = new THREE.CylinderGeometry(0.205, 0.195, 0.18, 12);
  geoUpperArm = new THREE.CylinderGeometry(0.072, 0.062, 0.31, 10);
  geoForearm = new THREE.CylinderGeometry(0.06, 0.048, 0.29, 10);
  geoHand = new THREE.SphereGeometry(0.055, 8, 8);
  geoThigh = new THREE.CylinderGeometry(0.095, 0.078, 0.38, 10);
  geoCalf = new THREE.CylinderGeometry(0.074, 0.058, 0.38, 10);
  geoShoe = new THREE.BoxGeometry(0.14, 0.1, 0.28);
  geoRobeSkirt = new THREE.CylinderGeometry(0.21, 0.27, 0.68, 12);
  geoCapCrown = new THREE.SphereGeometry(0.182, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5);
  geoCapBrim = new THREE.BoxGeometry(0.26, 0.03, 0.18);
}

function getSolidMat(hex: string, roughness = 0.58, metalness = 0.08): THREE.MeshStandardMaterial {
  const key = `${hex}_${roughness}_${metalness}`;
  const cached = matCache.get(key);
  if (cached) return cached;
  const m = new THREE.MeshStandardMaterial({
    color: new THREE.Color(hex),
    roughness,
    metalness,
  });
  matCache.set(key, m);
  return m;
}

function getHawaiianShirtTexture(baseHex: string, accentHex: string): THREE.CanvasTexture {
  const key = `haw_${baseHex}_${accentHex}`;
  const cached = hawaiianTexCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 128);

  // Tropical palm fronds (Tommy Vercetti Vice City shirt pattern)
  ctx.fillStyle = '#0c4f5c';
  for (let i = 0; i < 16; i++) {
    const px = ((i * 39) % 236) + 10;
    const py = ((i * 51) % 104) + 12;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate((i % 5) * 0.55);
    for (let f = 0; f < 5; f++) {
      ctx.rotate(Math.PI * 0.4);
      ctx.beginPath();
      ctx.ellipse(8, 0, 10, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.fillStyle = accentHex;
  for (let i = 0; i < 10; i++) {
    const fx = ((i * 53 + 16) % 230) + 12;
    const fy = ((i * 37 + 18) % 98) + 14;
    ctx.beginPath();
    ctx.arc(fx, fy, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Open V-collar & gold chain on front center (u = 0.5 -> x = 128)
  ctx.fillStyle = '#e7b996';
  ctx.beginPath();
  ctx.moveTo(112, 0);
  ctx.lineTo(144, 0);
  ctx.lineTo(128, 28);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#ffd452';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(128, 12, 10, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  hawaiianTexCache.set(key, tex);
  return tex;
}

function getSuitTorsoTexture(topHex: string, accentHex: string): THREE.CanvasTexture {
  const key = `suit_${topHex}_${accentHex}`;
  const cached = suitTexCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = topHex;
  ctx.fillRect(0, 0, 256, 128);

  // 80s Miami Vice open blazer over pastel tee on front center
  ctx.fillStyle = accentHex;
  ctx.fillRect(108, 0, 40, 128);

  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.moveTo(108, 0);
  ctx.lineTo(94, 58);
  ctx.lineTo(108, 64);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(148, 0);
  ctx.lineTo(162, 58);
  ctx.lineTo(148, 64);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  suitTexCache.set(key, tex);
  return tex;
}

function getFaceTexture(skinHex: string, hasShades: boolean): THREE.CanvasTexture {
  const key = `face_${skinHex}_${hasShades}`;
  const cached = faceTexCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = skinHex;
  ctx.fillRect(0, 0, 128, 64);

  // Subtle jaw & cheekbone contour shading
  ctx.fillStyle = 'rgba(65, 32, 18, 0.14)';
  ctx.fillRect(0, 46, 128, 18);

  // Front of sphere faces +Z around u = 0.25 (x = 32) or 0.75 depending on rotation;
  // we orient headMesh so front is centered at x = 64
  if (hasShades) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(46, 24, 15, 10);
    ctx.fillRect(67, 24, 15, 10);
    ctx.fillRect(61, 27, 6, 3);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.fillRect(48, 25, 10, 4);
    ctx.fillRect(69, 25, 10, 4);
  } else {
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(48, 22, 11, 2.5);
    ctx.fillRect(69, 22, 11, 2.5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(50, 26, 7, 4.5);
    ctx.fillRect(71, 26, 7, 4.5);
    ctx.fillStyle = '#141720';
    ctx.fillRect(52, 26, 3.5, 4.5);
    ctx.fillRect(73, 26, 3.5, 4.5);
  }

  ctx.fillStyle = 'rgba(90, 45, 30, 0.26)';
  ctx.fillRect(62, 31, 4, 8);
  ctx.fillStyle = '#6b3e30';
  ctx.fillRect(57, 44, 14, 2.5);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  faceTexCache.set(key, tex);
  return tex;
}

export function buildViceCharacterRig(options: ViceCharacterOptions): ViceCharacterRig {
  initSharedGeos();

  const {
    palette,
    garmentStyle = 'casual',
    accessory,
    hawaiianShirt = false,
    isPlayer = false,
    scale = 1.0,
  } = options;

  const root = new THREE.Group();
  root.scale.set(scale, scale, scale);

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const skinMat = getSolidMat(palette.skin, 0.64, 0.04);
  const hairMat = getSolidMat(palette.hair, 0.48, 0.14);
  const bottomMat = getSolidMat(palette.bottom, 0.68, 0.06);
  const shoeMat = getSolidMat(
    garmentStyle === 'yukata' || garmentStyle === 'kimono' ? '#8c5832' : '#f1f5f9',
    0.52,
    0.1
  );

  let torsoMat: THREE.MeshStandardMaterial;
  if (hawaiianShirt) {
    torsoMat = new THREE.MeshStandardMaterial({
      map: getHawaiianShirtTexture(palette.top, palette.accent),
      roughness: 0.58,
      metalness: 0.06,
    });
  } else if (garmentStyle === 'casual' || garmentStyle === 'school_uniform') {
    torsoMat = new THREE.MeshStandardMaterial({
      map: getSuitTorsoTexture(palette.top, palette.accent),
      roughness: 0.54,
      metalness: 0.1,
    });
  } else {
    torsoMat = getSolidMat(palette.top, 0.58, 0.08);
  }

  // Smooth articulated legs (thigh + calf + shoe)
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.125, 0.84, 0);
  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.125, 0.84, 0);

  const calfMat = garmentStyle === 'summer_shorts' ? skinMat : bottomMat;
  for (const [pivot] of [[leftLegPivot], [rightLegPivot]]) {
    const thigh = new THREE.Mesh(geoThigh, bottomMat);
    thigh.position.y = -0.19;
    thigh.castShadow = isPlayer;
    const calf = new THREE.Mesh(geoCalf, calfMat);
    calf.position.y = -0.55;
    calf.castShadow = isPlayer;
    const shoe = new THREE.Mesh(geoShoe, shoeMat);
    shoe.position.set(0, -0.77, 0.05);
    pivot.add(thigh, calf, shoe);
  }
  bodyGroup.add(leftLegPivot, rightLegPivot);

  // Pelvis / Waist
  const pelvis = new THREE.Mesh(geoPelvis, bottomMat);
  pelvis.scale.set(1.05, 1, 0.72);
  pelvis.position.y = 0.87;
  bodyGroup.add(pelvis);

  if (garmentStyle === 'yukata' || garmentStyle === 'kimono') {
    const skirt = new THREE.Mesh(geoRobeSkirt, torsoMat);
    skirt.scale.set(1.02, 1, 0.74);
    skirt.position.y = 0.55;
    bodyGroup.add(skirt);
  }

  // Sculpted V-tapered humanoid torso
  const torso = new THREE.Mesh(geoTorso, torsoMat);
  torso.scale.set(1.06, 1.0, 0.68);
  torso.position.y = 1.25;
  torso.castShadow = isPlayer;
  bodyGroup.add(torso);

  // Rounded shoulders
  const sleeveMat = getSolidMat(palette.top, 0.58, 0.08);
  const lShoulder = new THREE.Mesh(geoShoulders, sleeveMat);
  lShoulder.position.set(-0.27, 1.49, 0);
  const rShoulder = new THREE.Mesh(geoShoulders, sleeveMat);
  rShoulder.position.set(0.27, 1.49, 0);
  bodyGroup.add(lShoulder, rShoulder);

  if (palette.obiOrScarf) {
    const sash = new THREE.Mesh(
      new THREE.CylinderGeometry(0.225, 0.225, 0.12, 12),
      getSolidMat(palette.obiOrScarf, 0.62, 0.08)
    );
    sash.scale.set(1.06, 1, 0.72);
    sash.position.y = garmentStyle === 'winter_coat' ? 1.54 : 1.02;
    bodyGroup.add(sash);
  }

  // Smooth cylindrical arms
  const forearmMat = hawaiianShirt || garmentStyle === 'summer_shorts' ? skinMat : sleeveMat;

  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.31, 1.48, 0);
  const lUpper = new THREE.Mesh(geoUpperArm, sleeveMat);
  lUpper.position.y = -0.15;
  const lFore = new THREE.Mesh(geoForearm, forearmMat);
  lFore.position.y = -0.42;
  const lHand = new THREE.Mesh(geoHand, skinMat);
  lHand.position.y = -0.59;
  leftArmPivot.add(lUpper, lFore, lHand);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.31, 1.48, 0);
  const rUpper = new THREE.Mesh(geoUpperArm, sleeveMat);
  rUpper.position.y = -0.15;
  const rFore = new THREE.Mesh(geoForearm, forearmMat);
  rFore.position.y = -0.42;
  const rHand = new THREE.Mesh(geoHand, skinMat);
  rHand.position.y = -0.59;

  const weaponMount = new THREE.Group();
  weaponMount.position.set(0, -0.6, 0.14);
  rightArmPivot.add(rUpper, rFore, rHand, weaponMount);

  bodyGroup.add(leftArmPivot, rightArmPivot);

  // Smooth sculpted head + swept 80s hair
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.6, 0);

  const neck = new THREE.Mesh(geoNeck, skinMat);
  neck.position.y = -0.01;
  headGroup.add(neck);

  const hasShades = accessory === 'shades' || accessory === 'glasses';
  const faceMat = new THREE.MeshStandardMaterial({
    map: getFaceTexture(palette.skin, hasShades),
    roughness: 0.58,
    metalness: 0.04,
  });
  const headMesh = new THREE.Mesh(geoHead, faceMat);
  headMesh.scale.set(0.92, 1.08, 0.96);
  headMesh.rotation.y = -Math.PI / 2;
  headMesh.position.y = 0.18;
  headMesh.castShadow = isPlayer;
  headGroup.add(headMesh);

  const hairCrown = new THREE.Mesh(geoHairCrown, hairMat);
  hairCrown.scale.set(0.96, 1.04, 1.02);
  hairCrown.position.set(0, 0.2, -0.015);
  const hairBack = new THREE.Mesh(geoHairBack, hairMat);
  hairBack.position.set(0, 0.14, -0.02);
  headGroup.add(hairCrown, hairBack);

  if (hasShades) {
    const shades = new THREE.Mesh(geoShadesLens, getSolidMat('#0f172a', 0.18, 0.85));
    shades.position.set(0, 0.2, 0.135);
    headGroup.add(shades);
  } else if (accessory === 'cap') {
    const capMat = getSolidMat(palette.accent, 0.58, 0.1);
    const crown = new THREE.Mesh(geoCapCrown, capMat);
    crown.position.set(0, 0.22, 0);
    const brim = new THREE.Mesh(geoCapBrim, capMat);
    brim.position.set(0, 0.26, 0.16);
    headGroup.add(crown, brim);
  } else if (accessory === 'headphones') {
    const bandMat = getSolidMat('#00f5d4', 0.3, 0.6);
    const padMat = getSolidMat('#ff2a85', 0.35, 0.4);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.02, 8, 16, Math.PI), bandMat);
    band.position.set(0, 0.21, 0);
    const padL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 10), padMat);
    padL.rotation.z = Math.PI / 2;
    padL.position.set(-0.17, 0.18, 0);
    const padR = padL.clone();
    padR.position.x = 0.17;
    headGroup.add(band, padL, padR);
  }

  bodyGroup.add(headGroup);

  return {
    root,
    bodyGroup,
    headGroup,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    weaponMount,
    currentWeaponId: null,
  };
}

export function equipViceCharacterWeapon(rig: ViceCharacterRig, weaponId: WeaponId | null): void {
  if (rig.currentWeaponId === weaponId) return;
  rig.currentWeaponId = weaponId;

  while (rig.weaponMount.children.length > 0) {
    rig.weaponMount.remove(rig.weaponMount.children[0]);
  }
  if (!weaponId || weaponId === 'fists') return;

  const gunMetal = getSolidMat('#1f2937', 0.28, 0.78);
  const chromeMetal = getSolidMat('#cbd5e1', 0.2, 0.88);
  const oliveMetal = getSolidMat('#3f5135', 0.52, 0.42);
  const woodGrip = getSolidMat('#6b3e26', 0.75, 0.08);

  if (weaponId === 'pistol') {
    const slide = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.28), gunMetal);
    slide.position.set(0, 0.02, 0.1);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.12, 0.08), woodGrip);
    grip.position.set(0, -0.05, 0.02);
    rig.weaponMount.add(slide, grip);
  } else if (weaponId === 'uzi') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.34), gunMetal);
    body.position.set(0, 0.03, 0.12);
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.06), gunMetal);
    mag.position.set(0, -0.1, 0.08);
    rig.weaponMount.add(body, mag);
  } else if (weaponId === 'shotgun') {
    const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.09, 0.78), chromeMetal);
    barrel.position.set(0, 0.03, 0.32);
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.11, 0.26), woodGrip);
    stock.position.set(0, -0.01, -0.12);
    rig.weaponMount.add(barrel, stock);
  } else if (weaponId === 'rifle') {
    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.72), gunMetal);
    receiver.position.set(0, 0.03, 0.28);
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.18, 0.08), gunMetal);
    mag.position.set(0, -0.1, 0.26);
    rig.weaponMount.add(receiver, mag);
  } else if (weaponId === 'rpg') {
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.15, 10), oliveMetal);
    tube.rotation.x = Math.PI / 2;
    tube.position.set(0.04, 0.16, 0.22);
    const warhead = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 8), getSolidMat('#ef4444', 0.4, 0.3));
    warhead.rotation.x = Math.PI / 2;
    warhead.position.set(0.04, 0.16, 0.88);
    rig.weaponMount.add(tube, warhead);
  }
}

export function animateViceCharacter(
  rig: ViceCharacterRig,
  animTime: number,
  isMoving: boolean,
  isRunning: boolean = false,
  isSeated: boolean = false,
  isHoldingGun: boolean = false
): void {
  if (isSeated) {
    rig.bodyGroup.position.y = -0.32;
    rig.leftLegPivot.rotation.x = -Math.PI * 0.46;
    rig.rightLegPivot.rotation.x = -Math.PI * 0.46;
    rig.leftArmPivot.rotation.x = -0.35;
    rig.rightArmPivot.rotation.x = -0.35;
    return;
  }

  if (isMoving) {
    const freq = isRunning ? 12.0 : 7.8;
    const amp = isRunning ? 0.78 : 0.52;
    const swing = Math.sin(animTime * freq) * amp;
    rig.bodyGroup.position.y = Math.abs(Math.cos(animTime * freq)) * (isRunning ? 0.08 : 0.04);
    rig.leftLegPivot.rotation.x = swing;
    rig.rightLegPivot.rotation.x = -swing;
    rig.leftArmPivot.rotation.x = -swing * 0.85;
    rig.rightArmPivot.rotation.x = isHoldingGun ? -1.32 + swing * 0.1 : swing * 0.85;
  } else {
    rig.bodyGroup.position.y = Math.sin(animTime * 2.2) * 0.015;
    rig.leftLegPivot.rotation.x *= 0.82;
    rig.rightLegPivot.rotation.x *= 0.82;
    rig.leftArmPivot.rotation.x *= 0.82;
    rig.rightArmPivot.rotation.x = isHoldingGun
      ? -1.25
      : rig.rightArmPivot.rotation.x * 0.82;
  }
}
