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

/** Composite 10-part King Bed with backlit fluted headboard, pillows, duvet throw, and nightstands */
function createKingBedSuite(mats: ArchitecturalMaterialSet): THREE.Group {
  const g = new THREE.Group();
  // Recessed plinth base
  addBox(g, 6.4 * F, 0.35 * F, 5.8 * F, 3.3 * F, 0.175 * F, 0, mats.woodTeak);
  // Upholstered frame
  addBox(g, 6.7 * F, 0.72 * F, 6.1 * F, 3.4 * F, 0.71 * F, 0, mats.fabricNeutral);
  // Crisp white mattress
  addBox(g, 6.3 * F, 0.65 * F, 5.7 * F, 3.4 * F, 1.32 * F, 0, mats.linenWhite);
  // Folded accent duvet throw across lower half
  addBox(g, 3.0 * F, 0.72 * F, 5.82 * F, 5.0 * F, 1.34 * F, 0, mats.fabricAccent);
  // Subtle cream runner blanket
  addBox(g, 1.0 * F, 0.74 * F, 5.86 * F, 5.6 * F, 1.35 * F, 0, mats.fabricNeutral);

  // Two pairs of layered plush pillows
  [-1.45, 1.45].forEach((pz) => {
    addBox(g, 1.2 * F, 0.45 * F, 2.2 * F, 1.05 * F, 1.85 * F, pz * F, mats.linenWhite);
    addBox(g, 0.75 * F, 0.42 * F, 1.6 * F, 1.7 * F, 1.82 * F, pz * F, mats.fabricAccent);
  });

  // Floor-to-ceiling fluted teak feature headboard backing
  addBox(g, 0.18 * F, 9.0 * F, 9.2 * F, 0.09 * F, 4.5 * F, 0, mats.woodFluted);
  // Cushioned headboard panel
  addBox(g, 0.32 * F, 3.2 * F, 6.3 * F, 0.32 * F, 2.3 * F, 0, mats.fabricNeutral);
  // Warm vertical LED backlight strips flanking the headboard
  addBox(g, 0.08 * F, 8.2 * F, 0.12 * F, 0.18 * F, 4.4 * F, -4.62 * F, mats.ledWarm, false, false);
  addBox(g, 0.08 * F, 8.2 * F, 0.12 * F, 0.18 * F, 4.4 * F, 4.62 * F, mats.ledWarm, false, false);

  // Flanking floating nightstands with minimalist brass table lamps
  [-3.85, 3.85].forEach((nz) => {
    addBox(g, 1.5 * F, 1.25 * F, 1.5 * F, 0.9 * F, 0.95 * F, nz * F, mats.woodTeak);
    addBox(g, 1.54 * F, 0.06 * F, 1.54 * F, 0.9 * F, 1.6 * F, nz * F, mats.quartzCounter);
    // Lamp stem + warm linen shade
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06 * F, 0.16 * F, 0.85 * F, 12),
      mats.metalBrass,
    );
    stem.position.set(0.95 * F, 2.02 * F, nz * F);
    g.add(stem);
    const shade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28 * F, 0.38 * F, 0.55 * F, 14),
      mats.ledCoolAccent,
    );
    shade.position.set(0.95 * F, 2.55 * F, nz * F);
    g.add(shade);
  });

  // Woven area rug cleanly elevated 0.025m above floor to prevent Z-fighting
  addBox(g, 7.6 * F, 0.04 * F, 8.6 * F, 4.0 * F, 0.025, 0, mats.fabricNeutral, false, true);

  return g;
}

/** Composite full-height minimalist wardrobe with recessed brass pulls */
function createWardrobe(lengthFt: number, mats: ArchitecturalMaterialSet): THREE.Group {
  const g = new THREE.Group();
  const h = 8.4 * F;
  const d = 1.9 * F;
  const w = lengthFt * F;
  addBox(g, w, h, d, 0, h / 2, 0, mats.kitchenCabinet);
  // Top warm cove crown
  addBox(g, w + 0.04, 0.15 * F, d + 0.04, 0, h + 0.075 * F, 0, mats.woodTeak);
  // Panel door seams + slim brushed brass handles
  const doors = Math.max(2, Math.round(lengthFt / 1.8));
  const dw = w / doors;
  for (let i = 0; i < doors; i++) {
    const cx = -w / 2 + dw * (i + 0.5);
    addBox(g, dw - 0.03, h - 0.12, 0.05, cx, h / 2, d / 2 + 0.015, i % 2 === 0 ? mats.kitchenCabinet : mats.woodTeak);
    addBox(g, 0.022, 1.4 * F, 0.04, cx + dw * 0.32, 3.6 * F, d / 2 + 0.045, mats.metalBrass, false, false);
  }
  return g;
}

/** Composite modern sofa with plinth legs, plush seat cushions, backrest, armrests, and throw pillows */
function createSofa(lengthFt: number, mats: ArchitecturalMaterialSet): THREE.Group {
  const g = new THREE.Group();
  const w = lengthFt * F;
  const d = 2.8 * F;
  // Recessed teak base
  addBox(g, w - 0.12, 0.32 * F, d - 0.16, 0, 0.22 * F, 0, mats.woodTeak);
  // Main seat deck
  addBox(g, w, 0.65 * F, d, 0, 0.72 * F, 0, mats.fabricNeutral);
  // Cushions
  const count = Math.max(2, Math.round(lengthFt / 2.2));
  const cw = (w - 0.7 * F) / count;
  for (let i = 0; i < count; i++) {
    const cx = -(w - 0.7 * F) / 2 + cw * (i + 0.5);
    addBox(g, cw - 0.03, 0.45 * F, d - 0.55 * F, cx, 1.22 * F, 0.18 * F, mats.fabricNeutral);
    addBox(g, cw - 0.04, 1.15 * F, 0.5 * F, cx, 1.85 * F, -d / 2 + 0.48 * F, mats.fabricNeutral);
  }
  // Back frame & armrests
  addBox(g, w, 1.85 * F, 0.42 * F, 0, 1.52 * F, -d / 2 + 0.21 * F, mats.fabricNeutral);
  addBox(g, 0.42 * F, 1.35 * F, d, -w / 2 + 0.21 * F, 1.28 * F, 0, mats.fabricNeutral);
  addBox(g, 0.42 * F, 1.35 * F, d, w / 2 - 0.21 * F, 1.28 * F, 0, mats.fabricNeutral);
  // Accent throw pillows
  addBox(g, 0.55 * F, 0.65 * F, 0.28 * F, -w / 2 + 0.85 * F, 1.72 * F, -d / 2 + 0.85 * F, mats.fabricAccent);
  addBox(g, 0.55 * F, 0.65 * F, 0.28 * F, w / 2 - 0.85 * F, 1.72 * F, -d / 2 + 0.85 * F, mats.fabricAccent);
  return g;
}

/** Round marble & brushed brass center coffee table */
function createRoundCoffeeTable(radiusFt: number, mats: ArchitecturalMaterialSet): THREE.Group {
  const g = new THREE.Group();
  const r = radiusFt * F;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.12 * F, 24), mats.quartzCounter);
  top.position.y = 1.32 * F;
  top.castShadow = true;
  top.receiveShadow = true;
  g.add(top);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.03 * F, 8, 28), mats.metalBrass);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 1.32 * F;
  g.add(rim);

  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(r * 0.45, r * 0.56, 1.22 * F, 18),
    mats.woodFluted,
  );
  pedestal.position.y = 0.61 * F;
  pedestal.castShadow = true;
  g.add(pedestal);
  return g;
}

/** Floating fluted TV wall media console with ambient LED glow */
function createTvConsole(widthFt: number, mats: ArchitecturalMaterialSet): THREE.Group {
  const g = new THREE.Group();
  const w = widthFt * F;
  // Back fluted teak architectural panel
  addBox(g, w, 7.6 * F, 0.16 * F, 0, 4.4 * F, 0.08 * F, mats.woodFluted);
  // Vertical LED halo strips on both sides of panel
  addBox(g, 0.06 * F, 7.2 * F, 0.08 * F, -w / 2 - 0.04 * F, 4.4 * F, 0.12 * F, mats.ledWarm, false, false);
  addBox(g, 0.06 * F, 7.2 * F, 0.08 * F, w / 2 + 0.04 * F, 4.4 * F, 0.12 * F, mats.ledWarm, false, false);
  // Floating credenza
  addBox(g, w * 0.92, 1.05 * F, 1.25 * F, 0, 1.55 * F, 0.72 * F, mats.kitchenCabinet);
  addBox(g, w * 0.94, 0.08 * F, 1.3 * F, 0, 2.1 * F, 0.72 * F, mats.quartzCounter);
  // Under-credenza LED wash strip
  addBox(g, w * 0.84, 0.05 * F, 0.08 * F, 0, 1.0 * F, 0.65 * F, mats.ledWarm, false, false);
  // 65" Ultra-slim TV display
  addBox(g, Math.min(w * 0.76, 4.8 * F), 2.75 * F, 0.12 * F, 0, 4.7 * F, 0.24 * F, mats.metalDark);
  addBox(g, Math.min(w * 0.74, 4.65 * F), 2.6 * F, 0.04 * F, 0, 4.7 * F, 0.31 * F, mats.tvScreen, false, false);
  return g;
}

/** 6-seater warm teak dining table with 6 upholstered minimalist chairs */
function createDiningSet(mats: ArchitecturalMaterialSet): THREE.Group {
  const g = new THREE.Group();
  // Table top & sculpted trestle legs
  addBox(g, 5.8 * F, 0.18 * F, 3.2 * F, 0, 2.52 * F, 0, mats.woodTeak);
  addBox(g, 0.35 * F, 2.45 * F, 2.1 * F, -2.0 * F, 1.225 * F, 0, mats.metalDark);
  addBox(g, 0.35 * F, 2.45 * F, 2.1 * F, 2.0 * F, 1.225 * F, 0, mats.metalDark);
  // 6 chairs (3 top, 3 bottom matching First Floor blueprint)
  [-1.9, 0, 1.9].forEach((cx) => {
    [-2.05, 2.05].forEach((cz) => {
      const chair = new THREE.Group();
      addBox(chair, 1.45 * F, 0.18 * F, 1.45 * F, 0, 1.52 * F, 0, mats.fabricNeutral);
      addBox(chair, 1.45 * F, 1.35 * F, 0.2 * F, 0, 2.25 * F, cz < 0 ? -0.65 * F : 0.65 * F, mats.woodTeak);
      [-0.6, 0.6].forEach((lx) => {
        [-0.6, 0.6].forEach((lz) => {
          addBox(chair, 0.1 * F, 1.48 * F, 0.1 * F, lx * F, 0.74 * F, lz * F, mats.metalDark);
        });
      });
      chair.position.set(cx * F, 0, cz * F);
      g.add(chair);
    });
  });
  // Linear brass pendant chandelier suspended above dining table
  addBox(g, 4.0 * F, 0.12 * F, 0.22 * F, 0, 7.6 * F, 0, mats.metalBrass, false, false);
  addBox(g, 3.8 * F, 0.06 * F, 0.14 * F, 0, 7.52 * F, 0, mats.ledWarm, false, false);
  return g;
}

/** Modular L-shaped Indian luxury kitchen with quartz counter, under-cabinet LEDs, hob, sink, chimney & fridge */
function createModularKitchen(
  southLenFt: number,
  eastLenFt: number,
  includeFridge: boolean,
  mats: ArchitecturalMaterialSet,
): THREE.Group {
  const g = new THREE.Group();
  const cH = 2.85 * F;
  const cD = 2.15 * F;

  // South counter run (along +Z)
  addBox(g, cD, cH, southLenFt * F, cD / 2, cH / 2, (southLenFt * F) / 2, mats.kitchenCabinet);
  addBox(g, cD + 0.05, 0.12 * F, southLenFt * F + 0.04, cD / 2, cH + 0.06 * F, (southLenFt * F) / 2, mats.quartzCounter);
  // Upper cabinets along South run + warm under-cabinet LED strip
  addBox(g, 1.2 * F, 2.4 * F, southLenFt * F * 0.72, 0.62 * F, 6.2 * F, southLenFt * F * 0.56, mats.woodTeak);
  addBox(g, 0.1 * F, 0.06 * F, southLenFt * F * 0.68, 1.05 * F, 4.98 * F, southLenFt * F * 0.56, mats.ledWarm, false, false);

  // East counter run (along +X at Z = southLenFt)
  addBox(g, eastLenFt * F, cH, cD, (eastLenFt * F) / 2, cH / 2, southLenFt * F - cD / 2, mats.kitchenCabinet);
  addBox(g, eastLenFt * F + 0.04, 0.12 * F, cD + 0.05, (eastLenFt * F) / 2, cH + 0.06 * F, southLenFt * F - cD / 2, mats.quartzCounter);

  // 4-burner black glass hob & sleek chimney hood
  const hobX = 1.45 * F;
  const hobZ = (southLenFt - 1.05) * F;
  addBox(g, 2.1 * F, 0.08 * F, 1.55 * F, hobX, cH + 0.14 * F, hobZ, mats.metalDark);
  [[-0.45, -0.35], [0.45, -0.35], [-0.45, 0.35], [0.45, 0.35]].forEach(([bx, bz]) => {
    const burner = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * F, 0.22 * F, 0.06 * F, 12), mats.metalBrass);
    burner.position.set(hobX + bx * F, cH + 0.2 * F, hobZ + bz * F);
    g.add(burner);
  });
  // Chimney hood above hob
  addBox(g, 2.2 * F, 0.45 * F, 1.5 * F, hobX, 5.6 * F, hobZ, mats.metalDark);
  addBox(g, 0.9 * F, 3.8 * F, 0.8 * F, hobX, 7.6 * F, hobZ - 0.2 * F, mats.metalDark);

  // Stainless steel sink + gooseneck faucet on East counter
  const sinkX = (eastLenFt - 1.6) * F;
  const sinkZ = (southLenFt - 1.05) * F;
  addBox(g, 1.8 * F, 0.06 * F, 1.4 * F, sinkX, cH + 0.13 * F, sinkZ, mats.chrome);
  const faucet = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * F, 0.06 * F, 1.0 * F, 10), mats.chrome);
  faucet.position.set(sinkX, cH + 0.62 * F, sinkZ + 0.65 * F);
  g.add(faucet);

  // Double-door matte charcoal refrigerator
  if (includeFridge) {
    addBox(g, 2.4 * F, 6.2 * F, 2.5 * F, 1.25 * F, 3.1 * F, -1.6 * F, mats.metalDark);
    addBox(g, 0.06 * F, 5.9 * F, 0.04 * F, 2.46 * F, 3.1 * F, -1.6 * F, mats.metalBrass, false, false);
  }

  return g;
}

/** Vastu Pooja Mandir niche (Swastika corner in Ground Kitchen & First Kit-Cum-Din) */
function createPoojaMandir(mats: ArchitecturalMaterialSet): THREE.Group {
  const g = new THREE.Group();
  // Marble stepped plinth
  addBox(g, 2.5 * F, 0.45 * F, 2.5 * F, 0, 0.225 * F, 0, mats.quartzCounter);
  addBox(g, 2.1 * F, 1.35 * F, 1.9 * F, 0, 1.12 * F, 0.2 * F, mats.woodTeak);
  addBox(g, 2.2 * F, 0.12 * F, 2.0 * F, 0, 1.85 * F, 0.2 * F, mats.quartzCounter);
  // Backlit warm teak carved temple backdrop
  addBox(g, 2.2 * F, 5.6 * F, 0.18 * F, 0, 4.6 * F, 1.08 * F, mats.woodFluted);
  // Warm halo LED perimeter
  addBox(g, 2.32 * F, 5.72 * F, 0.08 * F, 0, 4.6 * F, 1.14 * F, mats.ledWarm, false, false);
  // Brass sacred emblem & traditional brass diya lamp
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.45 * F, 0.05 * F, 10, 24), mats.metalBrass);
  halo.position.set(0, 4.2 * F, 0.96 * F);
  g.add(halo);
  const diya = new THREE.Mesh(new THREE.ConeGeometry(0.18 * F, 0.28 * F, 12), mats.metalBrass);
  diya.position.set(0, 2.05 * F, 0.15 * F);
  g.add(diya);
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

  // Wall-hung ceramic WC
  const wc = new THREE.Group();
  addBox(wc, 1.5 * F, 1.45 * F, 0.45 * F, 0, 1.75 * F, -0.8 * F, mats.ceramicWhite);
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
    const screen = addBox(g, 0.05 * F, 6.8 * F, (depthFt - 1.5) * F, showerX, 3.4 * F, -0.3 * F, mats.glassShower, false, false);
    screen.renderOrder = 3;
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.45 * F, 0.45 * F, 0.08 * F, 16), mats.metalBrass);
    head.position.set(showerX + (wcSide === 'north' ? -1.1 * F : 1.1 * F), 7.2 * F, (-depthFt / 2 + 1.2) * F);
    g.add(head);
  }

  return g;
}

/** Floating stone wash-basin vanity with backlit round mirror */
function createVanityBasin(mats: ArchitecturalMaterialSet): THREE.Group {
  const g = new THREE.Group();
  addBox(g, 2.5 * F, 1.2 * F, 1.5 * F, 0, 2.0 * F, 0, mats.woodTeak);
  addBox(g, 2.58 * F, 0.1 * F, 1.58 * F, 0, 2.64 * F, 0, mats.quartzCounter);
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.55 * F, 0.42 * F, 0.45 * F, 18), mats.ceramicWhite);
  basin.position.set(0, 2.9 * F, 0.05 * F);
  g.add(basin);
  const tap = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * F, 0.06 * F, 0.65 * F, 10), mats.metalBrass);
  tap.position.set(0, 3.0 * F, -0.52 * F);
  g.add(tap);
  // Backlit round LED mirror
  const ledRing = new THREE.Mesh(new THREE.TorusGeometry(1.08 * F, 0.05 * F, 10, 28), mats.ledWarm);
  ledRing.position.set(0, 4.9 * F, -0.68 * F);
  g.add(ledRing);
  const mirrorDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.02 * F, 1.02 * F, 0.05 * F, 28), mats.mirror);
  mirrorDisc.rotation.x = Math.PI / 2;
  mirrorDisc.position.set(0, 4.9 * F, -0.64 * F);
  g.add(mirrorDisc);
  return g;
}

/** Accent minimalist lounge armchair (Second Floor Lobby & Wide Sit Out) */
function createLoungeChair(mats: ArchitecturalMaterialSet): THREE.Group {
  const g = new THREE.Group();
  addBox(g, 2.1 * F, 0.35 * F, 2.1 * F, 0, 1.25 * F, 0, mats.fabricNeutral);
  addBox(g, 2.1 * F, 1.25 * F, 0.32 * F, 0, 2.05 * F, -0.92 * F, mats.fabricNeutral);
  addBox(g, 0.22 * F, 0.85 * F, 2.1 * F, -0.98 * F, 1.65 * F, 0, mats.woodTeak);
  addBox(g, 0.22 * F, 0.85 * F, 2.1 * F, 0.98 * F, 1.65 * F, 0, mats.woodTeak);
  [-0.88, 0.88].forEach((lx) => {
    [-0.88, 0.88].forEach((lz) => {
      addBox(g, 0.14 * F, 1.15 * F, 0.14 * F, lx * F, 0.58 * F, lz * F, mats.woodTeak);
    });
  });
  return g;
}

/** Lush multi-tier potted architectural plant */
export function createPlanter(scale: number, mats: ArchitecturalMaterialSet): THREE.Group {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65 * F * scale, 0.48 * F * scale, 1.4 * F * scale, 14),
    mats.terracottaPot,
  );
  pot.position.y = 0.7 * F * scale;
  pot.castShadow = true;
  g.add(pot);

  const offsets = [
    [0, 2.2, 0, 0.85],
    [0.35, 1.85, 0.25, 0.62],
    [-0.35, 1.9, -0.2, 0.64],
    [0.15, 2.75, -0.18, 0.58],
  ];
  offsets.forEach(([ox, oy, oz, r]) => {
    const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(r * F * scale, 1), mats.foliage);
    leaf.position.set(ox * F * scale, oy * F * scale, oz * F * scale);
    leaf.castShadow = true;
    g.add(leaf);
  });
  return g;
}

/** Composite 10-part Modern SUV Car for Ground Floor Parking (exact blueprint placement) */
function createModernCar(mats: ArchitecturalMaterialSet): THREE.Group {
  const g = new THREE.Group();
  // Lower chassis body
  addBox(g, 5.8 * F, 1.9 * F, 13.6 * F, 0, 1.75 * F, 0, mats.carPaint);
  // Sculpted upper cabin greenhouse
  addBox(g, 5.1 * F, 1.55 * F, 7.4 * F, 0, 3.35 * F, -0.5 * F, mats.carPaint);
  // Tinted panoramic windshield & side windows
  addBox(g, 4.75 * F, 1.25 * F, 7.62 * F, 0, 3.38 * F, -0.5 * F, mats.tvScreen, false, false);
  addBox(g, 5.22 * F, 1.15 * F, 6.4 * F, 0, 3.38 * F, -0.5 * F, mats.tvScreen, false, false);
  // Front & rear grilles + LED headlights
  addBox(g, 4.6 * F, 0.7 * F, 0.2 * F, 0, 1.45 * F, 6.82 * F, mats.metalDark);
  addBox(g, 1.2 * F, 0.3 * F, 0.14 * F, -2.1 * F, 2.1 * F, 6.82 * F, mats.ledCoolAccent, false, false);
  addBox(g, 1.2 * F, 0.3 * F, 0.14 * F, 2.1 * F, 2.1 * F, 6.82 * F, mats.ledCoolAccent, false, false);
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
  addBox(g, 1.5 * F, 0.45 * F, 2.2 * F, 0, 2.3 * F, -0.8 * F, mats.metalDark); // Seat
  addBox(g, 1.6 * F, 2.4 * F, 0.7 * F, 0, 1.9 * F, 1.55 * F, mats.scooterPaint); // Front shield
  addBox(g, 2.4 * F, 0.22 * F, 0.28 * F, 0, 3.2 * F, 1.55 * F, mats.chrome); // Handlebar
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
    // Ground BED (13.6-10): Bed headboard on South wall (bx=2.8), Wardrobe on North partition (bx=15.0)
    placeAt(group, createKingBedSuite(mats), 2.8, 5.4, 0, 0);
    placeAt(group, createWardrobe(4.8, mats), 14.8, 3.4, 0, -Math.PI / 2);

    // Ground HALL (12.6-14.6): U-shaped sofas, round coffee table, TV unit on East wall
    placeAt(group, createSofa(6.4, mats), 22.8, 2.2, 0, 0);
    placeAt(group, createSofa(5.4, mats), 17.8, 6.2, 0, Math.PI / 2);
    placeAt(group, createSofa(5.4, mats), 27.6, 6.2, 0, -Math.PI / 2);
    placeAt(group, createRoundCoffeeTable(1.9, mats), 22.8, 6.4, 0, 0);
    addBox(
      group,
      7.4 * F,
      0.04 * F,
      6.8 * F,
      bpToWorldX(22.8),
      0.025,
      bpToWorldZ(6.4),
      mats.fabricNeutral,
      false,
      true,
    );
    placeAt(group, createTvConsole(4.6, mats), 26.2, 14.7, 0, Math.PI);

    // Ground BATH (8-4) & WC (5-4) + External Foyer Wash Basin
    placeAt(group, createBathroomSuite(7.6, 3.8, 'south', mats), 9.4, 12.7, 0, 0);
    placeAt(group, createBathroomSuite(4.8, 3.8, 'south', mats), 8.0, 17.3, 0, 0);
    placeAt(group, createVanityBasin(mats), 12.0, 18.6, 0, Math.PI);

    // Ground KITCHEN (12-9.3): L-shaped modular kitchen + East-facing Pooja Mandir
    placeAt(group, createModularKitchen(8.8, 6.6, false, mats), 5.8, 20.5, 0, 0);
    placeAt(group, createPoojaMandir(mats), 14.4, 28.0, 0, 0);

    // Ground PARKING (14.9-17.9): SUV car + 2 flanking scooters (sits at parking level -1.3 ft below plinth)
    placeAt(group, createModernCar(mats), 23.0, 29.4, -1.3, 0);
    placeAt(group, createScooter(mats), 18.2, 30.8, -1.3, 0);
    placeAt(group, createScooter(mats), 27.8, 30.8, -1.3, 0);
    placeAt(group, createPlanter(1.0, mats), 17.2, 19.0, 0, 0);
  }

  if (floorId === 'first') {
    // First BED (13.6-11): Headboard on South wall, wardrobe on bottom wall (bz=10.6)
    placeAt(group, createKingBedSuite(mats), 2.8, 5.4, 0, 0);
    placeAt(group, createWardrobe(5.2, mats), 7.6, 10.4, 0, Math.PI);

    // First A-BATH (7-5) attached to BED + separate C-BATH (5-5)
    placeAt(group, createBathroomSuite(7.0, 4.8, 'north', mats), 19.7, 3.0, 0, 0);
    placeAt(group, createBathroomSuite(5.4, 4.8, 'south', mats), 26.5, 3.0, 0, 0);

    // First KIT CUM DIN (12-17.3): 6-seater dining table + L-kitchen + Fridge + Pooja Mandir
    placeAt(group, createDiningSet(mats), 10.6, 15.6, 0, 0);
    placeAt(group, createModularKitchen(8.8, 6.4, true, mats), 5.8, 20.5, 0, 0);
    placeAt(group, createPoojaMandir(mats), 14.4, 28.0, 0, 0);

    // First HALL (12.6-14.9): U-shaped sofas, coffee table, fluted TV unit on central spine wall
    placeAt(group, createSofa(6.4, mats), 23.4, 16.4, 0, 0);
    placeAt(group, createSofa(6.6, mats), 27.6, 22.4, 0, -Math.PI / 2);
    placeAt(group, createSofa(6.2, mats), 23.4, 27.8, 0, Math.PI);
    placeAt(group, createRoundCoffeeTable(1.95, mats), 23.2, 22.4, 0, 0);
    addBox(
      group,
      7.4 * F,
      0.04 * F,
      7.4 * F,
      bpToWorldX(23.2),
      0.025,
      bpToWorldZ(22.4),
      mats.fabricNeutral,
      false,
      true,
    );
    placeAt(group, createTvConsole(5.2, mats), 16.3, 23.4, 0, Math.PI / 2);

    // Wide Gallery planters
    placeAt(group, createPlanter(0.95, mats), 28.2, 36.2, 0, 0);
    placeAt(group, createPlanter(0.85, mats), 17.4, 36.2, 0, 0);
  }

  if (floorId === 'second') {
    // Second M-BED 1 (13.6-13): Headboard on South wall, wardrobe on bottom wall (bz=12.4)
    placeAt(group, createKingBedSuite(mats), 2.8, 6.6, 0, 0);
    placeAt(group, createWardrobe(5.6, mats), 9.0, 12.4, 0, Math.PI);

    // Master Dressing vanity (exact wash basin on West wall per blueprint!)
    placeAt(group, createVanityBasin(mats), 18.4, 1.5, 0, 0);

    // Master A-BATH 1 (8-5) connected via Dressing
    placeAt(group, createBathroomSuite(8.2, 4.8, 'north', mats), 25.2, 3.0, 0, 0);

    // Master A-BATH 2 (9-5) between M-BED 1 & M-BED 2, opening strictly into M-BED 2
    placeAt(group, createBathroomSuite(9.0, 4.8, 'south', mats), 7.2, 16.3, 0, 0);

    // Second M-BED 2 (13.6-12.9): Headboard on South wall, wardrobe on top-left wall below A-BATH 2
    placeAt(group, createKingBedSuite(mats), 2.8, 26.2, 0, 0);
    placeAt(group, createWardrobe(5.4, mats), 5.6, 20.1, 0, 0);

    // Second LOBBY (12.6-8): 5 modern accent armchairs in L-shape + coffee table matching blueprint
    placeAt(group, createLoungeChair(mats), 21.8, 21.2, 0, Math.PI);
    placeAt(group, createLoungeChair(mats), 24.1, 21.2, 0, Math.PI);
    placeAt(group, createLoungeChair(mats), 26.4, 21.2, 0, Math.PI);
    placeAt(group, createLoungeChair(mats), 27.6, 18.8, 0, -Math.PI / 2);
    placeAt(group, createLoungeChair(mats), 27.6, 16.4, 0, -Math.PI / 2);
    addBox(
      group,
      3.8 * F,
      1.25 * F,
      2.0 * F,
      bpToWorldX(23.8),
      0.625 * F,
      bpToWorldZ(17.8),
      mats.quartzCounter,
    );
    addBox(
      group,
      7.2 * F,
      0.04 * F,
      5.4 * F,
      bpToWorldX(24.2),
      0.025,
      bpToWorldZ(18.6),
      mats.fabricNeutral,
      false,
      true,
    );

    // MEDITATION ROOM (6.6-8): Raised warm teak platform, serene backlit arch altar, floor cushions
    const med = new THREE.Group();
    addBox(med, 7.8 * F, 0.22 * F, 6.2 * F, 0, 0.11 * F, 0, mats.woodTeak);
    // Backlit arch altar on North wall (+X)
    addBox(med, 0.2 * F, 6.2 * F, 4.0 * F, 3.6 * F, 3.2 * F, 0, mats.woodFluted);
    addBox(med, 0.08 * F, 6.35 * F, 4.15 * F, 3.72 * F, 3.2 * F, 0, mats.ledWarm, false, false);
    const lotus = new THREE.Mesh(new THREE.TorusGeometry(0.95 * F, 0.07 * F, 12, 32), mats.metalBrass);
    lotus.rotation.y = Math.PI / 2;
    lotus.position.set(3.42 * F, 3.8 * F, 0);
    med.add(lotus);
    // Meditation floor cushions
    [-1.1, 1.1].forEach((cz) => {
      const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.85 * F, 0.9 * F, 0.35 * F, 20), mats.linenWhite);
      cushion.position.set(0.6 * F, 0.4 * F, cz * F);
      med.add(cushion);
    });
    placeAt(group, med, 25.0, 26.3, 0, 0);

    // WIDE SIT OUT (13.3-7.9): 3 designer lounge chairs + rectangular coffee table matching blueprint
    placeAt(group, createLoungeChair(mats), 22.0, 32.0, 0, 0.25);
    placeAt(group, createLoungeChair(mats), 24.8, 32.0, 0, -0.25);
    placeAt(group, createLoungeChair(mats), 27.6, 35.0, 0, -Math.PI / 2);
    addBox(
      group,
      4.0 * F,
      1.25 * F,
      2.1 * F,
      bpToWorldX(23.6),
      0.625 * F,
      bpToWorldZ(35.0),
      mats.woodTeak,
    );
    placeAt(group, createPlanter(0.9, mats), 28.2, 31.4, 0, 0);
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
    // Warm teak overhead louver slats + recessed LED rails
    for (let i = 0; i < 11; i++) {
      const sz = -pd / 2 + (i / 10) * pd;
      addBox(pergola, pw, 0.28 * F, 0.22 * F, 0, ph + 0.08 * F, sz, mats.woodTeak);
    }
    addBox(pergola, 0.08 * F, 0.08 * F, pd - 0.5 * F, -pw / 2 + 0.25 * F, ph - 0.12 * F, 0, mats.ledWarm, false, false);
    addBox(pergola, 0.08 * F, 0.08 * F, pd - 0.5 * F, pw / 2 - 0.25 * F, ph - 0.12 * F, 0, mats.ledWarm, false, false);
    placeAt(group, pergola, 9.2, 14.0, 0, 0);

    // Outdoor Terrace Lounge Sofa & Table under Pergola
    placeAt(group, createSofa(6.8, mats), 9.2, 10.6, 0, 0);
    placeAt(group, createLoungeChair(mats), 6.2, 15.6, 0, Math.PI / 3);
    placeAt(group, createLoungeChair(mats), 12.2, 15.6, 0, -Math.PI / 3);
    placeAt(group, createRoundCoffeeTable(2.1, mats), 9.2, 14.4, 0, 0);

    // Perimeter Terrace Planters
    [
      [4.0, 2.2],
      [4.0, 24.0],
      [4.0, 35.6],
      [27.8, 35.6],
      [27.8, 22.0],
      [14.0, 2.2],
    ].forEach(([px, pz], idx) => {
      placeAt(group, createPlanter(idx % 2 === 0 ? 1.25 : 1.0, mats), px, pz, 0, idx * 0.7);
    });

    // Storage racking inside Terrace Store (12.6-5)
    addBox(group, 8.0 * F, 6.2 * F, 1.5 * F, bpToWorldX(23.2), 3.1 * F, bpToWorldZ(1.6), mats.woodTeak);
  }

  return group;
}
