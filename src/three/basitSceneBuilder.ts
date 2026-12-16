import * as THREE from 'three';

export type Basit3DSceneId = 'banquet' | 'kitchen' | 'harvest';
export type Basit3DFinishId = 'royal_gold' | 'emerald_steel' | 'copper_majlis';
export type Basit3DCameraPresetId = 'overview' | 'detail' | 'top';

export interface ScenePresetTransform {
  position: [number, number, number];
  target: [number, number, number];
}

export interface BuiltBasitScene {
  root: THREE.Group;
  animatedRing: THREE.Object3D | null;
  primaryMaterials: THREE.MeshStandardMaterial[];
  accentMaterials: THREE.MeshStandardMaterial[];
  explodableParts: { object: THREE.Object3D; basePos: THREE.Vector3; offset: THREE.Vector3 }[];
  presets: Record<Basit3DCameraPresetId, ScenePresetTransform>;
  partCount: number;
  dispose: () => void;
}

const FINISH_PALETTES: Record<
  Basit3DFinishId,
  { primaryHex: string; accentHex: string; metalness: number; roughness: number }
> = {
  royal_gold: {
    primaryHex: '#E7B448',
    accentHex: '#6E1463',
    metalness: 0.86,
    roughness: 0.24,
  },
  emerald_steel: {
    primaryHex: '#CBD5E1',
    accentHex: '#3B9C23',
    metalness: 0.88,
    roughness: 0.2,
  },
  copper_majlis: {
    primaryHex: '#D97B48',
    accentHex: '#2C122B',
    metalness: 0.82,
    roughness: 0.28,
  },
};

export function createBrushedMetalTexture(
  maxAnisotropy: number,
  colorSpace: THREE.ColorSpace,
  baseColor: string,
  streakAlpha: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 2) {
      const shade = 200 + Math.floor(Math.sin(y * 0.37) * 28 + Math.cos(y * 0.13) * 18);
      ctx.fillStyle = `rgba(${shade}, ${shade}, ${shade}, ${streakAlpha})`;
      ctx.fillRect(0, y, 256, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.colorSpace = colorSpace;
  return tex;
}

export function createWoodGrainTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#9C6B3B';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 64; i++) {
      const y = i * 4;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(65, 38, 16, 0.22)' : 'rgba(218, 173, 120, 0.15)';
      ctx.fillRect(0, y, 256, 2);
    }
    ctx.strokeStyle = 'rgba(48, 26, 10, 0.35)';
    ctx.lineWidth = 2;
    for (let p = 0; p <= 256; p += 64) {
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(256, p);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createRadialShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
    grad.addColorStop(0, 'rgba(10, 2, 10, 0.65)');
    grad.addColorStop(0.55, 'rgba(16, 3, 16, 0.26)');
    grad.addColorStop(1, 'rgba(16, 3, 16, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRoundedPlinthGeometry(width: number, depth: number, height: number, radius: number): THREE.ExtrudeGeometry {
  const hw = width / 2;
  const hd = depth / 2;
  const r = Math.min(radius, hw * 0.4, hd * 0.4);
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  shape.lineTo(-hw + r, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 3,
    curveSegments: 16,
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

export function applyFinishToBuiltScene(built: BuiltBasitScene, finish: Basit3DFinishId): void {
  const pal = FINISH_PALETTES[finish];
  for (const mat of built.primaryMaterials) {
    mat.color.set(pal.primaryHex);
    mat.metalness = pal.metalness;
    mat.roughness = pal.roughness;
    mat.needsUpdate = true;
  }
  for (const mat of built.accentMaterials) {
    mat.color.set(pal.accentHex);
    mat.needsUpdate = true;
  }
}

export function buildBasitShowcaseModel(
  sceneId: Basit3DSceneId,
  finish: Basit3DFinishId,
  maxAnisotropy: number
): BuiltBasitScene {
  const disposablesGeometry: THREE.BufferGeometry[] = [];
  const disposablesMaterial: THREE.Material[] = [];
  const disposablesTexture: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposablesGeometry.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposablesMaterial.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    disposablesTexture.push(t);
    return t;
  };

  const brushedRoughTex = trackTex(createBrushedMetalTexture(maxAnisotropy, THREE.NoColorSpace, '#808080', 0.28));
  const marbleTex = trackTex(createBrushedMetalTexture(maxAnisotropy, THREE.SRGBColorSpace, '#3B0835', 0.14));
  const shadowTex = trackTex(createRadialShadowTexture());
  const pal = FINISH_PALETTES[finish];

  const primaryMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: pal.primaryHex,
      metalness: pal.metalness,
      roughness: pal.roughness,
      roughnessMap: brushedRoughTex,
    })
  );
  const accentMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: pal.accentHex,
      metalness: 0.35,
      roughness: 0.42,
    })
  );
  const marbleMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: marbleTex,
      roughness: 0.32,
      metalness: 0.18,
    })
  );
  const darkSlateMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#1E081D',
      roughness: 0.55,
      metalness: 0.25,
    })
  );

  const root = new THREE.Group();
  const explodableParts: { object: THREE.Object3D; basePos: THREE.Vector3; offset: THREE.Vector3 }[] = [];
  let animatedRing: THREE.Object3D | null = null;
  let partCount = 0;

  const registerPart = (object: THREE.Object3D, explodeOffset: THREE.Vector3) => {
    object.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    explodableParts.push({
      object,
      basePos: object.position.clone(),
      offset: explodeOffset,
    });
    partCount += 1;
    root.add(object);
  };

  // Contact shadow disc grounded at y = 0.005
  const shadowPlane = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(4.1, 48)),
    trackMat(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      })
    )
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.004;
  root.add(shadowPlane);

  if (sceneId === 'banquet') {
    // 1. Royal marble stepped plinth
    const plinth = new THREE.Mesh(trackGeo(createRoundedPlinthGeometry(4.4, 3.0, 0.26, 0.4)), marbleMat);
    plinth.position.set(0, 0.05, 0);
    registerPart(plinth, new THREE.Vector3(0, -0.4, 0));

    // 2. Gold trim collar around plinth
    const trim = new THREE.Mesh(trackGeo(createRoundedPlinthGeometry(4.56, 3.16, 0.07, 0.44)), primaryMat);
    trim.position.set(0, 0.04, 0);
    registerPart(trim, new THREE.Vector3(0, -0.65, 0));

    // 3. Turned Brass Royal Samovar Urn (LatheGeometry)
    const samovarPoints = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.38, 0.0),
      new THREE.Vector2(0.32, 0.14),
      new THREE.Vector2(0.16, 0.34),
      new THREE.Vector2(0.46, 0.72),
      new THREE.Vector2(0.48, 1.04),
      new THREE.Vector2(0.28, 1.32),
      new THREE.Vector2(0.35, 1.44),
      new THREE.Vector2(0.18, 1.62),
      new THREE.Vector2(0.06, 1.84),
      new THREE.Vector2(0.0, 1.92),
    ];
    const samovar = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(samovarPoints, 40)), primaryMat);
    samovar.position.set(0, 0.34, 0);
    registerPart(samovar, new THREE.Vector3(0, 0.9, 0));

    // 4. Four Satin Cloche Chafing Dishes with top handles
    const clocheOffsets: [number, number][] = [
      [-1.35, -0.58],
      [1.35, -0.58],
      [-1.35, 0.58],
      [1.35, 0.58],
    ];
    const trayGeo = trackGeo(createRoundedPlinthGeometry(0.92, 0.64, 0.08, 0.14));
    const domeGeo = trackGeo(new THREE.SphereGeometry(0.3, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2));
    const knobGeo = trackGeo(new THREE.SphereGeometry(0.055, 16, 12));

    for (const [cx, cz] of clocheOffsets) {
      const station = new THREE.Group();
      const tray = new THREE.Mesh(trayGeo, accentMat);
      const dome = new THREE.Mesh(domeGeo, primaryMat);
      dome.scale.set(1.25, 0.9, 0.88);
      dome.position.y = 0.09;
      const knob = new THREE.Mesh(knobGeo, primaryMat);
      knob.position.y = 0.38;
      station.add(tray, dome, knob);
      station.position.set(cx, 0.35, cz);
      registerPart(station, new THREE.Vector3(cx * 0.45, 0.45, cz * 0.5));
    }

    // 5. Twin Curved Banquet Canopy Arches (TubeGeometry)
    const archCurveA = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.05, 0.32, 0),
      new THREE.Vector3(-1.45, 1.95, 0),
      new THREE.Vector3(0, 2.52, 0),
      new THREE.Vector3(1.45, 1.95, 0),
      new THREE.Vector3(2.05, 0.32, 0),
    ]);
    const archMeshA = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(archCurveA, 48, 0.05, 16, false)), primaryMat);
    registerPart(archMeshA, new THREE.Vector3(0, 1.4, -0.4));

    const archCurveB = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.32, -1.35),
      new THREE.Vector3(0, 1.9, -0.92),
      new THREE.Vector3(0, 2.52, 0),
      new THREE.Vector3(0, 1.9, 0.92),
      new THREE.Vector3(0, 0.32, 1.35),
    ]);
    const archMeshB = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(archCurveB, 48, 0.045, 16, false)), accentMat);
    registerPart(archMeshB, new THREE.Vector3(0, 1.55, 0.4));

    // 6. Floating Halo Crown Ring
    const haloRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.95, 0.032, 16, 64)), primaryMat);
    haloRing.rotation.x = Math.PI / 2;
    haloRing.position.set(0, 2.15, 0);
    animatedRing = haloRing;
    registerPart(haloRing, new THREE.Vector3(0, 1.8, 0));

    applyFinishToBuiltScene(
      { root, animatedRing, primaryMaterials: [primaryMat], accentMaterials: [accentMat], explodableParts, presets: { overview: { position: [5.0, 3.3, 5.2], target: [0, 1.0, 0] }, detail: { position: [2.3, 1.7, 2.6], target: [0, 1.05, 0] }, top: { position: [0.01, 6.2, 0.01], target: [0, 0.5, 0] } }, partCount, dispose: () => {} },
      finish
    );

    return {
      root,
      animatedRing,
      primaryMaterials: [primaryMat],
      accentMaterials: [accentMat],
      explodableParts,
      presets: {
        overview: { position: [5.0, 3.3, 5.2], target: [0, 1.0, 0] },
        detail: { position: [2.3, 1.7, 2.6], target: [0, 1.05, 0] },
        top: { position: [0.01, 6.2, 0.01], target: [0, 0.5, 0] },
      },
      partCount,
      dispose: () => {
        disposablesGeometry.forEach((g) => g.dispose());
        disposablesMaterial.forEach((m) => m.dispose());
        disposablesTexture.forEach((t) => t.dispose());
      },
    };
  }

  if (sceneId === 'kitchen') {
    // 1. Brushed steel industrial base deck
    const deck = new THREE.Mesh(trackGeo(createRoundedPlinthGeometry(4.8, 2.5, 0.85, 0.16)), darkSlateMat);
    deck.position.set(0, 0.04, 0);
    registerPart(deck, new THREE.Vector3(0, -0.35, 0));

    // 2. Top stainless prep counter slab
    const counterSlab = new THREE.Mesh(trackGeo(createRoundedPlinthGeometry(4.94, 2.64, 0.1, 0.16)), primaryMat);
    counterSlab.position.set(0, 0.92, 0);
    registerPart(counterSlab, new THREE.Vector3(0, 0.15, 0));

    // 3. Instanced sealed thermal meal boxes (12 packs arranged along line)
    const boxGeo = trackGeo(createRoundedPlinthGeometry(0.46, 0.34, 0.14, 0.06));
    const mealBoxes = new THREE.InstancedMesh(boxGeo, accentMat, 12);
    const dummy = new THREE.Object3D();
    let idx = 0;
    for (let col = 0; col < 6; col++) {
      for (let row = 0; row < 2; row++) {
        dummy.position.set(-1.65 + col * 0.66, 1.05, -0.45 + row * 0.62);
        dummy.rotation.set(0, (col % 2 === 0 ? 1 : -1) * 0.03, 0);
        dummy.updateMatrix();
        mealBoxes.setMatrixAt(idx++, dummy.matrix);
      }
    }
    mealBoxes.instanceMatrix.needsUpdate = true;
    registerPart(mealBoxes, new THREE.Vector3(0, 0.65, 0.45));

    // 4. Overhead Thermal Gantry & Canopy Hood
    const gantryGroup = new THREE.Group();
    const postGeo = trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 1.35, 16));
    for (const px of [-2.15, 2.15]) {
      for (const pz of [-0.95, 0.95]) {
        const post = new THREE.Mesh(postGeo, primaryMat);
        post.position.set(px, 1.68, pz);
        gantryGroup.add(post);
      }
    }
    const hood = new THREE.Mesh(trackGeo(createRoundedPlinthGeometry(4.65, 2.2, 0.32, 0.14)), primaryMat);
    hood.position.set(0, 2.35, 0);
    const warmLampBar = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(3.9, 0.06, 0.16)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: '#FFE599',
          emissive: '#FFB703',
          emissiveIntensity: 1.4,
          roughness: 0.25,
        })
      )
    );
    warmLampBar.position.set(0, 2.3, 0);
    gantryGroup.add(hood, warmLampBar);
    registerPart(gantryGroup, new THREE.Vector3(0, 1.35, 0));

    // 5. Rotating HACCP Seal Rotor
    const sealRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.42, 0.035, 14, 48)), primaryMat);
    sealRing.position.set(0, 2.95, 0);
    animatedRing = sealRing;
    registerPart(sealRing, new THREE.Vector3(0, 1.85, 0));

    return {
      root,
      animatedRing,
      primaryMaterials: [primaryMat],
      accentMaterials: [accentMat],
      explodableParts,
      presets: {
        overview: { position: [5.4, 3.4, 5.2], target: [0, 1.2, 0] },
        detail: { position: [2.6, 1.85, 2.8], target: [0, 1.15, 0] },
        top: { position: [0.01, 6.4, 0.01], target: [0, 1.0, 0] },
      },
      partCount,
      dispose: () => {
        disposablesGeometry.forEach((g) => g.dispose());
        disposablesMaterial.forEach((m) => m.dispose());
        disposablesTexture.forEach((t) => t.dispose());
      },
    };
  }

  // 'harvest' — Green Nile Harvest Export Hub
  const woodTex = trackTex(createWoodGrainTexture(maxAnisotropy));
  const woodMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: woodTex,
      roughness: 0.68,
      metalness: 0.08,
    })
  );
  const citrusMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#F59E0B',
      roughness: 0.36,
      metalness: 0.05,
    })
  );
  const leafMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#4AA821',
      roughness: 0.42,
      metalness: 0.08,
    })
  );

  // 1. Export Pallet Base
  const pallet = new THREE.Mesh(trackGeo(createRoundedPlinthGeometry(4.2, 3.0, 0.22, 0.12)), woodMat);
  pallet.position.set(0, 0.04, 0);
  registerPart(pallet, new THREE.Vector3(0, -0.45, 0));

  // 2. Twin Wooden Export Crates
  const crateOffsets: [number, number][] = [
    [-1.1, 0],
    [1.1, 0],
  ];
  const crateFloorGeo = trackGeo(new THREE.BoxGeometry(1.7, 0.1, 1.9));
  const crateWallLongGeo = trackGeo(new THREE.BoxGeometry(1.7, 0.72, 0.09));
  const crateWallShortGeo = trackGeo(new THREE.BoxGeometry(0.09, 0.72, 1.72));

  for (const [cx, cz] of crateOffsets) {
    const crate = new THREE.Group();
    const floor = new THREE.Mesh(crateFloorGeo, woodMat);
    floor.position.y = 0.05;
    const front = new THREE.Mesh(crateWallLongGeo, woodMat);
    front.position.set(0, 0.4, 0.9);
    const back = new THREE.Mesh(crateWallLongGeo, woodMat);
    back.position.set(0, 0.4, -0.9);
    const left = new THREE.Mesh(crateWallShortGeo, woodMat);
    left.position.set(-0.8, 0.4, 0);
    const right = new THREE.Mesh(crateWallShortGeo, woodMat);
    right.position.set(0.8, 0.4, 0);
    crate.add(floor, front, back, left, right);
    crate.position.set(cx, 0.28, cz);
    registerPart(crate, new THREE.Vector3(cx * 0.42, 0.35, 0));
  }

  // 3. Instanced Export Citrus Harvest Produce (24 fruits across both crates)
  const fruitGeo = trackGeo(new THREE.SphereGeometry(0.22, 20, 16));
  const fruits = new THREE.InstancedMesh(fruitGeo, citrusMat, 24);
  const fDummy = new THREE.Object3D();
  let fIdx = 0;
  for (const cx of [-1.1, 1.1]) {
    for (let gx = -1; gx <= 1; gx++) {
      for (let gz = -1; gz <= 1; gz++) {
        if (fIdx >= 24) break;
        fDummy.position.set(cx + gx * 0.44, 0.56 + ((gx + gz) & 1) * 0.22, gz * 0.48);
        fDummy.scale.set(1, 0.92, 1);
        fDummy.updateMatrix();
        fruits.setMatrixAt(fIdx++, fDummy.matrix);
      }
    }
  }
  while (fIdx < 24) {
    fDummy.position.set((fIdx % 2 === 0 ? -1.1 : 1.1) + ((fIdx % 3) - 1) * 0.35, 0.88, ((fIdx % 4) - 1.5) * 0.22);
    fDummy.scale.set(0.95, 0.9, 0.95);
    fDummy.updateMatrix();
    fruits.setMatrixAt(fIdx++, fDummy.matrix);
  }
  fruits.instanceMatrix.needsUpdate = true;
  registerPart(fruits, new THREE.Vector3(0, 0.85, 0));

  // 4. Central QA Export Pedestal & Globe Assembly (LatheGeometry + Sphere + Meridian Rings)
  const standPoints = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.42, 0),
    new THREE.Vector2(0.26, 0.2),
    new THREE.Vector2(0.14, 0.72),
    new THREE.Vector2(0.28, 0.9),
    new THREE.Vector2(0, 0.94),
  ];
  const stand = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(standPoints, 32)), primaryMat);
  stand.position.set(0, 0.28, 0);
  registerPart(stand, new THREE.Vector3(0, 0.9, -0.4));

  const globeGroup = new THREE.Group();
  const globeSphere = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.54, 32, 24)), leafMat);
  const meridianA = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.68, 0.032, 14, 56)), primaryMat);
  const meridianB = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.75, 0.024, 14, 56)), accentMat);
  meridianB.rotation.y = Math.PI / 2;
  meridianB.rotation.x = Math.PI / 6;
  globeGroup.add(globeSphere, meridianA, meridianB);
  globeGroup.position.set(0, 1.82, 0);
  animatedRing = globeGroup;
  registerPart(globeGroup, new THREE.Vector3(0, 1.65, 0));

  return {
    root,
    animatedRing,
    primaryMaterials: [primaryMat],
    accentMaterials: [accentMat, leafMat],
    explodableParts,
    presets: {
      overview: { position: [5.2, 3.4, 5.2], target: [0, 1.05, 0] },
      detail: { position: [2.4, 1.95, 2.7], target: [0, 1.3, 0] },
      top: { position: [0.01, 6.2, 0.01], target: [0, 0.7, 0] },
    },
    partCount,
    dispose: () => {
      disposablesGeometry.forEach((g) => g.dispose());
      disposablesMaterial.forEach((m) => m.dispose());
      disposablesTexture.forEach((t) => t.dispose());
    },
  };
}
