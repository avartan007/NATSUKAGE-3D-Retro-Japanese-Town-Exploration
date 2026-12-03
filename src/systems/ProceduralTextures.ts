import { GarmentStyle, ItemCategory, OutfitDefinition } from '../types';

export class ProceduralTextures {
  private static cache: Map<string, THREE.CanvasTexture> = new Map();
  private static portraitCache: Map<string, string> = new Map();

  public static createSignTexture(
    titleJp: string,
    subtitleEn: string,
    bgColor: string,
    textColor: string,
    borderColor: string,
    isVertical: boolean = false
  ): THREE.CanvasTexture {
    const key = `sign_${titleJp}_${subtitleEn}_${bgColor}_${isVertical}`;
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = isVertical ? 128 : 512;
    canvas.height = isVertical ? 512 : 160;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
    ctx.fillRect(0, canvas.height - 18, canvas.width, 18);

    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 8;
    ctx.strokeRect(7, 7, canvas.width - 14, canvas.height - 14);

    ctx.strokeStyle = textColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(15, 15, canvas.width - 30, canvas.height - 30);

    ctx.fillStyle = borderColor;
    for (const [rx, ry] of [
      [22, 22],
      [canvas.width - 22, 22],
      [22, canvas.height - 22],
      [canvas.width - 22, canvas.height - 22],
    ]) {
      ctx.beginPath();
      ctx.arc(rx, ry, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (isVertical) {
      const chars = Array.from(titleJp);
      ctx.font = 'bold 44px "Hiragino Mincho ProN", "Yu Mincho", "Noto Serif JP", serif';
      const step = (canvas.height - 96) / Math.max(1, chars.length);
      chars.forEach((ch, idx) => {
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.fillText(ch, canvas.width / 2 + 2, 58 + idx * step + 2);
        ctx.fillStyle = textColor;
        ctx.fillText(ch, canvas.width / 2, 58 + idx * step);
      });
    } else {
      ctx.font = 'bold 52px "Hiragino Mincho ProN", "Yu Mincho", "Noto Serif JP", serif';
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillText(titleJp, canvas.width / 2 + 2, canvas.height * 0.42 + 2);
      ctx.fillStyle = textColor;
      ctx.fillText(titleJp, canvas.width / 2, canvas.height * 0.42);

      ctx.font = 'bold 20px "Courier New", monospace';
      ctx.fillStyle = borderColor;
      ctx.fillText(subtitleEn.toUpperCase(), canvas.width / 2, canvas.height * 0.78);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    this.cache.set(key, tex);
    return tex;
  }

  public static createPosterTexture(variant: number): THREE.CanvasTexture {
    const key = `poster_v_${variant}`;
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 180;
    const ctx = canvas.getContext('2d')!;

    const configs = [
      { bg: '#f4e3c1', accent: '#c93b2b', sub: '#264653', text: '夏祭映画', en: 'SHOWA CINEMA 78' },
      { bg: '#1d2d44', accent: '#ff4d8d', sub: '#42e2d4', text: 'シティポップ', en: 'CITY POP LP 84' },
      { bg: '#e8f1f2', accent: '#2b6cb0', sub: '#e07a47', text: 'ラムネ汽水', en: 'COLD RAMUNE' },
      { bg: '#2b193d', accent: '#ffb833', sub: '#ff3b5c', text: '銀河アーケード', en: 'GALAXY 1986' },
    ];
    const cfg = configs[variant % configs.length];

    ctx.fillStyle = cfg.bg;
    ctx.fillRect(0, 0, 128, 180);
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 120, 172);

    ctx.fillStyle = cfg.sub;
    ctx.fillRect(14, 16, 100, 92);

    ctx.fillStyle = cfg.accent;
    ctx.beginPath();
    ctx.arc(64, 62, 28, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#222';
    ctx.textAlign = 'center';
    ctx.font = 'bold 20px serif';
    ctx.fillText(cfg.text, 64, 132);
    ctx.font = 'bold 11px monospace';
    ctx.fillText(cfg.en, 64, 154);

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    this.cache.set(key, tex);
    return tex;
  }

  public static createRoadTexture(isFourLane: boolean = true): THREE.CanvasTexture {
    const key = isFourLane ? 'road_fourlane_asphalt_v3' : 'road_twolane_asphalt_v3';
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    // Rich dark coastal asphalt base
    ctx.fillStyle = '#232833';
    ctx.fillRect(0, 0, 512, 256);

    // Subtle aggregate grain
    for (let i = 0; i < 720; i++) {
      const rx = (i * 73) % 512;
      const ry = (i * 41) % 256;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.032)' : 'rgba(0,0,0,0.09)';
      ctx.fillRect(rx, ry, 3, 3);
    }

    // Raised concrete curb shoulders on both edges
    ctx.fillStyle = '#5a606c';
    ctx.fillRect(0, 0, 512, 14);
    ctx.fillRect(0, 242, 512, 14);
    ctx.fillStyle = '#181c24';
    ctx.fillRect(0, 14, 512, 4);
    ctx.fillRect(0, 238, 512, 4);

    // Crisp white outer lane edge lines
    ctx.fillStyle = '#e8e4d8';
    ctx.fillRect(0, 22, 512, 5);
    ctx.fillRect(0, 229, 512, 5);

    if (isFourLane) {
      // Double solid golden-yellow centerlines (iconic Miami/Vice boulevard look)
      ctx.fillStyle = '#f5b82e';
      ctx.fillRect(0, 121, 512, 5);
      ctx.fillRect(0, 130, 512, 5);

      // Dashed white inner lane dividers for 4-lane boulevard
      ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
      for (let x = 24; x < 512; x += 96) {
        ctx.fillRect(x, 72, 46, 4);
        ctx.fillRect(x, 180, 46, 4);
      }
    } else {
      // Dashed yellow centerline for 2-lane city streets
      ctx.fillStyle = '#f5b82e';
      for (let x = 20; x < 512; x += 80) {
        ctx.fillRect(x, 124, 44, 7);
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    if (THREE.RepeatWrapping) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
    }
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    this.cache.set(key, tex);
    return tex;
  }

  public static createCoronaTexture(hexColor: string): THREE.CanvasTexture {
    const key = `corona_2dfx_${hexColor}`;
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
    grad.addColorStop(0.0, '#ffffff');
    grad.addColorStop(0.22, hexColor);
    grad.addColorStop(0.55, hexColor + '66');
    grad.addColorStop(1.0, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    this.cache.set(key, tex);
    return tex;
  }

  public static createInteriorFloorTexture(
    style: 'checker_vice' | 'wood_parquet' | 'marble_lobby',
    baseHex: string
  ): THREE.CanvasTexture {
    const key = `int_floor_${style}_${baseHex}`;
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    if (style === 'checker_vice') {
      const tile = 32;
      for (let y = 0; y < 256; y += tile) {
        for (let x = 0; x < 256; x += tile) {
          const even = ((x / tile) + (y / tile)) % 2 === 0;
          ctx.fillStyle = even ? '#f4efe6' : '#1f2937';
          ctx.fillRect(x, y, tile, tile);
        }
      }
      ctx.fillStyle = 'rgba(255, 42, 133, 0.08)';
      ctx.fillRect(0, 0, 256, 256);
    } else if (style === 'marble_lobby') {
      ctx.fillStyle = '#e7e2d9';
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = 'rgba(180, 150, 110, 0.35)';
      ctx.lineWidth = 2;
      for (let i = 0; i <= 256; i += 64) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(0, 212, 200, 0.16)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 48); ctx.bezierCurveTo(90, 90, 170, 20, 256, 80); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 180); ctx.bezierCurveTo(80, 140, 180, 220, 256, 170); ctx.stroke();
    } else {
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 24) {
        ctx.fillStyle = y % 48 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.09)';
        ctx.fillRect(0, y, 256, 22);
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.fillRect(0, y + 22, 256, 2);
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    if (THREE.RepeatWrapping) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(3, 3);
    }
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    this.cache.set(key, tex);
    return tex;
  }

  public static createExitSignTexture(): THREE.CanvasTexture {
    const key = 'vice_neon_exit_sign';
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 96;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 256, 96);
    ctx.strokeStyle = '#00f5d4';
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, 246, 86);
    ctx.fillStyle = '#00f5d4';
    ctx.font = 'bold 48px Impact, Arial Narrow, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('EXIT [E]', 128, 50);

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    this.cache.set(key, tex);
    return tex;
  }

  public static createCrosswalkTexture(): THREE.CanvasTexture {
    const key = 'crosswalk_zebra_v2';
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#2d323d';
    ctx.fillRect(0, 0, 128, 256);

    ctx.fillStyle = '#ebe4d1';
    for (let y = 18; y < 238; y += 32) {
      ctx.fillRect(14, y, 100, 18);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    this.cache.set(key, tex);
    return tex;
  }

  public static createRoofTileTexture(baseHex: string): THREE.CanvasTexture {
    const key = `roof_kawara_${baseHex}`;
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 128, 128);

    for (let y = 0; y < 128; y += 16) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
      ctx.fillRect(0, y + 12, 128, 4);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.fillRect(0, y, 128, 3);
    }
    for (let x = 0; x < 128; x += 16) {
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 128);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    this.cache.set(key, tex);
    return tex;
  }

  public static createBuildingFacadeTexture(
    style: 'showa_wood' | 'neon_tile' | 'harukawa_plaster' | 'konbini' | 'highrise_glass',
    baseHex: string,
    litWindows: boolean = true
  ): THREE.CanvasTexture {
    const key = `facade_${style}_${baseHex}_${litWindows}`;
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);

    if (style === 'highrise_glass') {
      // Curtain-wall high-rise glass tower with mullions and lit office rows
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, 256, 256);
      for (let wy = 10; wy < 246; wy += 24) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, wy - 4, 256, 4);
        for (let wx = 10; wx < 246; wx += 30) {
          const isLit = litWindows && (wx * 3 + wy * 7) % 5 !== 0;
          ctx.fillStyle = isLit
            ? (wx + wy) % 4 === 0
              ? '#7ce8ff'
              : '#ffe599'
            : '#1e293b';
          ctx.fillRect(wx, wy, 22, 16);
        }
      }
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 2;
      for (let x = 8; x < 256; x += 30) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 256);
        ctx.stroke();
      }
    } else if (style === 'showa_wood') {
      ctx.fillStyle = '#dfd3be';
      ctx.fillRect(0, 0, 256, 118);

      ctx.strokeStyle = 'rgba(30, 16, 8, 0.42)';
      ctx.lineWidth = 2.5;
      for (let x = 0; x <= 256; x += 12) {
        ctx.beginPath();
        ctx.moveTo(x, 118);
        ctx.lineTo(x, 256);
        ctx.stroke();
      }

      ctx.fillStyle = '#331d10';
      ctx.fillRect(0, 0, 256, 10);
      ctx.fillRect(0, 112, 256, 12);
      ctx.fillRect(0, 244, 256, 12);
      for (const bx of [0, 122, 246]) {
        ctx.fillRect(bx, 0, 10, 256);
      }

      for (let wy = 24; wy < 210; wy += 116) {
        for (let wx = 22; wx < 210; wx += 74) {
          if (litWindows) {
            const wGrad = ctx.createLinearGradient(wx, wy, wx, wy + 64);
            wGrad.addColorStop(0, '#ffefc2');
            wGrad.addColorStop(1, '#f0a854');
            ctx.fillStyle = wGrad;
          } else {
            ctx.fillStyle = '#5c6675';
          }
          ctx.fillRect(wx, wy, 52, 62);
          ctx.strokeStyle = '#2b180d';
          ctx.lineWidth = 3.5;
          ctx.strokeRect(wx, wy, 52, 62);
          ctx.lineWidth = 1.8;
          for (let lx = wx + 13; lx < wx + 52; lx += 13) {
            ctx.beginPath();
            ctx.moveTo(lx, wy);
            ctx.lineTo(lx, wy + 62);
            ctx.stroke();
          }
          ctx.beginPath();
          ctx.moveTo(wx, wy + 31);
          ctx.lineTo(wx + 52, wy + 31);
          ctx.stroke();
        }
      }
    } else if (style === 'neon_tile') {
      ctx.strokeStyle = 'rgba(12, 16, 28, 0.55)';
      ctx.lineWidth = 2;
      for (let y = 0; y < 256; y += 20) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
      }
      for (let x = 0; x < 256; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 256);
        ctx.stroke();
      }
      ctx.fillStyle = '#191e2b';
      ctx.fillRect(0, 0, 256, 12);
      ctx.fillRect(0, 120, 256, 10);

      for (let wy = 24; wy < 220; wy += 62) {
        for (let wx = 20; wx < 220; wx += 58) {
          ctx.fillStyle = litWindows
            ? (wx + wy) % 3 === 0
              ? '#ff85b3'
              : (wx + wy) % 2 === 0
                ? '#ffe299'
                : '#7ce8ff'
            : '#253042';
          ctx.fillRect(wx, wy, 40, 38);
          ctx.strokeStyle = '#0e131f';
          ctx.lineWidth = 3;
          ctx.strokeRect(wx, wy, 40, 38);
          ctx.fillStyle = 'rgba(15, 20, 32, 0.28)';
          ctx.fillRect(wx + 2, wy + 8, 36, 3);
          ctx.fillRect(wx + 2, wy + 16, 36, 3);
        }
      }
    } else if (style === 'konbini') {
      ctx.fillStyle = '#f4f0e6';
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = '#e86825';
      ctx.fillRect(0, 30, 256, 14);
      ctx.fillStyle = '#2c8c56';
      ctx.fillRect(0, 44, 256, 14);
      ctx.fillStyle = '#d63333';
      ctx.fillRect(0, 58, 256, 12);

      ctx.fillStyle = litWindows ? '#fff6d6' : '#9bb5c9';
      ctx.fillRect(16, 92, 224, 144);
      ctx.fillStyle = 'rgba(217, 107, 67, 0.28)';
      ctx.fillRect(28, 135, 90, 14);
      ctx.fillRect(28, 165, 90, 14);
      ctx.fillRect(138, 135, 85, 14);
      ctx.fillRect(138, 165, 85, 14);
      ctx.strokeStyle = '#2d3748';
      ctx.lineWidth = 5;
      ctx.strokeRect(16, 92, 224, 144);
      ctx.beginPath();
      ctx.moveTo(128, 92);
      ctx.lineTo(128, 236);
      ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(0,0,0,0.12)';
      ctx.lineWidth = 2;
      for (let y = 0; y < 256; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
      }
      ctx.fillStyle = '#4a3d33';
      ctx.fillRect(0, 118, 256, 8);
      for (let wy = 36; wy < 210; wy += 92) {
        for (let wx = 32; wx < 210; wx += 84) {
          ctx.fillStyle = litWindows ? '#ffe6b8' : '#57687a';
          ctx.fillRect(wx, wy, 56, 48);
          ctx.strokeStyle = '#38434f';
          ctx.lineWidth = 4;
          ctx.strokeRect(wx, wy, 56, 48);
          ctx.beginPath();
          ctx.moveTo(wx + 28, wy);
          ctx.lineTo(wx + 28, wy + 48);
          ctx.stroke();
        }
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    this.cache.set(key, tex);
    return tex;
  }

  /**
   * Renders the character onto a 2D canvas context with support for all 7 garmentStyles
   * (casual, summer_shorts, school_uniform, yukata, kimono, winter_coat, raincoat).
   */
  public static drawCharacterToContext(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    palette: {
      hair: string;
      top: string;
      bottom: string;
      accent: string;
      skin: string;
      obiOrScarf?: string;
      patternHex?: string;
    },
    accessory?: 'glasses' | 'apron' | 'cap' | 'headphones' | 'sketchbook' | 'bowtie',
    stepPhase: number = 0,
    facingLeft: boolean = false,
    garmentStyle: GarmentStyle = 'casual'
  ): void {
    ctx.save();
    if (facingLeft) {
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
    }

    const isSeated = stepPhase === 3;
    const bobY = isSeated ? 16 : stepPhase === 0 ? 0 : stepPhase === 1 ? -4 : -2;
    const legSwing = isSeated ? 0 : stepPhase === 0 ? 0 : stepPhase === 1 ? 7 : -7;
    const isTraditionalRobe = garmentStyle === 'yukata' || garmentStyle === 'kimono';

    // Ground soft shadow
    ctx.fillStyle = 'rgba(12, 15, 24, 0.42)';
    ctx.beginPath();
    ctx.ellipse(80, 204, 32, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Warm rim-light halo behind hair
    ctx.strokeStyle = 'rgba(255, 218, 160, 0.35)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(80, 56 + bobY, 30, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();

    // Legs & Footwear
    ctx.lineCap = 'round';
    ctx.lineWidth = 13;
    ctx.strokeStyle = garmentStyle === 'summer_shorts' ? palette.skin : palette.bottom;
    if (isSeated) {
      ctx.beginPath();
      ctx.moveTo(68, 154);
      ctx.lineTo(54, 168);
      ctx.lineTo(58, 194);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(92, 154);
      ctx.lineTo(106, 168);
      ctx.lineTo(102, 194);
      ctx.stroke();
      ctx.fillStyle = isTraditionalRobe ? '#8c5832' : '#242936';
      ctx.strokeStyle = '#141720';
      ctx.lineWidth = 2;
      ctx.fillRect(48, 190, 18, 10);
      ctx.strokeRect(48, 190, 18, 10);
      ctx.fillRect(94, 190, 18, 10);
      ctx.strokeRect(94, 190, 18, 10);
    } else {
      ctx.beginPath();
      ctx.moveTo(70, 145 + bobY);
      ctx.lineTo(68 - legSwing, 194);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(90, 145 + bobY);
      ctx.lineTo(92 + legSwing, 194);
      ctx.stroke();

      if (garmentStyle === 'summer_shorts') {
        // Draw shorts cuff on upper thighs
        ctx.fillStyle = palette.bottom;
        ctx.strokeStyle = '#1b1f2a';
        ctx.lineWidth = 2.5;
        ctx.fillRect(57 - legSwing * 0.3, 144 + bobY, 20, 22);
        ctx.strokeRect(57 - legSwing * 0.3, 144 + bobY, 20, 22);
        ctx.fillRect(83 + legSwing * 0.3, 144 + bobY, 20, 22);
        ctx.strokeRect(83 + legSwing * 0.3, 144 + bobY, 20, 22);
      }

      ctx.fillStyle = isTraditionalRobe
        ? '#9c633b'
        : garmentStyle === 'raincoat'
          ? '#1e3a5f'
          : '#242936';
      ctx.strokeStyle = '#141720';
      ctx.lineWidth = 2;
      ctx.fillRect(58 - legSwing, 190, 18, 10);
      ctx.strokeRect(58 - legSwing, 190, 18, 10);
      ctx.fillRect(84 + legSwing, 190, 18, 10);
      ctx.strokeRect(84 + legSwing, 190, 18, 10);
    }

    // Torso / Garment Body
    ctx.fillStyle = palette.top;
    ctx.strokeStyle = '#1b1f2a';
    ctx.lineWidth = 3.5;

    if (isTraditionalRobe && !isSeated) {
      // Full-length yukata / kimono skirt hem reaching down to ankles
      ctx.beginPath();
      ctx.roundRect(50, 86 + bobY, 60, 100, 10);
      ctx.fill();
      ctx.stroke();

      // Pattern motifs on kimono/yukata hem
      if (palette.patternHex) {
        ctx.fillStyle = palette.patternHex;
        for (const [px, py] of [
          [62, 156],
          [78, 168],
          [94, 152],
          [68, 176],
          [88, 174],
        ]) {
          ctx.beginPath();
          ctx.arc(px, py + bobY, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Traditional Obi sash around waist
      ctx.fillStyle = palette.obiOrScarf || palette.accent;
      ctx.fillRect(49, 124 + bobY, 62, 20);
      ctx.strokeRect(49, 124 + bobY, 62, 20);

      // Crossed kimono collar (eri)
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(66, 86 + bobY);
      ctx.lineTo(88, 124 + bobY);
      ctx.moveTo(94, 86 + bobY);
      ctx.lineTo(74, 108 + bobY);
      ctx.stroke();
    } else if (garmentStyle === 'winter_coat' || garmentStyle === 'raincoat') {
      // Longer winter coat or slicker raincoat
      ctx.beginPath();
      ctx.roundRect(50, 86 + bobY, 60, 76, 12);
      ctx.fill();
      ctx.stroke();

      // Button placket down center
      ctx.strokeStyle = '#1b1f2a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(80, 92 + bobY);
      ctx.lineTo(80, 160 + bobY);
      ctx.stroke();
      ctx.fillStyle = palette.accent;
      for (const by of [106, 124, 142]) {
        ctx.beginPath();
        ctx.arc(76, by + bobY, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cozy wrapped scarf for winter coat or collar trim for raincoat
      ctx.fillStyle = palette.obiOrScarf || palette.accent;
      ctx.strokeStyle = '#1b1f2a';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(56, 82 + bobY, 48, 16, 6);
      ctx.fill();
      ctx.stroke();
      if (garmentStyle === 'winter_coat') {
        // Hanging scarf tail
        ctx.fillRect(84, 94 + bobY, 12, 28);
        ctx.strokeRect(84, 94 + bobY, 12, 28);
      }
    } else {
      // Standard jacket / school uniform / summer shirt
      ctx.beginPath();
      ctx.roundRect(52, 86 + bobY, 56, 64, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(15, 20, 35, 0.16)';
      ctx.fillRect(55, 126 + bobY, 50, 22);

      if (garmentStyle === 'school_uniform') {
        // White sailor/dress shirt triangle & crimson tie
        ctx.fillStyle = palette.obiOrScarf || '#ffffff';
        ctx.beginPath();
        ctx.moveTo(64, 86 + bobY);
        ctx.lineTo(96, 86 + bobY);
        ctx.lineTo(80, 114 + bobY);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = palette.accent;
        ctx.beginPath();
        ctx.moveTo(76, 94 + bobY);
        ctx.lineTo(84, 94 + bobY);
        ctx.lineTo(82, 122 + bobY);
        ctx.lineTo(78, 122 + bobY);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = palette.accent;
        ctx.beginPath();
        ctx.moveTo(64, 86 + bobY);
        ctx.lineTo(96, 86 + bobY);
        ctx.lineTo(80, 110 + bobY);
        ctx.closePath();
        ctx.fill();
      }
    }

    if (accessory === 'apron') {
      ctx.fillStyle = '#fffaf0';
      ctx.strokeStyle = '#1b1f2a';
      ctx.lineWidth = 2.5;
      ctx.fillRect(58, 108 + bobY, 44, 40);
      ctx.strokeRect(58, 108 + bobY, 44, 40);
    } else if (accessory === 'sketchbook') {
      ctx.fillStyle = '#f5e8c7';
      ctx.strokeStyle = '#1b1f2a';
      ctx.lineWidth = 2.5;
      ctx.fillRect(88, 110 + bobY, 26, 32);
      ctx.strokeRect(88, 110 + bobY, 26, 32);
    }

    // Arms & Sleeves
    if (isTraditionalRobe) {
      // Wide flowing kimono/yukata sleeves (tamoto)
      ctx.fillStyle = palette.top;
      ctx.strokeStyle = '#1b1f2a';
      ctx.lineWidth = 3;
      // Left sleeve
      ctx.beginPath();
      ctx.moveTo(52, 90 + bobY);
      ctx.lineTo(34, 120 + bobY);
      ctx.lineTo(42, 144 + bobY);
      ctx.lineTo(54, 132 + bobY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Right sleeve
      ctx.beginPath();
      ctx.moveTo(108, 90 + bobY);
      ctx.lineTo(126, 120 + bobY);
      ctx.lineTo(118, 144 + bobY);
      ctx.lineTo(106, 132 + bobY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = palette.skin;
      ctx.beginPath();
      ctx.arc(38, 126 + bobY, 5.5, 0, Math.PI * 2);
      ctx.arc(122, 126 + bobY, 5.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.lineWidth = 11;
      ctx.strokeStyle = palette.top;
      ctx.beginPath();
      if (isSeated) {
        ctx.moveTo(52, 96 + bobY);
        ctx.lineTo(58, 138 + bobY);
        ctx.moveTo(108, 96 + bobY);
        ctx.lineTo(102, 138 + bobY);
      } else {
        ctx.moveTo(52, 96 + bobY);
        ctx.lineTo(42 + legSwing * 0.6, 138 + bobY);
        ctx.moveTo(108, 96 + bobY);
        ctx.lineTo(118 - legSwing * 0.6, 138 + bobY);
      }
      ctx.stroke();

      ctx.fillStyle = palette.skin;
      ctx.beginPath();
      if (isSeated) {
        ctx.arc(60, 141 + bobY, 6, 0, Math.PI * 2);
        ctx.arc(100, 141 + bobY, 6, 0, Math.PI * 2);
      } else {
        ctx.arc(42 + legSwing * 0.6, 141 + bobY, 6, 0, Math.PI * 2);
        ctx.arc(118 - legSwing * 0.6, 141 + bobY, 6, 0, Math.PI * 2);
      }
      ctx.fill();
    }

    // Head
    ctx.fillStyle = palette.skin;
    ctx.strokeStyle = '#1b1f2a';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(80, 56 + bobY, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hair
    ctx.fillStyle = palette.hair;
    ctx.beginPath();
    ctx.arc(80, 50 + bobY, 31, Math.PI * 0.95, Math.PI * 2.05);
    ctx.lineTo(110, 62 + bobY);
    ctx.lineTo(100, 46 + bobY);
    ctx.lineTo(90, 56 + bobY);
    ctx.lineTo(78, 44 + bobY);
    ctx.lineTo(66, 56 + bobY);
    ctx.lineTo(52, 48 + bobY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 245, 225, 0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(80, 46 + bobY, 22, Math.PI * 1.2, Math.PI * 1.75);
    ctx.stroke();

    // Cheeks & Eyes
    ctx.fillStyle = 'rgba(235, 115, 115, 0.38)';
    ctx.beginPath();
    ctx.ellipse(66, 63 + bobY, 5, 2.5, 0, 0, Math.PI * 2);
    ctx.ellipse(96, 63 + bobY, 5, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1b1f2a';
    ctx.beginPath();
    ctx.ellipse(70, 57 + bobY, 3.2, 4.5, 0, 0, Math.PI * 2);
    ctx.ellipse(93, 57 + bobY, 3.2, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(71, 55 + bobY, 1.4, 0, Math.PI * 2);
    ctx.arc(94, 55 + bobY, 1.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#5c382c';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(81, 64 + bobY, 5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    if (accessory === 'glasses') {
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 2.4;
      ctx.strokeRect(63, 51 + bobY, 13, 10);
      ctx.strokeRect(86, 51 + bobY, 13, 10);
      ctx.beginPath();
      ctx.moveTo(76, 55 + bobY);
      ctx.lineTo(86, 55 + bobY);
      ctx.stroke();
    } else if (accessory === 'cap') {
      ctx.fillStyle = garmentStyle === 'raincoat' ? palette.top : palette.accent;
      ctx.beginPath();
      ctx.arc(80, 36 + bobY, 27, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(54, 33 + bobY, 62, 6);
    } else if (accessory === 'headphones') {
      ctx.strokeStyle = '#42e2d4';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(80, 52 + bobY, 32, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.fillStyle = '#ff4f8b';
      ctx.beginPath();
      ctx.arc(50, 58 + bobY, 7, 0, Math.PI * 2);
      ctx.arc(110, 58 + bobY, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  public static createCharacterSpriteTexture(
    id: string,
    palette: {
      hair: string;
      top: string;
      bottom: string;
      accent: string;
      skin: string;
      obiOrScarf?: string;
      patternHex?: string;
    },
    accessory?: 'glasses' | 'apron' | 'cap' | 'headphones' | 'sketchbook' | 'bowtie',
    stepPhase: number = 0,
    facingLeft: boolean = false,
    garmentStyle: GarmentStyle = 'casual'
  ): THREE.CanvasTexture {
    const key = `char_${id}_${garmentStyle}_${stepPhase}_${facingLeft}`;
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 160;
    canvas.height = 220;
    const ctx = canvas.getContext('2d')!;

    this.drawCharacterToContext(
      ctx,
      canvas.width,
      canvas.height,
      palette,
      accessory,
      stepPhase,
      facingLeft,
      garmentStyle
    );

    if (!this.portraitCache.has(id) && stepPhase === 0 && !facingLeft) {
      this.portraitCache.set(id, canvas.toDataURL('image/png'));
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    this.cache.set(key, tex);
    return tex;
  }

  public static drawCharacterPreviewToCanvas(
    canvas: HTMLCanvasElement,
    outfit: OutfitDefinition,
    stepPhase: number = 0
  ): void {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Nostalgic Showa studio background gradient
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, '#1e293b');
    grad.addColorStop(0.65, '#3b2d38');
    grad.addColorStop(1, '#171f2c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle wooden dressing-room floor
    ctx.fillStyle = '#3d291e';
    ctx.fillRect(0, canvas.height - 42, canvas.width, 42);
    ctx.strokeStyle = 'rgba(232, 168, 73, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);

    ctx.save();
    const scale = Math.min(canvas.width / 160, (canvas.height - 16) / 220);
    const offsetX = (canvas.width - 160 * scale) / 2;
    const offsetY = (canvas.height - 220 * scale) / 2 + 4;
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);

    this.drawCharacterToContext(
      ctx,
      160,
      220,
      outfit.palette,
      outfit.accessory,
      stepPhase,
      false,
      outfit.garmentStyle
    );
    ctx.restore();
  }

  public static getPortraitDataUrl(
    id: string,
    palette: { hair: string; top: string; bottom: string; accent: string; skin: string },
    accessory?: 'glasses' | 'apron' | 'cap' | 'headphones' | 'sketchbook' | 'bowtie'
  ): string {
    if (!this.portraitCache.has(id)) {
      this.createCharacterSpriteTexture(id, palette, accessory, 0, false);
    }
    return this.portraitCache.get(id) || '';
  }

  public static createItemIconDataUrl(category: ItemCategory, isQuest: boolean = false): string {
    const key = `item_icon_${category}_${isQuest}`;
    if (this.portraitCache.has(key)) return this.portraitCache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 120;
    canvas.height = 90;
    const ctx = canvas.getContext('2d')!;

    ctx.clearRect(0, 0, 120, 90);

    if (category === 'cassette') {
      ctx.fillStyle = isQuest ? '#e08238' : '#3a4b6e';
      ctx.strokeStyle = '#1b1f2a';
      ctx.lineWidth = 3;
      ctx.fillRect(14, 16, 92, 58);
      ctx.strokeRect(14, 16, 92, 58);

      ctx.fillStyle = '#f6ecd9';
      ctx.fillRect(22, 23, 76, 30);
      ctx.fillStyle = '#c84b31';
      ctx.fillRect(22, 23, 76, 8);

      ctx.fillStyle = '#242936';
      ctx.beginPath();
      ctx.arc(43, 39, 8, 0, Math.PI * 2);
      ctx.arc(77, 39, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(43, 39, 3.5, 0, Math.PI * 2);
      ctx.arc(77, 39, 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (category === 'photograph') {
      ctx.fillStyle = '#f7f2e7';
      ctx.strokeStyle = '#2c2623';
      ctx.lineWidth = 3;
      ctx.fillRect(24, 8, 72, 74);
      ctx.strokeRect(24, 8, 72, 74);
      const grad = ctx.createLinearGradient(30, 14, 30, 62);
      grad.addColorStop(0, '#d97843');
      grad.addColorStop(1, '#3b2d4a');
      ctx.fillStyle = grad;
      ctx.fillRect(30, 14, 60, 48);
      ctx.fillStyle = '#ffe599';
      ctx.beginPath();
      ctx.arc(72, 28, 7, 0, Math.PI * 2);
      ctx.fill();
    } else if (category === 'record') {
      ctx.fillStyle = '#181a20';
      ctx.beginPath();
      ctx.arc(60, 45, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#3b4252';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(60, 45, 25, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#e07a47';
      ctx.beginPath();
      ctx.arc(60, 45, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f4ead5';
      ctx.beginPath();
      ctx.arc(60, 45, 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#f7eed7';
      ctx.strokeStyle = '#5c4938';
      ctx.lineWidth = 3;
      ctx.fillRect(26, 10, 68, 70);
      ctx.strokeRect(26, 10, 68, 70);
      ctx.strokeStyle = '#8c7a6b';
      ctx.lineWidth = 2;
      for (let y = 24; y <= 66; y += 10) {
        ctx.beginPath();
        ctx.moveTo(34, y);
        ctx.lineTo(86, y);
        ctx.stroke();
      }
    }

    const url = canvas.toDataURL('image/png');
    this.portraitCache.set(key, url);
    return url;
  }
}
