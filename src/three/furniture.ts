import * as THREE from 'three';
import { bpToWorldX, bpToWorldZ, FT_TO_M } from '../architecture/blueprints';
import { FloorId } from '../architecture/types';
import { ArchitecturalMaterialSet } from './materials';

const F = FT_TO_M;

function addBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  castShadow = true,
  receiveShadow = true,
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  parent.add(mesh);
  return mesh;
}

/** Sculptural ceramic vase with botanical sprig for coffee tables, credenzas & side tables */
function createCeramicVase(scale: number, mats: ArchitecturalMaterialSet): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14 * F * scale, 0.24 * F * scale, 0.62 * F * scale, 16),
    mats.ceramicWhite,
  );
  body.position.y = 0.31 * F * scale;
  body.castShadow = true;
  g.add(body);

  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09 * F * scale, 0.14 * F * scale, 0.22 * F * scale, 14),
    mats.ceramicWhite,
  );
  neck.position.y = 0.7 * F * scale;
  g.add(neck);

  const brassBand = new THREE.Mesh(
    new THREE.TorusGeometry(0.19 * F * scale, 0.015 * F * scale, 8, 20),
    mats.metalBrass,
  );
  brassBand.rotation.x = Math.PI / 2;
  brassBand.position.y = 0.38 * F * scale;
  g.add(brassBand);

  // Sculptural olive/eucalyptus sprigs
  [
    [-0.12, 1.05, 0.06, 0.22],
    [0.14, 1.18, -0.05, 0.2],
    [0.02, 1.32, 0.04, 0.18],
  ].forEach(([ox, oy, oz, r]) => {
    const bud = new THREE.Mesh(new THREE.DodecahedronGeometry(r * F * scale, 1), mats.foliage);
    bud.position.set(ox * F * scale, oy * F * scale, oz * F * scale);
    g.add(bud);
  });
  return g;
}

/** Stacked architectural coffee-table monographs */
function createArtBooks(mats: ArchitecturalMaterialSet): THREE.Group {
  const g = new THREE.Group();
  addBox(g, 0.95 * F, 0.1 * F, 0.72 * F, 0, 0.05 * F, 0, mats.linenWhite);
  addBox(g, 0.86 * F, 0.09 * F, 0.66 * F, 0.03 * F, 0.145 * F, -0.02 * F, mats.fabricAccent);
  const b3 = addBox(g, 0.74 * F, 0.08 * F, 0.56 * F, -0.02 * F, 0.23 * F, 0.02 * F, mats.metalDark);
  b3.rotation.y = 0.16;
  return g;
}

/** Luxury King Bed Suite with fluted teak + channel-tufted headboard, brass inlay, hanging globe pendants & woven rug */
function createKingBedSuite(mats: ArchitecturalMaterialSet, includeBench = false): THREE.Group {
  const g = new THREE.Group();
  // Floating teak plinth with subtle warm toe-kick underglow
  addBox(g, 6.2 * F, 0.32 * F, 5.6 * F, 3.3 * F, 0.16 * F, 0, mats.woodTeak);
  addBox(g, 6.0 * F, 0.05 * F, 5.4 * F, 3.35 * F, 0.08 * F, 0, mats.ledWarm, false, false);
  // Upholstered surround frame with soft beveled look
  addBox(g, 6.7 * F, 0.74 * F, 6.15 * F, 3.4 * F, 0.71 * F, 0, mats.fabricNeutral);
  // Crisp white hotel-grade mattress
  addBox(g, 6.32 * F, 0.68 * F, 5.75 * F, 3.4 * F, 1.34 * F, 0, mats.linenWhite);
  // Layered accent duvet fold + textured throw runner
  addBox(g, 3.2 * F, 0.74 * F, 5.86 * F, 4.95 * F, 1.36 * F, 0, mats.fabricAccent);
  addBox(g, 1.15 * F, 0.77 * F, 5.92 * F, 5.65 * F, 1.37 * F, 0, mats.fabricNeutral);

  // Two pairs of layered plush euro & accent pillows
  [-1.45, 1.45].forEach((pz) => {
    const p1 = addBox(g, 1.1 * F, 0.62 * F, 2.25 * F, 0.92 * F, 1.98 * F, pz * F, mats.linenWhite);
    p1.rotation.z = -0.18;
    const p2 = addBox(g, 0.85 * F, 0.46 * F, 1.75 * F, 1.58 * F, 1.88 * F, pz * F, mats.fabricAccent);
    p2.rotation.z = -0.12;
  });
  // Center lumbar bolster pillow
  const bolster = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24 * F, 0.24 * F, 1.8 * F, 14),
    mats.fabricNeutral,
  );
  bolster.rotation.x = Math.PI / 2;
  bolster.position.set(2.05 * F, 1.82 * F, 0);
  g.add(bolster);

  // Floor-to-ceiling fluted teak architectural backdrop + brushed brass accent strips
  addBox(g, 0.18 * F, 9.1 * F, 9.6 * F, 0.09 * F, 4.55 * F, 0, mats.woodFluted);
  addBox(g, 0.22 * F, 9.0 * F, 0.06 * F, 0.14 * F, 4.5 * F, -3.22 * F, mats.metalBrass, false, false);
  addBox(g, 0.22 * F, 9.0 * F, 0.06 * F, 0.14 * F, 4.5 * F, 3.22 * F, mats.metalBrass, false, false);

  // Vertical channel-tufted upholstered headboard panels
  for (let i = 0; i < 6; i++) {
    const pz = (-2.6 + i * 1.04) * F;
    addBox(g, 0.34 * F, 3.4 * F, 0.96 * F, 0.34 * F, 2.45 * F, pz, mats.fabricNeutral);
  }
  addBox(g, 0.38 * F, 0.07 * F, 6.26 * F, 0.35 * F, 4.18 * F, 0, mats.metalBrass, false, false);

  // Warm vertical LED halo strips flanking the feature wall
  addBox(g, 0.08 * F, 8.4 * F, 0.12 * F, 0.18 * F, 4.45 * F, -4.82 * F, mats.ledWarm, false, false);
  addBox(g, 0.08 * F, 8.4 * F, 0.12 * F, 0.18 * F, 4.45 * F, 4.82 * F, mats.ledWarm, false, false);

  // Flanking floating teak nightstands + suspended brass opal-globe bedside pendants
  [-3.9, 3.9].forEach((nz) => {
    addBox(g, 1.55 * F, 1.15 * F, 1.65 * F, 0.92 * F, 1.05 * F, nz * F, mats.woodTeak);
    addBox(g, 1.6 * F, 0.07 * F, 1.7 * F, 0.92 * F, 1.65 * F, nz * F, mats.quartzCounter);
    addBox(g, 0.04 * F, 0.06 * F, 0.72 * F, 1.71 * F, 1.25 * F, nz * F, mats.metalBrass, false, false);

    // Suspended ceiling brass pendant rod + glowing opal glass orb
    const rod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025 * F, 0.025 * F, 5.2 * F, 8),
      mats.metalBrass,
    );
    rod.position.set(1.0 * F, 6.7 * F, nz * F);
    g.add(rod);

    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14 * F, 0.14 * F, 0.24 * F, 12),
      mats.metalBrass,
    );
    cap.position.set(1.0 * F, 4.1 * F, nz * F);
    g.add(cap);

    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.32 * F, 16, 12), mats.ledCoolAccent);
    globe.position.set(1.0 * F, 3.72 * F, nz * F);
    g.add(globe);
  });

  // Upholstered luxury end-of-bed bench for Master Suites
  if (includeBench) {
    addBox(g, 1.45 * F, 0.36 * F, 4.6 * F, 7.65 * F, 1.32 * F, 0, mats.fabricNeutral);
    addBox(g, 1.42 * F, 0.08 * F, 4.55 * F, 7.65 * F, 1.1 * F, 0, mats.metalBrass);
    [-1.95, 1.95].forEach((bz) => {
      [-0.52, 0.52].forEach((bx) => {
        addBox(g, 0.1 * F, 1.08 * F, 0.1 * F, (7.65 + bx) * F, 0.54 * F, bz * F, mats.metalBrass);
      });
    });
  }

  // Hand-tufted Berber woven area rug cleanly elevated above floor
  addBox(g, 8.2 * F, 0.04 * F, 9.0 * F, 4.4 * F, 0.025, 0, mats.rugWoven, false, true);

  return g;
}

/** Composite full-height minimalist luxury wardrobe with smoked glass display bay & recessed brass pulls */
function createWardrobe(lengthFt: number, mats: ArchitecturalMaterialSet): THREE.Group {
  const g = new THREE.Group();
  const h = 8.5 * F;
  const d = 1.9 * F;
  const w = lengthFt * F;
  addBox(g, w, h, d, 0, h / 2, 0, mats.kitchenCabinet);
  // Top warm teak crown + LED cove accent
  addBox(g, w + 0.04, 0.16 * F, d + 0.04, 0, h + 0.08 * F, 0, mats.woodTeak);
  addBox(g, w * 0.94, 0.05 * F, 0.08 * F, 0, h - 0.12 * F, d / 2 + 0.02, mats.ledWarm, false, false);

  const doors = Math.max(2, Math.round(lengthFt / 1.75));
  const dw = w / doors;
  for (let i = 0; i < doors; i++) {
    const cx = -w / 2 + dw * (i + 0.5);
    const isGlassBay = doors >= 3 && i === Math.floor(doors / 2);
    const panelMat = isGlassBay
      ? mats.smokedGlass
      : i % 2 === 0
        ? mats.kitchenCabinet
        : mats.woodTeak;
    addBox(g, dw - 0.035, h - 0.16, 0.05, cx, h / 2, d / 2 + 0.015, panelMat);
    // Slim vertical brushed brass full-height trim handle
    addBox(g, 0.028, 2.1 * F, 0.045, cx + dw * 0.34, 3.7 * F, d / 2 + 0.045, mats.metalBrass, false, false);
  }
  return g;
}

/** Composite designer sofa with sculpted cushions, brushed brass legs, velvet throw pillows & draped blanket */
function createSofa(lengthFt: number, mats: ArchitecturalMaterialSet): THREE.Group {
  const g = new THREE.Group();
  const w = lengthFt * F;
  const d = 2.85 * F;

  // Slim walnut plinth + brushed brass corner legs
  addBox(g, w - 0.14, 0.24 * F, d - 0.18, 0, 0.36 * F, 0, mats.woodTeak);
  [-w / 2 + 0.24 * F, w / 2 - 0.24 * F].forEach((lx) => {
    [-d / 2 + 0.24 * F, d / 2 - 0.24 * F].forEach((lz) => {
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055 * F, 0.04 * F, 0.28 * F, 10),
        mats.metalBrass,
      );
      leg.position.set(lx, 0.14 * F, lz);
      g.add(leg);
    });
  });

  // Main upholstered deck
  addBox(g, w, 0.58 * F, d, 0, 0.76 * F, 0, mats.fabricNeutral);

  // Tufted seat & back cushions
  const count = Math.max(2, Math.round(lengthFt / 2.1));
  const cw = (w - 0.72 * F) / count;
  for (let i = 0; i < count; i++) {
    const cx = -(w - 0.72 * F) / 2 + cw * (i + 0.5);
    addBox(g, cw - 0.035, 0.48 * F, d - 0.55 * F, cx, 1.24 * F, 0.18 * F, mats.fabricNeutral);
    const backCush = addBox(
      g,
      cw - 0.045,
      1.22 * F,
      0.52 * F,
      cx,
      1.9 * F,
      -d / 2 + 0.52 * F,
      mats.fabricNeutral,
    );
    backCush.rotation.x = -0.1;
  }

  // Sculpted back frame & slim modern armrests
  addBox(g, w, 1.85 * F, 0.4 * F, 0, 1.56 * F, -d / 2 + 0.2 * F, mats.fabricNeutral);
  addBox(g, 0.4 * F, 1.38 * F, d, -w / 2 + 0.2 * F, 1.32 * F, 0, mats.fabricNeutral);
  addBox(g, 0.4 * F, 1.38 * F, d, w / 2 - 0.2 * F, 1.32 * F, 0, mats.fabricNeutral);

  // Contrasting accent throw pillows
  const pLeft = addBox(g, 0.62 * F, 0.68 * F, 0.28 * F, -w / 2 + 0.85 * F, 1.78 * F, -d / 2 + 0.92 * F, mats.fabricAccent);
  pLeft.rotation.y = 0.32;
  const pRight = addBox(g, 0.62 * F, 0.68 * F, 0.28 * F, w / 2 - 0.85 * F, 1.78 * F, -d / 2 + 0.92 * F, mats.fabricAccent);
  pRight.rotation.y = -0.32;

  // Neatly draped textured throw blanket over one armrest
  addBox(g, 0.48 * F, 0.92 * F, 1.35 * F, w / 2 - 0.18 * F, 1.58 * F, 0.32 * F, mats.fabricAccent);

  return g;
}

/** Blueprint-accurate square corner side table with alabaster & brass glowing designer lamp */
function createCornerLampTable(mats: ArchitecturalMaterialSet): THREE.Group {
  const g = new THREE.Group();
  // Fluted teak pedestal + honed marble square tabletop
  addBox(g, 1.55 * F, 1.72 * F, 1.55 * F, 0, 0.86 * F, 0, mats.woodFluted);
  addBox(g, 1.85 * F, 0.1 * F, 1.85 * F, 0, 1.77 * F, 0, mats.quartzCounter);
  addBox(g, 1.88 * F, 0.04 * F, 1.88 * F, 0, 1.72 * F, 0, mats.metalBrass, false, false);

  // Designer brass & glowing linen table lamp
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * F, 0.3 * F, 0.18 * F, 16), mats.metalBrass);
  base.position.y = 1.91 * F;
  g.add(base);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.055 * F, 0.075 * F, 1.15 * F, 12), mats.metalBrass);
  stem.position.y = 2.52 * F;
  g.add(stem);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.42 * F, 0.56 * F, 0.72 * F, 20), mats.ledCoolAccent);
  shade.position.y = 3.22 * F;
  g.add(shade);
  return g;
}

/** Dual-tier luxury nesting marble + smoked-glass coffee table styled with vase, brass tray & art books */
function createRoundCoffeeTable(radiusFt: number, mats: ArchitecturalMaterialSet): THREE.Group {
  const g = new THREE.Group();
  const r = radiusFt * F;

  // Primary honed marble table
  const top = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.12 * F, 28), mats.quartzCounter);
  top.position.y = 1.34 * F;
  top.castShadow = true;
  top.receiveShadow = true;
  g.add(top);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.032 * F, 10, 32), mats.metalBrass);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 1.34 * F;
  g.add(rim);

  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(r * 0.44, r * 0.54, 1.24 * F, 20),
    mats.woodFluted,
  );
  pedestal.position.y = 0.62 * F;
  pedestal.castShadow = true;
  g.add(pedestal);

  // Secondary lower nesting smoked-glass side table
  const r2 = r * 0.62;
  const subTop = new THREE.Mesh(new THREE.CylinderGeometry(r2, r2, 0.08 * F, 24), mats.smokedGlass);
  subTop.position.set(r * 0.85, 1.02 * F, r * 0.42);
  g.add(subTop);
  const subRim = new THREE.Mesh(new THREE.TorusGeometry(r2, 0.025 * F, 8, 24), mats.metalBrass);
  subRim.rotation.x = Math.PI / 2;
  subRim.position.set(r * 0.85, 1.02 * F, r * 0.42);
  g.add(subRim);
  const subLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * F, 0.05 * F, 0.98 * F, 10), mats.metalBrass);
  subLeg.position.set(r * 0.85, 0.49 * F, r * 0.42);
  g.add(subLeg);

  // Styling: brass tray + ceramic sculptural vase + art books
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.58 * F, 0.54 * F, 0.05 * F, 20), mats.metalBrass);
  tray.position.set(-0.35 * F, 1.43 * F, -0.15 * F);
  g.add(tray);

  const vase = createCeramicVase(0.95, mats);
  vase.position.set(-0.35 * F, 1.45 * F, -0.15 * F);
  g.add(vase);

  const books = createArtBooks(mats);
  books.position.set(0.45 * F, 1.4 * F, 0.25 * F);
  books.rotation.y = -0.35;
  g.add(books);

  return g;
}

/** Luxury bespoke living-room TV feature wall: veined marble center + fluted teak wings + 65" 4K OLED Gallery Art + soundbar + credenza */
function createTvConsole(widthFt: number, mats: ArchitecturalMaterialSet): THREE.Group {
  const g = new THREE.Group();
  const w = widthFt * F;

  // Back bookmatched marble center slab + flanking fluted teak architectural wings
  addBox(g, w * 0.64, 8.2 * F, 0.16 * F, 0, 4.5 * F, 0.08 * F, mats.floorMarble);
  addBox(g, w * 0.24, 8.2 * F, 0.2 * F, -w * 0.42, 4.5 * F, 0.1 * F, mats.woodFluted);
  addBox(g, w * 0.24, 8.2 * F, 0.2 * F, w * 0.42, 4.5 * F, 0.1 * F, mats.woodFluted);

  // Subtle brass inlay vertical seams + warm vertical LED halo strips
  addBox(g, 0.04 * F, 8.0 * F, 0.22 * F, -w * 0.31, 4.5 * F, 0.11 * F, mats.metalBrass, false, false);
  addBox(g, 0.04 * F, 8.0 * F, 0.22 * F, w * 0.31, 4.5 * F, 0.11 * F, mats.metalBrass, false, false);
  addBox(g, 0.06 * F, 7.9 * F, 0.08 * F, -w * 0.55, 4.5 * F, 0.14 * F, mats.ledWarm, false, false);
  addBox(g, 0.06 * F, 7.9 * F, 0.08 * F, w * 0.55, 4.5 * F, 0.14 * F, mats.ledWarm, false, false);

  // Floating luxury fluted credenza with marble top, brass drawer pulls & floor wash LED
  addBox(g, w * 0.96, 1.12 * F, 1.32 * F, 0, 1.52 * F, 0.76 * F, mats.woodFluted);
  addBox(g, w * 0.98, 0.1 * F, 1.38 * F, 0, 2.13 * F, 0.76 * F, mats.quartzCounter);
  [-w * 0.28, 0, w * 0.28].forEach((px) => {
    addBox(g, 0.55 * F, 0.045 * F, 0.05 * F, px, 1.72 * F, 1.44 * F, mats.metalBrass, false, false);
  });
  addBox(g, w * 0.9, 0.06 * F, 0.08 * F, 0, 0.94 * F, 0.68 * F, mats.ledWarm, false, false);

  // 65" Ultra-slim 4K OLED Gallery Art Display with brushed metallic bezel
  const tvW = Math.min(w * 0.82, 5.1 * F);
  const tvH = tvW * (9 / 16);
  addBox(g, tvW + 0.08 * F, tvH + 0.08 * F, 0.1 * F, 0, 4.78 * F, 0.24 * F, mats.metalDark);
  addBox(g, tvW, tvH, 0.04 * F, 0, 4.78 * F, 0.3 * F, mats.tvScreen, false, false);

  // Slim matte Dolby Atmos soundbar beneath TV
  addBox(g, tvW * 0.68, 0.24 * F, 0.36 * F, 0, 2.34 * F, 0.72 * F, mats.metalDark);
  addBox(g, tvW * 0.66, 0.03 * F, 0.03 * F, 0, 2.34 * F, 0.91 * F, mats.metalBrass, false, false);

  // Credenza decor: sculptural ceramic vase + stacked art monographs
  const vase = createCeramicVase(0.88, mats);
  vase.position.set(-w * 0.36, 2.18 * F, 0.76 * F);
  g.add(vase);

  const books = createArtBooks(mats);
  books.position.set(w * 0.33, 2.18 * F, 0.78 * F);
  books.rotation.y = 0.2;
  g.add(books);

  return g;
}

/** Sleek bedroom wall-mounted 55" 4K OLED Gallery Art TV + floating teak console ledge */
function createBedroomTvUnit(widthFt: number, mats: ArchitecturalMaterialSet): THREE.Group {
  const g = new THREE.Group();
  const w = widthFt * F;

  // Backlit fluted teak accent panel
  addBox(g, w, 6.2 * F, 0.12 * F, 0, 4.6 * F, 0.06 * F, mats.woodFluted);
  addBox(g, 0.05 * F, 5.9 * F, 0.06 * F, -w / 2 - 0.03 * F, 4.6 * F, 0.09 * F, mats.ledWarm, false, false);
  addBox(g, 0.05 * F, 5.9 * F, 0.06 * F, w / 2 + 0.03 * F, 4.6 * F, 0.09 * F, mats.ledWarm, false, false);

  // 55" 4K OLED Display
  const tvW = Math.min(w * 0.84, 4.2 * F);
  const tvH = tvW * (9 / 16);
  addBox(g, tvW + 0.07 * F, tvH + 0.07 * F, 0.09 * F, 0, 4.8 * F, 0.18 * F, mats.metalDark);
  addBox(g, tvW, tvH, 0.035 * F, 0, 4.8 * F, 0.23 * F, mats.tvScreen, false, false);

  // Minimal floating teak ledge + ceramic vessel (shallow depth so walking clearance stays wide)
  addBox(g, w * 0.9, 0.55 * F, 0.85 * F, 0, 2.15 * F, 0.45 * F, mats.woodTeak);
  addBox(g, w * 0.92, 0.06 * F, 0.88 * F, 0, 2.45 * F, 0.45 * F, mats.quartzCounter);
  addBox(g, w * 0.82, 0.04 * F, 0.06 * F, 0, 1.86 * F, 0.4 * F, mats.ledWarm, false, false);

  const vase = createCeramicVase(0.7, mats);
  vase.position.set(w * 0.3, 2.48 * F, 0.48 * F);
  g.add(vase);

  return g;
}

/** Statement sculptural twin-ring brushed brass & glowing opal halo chandelier */
function createStatementChandelier(scale: number, mats: ArchitecturalMaterialSet): THREE.Group {
  const g = new THREE.Group();
  // Ceiling canopy disc at y = 9.55 ft
  const canopy = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55 * F * scale, 0.55 * F * scale, 0.12 * F, 20),
    mats.metalBrass,
  );
  canopy.position.y = 9.52 * F;
  g.add(canopy);

  // Slim brass suspension cables
  [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].forEach((ang) => {
    const cable = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015 * F, 0.015 * F, 1.75 * F, 6),
      mats.metalBrass,
    );
    cable.position.set(Math.cos(ang) * 0.95 * F * scale, 8.65 * F, Math.sin(ang) * 0.95 * F * scale);
    g.add(cable);
  });

  // Upper large brass + LED halo ring (at y = 8.1 ft)
  const r1 = 1.45 * F * scale;
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(r1, 0.055 * F, 10, 36), mats.metalBrass);
  ring1.rotation.x = Math.PI / 2;
  ring1.position.y = 8.1 * F;
  g.add(ring1);
  const glow1 = new THREE.Mesh(new THREE.TorusGeometry(r1, 0.03 * F, 8, 36), mats.ledWarm);
  glow1.rotation.x = Math.PI / 2;
  glow1.position.y = 8.05 * F;
  g.add(glow1);

  // Lower slightly tilted sculptural inner ring (at y = 7.62 ft — well above 5.4 ft eye height)
  const r2 = 0.92 * F * scale;
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(r2, 0.048 * F, 10, 32), mats.metalBrass);
  ring2.rotation.x = Math.PI / 2 + 0.14;
  ring2.position.y = 7.68 * F;
  g.add(ring2);
  const glow2 = new THREE.Mesh(new THREE.TorusGeometry(r2, 0.026 * F, 8, 32), mats.ledCoolAccent);
  glow2.rotation.x = Math.PI / 2 + 0.14;
  glow2.position.y = 7.64 * F;
  g.add(glow2);

  return g;
}

/** Framed textured gallery canvas art with thin brushed brass border & gallery rail light */
function createWallArtFrame(
  widthFt: number,
  heightFt: number,
  variant: 'A' | 'B',
  mats: ArchitecturalMaterialSet,
): THREE.Group {
  const g = new THREE.Group();
  const w = widthFt * F;
  const h = heightFt * F;
  // Thin brass shadow-box frame
  addBox(g, w + 0.14 * F, h + 0.14 * F, 0.09 * F, 0, 0, 0.045 * F, mats.metalBrass);
  // Artwork canvas
  addBox(g, w, h, 0.04 * F, 0, 0, 0.095 * F, variant === 'A' ? mats.wallArtA : mats.wallArtB, false, false);
  // Slim brass picture rail light above frame
  addBox(g, w * 0.45, 0.06 * F, 0.24 * F, 0, h / 2 + 0.24 * F, 0.16 * F, mats.metalBrass, false, false);
  addBox(g, w * 0.4, 0.03 * F, 0.08 * F, 0, h / 2 + 0.2 * F, 0.22 * F, mats.ledWarm, false, false);
  return g;
}

/** Floor-to-ceiling sheer + linen designer curtains framing architectural windows */
function createWindowCurtains(widthFt: number, mats: ArchitecturalMaterialSet): THREE.Group {
  const g = new THREE.Group();
  const h = 8.9 * F;
  const w = widthFt * F;

  // Concealed matte black ceiling pelmet rod
  addBox(g, w + 1.4 * F, 0.08 * F, 0.14 * F, 0, h + 0.05 * F, 0.12 * F, mats.metalDark, false, false);

  // Soft sheer translucent linen across the center window span
  const sheer = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.04 * F), mats.curtainSheer);
  sheer.position.set(0, h / 2, 0.1 * F);
  g.add(sheer);

  // Sculpted pleated side drape panels flanking left & right of window
  [-w / 2 - 0.32 * F, w / 2 + 0.32 * F].forEach((sideX) => {
    for (let fold = -1; fold <= 1; fold++) {
      const cyl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14 * F, 0.16 * F, h, 10),
        mats.fabricNeutral,
      );
      cyl.position.set(sideX + fold * 0.2 * F, h / 2, 0.18 * F + (fold === 0 ? 0.04 * F : 0));
      cyl.castShadow = true;
      g.add(cyl);
    }
  });
  return g;
}

/** 6-seater warm teak dining table with sculpted chairs, table runner, vase & linear brass pendant */
function createDiningSet(mats: ArchitecturalMaterialSet): THREE.Group {
  const g = new THREE.Group();
  // Honed marble-inlay teak tabletop & architectural trestle base
  addBox(g, 5.9 * F, 0.18 * F, 3.25 * F, 0, 2.52 * F, 0, mats.woodTeak);
  addBox(g, 4.9 * F, 0.04 * F, 1.05 * F, 0, 2.62 * F, 0, mats.fabricNeutral, false, true);
  addBox(g, 0.38 * F, 2.45 * F, 2.0 * F, -1.95 * F, 1.225 * F, 0, mats.metalDark);
  addBox(g, 0.38 * F, 2.45 * F, 2.0 * F, 1.95 * F, 1.225 * F, 0, mats.metalDark);

  const centerpiece = createCeramicVase(0.9, mats);
  centerpiece.position.set(0, 2.64 * F, 0);
  g.add(centerpiece);

  // 6 chairs (3 top, 3 bottom matching First Floor blueprint)
  [-1.95, 0, 1.95].forEach((cx) => {
    [-2.05, 2.05].forEach((cz) => {
      const chair = new THREE.Group();
      addBox(chair, 1.45 * F, 0.2 * F, 1.45 * F, 0, 1.54 * F, 0, mats.fabricNeutral);
      addBox(chair, 1.45 * F, 1.38 * F, 0.22 * F, 0, 2.28 * F, cz < 0 ? -0.65 * F : 0.65 * F, mats.woodTeak);
      [-0.6, 0.6].forEach((lx) => {
        [-0.6, 0.6].forEach((lz) => {
          addBox(chair, 0.09 * F, 1.48 * F, 0.09 * F, lx * F, 0.74 * F, lz * F, mats.metalDark);
        });
      });
      chair.position.set(cx * F, 0, cz * F);
      g.add(chair);
    });
  });

  // Linear brushed brass chandelier with 3 warm opal globes above dining table
  addBox(g, 4.4 * F, 0.1 * F, 0.16 * F, 0, 7.65 * F, 0, mats.metalBrass, false, false);
  addBox(g, 4.2 * F, 0.05 * F, 0.1 * F, 0, 7.58 * F, 0, mats.ledWarm, false, false);
  [-1.5, 0, 1.5].forEach((gx) => {
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.22 * F, 14, 10), mats.ledCoolAccent);
    orb.position.set(gx * F, 7.36 * F, 0);
    g.add(orb);
  });
  return g;
}

/** Modular L-shaped Indian luxury kitchen with quartz counter, curved gooseneck brass tap, chimney under-glow, espresso station & fridge */
function createModularKitchen(
  southLenFt: number,
  eastLenFt: number,
  includeFridge: boolean,
  mats: ArchitecturalMaterialSet,
): THREE.Group {
  const g = new THREE.Group();
  const cH = 2.85 * F;
  const cD = 2.15 * F;

  // South counter run (along +Z) + matte quartz backsplash
  addBox(g, cD, cH, southLenFt * F, cD / 2, cH / 2, (southLenFt * F) / 2, mats.kitchenCabinet);
  addBox(g, cD + 0.05, 0.12 * F, southLenFt * F + 0.04, cD / 2, cH + 0.06 * F, (southLenFt * F) / 2, mats.quartzCounter);
  addBox(g, 0.08 * F, 2.0 * F, southLenFt * F, 0.06 * F, cH + 1.1 * F, (southLenFt * F) / 2, mats.floorMarble);

  // Upper cabinets along South run + warm under-cabinet LED strip
  addBox(g, 1.25 * F, 2.45 * F, southLenFt * F * 0.72, 0.64 * F, 6.25 * F, southLenFt * F * 0.56, mats.woodTeak);
  addBox(g, 0.1 * F, 0.06 * F, southLenFt * F * 0.68, 1.08 * F, 5.0 * F, southLenFt * F * 0.56, mats.ledWarm, false, false);

  // East counter run (along +X at Z = southLenFt)
  addBox(g, eastLenFt * F, cH, cD, (eastLenFt * F) / 2, cH / 2, southLenFt * F - cD / 2, mats.kitchenCabinet);
  addBox(g, eastLenFt * F + 0.04, 0.12 * F, cD + 0.05, (eastLenFt * F) / 2, cH + 0.06 * F, southLenFt * F - cD / 2, mats.quartzCounter);

  // 4-burner black glass hob & designer angled chimney hood with warm under-glow
  const hobX = 1.45 * F;
  const hobZ = (southLenFt - 1.05) * F;
  addBox(g, 2.15 * F, 0.08 * F, 1.58 * F, hobX, cH + 0.14 * F, hobZ, mats.metalDark);
  [[-0.48, -0.36], [0.48, -0.36], [-0.48, 0.36], [0.48, 0.36]].forEach(([bx, bz]) => {
    const burner = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * F, 0.22 * F, 0.06 * F, 14), mats.metalBrass);
    burner.position.set(hobX + bx * F, cH + 0.2 * F, hobZ + bz * F);
    g.add(burner);
  });
  addBox(g, 2.3 * F, 0.42 * F, 1.55 * F, hobX, 5.6 * F, hobZ, mats.metalDark);
  addBox(g, 1.8 * F, 0.05 * F, 0.12 * F, hobX, 5.37 * F, hobZ - 0.55 * F, mats.ledWarm, false, false);
  addBox(g, 0.9 * F, 3.8 * F, 0.8 * F, hobX, 7.6 * F, hobZ - 0.2 * F, mats.metalDark);

  // Stainless undermount sink + curved brass gooseneck tap (TubeGeometry)
  const sinkX = (eastLenFt - 1.6) * F;
  const sinkZ = (southLenFt - 1.05) * F;
  addBox(g, 1.85 * F, 0.06 * F, 1.42 * F, sinkX, cH + 0.13 * F, sinkZ, mats.chrome);
  const tapCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(sinkX, cH + 0.14 * F, sinkZ + 0.65 * F),
    new THREE.Vector3(sinkX, cH + 1.08 * F, sinkZ + 0.62 * F),
    new THREE.Vector3(sinkX, cH + 1.18 * F, sinkZ + 0.32 * F),
    new THREE.Vector3(sinkX, cH + 0.9 * F, sinkZ + 0.16 * F),
  ]);
  const faucet = new THREE.Mesh(new THREE.TubeGeometry(tapCurve, 14, 0.036 * F, 8, false), mats.metalBrass);
  g.add(faucet);

  // Countertop matte espresso machine & ceramic fruit bowl (scaled cleanly to south counter run)
  const espressoZ = Math.min(2.4, Math.max(0.85, southLenFt * 0.22)) * F;
  const bowlZ = Math.min(4.2, Math.max(2.1, southLenFt * 0.44)) * F;
  addBox(g, 0.95 * F, 1.05 * F, 0.9 * F, 1.0 * F, cH + 0.64 * F, espressoZ, mats.metalDark);
  addBox(g, 0.14 * F, 0.18 * F, 0.14 * F, 1.42 * F, cH + 0.42 * F, espressoZ, mats.ceramicWhite);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.42 * F, 0.24 * F, 0.22 * F, 16), mats.ceramicWhite);
  bowl.position.set(1.1 * F, cH + 0.23 * F, bowlZ);
  g.add(bowl);

  // Double-door matte charcoal refrigerator with brass handles & recessed water dispenser
  if (includeFridge) {
    addBox(g, 2.4 * F, 6.2 * F, 2.5 * F, 1.25 * F, 3.1 * F, -1.6 * F, mats.metalDark);
    addBox(g, 0.06 * F, 5.9 * F, 0.04 * F, 2.46 * F, 3.1 * F, -1.6 * F, mats.metalBrass, false, false);
    addBox(g, 0.08 * F, 0.95 * F, 0.62 * F, 2.45 * F, 4.15 * F, -2.18 * F, mats.smokedGlass, false, false);
  }

  return g;
}

/** Vastu Pooja Mandir sanctuary niche with sculpted temple shikhar arch, backlit jaali glow, brass diya & mini bells */
function createPoojaMandir(mats: ArchitecturalMaterialSet): THREE.Group {
  const g = new THREE.Group();
  // Stepped honed marble plinth & teak storage drawer base
  addBox(g, 2.55 * F, 0.42 * F, 2.55 * F, 0, 0.21 * F, 0, mats.quartzCounter);
  addBox(g, 2.15 * F, 1.38 * F, 1.95 * F, 0, 1.11 * F, 0.2 * F, mats.woodTeak);
  addBox(g, 2.25 * F, 0.12 * F, 2.05 * F, 0, 1.85 * F, 0.2 * F, mats.quartzCounter);

  // Backlit carved teak temple backdrop & warm halo LED perimeter
  addBox(g, 2.2 * F, 5.8 * F, 0.18 * F, 0, 4.7 * F, 1.08 * F, mats.woodFluted);
  addBox(g, 2.38 * F, 5.95 * F, 0.08 * F, 0, 4.7 * F, 1.15 * F, mats.ledWarm, false, false);

  // Flanking carved teak temple pillars & overhead shikhar crown
  [-1.02, 1.02].forEach((px) => {
    addBox(g, 0.16 * F, 5.6 * F, 0.18 * F, px * F, 4.65 * F, -0.58 * F, mats.woodTeak);
    const bell = new THREE.Mesh(new THREE.ConeGeometry(0.1 * F, 0.18 * F, 10), mats.metalBrass);
    bell.position.set(px * 0.55 * F, 6.65 * F, -0.45 * F);
    g.add(bell);
  });
  addBox(g, 2.36 * F, 0.34 * F, 1.85 * F, 0, 7.52 * F, 0.25 * F, mats.woodTeak);
  addBox(g, 1.7 * F, 0.28 * F, 1.3 * F, 0, 7.82 * F, 0.25 * F, mats.metalBrass);

  // Sacred concentric brass halo & glowing brass diya
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.54 * F, 0.055 * F, 10, 28), mats.metalBrass);
  halo.position.set(0, 4.35 * F, 0.94 * F);
  g.add(halo);
  const innerHalo = new THREE.Mesh(new THREE.TorusGeometry(0.32 * F, 0.035 * F, 10, 24), mats.ledWarm);
  innerHalo.position.set(0, 4.35 * F, 0.94 * F);
  g.add(innerHalo);
  const diya = new THREE.Mesh(new THREE.ConeGeometry(0.18 * F, 0.32 * F, 14), mats.metalBrass);
  diya.position.set(0, 2.08 * F, 0.18 * F);
  g.add(diya);
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.07 * F, 10, 8), mats.ledWarm);
  flame.position.set(0, 2.3 * F, 0.18 * F);
  g.add(flame);

  return g;
}

/** Ground Floor CAD-accurate dedicated BATH (8×4) — walk-in rain shower, glass partition, stone niche & heated brass towel bar (NO WC!) */
function createShowerOnlyBath(
  widthFt: number,
  depthFt: number,
  mats: ArchitecturalMaterialSet,
): THREE.Group {
  const g = new THREE.Group();

  // Frameless glass walk-in shower screen dividing dry/wet zones
  const screen = addBox(g, 0.05 * F, 7.0 * F, (depthFt - 1.3) * F, -0.5 * F, 3.5 * F, -0.35 * F, mats.glassShower, false, false);
  screen.renderOrder = 3;
  // Matte brass support bar
  addBox(g, 0.08 * F, 0.08 * F, (depthFt - 1.2) * F, -0.5 * F, 7.02 * F, -0.35 * F, mats.metalBrass, false, false);

  // Ceiling-mounted oversized brass rain showerhead + wall diverter on West wet zone
  const rainHead = new THREE.Mesh(new THREE.CylinderGeometry(0.55 * F, 0.55 * F, 0.08 * F, 20), mats.metalBrass);
  rainHead.position.set((-widthFt / 2 + 1.55) * F, 7.6 * F, 0);
  g.add(rainHead);
  addBox(g, 0.06 * F, 1.6 * F, 0.06 * F, (-widthFt / 2 + 1.55) * F, 8.4 * F, 0, mats.metalBrass, false, false);
  // Wall mixer valve plate
  addBox(g, 0.1 * F, 0.65 * F, 0.42 * F, (-widthFt / 2 + 0.12) * F, 3.6 * F, 0, mats.metalBrass);

  // Recessed glowing stone toiletry niche on back wall
  addBox(g, 1.8 * F, 1.15 * F, 0.14 * F, (-widthFt / 2 + 1.6) * F, 4.4 * F, (-depthFt / 2 + 0.1) * F, mats.woodTeak);
  addBox(g, 1.65 * F, 0.05 * F, 0.06 * F, (-widthFt / 2 + 1.6) * F, 4.92 * F, (-depthFt / 2 + 0.16) * F, mats.ledWarm, false, false);

  // Heated brushed brass towel rail & teak spa bench on dry side
  addBox(g, 1.8 * F, 0.07 * F, 0.18 * F, (widthFt / 2 - 1.6) * F, 4.5 * F, (-depthFt / 2 + 0.2) * F, mats.metalBrass);
  addBox(g, 1.8 * F, 0.07 * F, 0.18 * F, (widthFt / 2 - 1.6) * F, 3.8 * F, (-depthFt / 2 + 0.2) * F, mats.metalBrass);
  addBox(g, 1.6 * F, 1.35 * F, 1.0 * F, (widthFt / 2 - 1.6) * F, 0.68 * F, (-depthFt / 2 + 0.72) * F, mats.woodTeak);

  return g;
}

/** Ground Floor CAD-accurate dedicated WC (5×4) — wall-hung ceramic WC + brass flush plate (wash basin sits outside in foyer alcove!) */
function createCompactWcRoom(
  widthFt: number,
  depthFt: number,
  mats: ArchitecturalMaterialSet,
): THREE.Group {
  const g = new THREE.Group();
  const wc = new THREE.Group();
  // Concealed cistern ledge + brushed brass dual-flush plate
  addBox(wc, 1.8 * F, 3.4 * F, 0.55 * F, 0, 1.7 * F, -0.82 * F, mats.floorBath);
  addBox(wc, 1.84 * F, 0.08 * F, 0.6 * F, 0, 3.42 * F, -0.82 * F, mats.quartzCounter);
  addBox(wc, 0.68 * F, 0.42 * F, 0.04 * F, 0, 2.85 * F, -0.52 * F, mats.metalBrass, false, false);
  // Sculpted ceramic bowl
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.62 * F, 0.46 * F, 1.12 * F, 18), mats.ceramicWhite);
  bowl.position.set(0, 1.15 * F, 0.08 * F);
  wc.add(bowl);

  wc.position.set((-widthFt / 2 + 1.15) * F, 0, 0);
  wc.rotation.y = Math.PI / 2;
  g.add(wc);

  // Subtle backlit recessed wall shelf above cistern
  addBox(g, 0.06 * F, 0.06 * F, (depthFt - 1.4) * F, (-widthFt / 2 + 0.55) * F, 3.48 * F, 0, mats.ledWarm, false, false);
  return g;
}

/** Modern bathroom fixture suite: Wall-hung WC, floating stone vanity + backlit round LED mirror, frameless glass shower */
function createBathroomSuite(
  widthFt: number,
  depthFt: number,
  wcSide: 'north' | 'south' | 'west' | 'east',
  mats: ArchitecturalMaterialSet,
): THREE.Group {
  const g = new THREE.Group();

  // Wall-hung ceramic WC with brass flush plate
  const wc = new THREE.Group();
  addBox(wc, 1.55 * F, 1.65 * F, 0.48 * F, 0, 1.8 * F, -0.8 * F, mats.ceramicWhite);
  addBox(wc, 0.62 * F, 0.38 * F, 0.04 * F, 0, 2.95 * F, -0.78 * F, mats.metalBrass, false, false);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.62 * F, 0.45 * F, 1.1 * F, 16), mats.ceramicWhite);
  bowl.position.set(0, 1.15 * F, 0.1 * F);
  wc.add(bowl);
  if (wcSide === 'north') {
    wc.position.set((widthFt / 2 - 1.2) * F, 0, 0);
    wc.rotation.y = -Math.PI / 2;
  } else if (wcSide === 'south') {
    wc.position.set((-widthFt / 2 + 1.2) * F, 0, 0);
    wc.rotation.y = Math.PI / 2;
  } else {
    wc.position.set(0, 0, (-depthFt / 2 + 1.1) * F);
  }
  g.add(wc);

  // Floating stone vanity + vessel basin + round backlit LED mirror
  const vanity = createVanityBasin(mats);
  vanity.position.set(0, 0, (-depthFt / 2 + 0.85) * F);
  g.add(vanity);

  // Frameless glass shower partition & brushed brass rain showerhead (if room >= 6 ft wide)
  if (widthFt >= 6.0) {
    const showerX = wcSide === 'north' ? (-widthFt / 2 + 2.4) * F : (widthFt / 2 - 2.4) * F;
    const screen = addBox(g, 0.05 * F, 6.9 * F, (depthFt - 1.5) * F, showerX, 3.45 * F, -0.3 * F, mats.glassShower, false, false);
    screen.renderOrder = 3;
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.48 * F, 0.48 * F, 0.08 * F, 18), mats.metalBrass);
    head.position.set(showerX + (wcSide === 'north' ? -1.1 * F : 1.1 * F), 7.35 * F, (-depthFt / 2 + 1.2) * F);
    g.add(head);
  }

  return g;
}

/** Floating stone wash-basin vanity with backlit round mirror & glowing under-wash */
function createVanityBasin(mats: ArchitecturalMaterialSet): THREE.Group {
  const g = new THREE.Group();
  addBox(g, 2.55 * F, 1.2 * F, 1.5 * F, 0, 2.0 * F, 0, mats.woodFluted);
  addBox(g, 2.62 * F, 0.1 * F, 1.58 * F, 0, 2.64 * F, 0, mats.quartzCounter);
  addBox(g, 2.2 * F, 0.05 * F, 0.08 * F, 0, 1.38 * F, 0.2 * F, mats.ledWarm, false, false);
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.56 * F, 0.42 * F, 0.45 * F, 20), mats.ceramicWhite);
  basin.position.set(0, 2.9 * F, 0.05 * F);
  g.add(basin);
  const tap = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * F, 0.06 * F, 0.68 * F, 10), mats.metalBrass);
  tap.position.set(0, 3.02 * F, -0.52 * F);
  g.add(tap);
  // Backlit round LED mirror
  const ledRing = new THREE.Mesh(new THREE.TorusGeometry(1.1 * F, 0.055 * F, 10, 30), mats.ledWarm);
  ledRing.position.set(0, 4.92 * F, -0.68 * F);
  g.add(ledRing);
  const mirrorDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.04 * F, 1.04 * F, 0.05 * F, 30), mats.mirror);
  mirrorDisc.rotation.x = Math.PI / 2;
  mirrorDisc.position.set(0, 4.92 * F, -0.64 * F);
  g.add(mirrorDisc);
  return g;
}

/** Accent minimalist lounge armchair with teak frame & throw pillow */
function createLoungeChair(mats: ArchitecturalMaterialSet): THREE.Group {
  const g = new THREE.Group();
  addBox(g, 2.15 * F, 0.38 * F, 2.1 * F, 0, 1.26 * F, 0, mats.fabricNeutral);
  const back = addBox(g, 2.15 * F, 1.3 * F, 0.34 * F, 0, 2.08 * F, -0.92 * F, mats.fabricNeutral);
  back.rotation.x = -0.12;
  addBox(g, 0.22 * F, 0.85 * F, 2.15 * F, -1.0 * F, 1.65 * F, 0, mats.woodTeak);
  addBox(g, 0.22 * F, 0.85 * F, 2.15 * F, 1.0 * F, 1.65 * F, 0, mats.woodTeak);
  [-0.9, 0.9].forEach((lx) => {
    [-0.9, 0.9].forEach((lz) => {
      addBox(g, 0.13 * F, 1.15 * F, 0.13 * F, lx * F, 0.58 * F, lz * F, mats.woodTeak);
    });
  });
  addBox(g, 0.92 * F, 0.52 * F, 0.26 * F, 0, 1.72 * F, -0.62 * F, mats.fabricAccent);
  return g;
}

/** Lush multi-tier potted architectural plant */
export function createPlanter(scale: number, mats: ArchitecturalMaterialSet): THREE.Group {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65 * F * scale, 0.48 * F * scale, 1.42 * F * scale, 16),
    mats.terracottaPot,
  );
  pot.position.y = 0.71 * F * scale;
  pot.castShadow = true;
  g.add(pot);

  const brassRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.64 * F * scale, 0.025 * F * scale, 8, 20),
    mats.metalBrass,
  );
  brassRing.rotation.x = Math.PI / 2;
  brassRing.position.y = 1.32 * F * scale;
  g.add(brassRing);

  const offsets = [
    [0, 2.25, 0, 0.86],
    [0.36, 1.88, 0.26, 0.64],
    [-0.36, 1.92, -0.22, 0.65],
    [0.16, 2.8, -0.18, 0.6],
  ];
  offsets.forEach(([ox, oy, oz, r], idx) => {
    const leaf = new THREE.Mesh(
      new THREE.DodecahedronGeometry(r * F * scale, 1),
      idx % 2 === 0 ? mats.foliage : mats.foliageDark,
    );
    leaf.position.set(ox * F * scale, oy * F * scale, oz * F * scale);
    leaf.castShadow = true;
    g.add(leaf);
  });
  return g;
}

/** Composite Luxury Modern SUV Car for Ground Floor Parking (uses clean automotive glass!) */
function createModernCar(mats: ArchitecturalMaterialSet): THREE.Group {
  const g = new THREE.Group();
  // Lower chassis body
  addBox(g, 5.8 * F, 1.9 * F, 13.6 * F, 0, 1.75 * F, 0, mats.carPaint);
  // Sculpted upper cabin greenhouse
  addBox(g, 5.1 * F, 1.55 * F, 7.4 * F, 0, 3.35 * F, -0.5 * F, mats.carPaint);
  // Tinted panoramic windshield & side windows (dedicated automotive glass!)
  addBox(g, 4.78 * F, 1.25 * F, 7.62 * F, 0, 3.38 * F, -0.5 * F, mats.carWindow, false, false);
  addBox(g, 5.22 * F, 1.15 * F, 6.4 * F, 0, 3.38 * F, -0.5 * F, mats.carWindow, false, false);
  // Brushed aluminum roof rails
  addBox(g, 0.14 * F, 0.12 * F, 6.2 * F, -2.1 * F, 4.18 * F, -0.5 * F, mats.chrome);
  addBox(g, 0.14 * F, 0.12 * F, 6.2 * F, 2.1 * F, 4.18 * F, -0.5 * F, mats.chrome);
  // Front & rear grilles + LED headlights
  addBox(g, 4.6 * F, 0.7 * F, 0.2 * F, 0, 1.45 * F, 6.82 * F, mats.metalDark);
  addBox(g, 1.25 * F, 0.28 * F, 0.14 * F, -2.1 * F, 2.12 * F, 6.82 * F, mats.ledCoolAccent, false, false);
  addBox(g, 1.25 * F, 0.28 * F, 0.14 * F, 2.1 * F, 2.12 * F, 6.82 * F, mats.ledCoolAccent, false, false);
  // 4 alloy wheels
  [
    [-2.85, 4.2],
    [2.85, 4.2],
    [-2.85, -4.2],
    [2.85, -4.2],
  ].forEach(([wx, wz]) => {
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(1.05 * F, 1.05 * F, 0.65 * F, 18), mats.tireRubber);
    tire.rotation.z = Math.PI / 2;
    tire.position.set(wx * F, 1.05 * F, wz * F);
    tire.castShadow = true;
    g.add(tire);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.62 * F, 0.62 * F, 0.68 * F, 12), mats.chrome);
    rim.rotation.z = Math.PI / 2;
    rim.position.set(wx * F, 1.05 * F, wz * F);
    g.add(rim);
  });
  return g;
}

/** Composite 6-part modern scooter flanking the car in Parking */
function createScooter(mats: ArchitecturalMaterialSet): THREE.Group {
  const g = new THREE.Group();
  addBox(g, 1.7 * F, 1.4 * F, 3.6 * F, 0, 1.45 * F, -0.4 * F, mats.scooterPaint);
  addBox(g, 1.5 * F, 0.45 * F, 2.2 * F, 0, 2.3 * F, -0.8 * F, mats.metalDark);
  addBox(g, 1.6 * F, 2.4 * F, 0.7 * F, 0, 1.9 * F, 1.55 * F, mats.scooterPaint);
  addBox(g, 2.4 * F, 0.22 * F, 0.28 * F, 0, 3.2 * F, 1.55 * F, mats.chrome);
  [-1.6, 1.65].forEach((wz) => {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.62 * F, 0.62 * F, 0.38 * F, 14), mats.tireRubber);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(0, 0.62 * F, wz * F);
    g.add(wheel);
  });
  return g;
}

/** Helper to position a group at blueprint (bx, bz) on floor surface yLocal */
function placeAt(
  parent: THREE.Object3D,
  obj: THREE.Object3D,
  bx: number,
  bz: number,
  yLocalFt = 0,
  rotY = 0,
): void {
  obj.position.set(bpToWorldX(bx), yLocalFt * F, bpToWorldZ(bz));
  obj.rotation.y = rotY;
  parent.add(obj);
}

/** Populates every room on a floor strictly following the 4 attached architectural blueprints */
export function populateFloorFurniture(
  floorId: FloorId,
  mats: ArchitecturalMaterialSet,
): THREE.Group {
  const group = new THREE.Group();
  group.name = `furniture-${floorId}`;

  if (floorId === 'ground') {
    // Ground BED (13.6-10): King bed headboard on South wall (bx=2.8), Wardrobe on North partition (bx=14.8)
    placeAt(group, createKingBedSuite(mats, false), 2.8, 5.4, 0, 0);
    placeAt(group, createWardrobe(4.8, mats), 14.8, 3.4, 0, -Math.PI / 2);
    placeAt(group, createWindowCurtains(5.6, mats), 2.75, 5.4, 0, Math.PI / 2);

    // Ground HALL (12.6-14.6): U-shaped sofas, TWO exact CAD corner lamp tables, nesting coffee table, 65" OLED TV wall, chandelier & gallery art
    placeAt(group, createSofa(6.4, mats), 22.8, 2.2, 0, 0);
    placeAt(group, createCornerLampTable(mats), 17.6, 2.2, 0, 0);
    placeAt(group, createCornerLampTable(mats), 27.9, 2.2, 0, 0);
    placeAt(group, createSofa(5.4, mats), 17.8, 7.2, 0, Math.PI / 2);
    placeAt(group, createSofa(5.4, mats), 27.6, 7.2, 0, -Math.PI / 2);
    placeAt(group, createRoundCoffeeTable(1.9, mats), 22.8, 6.8, 0, 0);
    placeAt(group, createStatementChandelier(0.92, mats), 22.8, 6.8, 0, 0);
    placeAt(group, createWallArtFrame(3.8, 3.2, 'A', mats), 22.8, 0.85, 5.6, 0);
    placeAt(group, createWindowCurtains(6.2, mats), 29.2, 7.5, 0, -Math.PI / 2);
    addBox(
      group,
      7.8 * F,
      0.04 * F,
      7.2 * F,
      bpToWorldX(22.8),
      0.025,
      bpToWorldZ(6.8),
      mats.rugWoven,
      false,
      true,
    );
    placeAt(group, createTvConsole(4.6, mats), 26.2, 14.7, 0, Math.PI);

    // Ground BATH (8-4 — dedicated shower room, NO WC!) & WC (5-4 — compact WC, NO vanity!) + External Foyer Wash Basin
    placeAt(group, createShowerOnlyBath(7.6, 3.8, mats), 9.4, 12.7, 0, 0);
    placeAt(group, createCompactWcRoom(4.8, 3.8, mats), 8.0, 17.3, 0, 0);
    placeAt(group, createVanityBasin(mats), 12.0, 18.6, 0, Math.PI);

    // Ground KITCHEN (12-9.3): L-shaped modular kitchen starting cleanly BELOW Dry Utility door (z=20.2..22.8) + Pooja Mandir
    placeAt(group, createModularKitchen(5.9, 6.6, false, mats), 5.8, 23.4, 0, 0);
    placeAt(group, createPoojaMandir(mats), 14.4, 28.0, 0, 0);

    // Ground PARKING (14.9-17.9): Modern luxury SUV + 2 flanking scooters (sits at parking level -1.3 ft below plinth)
    placeAt(group, createModernCar(mats), 23.0, 29.4, -1.3, 0);
    placeAt(group, createScooter(mats), 18.2, 30.8, -1.3, 0);
    placeAt(group, createScooter(mats), 27.8, 30.8, -1.3, 0);
    placeAt(group, createPlanter(1.0, mats), 17.2, 19.0, 0, 0);
  }

  if (floorId === 'first') {
    // First BED (13.6-11): King bed headboard on South wall, wardrobe on bottom wall, wall-mounted 55" OLED TV opposite bed
    placeAt(group, createKingBedSuite(mats, false), 2.8, 5.4, 0, 0);
    placeAt(group, createWardrobe(5.2, mats), 7.6, 10.4, 0, Math.PI);
    placeAt(group, createBedroomTvUnit(3.8, mats), 15.65, 7.8, 0, -Math.PI / 2);
    placeAt(group, createWindowCurtains(5.6, mats), 2.75, 5.4, 0, Math.PI / 2);

    // First A-BATH (7-5) attached to BED + separate C-BATH (5-5)
    placeAt(group, createBathroomSuite(7.0, 4.8, 'north', mats), 19.7, 3.0, 0, 0);
    placeAt(group, createBathroomSuite(5.4, 4.8, 'south', mats), 26.5, 3.0, 0, 0);

    // First KIT CUM DIN (12-17.3): 6-seater dining table + framed art + L-kitchen + Fridge + Pooja Mandir
    placeAt(group, createDiningSet(mats), 10.6, 15.6, 0, 0);
    placeAt(group, createWallArtFrame(3.4, 2.8, 'B', mats), 9.6, 11.4, 5.5, 0);
    placeAt(group, createModularKitchen(8.8, 6.4, true, mats), 5.8, 20.5, 0, 0);
    placeAt(group, createPoojaMandir(mats), 14.4, 28.0, 0, 0);

    // First HALL (12.6-14.9): U-shaped sofas, TWO exact CAD corner lamp tables, nesting coffee table, 65" OLED Media Wall, chandelier & curtains
    placeAt(group, createSofa(6.2, mats), 22.8, 16.4, 0, 0);
    placeAt(group, createCornerLampTable(mats), 27.9, 16.4, 0, 0);
    placeAt(group, createSofa(6.2, mats), 27.6, 22.2, 0, -Math.PI / 2);
    placeAt(group, createCornerLampTable(mats), 27.9, 27.9, 0, 0);
    placeAt(group, createSofa(6.0, mats), 22.8, 27.8, 0, Math.PI);
    placeAt(group, createRoundCoffeeTable(1.95, mats), 23.2, 22.2, 0, 0);
    placeAt(group, createStatementChandelier(1.0, mats), 23.2, 22.2, 0, 0);
    placeAt(group, createWindowCurtains(6.4, mats), 29.2, 22.2, 0, -Math.PI / 2);
    placeAt(group, createWindowCurtains(5.4, mats), 24.4, 29.4, 0, Math.PI);
    addBox(
      group,
      7.8 * F,
      0.04 * F,
      7.8 * F,
      bpToWorldX(23.2),
      0.025,
      bpToWorldZ(22.2),
      mats.rugWoven,
      false,
      true,
    );
    placeAt(group, createTvConsole(5.2, mats), 16.3, 23.2, 0, Math.PI / 2);

    // Wide Gallery planters
    placeAt(group, createPlanter(1.0, mats), 28.2, 36.2, 0, 0);
    placeAt(group, createPlanter(0.9, mats), 17.4, 36.2, 0, 0);
  }

  if (floorId === 'second') {
    // Second M-BED 1 (13.6-13): Master King Suite with bench, wardrobe, 55" OLED TV on spine wall & sheer drapes
    placeAt(group, createKingBedSuite(mats, true), 2.8, 6.6, 0, 0);
    placeAt(group, createWardrobe(5.6, mats), 9.0, 12.4, 0, Math.PI);
    placeAt(group, createBedroomTvUnit(4.2, mats), 15.65, 7.8, 0, -Math.PI / 2);
    placeAt(group, createWindowCurtains(6.0, mats), 2.75, 6.6, 0, Math.PI / 2);

    // Master Dressing vanity (exact wash basin on West wall per blueprint!)
    placeAt(group, createVanityBasin(mats), 18.4, 1.5, 0, 0);

    // Master A-BATH 1 (8-5) connected via Dressing
    placeAt(group, createBathroomSuite(8.2, 4.8, 'north', mats), 25.2, 3.0, 0, 0);

    // Master A-BATH 2 (9-5) between M-BED 1 & M-BED 2, opening strictly into M-BED 2
    placeAt(group, createBathroomSuite(9.0, 4.8, 'south', mats), 7.2, 16.3, 0, 0);

    // Second M-BED 2 (13.6-12.9): Master King Suite with bench, wardrobe, 55" OLED TV on spine wall & drapes
    placeAt(group, createKingBedSuite(mats, true), 2.8, 26.2, 0, 0);
    placeAt(group, createWardrobe(5.4, mats), 5.6, 20.1, 0, 0);
    placeAt(group, createBedroomTvUnit(4.4, mats), 15.65, 26.2, 0, -Math.PI / 2);
    placeAt(group, createWindowCurtains(6.0, mats), 2.75, 26.2, 0, Math.PI / 2);

    // Second LOBBY (12.6-8): 5 modern accent armchairs in L-shape + designer coffee table, chandelier, woven rug & gallery art
    placeAt(group, createLoungeChair(mats), 21.8, 21.2, 0, Math.PI);
    placeAt(group, createLoungeChair(mats), 24.1, 21.2, 0, Math.PI);
    placeAt(group, createLoungeChair(mats), 26.4, 21.2, 0, Math.PI);
    placeAt(group, createLoungeChair(mats), 27.6, 18.8, 0, -Math.PI / 2);
    placeAt(group, createLoungeChair(mats), 27.6, 16.4, 0, -Math.PI / 2);
    placeAt(group, createStatementChandelier(0.76, mats), 24.2, 18.4, 0, 0);
    placeAt(group, createWallArtFrame(3.2, 2.5, 'A', mats), 24.8, 22.1, 5.4, Math.PI);

    // Lobby rectangular marble & smoked-glass coffee table with styling
    const lobbyTable = new THREE.Group();
    addBox(lobbyTable, 3.8 * F, 0.14 * F, 2.0 * F, 0, 1.28 * F, 0, mats.quartzCounter);
    addBox(lobbyTable, 3.5 * F, 0.08 * F, 1.7 * F, 0, 0.56 * F, 0, mats.smokedGlass);
    [-1.65, 1.65].forEach((tx) => {
      [-0.78, 0.78].forEach((tz) => {
        addBox(lobbyTable, 0.1 * F, 1.24 * F, 0.1 * F, tx * F, 0.62 * F, tz * F, mats.metalBrass);
      });
    });
    const lobbyBooks = createArtBooks(mats);
    lobbyBooks.position.set(-0.6 * F, 1.35 * F, 0);
    lobbyTable.add(lobbyBooks);
    const lobbyVase = createCeramicVase(0.75, mats);
    lobbyVase.position.set(0.75 * F, 1.35 * F, 0);
    lobbyTable.add(lobbyVase);
    placeAt(group, lobbyTable, 23.8, 17.8, 0, 0);

    addBox(
      group,
      7.4 * F,
      0.04 * F,
      5.6 * F,
      bpToWorldX(24.2),
      0.025,
      bpToWorldZ(18.6),
      mats.rugWoven,
      false,
      true,
    );

    // MEDITATION ROOM (6.6-8): Raised warm teak platform, glowing arched sanctuary altar, brass mandala, singing bowl & bonsai
    const med = new THREE.Group();
    addBox(med, 7.8 * F, 0.22 * F, 6.2 * F, 0, 0.11 * F, 0, mats.woodTeak);
    // Backlit arched teak altar on North wall (+X)
    addBox(med, 0.22 * F, 6.4 * F, 4.2 * F, 3.6 * F, 3.3 * F, 0, mats.woodFluted);
    addBox(med, 0.08 * F, 6.55 * F, 4.35 * F, 3.74 * F, 3.3 * F, 0, mats.ledWarm, false, false);
    const lotusOuter = new THREE.Mesh(new THREE.TorusGeometry(1.05 * F, 0.07 * F, 12, 36), mats.metalBrass);
    lotusOuter.rotation.y = Math.PI / 2;
    lotusOuter.position.set(3.42 * F, 4.0 * F, 0);
    med.add(lotusOuter);
    const lotusInner = new THREE.Mesh(new THREE.TorusGeometry(0.62 * F, 0.045 * F, 10, 28), mats.ledWarm);
    lotusInner.rotation.y = Math.PI / 2;
    lotusInner.position.set(3.4 * F, 4.0 * F, 0);
    med.add(lotusInner);
    // Low teak altar bench + brass Tibetan singing bowl
    addBox(med, 1.35 * F, 0.95 * F, 3.2 * F, 2.75 * F, 0.68 * F, 0, mats.woodTeak);
    const singingBowl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38 * F, 0.24 * F, 0.26 * F, 18),
      mats.metalBrass,
    );
    singingBowl.position.set(2.75 * F, 1.28 * F, 0);
    med.add(singingBowl);
    // Meditation floor cushions
    [-1.15, 1.15].forEach((cz) => {
      const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.88 * F, 0.92 * F, 0.35 * F, 22), mats.linenWhite);
      cushion.position.set(0.45 * F, 0.4 * F, cz * F);
      med.add(cushion);
    });
    const medPlant = createPlanter(0.75, mats);
    medPlant.position.set(2.8 * F, 0.22 * F, -2.35 * F);
    med.add(medPlant);
    placeAt(group, med, 25.0, 26.3, 0, 0);

    // WIDE SIT OUT (13.3-7.9): 3 designer lounge chairs + teak outdoor table matching blueprint
    placeAt(group, createLoungeChair(mats), 22.0, 32.0, 0, 0.25);
    placeAt(group, createLoungeChair(mats), 24.8, 32.0, 0, -0.25);
    placeAt(group, createLoungeChair(mats), 27.6, 35.0, 0, -Math.PI / 2);
    const sitTable = new THREE.Group();
    addBox(sitTable, 4.0 * F, 0.14 * F, 2.1 * F, 0, 1.24 * F, 0, mats.woodTeak);
    [-1.7, 1.7].forEach((sx) => {
      [-0.82, 0.82].forEach((sz) => {
        addBox(sitTable, 0.12 * F, 1.18 * F, 0.12 * F, sx * F, 0.59 * F, sz * F, mats.metalDark);
      });
    });
    const sitVase = createCeramicVase(0.75, mats);
    sitVase.position.set(0, 1.31 * F, 0);
    sitTable.add(sitVase);
    placeAt(group, sitTable, 23.6, 35.0, 0, 0);
    placeAt(group, createPlanter(0.95, mats), 28.2, 31.4, 0, 0);
    placeAt(group, createPlanter(0.85, mats), 4.0, 36.2, 0, 0);
  }

  if (floorId === 'terrace') {
    // Architectural Timber Pergola with integrated warm LED strips on Open Terrace
    const pergola = new THREE.Group();
    const pw = 9.5 * F;
    const pd = 12.0 * F;
    const ph = 8.4 * F;
    [
      [-pw / 2, -pd / 2],
      [pw / 2, -pd / 2],
      [-pw / 2, pd / 2],
      [pw / 2, pd / 2],
    ].forEach(([px, pz]) => {
      addBox(pergola, 0.42 * F, ph, 0.42 * F, px, ph / 2, pz, mats.metalDark);
    });
    addBox(pergola, pw + 0.4 * F, 0.38 * F, 0.38 * F, 0, ph, -pd / 2, mats.metalDark);
    addBox(pergola, pw + 0.4 * F, 0.38 * F, 0.38 * F, 0, ph, pd / 2, mats.metalDark);
    for (let i = 0; i < 11; i++) {
      const sz = -pd / 2 + (i / 10) * pd;
      addBox(pergola, pw, 0.28 * F, 0.22 * F, 0, ph + 0.08 * F, sz, mats.woodTeak);
    }
    addBox(pergola, 0.08 * F, 0.08 * F, pd - 0.5 * F, -pw / 2 + 0.25 * F, ph - 0.12 * F, 0, mats.ledWarm, false, false);
    addBox(pergola, 0.08 * F, 0.08 * F, pd - 0.5 * F, pw / 2 - 0.25 * F, ph - 0.12 * F, 0, mats.ledWarm, false, false);
    placeAt(group, pergola, 9.2, 14.0, 0, 0);

    // Outdoor Terrace Sky Lounge Sofa, Armchairs & Glowing Architectural Fire-Bowl Table
    placeAt(group, createSofa(6.8, mats), 9.2, 10.6, 0, 0);
    placeAt(group, createLoungeChair(mats), 6.2, 15.6, 0, Math.PI / 3);
    placeAt(group, createLoungeChair(mats), 12.2, 15.6, 0, -Math.PI / 3);
    const fireTable = createRoundCoffeeTable(2.1, mats);
    const emberRing = new THREE.Mesh(new THREE.TorusGeometry(0.62 * F, 0.08 * F, 10, 24), mats.ledWarm);
    emberRing.rotation.x = Math.PI / 2;
    emberRing.position.set(0, 1.46 * F, 0);
    fireTable.add(emberRing);
    placeAt(group, fireTable, 9.2, 14.4, 0, 0);

    // Perimeter Terrace Planters
    [
      [4.0, 2.2],
      [4.0, 24.0],
      [4.0, 35.6],
      [27.8, 35.6],
      [27.8, 22.0],
      [14.0, 2.2],
    ].forEach(([px, pz], idx) => {
      placeAt(group, createPlanter(idx % 2 === 0 ? 1.28 : 1.02, mats), px, pz, 0, idx * 0.7);
    });

    // Storage racking inside Terrace Store (12.6-5)
    addBox(group, 8.0 * F, 6.2 * F, 1.5 * F, bpToWorldX(23.2), 3.1 * F, bpToWorldZ(1.6), mats.woodTeak);
  }

  return group;
}
