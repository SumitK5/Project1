import * as THREE from 'three';
import { FINISH_PALETTES } from '../architecture/blueprints';
import { FinishPalette, FinishPaletteId } from '../architecture/types';

export interface ArchitecturalMaterialSet {
  wallInterior: THREE.MeshStandardMaterial;
  wallAccent: THREE.MeshStandardMaterial;
  wallExterior: THREE.MeshStandardMaterial;
  exteriorTrim: THREE.MeshStandardMaterial;
  parapetCap: THREE.MeshStandardMaterial;
  ceiling: THREE.MeshStandardMaterial;
  woodTeak: THREE.MeshStandardMaterial;
  woodFluted: THREE.MeshStandardMaterial;
  woodDoor: THREE.MeshStandardMaterial;
  floorMarble: THREE.MeshPhysicalMaterial;
  floorWood: THREE.MeshStandardMaterial;
  floorBath: THREE.MeshStandardMaterial;
  floorUtility: THREE.MeshStandardMaterial;
  floorParking: THREE.MeshStandardMaterial;
  floorTerrace: THREE.MeshStandardMaterial;
  glassWindow: THREE.MeshPhysicalMaterial;
  glassRailing: THREE.MeshPhysicalMaterial;
  glassShower: THREE.MeshPhysicalMaterial;
  mirror: THREE.MeshPhysicalMaterial;
  metalBrass: THREE.MeshPhysicalMaterial;
  metalDark: THREE.MeshStandardMaterial;
  chrome: THREE.MeshStandardMaterial;
  fabricNeutral: THREE.MeshStandardMaterial;
  fabricAccent: THREE.MeshStandardMaterial;
  linenWhite: THREE.MeshStandardMaterial;
  kitchenCabinet: THREE.MeshStandardMaterial;
  quartzCounter: THREE.MeshPhysicalMaterial;
  ceramicWhite: THREE.MeshPhysicalMaterial;
  ledWarm: THREE.MeshStandardMaterial;
  ledCoolAccent: THREE.MeshStandardMaterial;
  tvScreen: THREE.MeshPhysicalMaterial;
  carWindow: THREE.MeshPhysicalMaterial;
  wallArtA: THREE.MeshStandardMaterial;
  wallArtB: THREE.MeshStandardMaterial;
  rugWoven: THREE.MeshStandardMaterial;
  curtainSheer: THREE.MeshStandardMaterial;
  smokedGlass: THREE.MeshPhysicalMaterial;
  foliage: THREE.MeshStandardMaterial;
  foliageDark: THREE.MeshStandardMaterial;
  treeBark: THREE.MeshStandardMaterial;
  terracottaPot: THREE.MeshStandardMaterial;
  roadAsphalt: THREE.MeshStandardMaterial;
  groundEarth: THREE.MeshStandardMaterial;
  carPaint: THREE.MeshPhysicalMaterial;
  scooterPaint: THREE.MeshPhysicalMaterial;
  tireRubber: THREE.MeshStandardMaterial;
  applyPalette: (paletteId: FinishPaletteId) => void;
  setLedBoost: (boost: number) => void;
  setEnvReflectionMap: (envMap: THREE.Texture | null) => void;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finishTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX: number,
  repeatY: number,
  maxAniso: number,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAniso;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Procedural honed Italian marble / travertine large-format tiles */
function createMarbleTextures(
  baseHex: string,
  veinHex: string,
  maxAniso: number,
): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle organic travertine clouding
  for (let i = 0; i < 45; i++) {
    const x = (i * 97) % 512;
    const y = (i * 151) % 512;
    const r = 40 + (i % 5) * 28;
    const grad = ctx.createRadialGradient(x, y, 4, x, y, r);
    grad.addColorStop(0, 'rgba(255,255,255,0.12)');
    grad.addColorStop(1, 'rgba(180,168,150,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
  }

  // Delicate diagonal marble veins
  ctx.strokeStyle = veinHex;
  ctx.globalAlpha = 0.24;
  for (let v = 0; v < 14; v++) {
    ctx.lineWidth = 0.8 + (v % 3) * 0.9;
    ctx.beginPath();
    let vx = (v * 43) % 512;
    let vy = 0;
    ctx.moveTo(vx, vy);
    for (let s = 1; s <= 8; s++) {
      vx += Math.sin(v * 1.7 + s * 0.9) * 26 + 14;
      vy = (s / 8) * 512;
      ctx.lineTo(vx, vy);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Crisp 2x2 architectural tile grout lines
  ctx.strokeStyle = 'rgba(130, 122, 110, 0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 254, 254);
  ctx.strokeRect(257, 1, 254, 254);
  ctx.strokeRect(1, 257, 254, 254);
  ctx.strokeRect(257, 257, 254, 254);

  const [bc, bctx] = makeCanvas(256, 256);
  bctx.fillStyle = '#dcdcdc';
  bctx.fillRect(0, 0, 256, 256);
  bctx.strokeStyle = '#606060';
  bctx.lineWidth = 2;
  bctx.strokeRect(0, 0, 128, 128);
  bctx.strokeRect(128, 0, 128, 128);
  bctx.strokeRect(0, 128, 128, 128);
  bctx.strokeRect(128, 128, 128, 128);

  return {
    map: finishTexture(c, true, 3, 3, maxAniso),
    bump: finishTexture(bc, false, 3, 3, maxAniso),
  };
}

/** Procedural warm engineered wood plank texture */
function createWoodTextures(
  woodHex: string,
  fluted: boolean,
  maxAniso: number,
): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = woodHex;
  ctx.fillRect(0, 0, 512, 512);

  if (fluted) {
    // Vertical architectural teak slat flutes
    const slatW = 24;
    for (let x = 0; x < 512; x += slatW) {
      const grad = ctx.createLinearGradient(x, 0, x + slatW, 0);
      grad.addColorStop(0, 'rgba(15, 10, 6, 0.55)');
      grad.addColorStop(0.18, 'rgba(255, 232, 200, 0.14)');
      grad.addColorStop(0.55, 'rgba(255, 238, 214, 0.04)');
      grad.addColorStop(0.85, 'rgba(20, 12, 8, 0.32)');
      grad.addColorStop(1, 'rgba(10, 6, 4, 0.65)');
      ctx.fillStyle = grad;
      ctx.fillRect(x, 0, slatW, 512);
    }
  } else {
    // Horizontal plank layout with natural timber grain
    const planks = 6;
    const ph = 512 / planks;
    for (let p = 0; p < planks; p++) {
      const shade = (p % 3 - 1) * 10;
      ctx.fillStyle = shade >= 0 ? `rgba(255,240,220,${shade * 0.008})` : `rgba(30,15,5,${-shade * 0.01})`;
      ctx.fillRect(0, p * ph, 512, ph);

      // Fine wood fibers
      ctx.strokeStyle = 'rgba(42, 22, 10, 0.16)';
      for (let g = 0; g < 16; g++) {
        ctx.lineWidth = 0.7 + (g % 2) * 0.6;
        ctx.beginPath();
        const y0 = p * ph + (g / 16) * ph;
        ctx.moveTo(0, y0);
        for (let sx = 64; sx <= 512; sx += 64) {
          ctx.lineTo(sx, y0 + Math.sin(sx * 0.015 + p * 2.1 + g) * 2.4);
        }
        ctx.stroke();
      }

      // Plank bevel seam
      ctx.fillStyle = 'rgba(25, 14, 6, 0.32)';
      ctx.fillRect(0, p * ph, 512, 2);
      const jointX = ((p * 173 + 90) % 440) + 36;
      ctx.fillRect(jointX, p * ph, 2, ph);
    }
  }

  const [bc, bctx] = makeCanvas(256, 256);
  bctx.fillStyle = '#c8c8c8';
  bctx.fillRect(0, 0, 256, 256);
  if (fluted) {
    for (let x = 0; x < 256; x += 12) {
      bctx.fillStyle = '#303030';
      bctx.fillRect(x, 0, 3, 256);
      bctx.fillStyle = '#f0f0f0';
      bctx.fillRect(x + 3, 0, 7, 256);
    }
  } else {
    const ph = 256 / 6;
    bctx.fillStyle = '#686868';
    for (let p = 0; p < 6; p++) {
      bctx.fillRect(0, p * ph, 256, 2);
    }
  }

  return {
    map: finishTexture(c, true, fluted ? 2 : 3, fluted ? 1 : 3, maxAniso),
    bump: finishTexture(bc, false, fluted ? 2 : 3, fluted ? 1 : 3, maxAniso),
  };
}

/** Procedural square anti-skid parking / terrace paver tiles matching the blueprint grid */
function createPaverTextures(
  baseHex: string,
  groutHex: string,
  cells: number,
  maxAniso: number,
): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  const step = 512 / cells;
  for (let gx = 0; gx < cells; gx++) {
    for (let gy = 0; gy < cells; gy++) {
      const tone = ((gx * 7 + gy * 13) % 5) - 2;
      ctx.fillStyle = tone >= 0 ? `rgba(255,255,255,${tone * 0.025})` : `rgba(0,0,0,${-tone * 0.025})`;
      ctx.fillRect(gx * step + 3, gy * step + 3, step - 6, step - 6);
    }
  }

  ctx.strokeStyle = groutHex;
  ctx.lineWidth = 4;
  for (let i = 0; i <= cells; i++) {
    const pos = i * step;
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, pos);
    ctx.lineTo(512, pos);
    ctx.stroke();
  }

  const [bc, bctx] = makeCanvas(256, 256);
  bctx.fillStyle = '#d4d4d4';
  bctx.fillRect(0, 0, 256, 256);
  bctx.strokeStyle = '#555555';
  bctx.lineWidth = 3;
  const bstep = 256 / cells;
  for (let i = 0; i <= cells; i++) {
    bctx.beginPath();
    bctx.moveTo(i * bstep, 0);
    bctx.lineTo(i * bstep, 256);
    bctx.stroke();
    bctx.beginPath();
    bctx.moveTo(0, i * bstep);
    bctx.lineTo(256, i * bstep);
    bctx.stroke();
  }

  return {
    map: finishTexture(c, true, 4, 4, maxAniso),
    bump: finishTexture(bc, false, 4, 4, maxAniso),
  };
}

/** Procedural fine architectural plaster bump map */
function createPlasterBump(maxAniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3200; i++) {
    const x = (i * 73) % 256;
    const y = (i * 139) % 256;
    const v = 114 + ((i * 29) % 28);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, y, 2, 2);
  }
  return finishTexture(c, false, 4, 2, maxAniso);
}

/** Procedural subtle woven linen bump for upholstery */
function createFabricBump(maxAniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 128);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 4) {
    ctx.fillStyle = '#9a9a9a';
    ctx.fillRect(0, y, 128, 2);
  }
  for (let x = 0; x < 128; x += 4) {
    ctx.fillStyle = 'rgba(64,64,64,0.45)';
    ctx.fillRect(x, 0, 2, 128);
  }
  return finishTexture(c, false, 6, 6, maxAniso);
}

/** Procedural 4K OLED Gallery Art Screen (warm Sahyadri golden-hour landscape in gallery frame) */
function createOledGalleryTexture(maxAniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 288);
  // Warm golden-hour twilight sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, 210);
  sky.addColorStop(0, '#1D293B');
  sky.addColorStop(0.38, '#4F5A6E');
  sky.addColorStop(0.7, '#C98A5B');
  sky.addColorStop(1, '#F2C585');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 288);

  // Soft radiant low sun behind distant hills
  const sun = ctx.createRadialGradient(310, 148, 8, 310, 148, 120);
  sun.addColorStop(0, 'rgba(255, 245, 218, 0.95)');
  sun.addColorStop(0.32, 'rgba(248, 198, 126, 0.55)');
  sun.addColorStop(1, 'rgba(248, 198, 126, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, 512, 288);

  // Layered misty Sahyadri mountain ridges
  const drawRidge = (yBase: number, amp: number, freq: number, phase: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 288);
    for (let x = 0; x <= 512; x += 12) {
      const y =
        yBase -
        Math.sin(x * freq + phase) * amp -
        Math.cos(x * freq * 2.1 - phase) * (amp * 0.42);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(512, 288);
    ctx.closePath();
    ctx.fill();
  };
  drawRidge(178, 22, 0.012, 0.4, '#5B5057');
  drawRidge(206, 18, 0.016, 2.2, '#36333D');
  drawRidge(236, 14, 0.02, 4.1, '#1E2028');

  // Calm reflective foreground lake with golden sun shimmer
  const water = ctx.createLinearGradient(0, 228, 0, 288);
  water.addColorStop(0, '#2B303E');
  water.addColorStop(1, '#151822');
  ctx.fillStyle = water;
  ctx.fillRect(0, 232, 512, 56);
  for (let i = 0; i < 16; i++) {
    const wy = 236 + i * 3;
    const w = 66 - i * 2.6;
    ctx.fillStyle = `rgba(255, 214, 148, ${0.42 - i * 0.02})`;
    ctx.fillRect(310 - w / 2 + Math.sin(i * 1.7) * 5, wy, Math.max(8, w), 1.6);
  }

  // Subtle architectural gallery-mode matte border
  ctx.strokeStyle = 'rgba(255, 245, 228, 0.22)';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 492, 268);

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = maxAniso;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Procedural minimalist gallery wall art (warm architectural arches & gold leaf accents) */
function createWallArtTexture(variant: 'arch' | 'horizon', maxAniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#EFE9DF';
  ctx.fillRect(0, 0, 512, 512);

  // Textured plaster brushwork wash
  for (let i = 0; i < 28; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(218, 206, 188, 0.25)' : 'rgba(255, 252, 246, 0.22)';
    ctx.fillRect((i * 47) % 420, (i * 83) % 440, 110, 80);
  }

  if (variant === 'arch') {
    // Terracotta & warm sand minimalist architectural arch composition
    ctx.fillStyle = '#C78A64';
    ctx.beginPath();
    ctx.arc(220, 270, 130, Math.PI, 0);
    ctx.lineTo(350, 440);
    ctx.lineTo(90, 440);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#8F5B3C';
    ctx.beginPath();
    ctx.arc(320, 310, 92, Math.PI, 0);
    ctx.lineTo(412, 440);
    ctx.lineTo(228, 440);
    ctx.closePath();
    ctx.fill();

    // Brushed gold leaf sun disc & crisp architectural line
    ctx.fillStyle = '#D9B16C';
    ctx.beginPath();
    ctx.arc(338, 146, 46, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#332A24';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(76, 440);
    ctx.lineTo(436, 440);
    ctx.stroke();
  } else {
    // Warm modern organic horizon & ochre waves
    ctx.fillStyle = '#D7C4AB';
    ctx.fillRect(46, 64, 420, 384);

    ctx.fillStyle = '#B87B55';
    ctx.beginPath();
    ctx.moveTo(46, 300);
    ctx.bezierCurveTo(180, 210, 320, 360, 466, 250);
    ctx.lineTo(466, 448);
    ctx.lineTo(46, 448);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#4B3C33';
    ctx.beginPath();
    ctx.moveTo(46, 368);
    ctx.bezierCurveTo(210, 310, 310, 420, 466, 338);
    ctx.lineTo(466, 448);
    ctx.lineTo(46, 448);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#DFBA74';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(256, 200, 74, 0, Math.PI * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = maxAniso;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Procedural hand-tufted warm neutral Berber geometric designer area rug */
function createWovenRugTexture(maxAniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#DDD5C8';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle woven fiber horizontal striations
  for (let y = 0; y < 512; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(130, 118, 102, 0.14)' : 'rgba(255, 250, 242, 0.16)';
    ctx.fillRect(0, y, 512, 2);
  }

  // Minimalist inset border frame
  ctx.strokeStyle = 'rgba(110, 94, 78, 0.36)';
  ctx.lineWidth = 10;
  ctx.strokeRect(28, 28, 456, 456);
  ctx.strokeStyle = 'rgba(182, 146, 98, 0.42)';
  ctx.lineWidth = 3;
  ctx.strokeRect(46, 46, 420, 420);

  // Modern architectural diamond lattice lines
  ctx.strokeStyle = 'rgba(98, 84, 70, 0.24)';
  ctx.lineWidth = 3;
  const step = 104;
  for (let x = 76; x < 440; x += step) {
    for (let y = 76; y < 440; y += step) {
      ctx.beginPath();
      ctx.moveTo(x + step / 2, y);
      ctx.lineTo(x + step, y + step / 2);
      ctx.lineTo(x + step / 2, y + step);
      ctx.lineTo(x, y + step / 2);
      ctx.closePath();
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = maxAniso;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createArchitecturalMaterials(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean,
  initialPaletteId: FinishPaletteId = 'alabaster-teak',
): ArchitecturalMaterialSet {
  const maxAniso = isSoftwareGl ? 1 : Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const palette: FinishPalette = FINISH_PALETTES[initialPaletteId];

  const disposableTextures: THREE.Texture[] = [];
  const disposableMaterials: THREE.Material[] = [];

  const plasterBump = createPlasterBump(maxAniso);
  const fabricBump = createFabricBump(maxAniso);
  const marbleTex = createMarbleTextures(palette.marbleBase, palette.marbleVein, maxAniso);
  const woodTex = createWoodTextures(palette.woodTone, false, maxAniso);
  const flutedTex = createWoodTextures(palette.woodTone, true, maxAniso);
  const parkingTex = createPaverTextures('#CFCAC2', '#9D978D', 4, maxAniso);
  const bathTex = createPaverTextures('#DFDBD3', '#B8B2A7', 3, maxAniso);
  const terraceTex = createPaverTextures('#D8CFC2', '#AEA394', 4, maxAniso);
  const oledArtTex = createOledGalleryTexture(maxAniso);
  const wallArtATex = createWallArtTexture('arch', maxAniso);
  const wallArtBTex = createWallArtTexture('horizon', maxAniso);
  const rugWovenTex = createWovenRugTexture(maxAniso);

  disposableTextures.push(
    plasterBump,
    fabricBump,
    marbleTex.map,
    marbleTex.bump,
    woodTex.map,
    woodTex.bump,
    flutedTex.map,
    flutedTex.bump,
    parkingTex.map,
    parkingTex.bump,
    bathTex.map,
    bathTex.bump,
    terraceTex.map,
    terraceTex.bump,
    oledArtTex,
    wallArtATex,
    wallArtBTex,
    rugWovenTex,
  );

  const track = <T extends THREE.Material>(m: T): T => {
    disposableMaterials.push(m);
    return m;
  };

  const wallInterior = track(
    new THREE.MeshStandardMaterial({
      color: palette.wallPaint,
      roughness: 0.86,
      metalness: 0.0,
      bumpMap: plasterBump,
      bumpScale: 0.008,
    }),
  );

  const wallAccent = track(
    new THREE.MeshStandardMaterial({
      color: palette.accentWall,
      roughness: 0.78,
      metalness: 0.02,
      bumpMap: plasterBump,
      bumpScale: 0.012,
    }),
  );

  const wallExterior = track(
    new THREE.MeshStandardMaterial({
      color: palette.exteriorStucco,
      roughness: 0.84,
      metalness: 0.02,
      bumpMap: plasterBump,
      bumpScale: 0.015,
    }),
  );

  const exteriorTrim = track(
    new THREE.MeshStandardMaterial({
      color: palette.exteriorTrim,
      roughness: 0.48,
      metalness: 0.25,
    }),
  );

  const parapetCap = track(
    new THREE.MeshStandardMaterial({
      color: '#4C4843',
      roughness: 0.55,
      metalness: 0.12,
    }),
  );

  const ceiling = track(
    new THREE.MeshStandardMaterial({
      color: '#F7F5F0',
      roughness: 0.9,
      metalness: 0.0,
    }),
  );

  const woodTeak = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: woodTex.map,
      bumpMap: woodTex.bump,
      bumpScale: 0.015,
      roughness: 0.42,
      metalness: 0.04,
    }),
  );

  const woodFluted = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: flutedTex.map,
      bumpMap: flutedTex.bump,
      bumpScale: 0.032,
      roughness: 0.44,
      metalness: 0.05,
    }),
  );

  const woodDoor = track(
    new THREE.MeshStandardMaterial({
      color: palette.woodTone,
      bumpMap: woodTex.bump,
      bumpScale: 0.012,
      roughness: 0.36,
      metalness: 0.06,
    }),
  );

  // Polished Italian marble with subtle clearcoat for ray-traced reflection feel
  const floorMarble = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: marbleTex.map,
      bumpMap: marbleTex.bump,
      bumpScale: 0.004,
      roughness: 0.16,
      metalness: 0.05,
      clearcoat: 0.72,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.15,
    }),
  );

  const floorWood = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: woodTex.map,
      bumpMap: woodTex.bump,
      bumpScale: 0.014,
      roughness: 0.38,
      metalness: 0.04,
      envMapIntensity: 0.85,
    }),
  );

  const floorBath = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: bathTex.map,
      bumpMap: bathTex.bump,
      bumpScale: 0.012,
      roughness: 0.32,
      metalness: 0.04,
    }),
  );

  const floorUtility = track(
    new THREE.MeshStandardMaterial({
      color: '#C7C3BB',
      bumpMap: bathTex.bump,
      bumpScale: 0.015,
      roughness: 0.65,
      metalness: 0.02,
    }),
  );

  const floorParking = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: parkingTex.map,
      bumpMap: parkingTex.bump,
      bumpScale: 0.018,
      roughness: 0.68,
      metalness: 0.04,
    }),
  );

  const floorTerrace = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: terraceTex.map,
      bumpMap: terraceTex.bump,
      bumpScale: 0.016,
      roughness: 0.58,
      metalness: 0.03,
    }),
  );

  const glassWindow = track(
    new THREE.MeshPhysicalMaterial({
      color: '#DCECF2',
      roughness: 0.06,
      metalness: 0.08,
      transmission: isSoftwareGl ? 0 : 0.78,
      transparent: true,
      opacity: isSoftwareGl ? 0.32 : 0.92,
      ior: 1.5,
      thickness: 0.08,
      depthWrite: false,
      clearcoat: 1.0,
      envMapIntensity: 1.3,
    }),
  );

  const glassRailing = track(
    new THREE.MeshPhysicalMaterial({
      color: '#C9E1E8',
      roughness: 0.08,
      metalness: 0.1,
      transmission: isSoftwareGl ? 0 : 0.75,
      transparent: true,
      opacity: isSoftwareGl ? 0.34 : 0.88,
      ior: 1.52,
      thickness: 0.05,
      depthWrite: false,
      clearcoat: 1.0,
      envMapIntensity: 1.25,
    }),
  );

  const glassShower = track(
    new THREE.MeshPhysicalMaterial({
      color: '#E5F2F5',
      roughness: 0.08,
      metalness: 0.05,
      transparent: true,
      opacity: 0.3,
      depthWrite: false,
      clearcoat: 1.0,
    }),
  );

  const mirror = track(
    new THREE.MeshPhysicalMaterial({
      color: '#F2F4F7',
      metalness: 0.96,
      roughness: 0.04,
      clearcoat: 1.0,
      envMapIntensity: 1.6,
    }),
  );

  const metalBrass = track(
    new THREE.MeshPhysicalMaterial({
      color: palette.metalAccent,
      metalness: 0.88,
      roughness: 0.22,
      clearcoat: 0.3,
      envMapIntensity: 1.35,
    }),
  );

  const metalDark = track(
    new THREE.MeshStandardMaterial({
      color: '#252629',
      metalness: 0.68,
      roughness: 0.34,
    }),
  );

  const chrome = track(
    new THREE.MeshStandardMaterial({
      color: '#E6E9EE',
      metalness: 0.92,
      roughness: 0.12,
      envMapIntensity: 1.4,
    }),
  );

  const fabricNeutral = track(
    new THREE.MeshStandardMaterial({
      color: palette.fabricNeutral,
      bumpMap: fabricBump,
      bumpScale: 0.012,
      roughness: 0.88,
      metalness: 0.0,
    }),
  );

  const fabricAccent = track(
    new THREE.MeshStandardMaterial({
      color: palette.fabricAccent,
      bumpMap: fabricBump,
      bumpScale: 0.012,
      roughness: 0.84,
      metalness: 0.0,
    }),
  );

  const linenWhite = track(
    new THREE.MeshStandardMaterial({
      color: '#F6F4EF',
      bumpMap: fabricBump,
      bumpScale: 0.008,
      roughness: 0.9,
      metalness: 0.0,
    }),
  );

  const kitchenCabinet = track(
    new THREE.MeshStandardMaterial({
      color: '#E6E0D6',
      roughness: 0.35,
      metalness: 0.05,
    }),
  );

  const quartzCounter = track(
    new THREE.MeshPhysicalMaterial({
      color: '#F4F1EB',
      roughness: 0.16,
      metalness: 0.04,
      clearcoat: 0.65,
      clearcoatRoughness: 0.14,
    }),
  );

  const ceramicWhite = track(
    new THREE.MeshPhysicalMaterial({
      color: '#FAF9F6',
      roughness: 0.14,
      metalness: 0.02,
      clearcoat: 0.8,
    }),
  );

  const ledWarm = track(
    new THREE.MeshStandardMaterial({
      color: '#FFF5E0',
      emissive: new THREE.Color('#FFCB7D'),
      emissiveIntensity: 2.2,
      roughness: 0.2,
    }),
  );

  const ledCoolAccent = track(
    new THREE.MeshStandardMaterial({
      color: '#F4F8FF',
      emissive: new THREE.Color('#FFE5B8'),
      emissiveIntensity: 1.6,
      roughness: 0.25,
    }),
  );

  // 4K OLED Gallery Art display with rich warm ambient artwork (alive in Day & Night modes)
  const tvScreen = track(
    new THREE.MeshPhysicalMaterial({
      color: '#FFFFFF',
      map: oledArtTex,
      emissive: new THREE.Color('#FFFFFF'),
      emissiveMap: oledArtTex,
      emissiveIntensity: 0.72,
      roughness: 0.08,
      metalness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 0.9,
    }),
  );

  const carWindow = track(
    new THREE.MeshPhysicalMaterial({
      color: '#151B24',
      roughness: 0.06,
      metalness: 0.25,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.4,
    }),
  );

  const wallArtA = track(
    new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      map: wallArtATex,
      bumpMap: plasterBump,
      bumpScale: 0.01,
      roughness: 0.72,
      metalness: 0.04,
    }),
  );

  const wallArtB = track(
    new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      map: wallArtBTex,
      bumpMap: plasterBump,
      bumpScale: 0.01,
      roughness: 0.72,
      metalness: 0.04,
    }),
  );

  const rugWoven = track(
    new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      map: rugWovenTex,
      bumpMap: fabricBump,
      bumpScale: 0.018,
      roughness: 0.94,
      metalness: 0.0,
    }),
  );

  const curtainSheer = track(
    new THREE.MeshStandardMaterial({
      color: '#FBF8F2',
      bumpMap: fabricBump,
      bumpScale: 0.008,
      roughness: 0.88,
      metalness: 0.0,
      transparent: true,
      opacity: 0.74,
      side: THREE.DoubleSide,
    }),
  );

  const smokedGlass = track(
    new THREE.MeshPhysicalMaterial({
      color: '#3D352E',
      roughness: 0.08,
      metalness: 0.12,
      transparent: true,
      opacity: 0.72,
      clearcoat: 1.0,
      envMapIntensity: 1.25,
    }),
  );

  const foliage = track(
    new THREE.MeshStandardMaterial({
      color: '#466841',
      roughness: 0.78,
      metalness: 0.0,
    }),
  );

  const foliageDark = track(
    new THREE.MeshStandardMaterial({
      color: '#344F31',
      roughness: 0.82,
      metalness: 0.0,
    }),
  );

  const treeBark = track(
    new THREE.MeshStandardMaterial({
      color: '#5B483A',
      roughness: 0.92,
      metalness: 0.0,
      bumpMap: plasterBump,
      bumpScale: 0.03,
    }),
  );

  const terracottaPot = track(
    new THREE.MeshStandardMaterial({
      color: '#B87856',
      roughness: 0.78,
      metalness: 0.02,
    }),
  );

  const roadAsphalt = track(
    new THREE.MeshStandardMaterial({
      color: '#3A3C40',
      roughness: 0.88,
      metalness: 0.02,
      bumpMap: plasterBump,
      bumpScale: 0.022,
    }),
  );

  const groundEarth = track(
    new THREE.MeshStandardMaterial({
      color: '#797A6B',
      roughness: 0.92,
      metalness: 0.0,
    }),
  );

  const carPaint = track(
    new THREE.MeshPhysicalMaterial({
      color: '#EDEFF2',
      metalness: 0.32,
      roughness: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.35,
    }),
  );

  const scooterPaint = track(
    new THREE.MeshPhysicalMaterial({
      color: '#46515E',
      metalness: 0.42,
      roughness: 0.26,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
    }),
  );

  const tireRubber = track(
    new THREE.MeshStandardMaterial({
      color: '#1E1F22',
      roughness: 0.86,
      metalness: 0.05,
    }),
  );

  const applyPalette = (paletteId: FinishPaletteId) => {
    const p = FINISH_PALETTES[paletteId];
    wallInterior.color.set(p.wallPaint);
    wallAccent.color.set(p.accentWall);
    wallExterior.color.set(p.exteriorStucco);
    exteriorTrim.color.set(p.exteriorTrim);
    woodDoor.color.set(p.woodTone);
    fabricNeutral.color.set(p.fabricNeutral);
    fabricAccent.color.set(p.fabricAccent);
    metalBrass.color.set(p.metalAccent);

    // Subtle tint modulation on textured marble & wood so palettes visibly transform floors & paneling
    const woodTint = new THREE.Color(p.woodTone).lerp(new THREE.Color('#ffffff'), 0.55);
    woodTeak.color.copy(woodTint);
    woodFluted.color.copy(woodTint);
    floorWood.color.copy(woodTint);

    const marbleTint = new THREE.Color(p.marbleBase).lerp(new THREE.Color('#ffffff'), 0.55);
    floorMarble.color.copy(marbleTint);
  };

  const setLedBoost = (boost: number) => {
    ledWarm.emissiveIntensity = 1.8 * boost;
    ledCoolAccent.emissiveIntensity = 1.3 * boost;
  };

  const setEnvReflectionMap = (envMap: THREE.Texture | null) => {
    if (!envMap) return;
    floorMarble.envMap = envMap;
    mirror.envMap = envMap;
    glassWindow.envMap = envMap;
    glassRailing.envMap = envMap;
    carPaint.envMap = envMap;
    floorMarble.needsUpdate = true;
    mirror.needsUpdate = true;
  };

  const dispose = () => {
    disposableTextures.forEach((t) => t.dispose());
    disposableMaterials.forEach((m) => m.dispose());
  };

  return {
    wallInterior,
    wallAccent,
    wallExterior,
    exteriorTrim,
    parapetCap,
    ceiling,
    woodTeak,
    woodFluted,
    woodDoor,
    floorMarble,
    floorWood,
    floorBath,
    floorUtility,
    floorParking,
    floorTerrace,
    glassWindow,
    glassRailing,
    glassShower,
    mirror,
    metalBrass,
    metalDark,
    chrome,
    fabricNeutral,
    fabricAccent,
    linenWhite,
    kitchenCabinet,
    quartzCounter,
    ceramicWhite,
    ledWarm,
    ledCoolAccent,
    tvScreen,
    carWindow,
    wallArtA,
    wallArtB,
    rugWoven,
    curtainSheer,
    smokedGlass,
    foliage,
    foliageDark,
    treeBark,
    terracottaPot,
    roadAsphalt,
    groundEarth,
    carPaint,
    scooterPaint,
    tireRubber,
    applyPalette,
    setLedBoost,
    setEnvReflectionMap,
    dispose,
  };
}
