// Live arena for the hero. Four original fighters, built from primitives,
// roam a ring and trade signature abilities. Every ability glows in the
// single site accent so the scene matches the rest of the page.
import * as THREE from 'three';

const ACCENT = 0xff4a2e;
const R = 8.6; // arena radius

export const ROSTER = [
  { key: 'kaien', name: 'Fumiriya', ability: 'Crescent Cleave', model: '/assets/fighters/sakurada-fumiriya.vrm', credit: 'Sakurada Fumiriya' },
  { key: 'null', name: 'Shibu', ability: 'Breaker', model: '/assets/fighters/darkness-shibu.vrm', credit: 'Darkness Shibu' },
  { key: 'raiju', name: 'Shino', ability: 'Flash Step', model: '/assets/fighters/sendagaya-shino.vrm', credit: 'Sendagaya Shino' }
];

// Ready-made characters: CC0 sample avatars from pixiv's VRoid project.
// They load through three-vrm; if that fails the primitive fighters stand in.
async function loadModels() {
  const out = {};
  let GLTFLoader, VRMLoaderPlugin, VRMUtils;
  try {
    ({ GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js'));
    ({ VRMLoaderPlugin, VRMUtils } = await import('@pixiv/three-vrm'));
  } catch (err) {
    console.warn('VRM loader unavailable', err);
    return { models: out, error: err };
  }
  const loader = new GLTFLoader();
  loader.register(parser => new VRMLoaderPlugin(parser));
  await Promise.all(ROSTER.map(async r => {
    try {
      const gltf = await loader.loadAsync(r.model);
      const vrm = gltf.userData.vrm;
      VRMUtils.removeUnnecessaryVertices(gltf.scene);
      VRMUtils.combineSkeletons ? VRMUtils.combineSkeletons(gltf.scene) : VRMUtils.removeUnnecessaryJoints?.(gltf.scene);
      VRMUtils.rotateVRM0(vrm);
      vrm.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
      out[r.key] = vrm;
    } catch (err) {
      console.warn('Model failed', r.model, err);
    }
  }));
  return { models: out, VRMUtils };
}
export const arenaDebug = { loaded: 0 };

const rand = (a, b) => a + Math.random() * (b - a);
const damp = (current, target, lambda, dt) => current + (target - current) * (1 - Math.exp(-lambda * dt));

function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.25, 'rgba(255,255,255,0.55)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export async function mountArena(canvas, { onAbility = () => {}, reducedMotion = false } = {}) {
  const { models } = await loadModels();
  arenaDebug.loaded = Object.keys(models).length;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x121212);
  scene.fog = new THREE.Fog(0x121212, 24, 46);

  const camera = new THREE.PerspectiveCamera(34, 2, 0.1, 100);
  const target = new THREE.Vector3(0, 1.1, 0);

  // Lights
  scene.add(new THREE.HemisphereLight(0xf4f4f4, 0x1a1a1a, 0.75));
  const sun = new THREE.DirectionalLight(0xffffff, 1.9);
  sun.position.set(7, 14, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 40 });
  sun.shadow.bias = -0.0008;
  scene.add(sun);
  const flare = new THREE.PointLight(ACCENT, 0, 9, 2);
  scene.add(flare);

  // Floor
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(R + 6, 72),
    new THREE.MeshStandardMaterial({ color: 0x161616, roughness: 1, metalness: 0 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  const lineMat = new THREE.MeshBasicMaterial({ color: 0x2e2e2e });
  [[R, R + 0.05], [R * 0.55, R * 0.55 + 0.03], [R + 1.4, R + 1.42]].forEach(([a, b]) => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(a, b, 96), lineMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.01;
    scene.add(ring);
  });
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const tick = new THREE.Mesh(new THREE.PlaneGeometry(0.04, i % 4 === 0 ? 0.6 : 0.28), lineMat);
    tick.rotation.x = -Math.PI / 2;
    tick.rotation.z = -a;
    tick.position.set(Math.sin(a) * (R + 0.6), 0.011, Math.cos(a) * (R + 0.6));
    scene.add(tick);
  }

  const glowTex = glowTexture();
  const glowMat = () => new THREE.SpriteMaterial({ map: glowTex, color: ACCENT, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
  const accentBasic = () => new THREE.MeshBasicMaterial({ color: ACCENT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });

  // Particle pool: sparks fade by colour under additive blending.
  const MAXP = 900;
  const pPos = new Float32Array(MAXP * 3);
  const pCol = new Float32Array(MAXP * 3);
  const pVel = new Float32Array(MAXP * 3);
  const pLife = new Float32Array(MAXP);
  const pMax = new Float32Array(MAXP).fill(1);
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
  const points = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 0.13, vertexColors: true, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  points.frustumCulled = false;
  scene.add(points);
  const accentColor = new THREE.Color(ACCENT);
  let pCursor = 0;
  function burst(pos, n = 24, speed = 5, up = 2, life = 0.6) {
    for (let k = 0; k < n; k++) {
      const i = pCursor;
      pCursor = (pCursor + 1) % MAXP;
      pPos.set([pos.x, pos.y, pos.z], i * 3);
      const a = Math.random() * Math.PI * 2;
      const e = rand(-0.4, 1);
      const s = rand(0.3, 1) * speed;
      pVel.set([Math.cos(a) * s * Math.cos(e), Math.abs(Math.sin(e)) * s + rand(0, up), Math.sin(a) * s * Math.cos(e)], i * 3);
      pLife[i] = pMax[i] = rand(0.6, 1) * life;
    }
  }
  function updateParticles(dt) {
    for (let i = 0; i < MAXP; i++) {
      if (pLife[i] <= 0) { pCol[i * 3] = pCol[i * 3 + 1] = pCol[i * 3 + 2] = 0; continue; }
      pLife[i] -= dt;
      pVel[i * 3 + 1] -= 9 * dt;
      pPos[i * 3] += pVel[i * 3] * dt;
      pPos[i * 3 + 1] = Math.max(0.03, pPos[i * 3 + 1] + pVel[i * 3 + 1] * dt);
      pPos[i * 3 + 2] += pVel[i * 3 + 2] * dt;
      const f = Math.max(0, pLife[i] / pMax[i]);
      pCol[i * 3] = accentColor.r * f;
      pCol[i * 3 + 1] = accentColor.g * f;
      pCol[i * 3 + 2] = accentColor.b * f;
    }
    pGeo.attributes.position.needsUpdate = true;
    pGeo.attributes.color.needsUpdate = true;
  }

  // Shards for Null's parry.
  const shardGeo = new THREE.TetrahedronGeometry(0.13);
  const shards = Array.from({ length: 30 }, () => {
    const m = new THREE.Mesh(shardGeo, accentBasic());
    m.visible = false;
    m.userData = { v: new THREE.Vector3(), spin: new THREE.Vector3(), life: 0 };
    scene.add(m);
    return m;
  });
  let shardCursor = 0;
  function shatter(pos, n = 12) {
    for (let k = 0; k < n; k++) {
      const m = shards[shardCursor];
      shardCursor = (shardCursor + 1) % shards.length;
      m.visible = true;
      m.position.copy(pos);
      m.userData.v.set(rand(-5, 5), rand(1, 5), rand(-5, 5));
      m.userData.spin.set(rand(-12, 12), rand(-12, 12), rand(-12, 12));
      m.userData.life = rand(0.5, 0.9);
      m.material.opacity = 1;
    }
  }
  function updateShards(dt) {
    for (const m of shards) {
      if (!m.visible) continue;
      const u = m.userData;
      u.life -= dt;
      if (u.life <= 0) { m.visible = false; continue; }
      u.v.y -= 10 * dt;
      m.position.addScaledVector(u.v, dt);
      if (m.position.y < 0.08) { m.position.y = 0.08; u.v.y *= -0.35; u.v.x *= 0.7; u.v.z *= 0.7; }
      m.rotation.x += u.spin.x * dt; m.rotation.y += u.spin.y * dt; m.rotation.z += u.spin.z * dt;
      m.material.opacity = Math.min(1, u.life * 2);
    }
  }

  let shake = 0;
  function flash(pos, power = 6) {
    flare.position.set(pos.x, Math.max(1, pos.y), pos.z);
    flare.intensity = Math.max(flare.intensity, power);
  }

  // ---------- Fighters ----------
  const fighters = [];

  function mat(color, opts = {}) {
    return new THREE.MeshStandardMaterial({ color, roughness: 0.72, metalness: 0.05, flatShading: true, ...opts });
  }

  function part(geo, material, parent, x = 0, y = 0, z = 0) {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x, y, z);
    m.castShadow = true;
    parent.add(m);
    return m;
  }

  function buildBody(o) {
    const root = new THREE.Group();
    const hips = new THREE.Group();
    hips.position.y = o.legLen;
    root.add(hips);
    const chest = new THREE.Group();
    hips.add(chest);
    const [tw, th, td] = o.torso;
    if (o.torsoShape === 'sphere') {
      const t = part(new THREE.IcosahedronGeometry(1, 1), o.cloth, chest, 0, th * 0.5, 0);
      t.scale.set(tw / 2, th / 2, td / 2);
    } else {
      part(new THREE.BoxGeometry(tw, th, td), o.cloth, chest, 0, th / 2, 0);
    }
    const head = new THREE.Group();
    head.position.y = th + o.headR * 0.95;
    chest.add(head);
    if (o.headShape === 'box') part(new THREE.BoxGeometry(o.headR * 1.7, o.headR * 1.8, o.headR * 1.8), o.dark, head);
    else part(new THREE.IcosahedronGeometry(o.headR, 1), o.skin, head);
    const legs = [-1, 1].map(side => {
      const pivot = new THREE.Group();
      pivot.position.x = side * o.hipW;
      hips.add(pivot);
      part(new THREE.BoxGeometry(o.limb * 1.1, o.legLen, o.limb * 1.1), o.dark, pivot, 0, -o.legLen / 2, 0);
      return pivot;
    });
    const arms = [-1, 1].map(side => {
      const pivot = new THREE.Group();
      pivot.position.set(side * (tw / 2 + o.limb * 0.6), th * 0.9, 0);
      chest.add(pivot);
      part(new THREE.BoxGeometry(o.limb, o.armLen, o.limb), o.armMat || o.cloth, pivot, 0, -o.armLen / 2, 0);
      const hand = new THREE.Group();
      hand.position.y = -o.armLen;
      pivot.add(hand);
      return { pivot, hand };
    });
    return { root, hips, chest, head, legL: legs[0], legR: legs[1], armL: arms[0].pivot, armR: arms[1].pivot, handL: arms[0].hand, handR: arms[1].hand };
  }

  function eyes(head, r, z) {
    const m = new THREE.MeshBasicMaterial({ color: ACCENT });
    [-1, 1].forEach(s => {
      const e = new THREE.Mesh(new THREE.BoxGeometry(r * 0.32, r * 0.12, 0.02), m);
      e.position.set(s * r * 0.36, r * 0.08, z);
      e.rotation.z = s * -0.18;
      head.add(e);
    });
  }

  const builders = {
    kaien() {
      const cloth = mat(0xe4e4e4), dark = mat(0x262626), skin = mat(0x3a3a3a);
      const b = buildBody({ torso: [0.5, 0.72, 0.3], legLen: 0.82, armLen: 0.68, limb: 0.13, headR: 0.21, hipW: 0.13, cloth, dark, skin });
      // Half mask over the right side of the face.
      const mask = part(new THREE.BoxGeometry(0.2, 0.3, 0.08), mat(0xf5f5f5), b.head, 0.08, -0.01, 0.17);
      mask.rotation.y = 0.35;
      eyes(b.head, 0.21, 0.205);
      // High tail of hair.
      const tail = part(new THREE.ConeGeometry(0.09, 0.55, 5), dark, b.head, 0, 0.12, -0.2);
      tail.rotation.x = -2.3;
      // Scarf ends.
      const scarf = part(new THREE.BoxGeometry(0.18, 0.5, 0.03), dark, b.chest, 0.12, 0.55, -0.2);
      scarf.rotation.x = 0.5;
      // Katana: blade continues from the hand, angled forward.
      const sword = new THREE.Group();
      sword.rotation.x = -1.25;
      b.handR.add(sword);
      part(new THREE.BoxGeometry(0.05, 0.22, 0.06), dark, sword, 0, -0.08, 0);
      part(new THREE.BoxGeometry(0.16, 0.03, 0.1), dark, sword, 0, -0.2, 0);
      part(new THREE.BoxGeometry(0.03, 1.05, 0.07), mat(0xd0d0d0, { metalness: 0.6, roughness: 0.3 }), sword, 0, -0.74, 0);
      return { ...b, materials: [cloth, dark, skin] };
    },
    null() {
      const cloth = mat(0x4b4b50), dark = mat(0x202022), skin = mat(0x2c2c2e);
      const b = buildBody({ torso: [0.92, 0.9, 0.55], legLen: 0.86, armLen: 0.78, limb: 0.22, headR: 0.2, hipW: 0.22, headShape: 'box', cloth, dark, skin });
      [-1, 1].forEach(s => {
        const p = part(new THREE.BoxGeometry(0.42, 0.22, 0.5), cloth, b.chest, s * 0.55, 0.88, 0);
        p.rotation.z = s * -0.25;
      });
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.04, 0.02), new THREE.MeshBasicMaterial({ color: ACCENT }));
      visor.position.set(0, 0.04, 0.185);
      b.head.add(visor);
      part(new THREE.BoxGeometry(0.5, 0.12, 0.6), dark, b.chest, 0, 0.02, 0); // belt
      const blade = new THREE.Group();
      blade.rotation.x = -1.35;
      b.handR.add(blade);
      part(new THREE.BoxGeometry(0.09, 0.35, 0.09), dark, blade, 0, -0.12, 0);
      part(new THREE.BoxGeometry(0.42, 0.06, 0.14), dark, blade, 0, -0.3, 0);
      part(new THREE.BoxGeometry(0.34, 1.75, 0.09), mat(0x18181a, { roughness: 0.45 }), blade, 0, -1.2, 0);
      return { ...b, materials: [cloth, dark, skin] };
    },
    raiju() {
      const cloth = mat(0xb3b3b3), dark = mat(0x2a2a2a), skin = mat(0x8c8c8c);
      const b = buildBody({ torso: [0.42, 0.6, 0.26], legLen: 0.74, armLen: 0.6, limb: 0.11, headR: 0.2, hipW: 0.11, cloth, dark, skin, armMat: dark });
      eyes(b.head, 0.2, 0.19);
      for (let i = 0; i < 6; i++) {
        const spike = part(new THREE.ConeGeometry(0.07, 0.38, 4), dark, b.head, Math.sin(i * 1.1) * 0.12, 0.12 + (i % 2) * 0.05, -0.08);
        spike.rotation.set(-1.9 + (i % 3) * 0.3, 0, (i - 2.5) * 0.35);
      }
      // Long trailing scarf.
      const scarf = part(new THREE.BoxGeometry(0.1, 0.75, 0.03), mat(0xe8e8e8), b.chest, -0.08, 0.5, -0.24);
      scarf.rotation.x = 1.05;
      [b.handL, b.handR].forEach(h => part(new THREE.BoxGeometry(0.13, 0.16, 0.13), dark, h, 0, -0.04, 0));
      return { ...b, materials: [cloth, dark, skin] };
    },
    gravo() {
      const cloth = mat(0x6f6f6f), dark = mat(0x2a2a2a), skin = mat(0xcbcbcb);
      const b = buildBody({ torso: [0.9, 0.86, 0.66], legLen: 0.6, armLen: 0.66, limb: 0.18, headR: 0.22, hipW: 0.17, torsoShape: 'sphere', cloth, dark, skin, armMat: skin });
      eyes(b.head, 0.22, 0.205);
      const robe = part(new THREE.CylinderGeometry(0.36, 0.55, 0.55, 8, 1, true), cloth, b.hips, 0, -0.18, 0);
      robe.material = cloth;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        part(new THREE.IcosahedronGeometry(0.055, 0), dark, b.chest, Math.sin(a) * 0.3, 0.86 + Math.cos(a) * 0.04, Math.cos(a) * 0.26 + 0.03);
      }
      return { ...b, materials: [cloth, dark, skin] };
    }
  };

  function weaponFor(key) {
    const g = new THREE.Group();
    const dark = mat(0x1c1c1c);
    if (key === 'kaien') {
      part(new THREE.BoxGeometry(0.06, 0.06, 0.24), dark, g, 0, 0, 0.08);
      part(new THREE.BoxGeometry(0.12, 0.03, 0.03), dark, g, 0, 0, 0.21);
      part(new THREE.BoxGeometry(0.03, 0.07, 1.0), mat(0xd6d6d6, { metalness: 0.6, roughness: 0.3 }), g, 0, 0, 0.72);
    } else if (key === 'null') {
      part(new THREE.BoxGeometry(0.08, 0.08, 0.32), dark, g, 0, 0, 0.1);
      part(new THREE.BoxGeometry(0.4, 0.06, 0.06), dark, g, 0, 0, 0.28);
      part(new THREE.BoxGeometry(0.3, 0.07, 1.6), mat(0x141416, { roughness: 0.45 }), g, 0, 0, 1.1);
    } else return null;
    return g;
  }

  function vrmBody(vrm, key) {
    const root = new THREE.Group();
    const holder = new THREE.Group();
    holder.scale.setScalar(1.22);
    holder.add(vrm.scene);
    root.add(holder);
    const v0 = vrm.meta?.metaVersion === '0';
    const sx = v0 ? -1 : 1; // VRM 0.x normalized bones live in a frame turned 180 degrees
    const n = name => vrm.humanoid.getNormalizedBoneNode(name);
    const bones = {};
    ['hips', 'spine', 'chest', 'neck', 'head', 'leftUpperArm', 'rightUpperArm', 'leftLowerArm', 'rightLowerArm',
      'leftUpperLeg', 'rightUpperLeg', 'leftLowerLeg', 'rightLowerLeg', 'rightHand'].forEach(b => { bones[b] = n(b); });
    const weapon = weaponFor(key);
    if (weapon && bones.rightHand) {
      const wrap = new THREE.Group();
      if (v0) wrap.rotation.y = Math.PI;
      wrap.add(weapon);
      bones.rightHand.add(wrap);
    }
    const set = (b, x, y, z) => { if (bones[b]) bones[b].rotation.set(x * sx, y, z * sx); };
    return {
      root, vrm, materials: [],
      pose(P, hop) {
        set('rightUpperArm', P.armR, 0, 1.15);
        set('leftUpperArm', P.armL, 0, -1.15);
        set('rightLowerArm', 0, 0.35 + P.bend, 0);
        set('leftLowerArm', 0, -0.35 - P.bend * 0.5, 0);
        set('leftUpperLeg', P.legs, 0, 0);
        set('rightUpperLeg', -P.legs, 0, 0);
        set('leftLowerLeg', 0.12 + Math.max(0, -P.legs) * 1.1, 0, 0);
        set('rightLowerLeg', 0.12 + Math.max(0, P.legs) * 1.1, 0, 0);
        set('spine', P.lean * 0.6, 0, 0);
        set('chest', P.lean * 0.4, 0, 0);
        holder.position.y = hop;
      },
      update(dt) { vrm.update(dt); },
      resetSprings() { vrm.springBoneManager?.reset?.(); }
    };
  }

  const specs = {
    kaien: { speed: 3.4, range: 6.5, cool: [2.0, 3.0], castTime: 0.55 },
    null: { speed: 2.4, range: 2.8, cool: [3.8, 5.2], castTime: 0.95 },
    raiju: { speed: 4.2, range: 7.5, cool: [2.8, 3.8], castTime: 0.55 },
    gravo: { speed: 2.0, range: 7.5, cool: [5.0, 6.5], castTime: 1.9 }
  };

  ROSTER.forEach((r, index) => {
    const body = models[r.key] ? vrmBody(models[r.key], r.key) : builders[r.key]();
    const a = (index / ROSTER.length) * Math.PI * 2 + 0.4;
    body.root.position.set(Math.sin(a) * R * 0.6, 0, Math.cos(a) * R * 0.6);
    scene.add(body.root);
    fighters.push({
      ...r, index, body, spec: specs[r.key],
      vel: new THREE.Vector3(), yaw: a + Math.PI, phase: Math.random() * 6,
      state: 'move', t: 0, cool: rand(0.8, 2.5) + index * 0.6, target: null, retarget: 0,
      strafe: Math.random() < 0.5 ? 1 : -1, flash: 0, fired: false, lift: 0,
      pose: { armR: 0, armL: 0, lean: 0, legs: 0, bend: 0 }
    });
  });

  const tmp = new THREE.Vector3();
  const tmp2 = new THREE.Vector3();
  const pos = f => f.body.root.position;
  const flatDist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  function dirTo(from, to, out = new THREE.Vector3()) {
    out.set(to.x - from.x, 0, to.z - from.z);
    const l = out.length() || 1;
    return out.multiplyScalar(1 / l);
  }

  function hit(f, dir, kb = 5, at = null) {
    f.vel.addScaledVector(dir, kb);
    f.state = 'stagger';
    f.t = 0.42;
    f.flash = 1;
    f.fired = false;
    const p = at || tmp2.copy(pos(f)).setY(1.1);
    burst(p, 26, 5, 1.5);
    flash(p, 7);
    shake = Math.min(0.5, shake + kb * 0.035);
  }

  // ---------- Effects ----------
  const effects = [];

  function crescentGeometry(r = 1.05, arc = Math.PI * 0.8, w = 0.34, n = 26) {
    const verts = [];
    const idx = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const t = -arc / 2 + u * arc;
      const width = w * Math.sin(u * Math.PI);
      verts.push(Math.sin(t) * r, 0, Math.cos(t) * r, Math.sin(t) * (r - width), 0, Math.cos(t) * (r - width));
      if (i < n) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    g.setIndex(idx);
    return g;
  }
  const crescentGeo = crescentGeometry();

  function crescent(owner) {
    const dir = dirTo(pos(owner), pos(owner.target));
    const group = new THREE.Group();
    group.rotation.order = 'YXZ';
    group.rotation.y = Math.atan2(dir.x, dir.z);
    group.rotation.z = rand(-0.6, 0.6);
    group.position.copy(pos(owner)).addScaledVector(dir, 0.4).setY(1.15);
    const mesh = new THREE.Mesh(crescentGeo, accentBasic());
    mesh.position.z = -0.6;
    group.add(mesh);
    const glow = new THREE.Sprite(glowMat());
    glow.scale.setScalar(1.6);
    group.add(glow);
    scene.add(group);
    let life = 1.2;
    let checkedParry = false;
    effects.push({
      update(dt) {
        life -= dt;
        group.position.addScaledVector(dir, 13 * dt);
        group.scale.setScalar(1 + (1.2 - life) * 0.5);
        mesh.material.opacity = Math.min(1, life * 3);
        if (Math.random() < 0.6) burst(group.position, 1, 1, 0.5, 0.3);
        for (const f of fighters) {
          if (f === owner) continue;
          const d = flatDist(group.position, pos(f));
          if (f.key === 'null' && !checkedParry && d < 2.6 && (f.state === 'move' || f.state === 'recover')) {
            checkedParry = true;
            if (Math.random() < 0.7) {
              f.state = 'parry'; f.t = 0.32; f.yaw = Math.atan2(group.position.x - pos(f).x, group.position.z - pos(f).z);
              shatter(group.position, 14);
              burst(group.position, 30, 6, 2);
              flash(group.position, 8);
              onAbility(f.index, 'Shatter');
              return false;
            }
          }
          if (d < 0.95) { hit(f, dir, 5.5, group.position); return false; }
        }
        return life > 0 && Math.hypot(group.position.x, group.position.z) < R + 4;
      },
      dispose() { scene.remove(group); mesh.material.dispose(); glow.material.dispose(); }
    });
  }

  const ringGeo = new THREE.RingGeometry(0.85, 1, 64);
  function shockwave(owner) {
    const center = tmp.copy(pos(owner)).addScaledVector(dirTo(pos(owner), pos(owner.target)), 1.3).clone();
    center.y = 0.03;
    const ring = new THREE.Mesh(ringGeo, accentBasic());
    ring.rotation.x = -Math.PI / 2;
    ring.position.copy(center);
    scene.add(ring);
    burst(center.clone().setY(0.2), 60, 7, 2, 0.8);
    flash(center, 10);
    shake = Math.min(0.6, shake + 0.4);
    const struck = new Set();
    let t = 0;
    effects.push({
      update(dt) {
        t += dt;
        const radius = 1 + t * 9;
        ring.scale.setScalar(radius);
        ring.material.opacity = Math.max(0, 1 - t / 0.75);
        for (const f of fighters) {
          if (f === owner || struck.has(f)) continue;
          const d = flatDist(center, pos(f));
          if (d < radius + 0.3 && d > radius - 1.2) { struck.add(f); hit(f, dirTo(center, pos(f)), 7); f.lift = 0.6; }
        }
        return t < 0.75;
      },
      dispose() { scene.remove(ring); ring.material.dispose(); }
    });
  }

  const lightningMat = new THREE.LineBasicMaterial({ color: ACCENT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  function lightning(from, to) {
    const lines = [0, 1, 2].map(() => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(16 * 3), 3));
      const l = new THREE.Line(g, lightningMat.clone());
      scene.add(l);
      return l;
    });
    const a = from.clone().setY(1);
    const b = to.clone().setY(1);
    const ghost = new THREE.Sprite(glowMat());
    ghost.position.copy(a);
    ghost.scale.set(1.4, 2.6, 1);
    scene.add(ghost);
    let life = 0.4;
    const jag = () => lines.forEach((l, k) => {
      const arr = l.geometry.attributes.position.array;
      for (let i = 0; i < 16; i++) {
        const u = i / 15;
        const off = Math.sin(u * Math.PI) * (0.5 + k * 0.2);
        arr[i * 3] = a.x + (b.x - a.x) * u + rand(-off, off);
        arr[i * 3 + 1] = a.y + (b.y - a.y) * u + rand(-off, off) * 0.8;
        arr[i * 3 + 2] = a.z + (b.z - a.z) * u + rand(-off, off);
      }
      l.geometry.attributes.position.needsUpdate = true;
    });
    jag();
    burst(a, 18, 3, 1);
    effects.push({
      update(dt) {
        life -= dt;
        if (Math.random() < 0.7) jag();
        lines.forEach(l => { l.material.opacity = Math.max(0, life / 0.4); });
        ghost.material.opacity = Math.max(0, life / 0.4);
        return life > 0;
      },
      dispose() { lines.forEach(l => { scene.remove(l); l.geometry.dispose(); l.material.dispose(); }); scene.remove(ghost); ghost.material.dispose(); }
    });
  }

  const rockGeo = new THREE.IcosahedronGeometry(0.3, 0);
  const rockMat = mat(0x3d3d3d);
  function orbitFall(owner) {
    const rocks = [0, 1, 2].map(i => {
      const m = new THREE.Mesh(rockGeo, rockMat);
      m.castShadow = true;
      const g = new THREE.Sprite(glowMat());
      g.scale.setScalar(1.1);
      m.add(g);
      scene.add(m);
      return { m, g, a: (i / 3) * Math.PI * 2, state: 'orbit', t: 0, from: new THREE.Vector3(), to: new THREE.Vector3(), delay: i * 0.16 };
    });
    let t = 0;
    effects.push({
      update(dt) {
        t += dt;
        let alive = false;
        for (const r of rocks) {
          if (r.state === 'done') continue;
          alive = true;
          r.m.rotation.x += dt * 3; r.m.rotation.y += dt * 2;
          if (r.state === 'orbit') {
            r.a += dt * 5.5;
            const rise = Math.min(1, t / 0.9);
            r.m.position.set(pos(owner).x + Math.sin(r.a) * 1.4, 0.6 + rise * 1.9, pos(owner).z + Math.cos(r.a) * 1.4);
            if (t > 1.1 + r.delay && owner.target) {
              r.state = 'fly'; r.t = 0;
              r.from.copy(r.m.position);
              r.to.copy(pos(owner.target)).add(tmp.set(rand(-0.4, 0.4), 0, rand(-0.4, 0.4))).setY(0.3);
              onAbility(owner.index);
            }
          } else {
            r.t += dt / 0.45;
            const u = Math.min(1, r.t);
            r.m.position.lerpVectors(r.from, r.to, u);
            r.m.position.y += Math.sin(u * Math.PI) * 2;
            if (u >= 1) {
              r.state = 'done';
              scene.remove(r.m);
              burst(r.to.clone().setY(0.25), 30, 5, 2);
              flash(r.to, 7);
              shake = Math.min(0.5, shake + 0.15);
              for (const f of fighters) if (f !== owner && flatDist(r.to, pos(f)) < 1.35) hit(f, dirTo(r.to, pos(f)), 4.5);
            }
          }
        }
        return alive;
      },
      dispose() { rocks.forEach(r => { scene.remove(r.m); r.g.material.dispose(); }); }
    });
  }

  function cast(f) {
    f.state = 'cast'; f.t = 0; f.fired = false;
    f.cool = rand(...f.spec.cool);
    if (f.key === 'gravo') orbitFall(f);
    onAbility(f.index);
  }

  function fire(f) {
    if (!f.target) return;
    if (f.key === 'kaien') crescent(f);
    if (f.key === 'null') shockwave(f);
    if (f.key === 'raiju') {
      const from = pos(f).clone();
      const tp = pos(f.target);
      const d = dirTo(from, tp);
      const dest = tmp.copy(tp).addScaledVector(d, 1.05);
      const len = Math.hypot(dest.x, dest.z);
      if (len > R - 0.4) dest.multiplyScalar((R - 0.4) / len);
      pos(f).set(dest.x, 0, dest.z);
      lightning(from, pos(f));
      f.body.resetSprings?.();
      f.yaw = Math.atan2(tp.x - pos(f).x, tp.z - pos(f).z);
    }
  }

  function updateFighter(f, dt) {
    const p = pos(f);
    f.flash = Math.max(0, f.flash - dt * 4);
    f.body.materials.forEach(m => { m.emissive.setScalar(f.flash * 0.9); });

    f.retarget -= dt;
    if (!f.target || f.retarget <= 0) {
      const others = fighters.filter(o => o !== f);
      f.target = others[Math.floor(Math.random() * others.length)];
      f.retarget = rand(4, 7);
      if (Math.random() < 0.4) f.strafe *= -1;
    }
    const tp = pos(f.target);
    const dist = flatDist(p, tp);
    const toward = dirTo(p, tp);

    let desired = new THREE.Vector3();
    let moving = 0;
    if (f.state === 'move' || f.state === 'recover') {
      const radial = THREE.MathUtils.clamp((dist - f.spec.range) * 0.8, -1, 1);
      desired.addScaledVector(toward, radial);
      desired.add(tmp.set(-toward.z, 0, toward.x).multiplyScalar(f.strafe * 0.7));
      // Keep inside the ring.
      const len = Math.hypot(p.x, p.z);
      if (len > R - 1.2) desired.add(tmp.set(-p.x / len, 0, -p.z / len).multiplyScalar((len - (R - 1.2)) * 1.5));
      // Separation.
      for (const o of fighters) {
        if (o === f) continue;
        const d = flatDist(p, pos(o));
        if (d < 1.4 && d > 0.001) desired.add(tmp.set(p.x - pos(o).x, 0, p.z - pos(o).z).multiplyScalar((1.4 - d) / d));
      }
      if (desired.lengthSq() > 1) desired.normalize();
      desired.multiplyScalar(f.spec.speed * (f.state === 'recover' ? 0.5 : 1));
      f.vel.x = damp(f.vel.x, desired.x, 5, dt);
      f.vel.z = damp(f.vel.z, desired.z, 5, dt);
      moving = Math.min(1, Math.hypot(f.vel.x, f.vel.z) / f.spec.speed);
      f.yaw = Math.atan2(toward.x, toward.z);

      f.cool -= dt;
      if (f.state === 'recover') { f.t -= dt; if (f.t <= 0) f.state = 'move'; }
      if (f.state === 'move' && f.cool <= 0 && dist < f.spec.range * 1.35 && dist > f.spec.range * 0.35) cast(f);
    } else if (f.state === 'cast') {
      f.t += dt;
      f.vel.multiplyScalar(Math.exp(-8 * dt));
      f.yaw = Math.atan2(toward.x, toward.z);
      const fireAt = { kaien: 0.3, null: 0.55, raiju: 0.12, gravo: 99 }[f.key];
      if (!f.fired && f.t >= fireAt) { f.fired = true; fire(f); }
      if (f.key === 'raiju' && f.fired && !f.struck && f.t >= 0.26) {
        f.struck = true;
        if (flatDist(pos(f), pos(f.target)) < 1.8) hit(f.target, dirTo(pos(f), pos(f.target)), 5.5);
      }
      if (f.t >= f.spec.castTime) { f.state = 'recover'; f.t = 0.4; f.struck = false; }
    } else if (f.state === 'stagger' || f.state === 'parry') {
      f.t -= dt;
      f.vel.multiplyScalar(Math.exp(-4 * dt));
      if (f.t <= 0) { f.state = 'move'; f.fired = false; }
    }

    p.addScaledVector(f.vel, dt);
    const len = Math.hypot(p.x, p.z);
    if (len > R) { p.x *= R / len; p.z *= R / len; }
    f.lift = Math.max(0, f.lift - dt * 2);

    // Pose
    f.phase += dt * (4 + f.spec.speed * 2.2) * Math.max(0.15, moving);
    const swing = Math.sin(f.phase) * 0.75 * moving;
    let armR = -swing, armL = swing, lean = moving * 0.14, legs = swing;
    let hop = Math.abs(Math.sin(f.phase)) * 0.06 * moving;
    if (f.state === 'cast') {
      const u = f.t / f.spec.castTime;
      if (f.key === 'kaien') { armR = u < 0.5 ? -2.7 : -0.7; armL = 0.4; lean = u < 0.5 ? -0.05 : 0.3; }
      if (f.key === 'null') { const up = f.t < 0.5; armR = armL = up ? -2.9 : -0.5; lean = up ? -0.15 : 0.4; hop = up ? Math.sin((f.t / 0.5) * Math.PI) * 0.45 : 0; }
      if (f.key === 'raiju') { armR = -1.6; armL = 0.8; lean = 0.45; }
      if (f.key === 'gravo') { armR = armL = -2.8; lean = -0.1; hop = 0.04 * Math.sin(f.t * 12); }
    } else if (f.state === 'parry') { armR = -1.7; armL = -0.6; lean = 0.2; }
    else if (f.state === 'stagger') { armR = 0.6; armL = 0.6; lean = -0.35; legs = 0.2; }
    const P = f.pose;
    const k = f.state === 'cast' || f.state === 'parry' ? 22 : 12;
    P.armR = damp(P.armR, armR, k, dt);
    P.armL = damp(P.armL, armL, k, dt);
    P.lean = damp(P.lean, lean, 10, dt);
    P.legs = damp(P.legs, legs, 14, dt);
    P.bend = damp(P.bend, f.state === 'cast' || f.state === 'parry' ? 0.6 : 0, 14, dt);
    const b = f.body;
    if (b.pose) {
      b.pose(P, hop + f.lift * 0.8);
      b.update(dt);
    } else {
      b.armR.rotation.x = P.armR;
      b.armL.rotation.x = P.armL;
      b.armR.rotation.z = -0.12;
      b.armL.rotation.z = 0.12;
      b.legL.rotation.x = P.legs;
      b.legR.rotation.x = -P.legs;
      b.chest.rotation.x = P.lean;
      b.hips.position.y = b.legL.children[0].geometry.parameters.height + hop + f.lift * 0.8;
    }
    // Smooth turn.
    let dy = f.yaw - b.root.rotation.y;
    dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    b.root.rotation.y += dy * (1 - Math.exp(-14 * dt));
  }

  // ---------- Camera, input, loop ----------
  let camAngle = 0.6;
  let camHeight = 9.5;
  let dragging = false;
  let lastX = 0, lastY = 0, idle = 0;
  canvas.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; lastY = e.clientY; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (!dragging) return;
    camAngle -= (e.clientX - lastX) * 0.006;
    camHeight = THREE.MathUtils.clamp(camHeight + (e.clientY - lastY) * 0.03, 3.5, 16);
    lastX = e.clientX; lastY = e.clientY; idle = 0;
  });
  const end = () => { dragging = false; };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);

  function placeCamera(dt) {
    if (!dragging) { idle += dt; if (idle > 2) camAngle += dt * 0.07; }
    const narrow = camera.aspect < 1.1;
    const dist = narrow ? 30 : 23;
    shake = Math.max(0, shake - dt * 1.6);
    const s = shake * 0.35;
    camera.position.set(Math.sin(camAngle) * dist + rand(-s, s), camHeight + rand(-s, s), Math.cos(camAngle) * dist + rand(-s, s));
    camera.lookAt(target);
  }

  function resize() {
    const w = canvas.clientWidth || canvas.parentElement.clientWidth;
    const h = canvas.clientHeight || canvas.parentElement.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  const clock = new THREE.Clock();
  let running = false;
  let visible = true;
  let raf = 0;

  function step(dt) {
    fighters.forEach(f => updateFighter(f, dt));
    for (let i = effects.length - 1; i >= 0; i--) {
      if (!effects[i].update(dt)) { effects[i].dispose(); effects.splice(i, 1); }
    }
    updateParticles(dt);
    updateShards(dt);
    flare.intensity = Math.max(0, flare.intensity - dt * 18);
    placeCamera(dt);
  }

  function frame() {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 1 / 30);
    step(dt);
    renderer.render(scene, camera);
  }

  function play() {
    if (running) return;
    running = true;
    clock.getDelta();
    if (visible) frame();
  }
  function pause() {
    running = false;
    cancelAnimationFrame(raf);
  }

  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) cancelAnimationFrame(raf);
    else if (running) { clock.getDelta(); cancelAnimationFrame(raf); frame(); }
  });
  io.observe(canvas);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else if (running && visible) { clock.getDelta(); cancelAnimationFrame(raf); frame(); }
  });

  // Warm up so the first frame already shows fighters mid-fight.
  for (let i = 0; i < 90; i++) step(1 / 60);
  renderer.render(scene, camera);
  if (!reducedMotion) play();

  return { play, pause, get running() { return running; } };
}
