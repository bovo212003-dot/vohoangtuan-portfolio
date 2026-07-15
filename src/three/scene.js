import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

/**
 * Builds the interactive Three.js hero scene around the rigged Ekko model.
 * Returns a small API used by main.js to drive it from scroll.
 */
export function createScene({ canvas, onProgress, onLoaded }) {
  const sizes = { w: window.innerWidth, h: window.innerHeight };
  const isMobile = window.matchMedia('(max-width: 768px)').matches;

  /* ---------------- renderer ---------------- */
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setSize(sizes.w, sizes.h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  /* ---------------- scene + camera ---------------- */
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, sizes.w / sizes.h, 0.1, 100);
  scene.add(camera);

  function frameCamera() {
    const aspect = sizes.w / sizes.h;
    const z = aspect < 0.7 ? 9.6 : aspect < 1 ? 8.0 : aspect < 1.5 ? 6.9 : 6.3;
    camera.position.set(0, 0.25, z);
    camera.lookAt(0, 0.05, 0);
  }
  frameCamera();

  /* ---------------- environment (procedural, offline) ---------------- */
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;

  /* ---------------- neon lighting ---------------- */
  scene.add(new THREE.AmbientLight(0x30304a, 1.15));

  const key = new THREE.SpotLight(0xffffff, 55, 40, Math.PI * 0.32, 0.6, 1.2);
  key.position.set(5, 9, 7);
  scene.add(key);

  const rimPurple = new THREE.PointLight(0xa855f7, 90, 24, 1.6);
  rimPurple.position.set(-5, 2.5, 2.5);
  scene.add(rimPurple);

  const rimCyan = new THREE.PointLight(0x22d3ee, 90, 24, 1.6);
  rimCyan.position.set(5, 1, -2.5);
  scene.add(rimCyan);

  const rimPink = new THREE.PointLight(0xec4899, 45, 22, 1.8);
  rimPink.position.set(0, -2.5, 4);
  scene.add(rimPink);

  const fill = new THREE.DirectionalLight(0x8899ff, 0.6);
  fill.position.set(-2, 3, 6);
  scene.add(fill);

  /* ---------------- radial sprite texture ---------------- */
  function radialTexture(inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)') {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, inner);
    g.addColorStop(1, outer);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  /* ---------------- ground glow ---------------- */
  const groundGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.MeshBasicMaterial({
      map: radialTexture('rgba(150,80,255,0.55)', 'rgba(150,80,255,0)'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  groundGlow.rotation.x = -Math.PI / 2;
  groundGlow.position.y = -1.95;
  scene.add(groundGlow);

  /* ---------------- particle field ---------------- */
  const pCount = isMobile ? 320 : 720;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  const pCol = new Float32Array(pCount * 3);
  const palette = [new THREE.Color(0xa855f7), new THREE.Color(0x22d3ee), new THREE.Color(0xec4899)];
  for (let i = 0; i < pCount; i++) {
    const r = 4 + Math.random() * 7;
    const theta = Math.random() * Math.PI * 2;
    pPos[i * 3] = Math.cos(theta) * r;
    pPos[i * 3 + 1] = (Math.random() - 0.5) * 12;
    pPos[i * 3 + 2] = Math.sin(theta) * r - 2;
    const col = palette[(Math.random() * palette.length) | 0];
    pCol[i * 3] = col.r; pCol[i * 3 + 1] = col.g; pCol[i * 3 + 2] = col.b;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
  const particles = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({
      size: 0.07, map: radialTexture(), vertexColors: true,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9,
    })
  );
  scene.add(particles);

  /* ---------------- model ---------------- */
  const modelGroup = new THREE.Group();
  scene.add(modelGroup);

  // anchor nodes whose animated "root/world" motion must be frozen so the
  // character performs its respawn choreography in place instead of flying away.
  const FREEZE = new Set([
    'QProp', 'Bat2World', 'Snap_Weapon2World', 'Weapon2World',
    'Root', 'C_Buffbone_Glb_Center_Loc', 'Buffbone_Glb_Ground_Loc', 'Weapon',
  ]);
  const frozen = [];

  let mixer = null;
  const clock = new THREE.Clock();
  const loader = new GLTFLoader();
  const modelUrl = `${import.meta.env.BASE_URL}models/briar_cosplay_shork_ti_ni.glb`;

  loader.load(
    modelUrl,
    (gltf) => {
      const model = gltf.scene;

      model.traverse((o) => {
        if (o.isMesh && o.material && /recall|qprop/i.test(o.material.name || '')) {
          o.visible = false;
        }
        if (o.isMesh) {
          o.frustumCulled = false;
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach((m) => {
            if (!m) return;
            m.envMapIntensity = 1.15;
            if ('roughness' in m) m.roughness = Math.min(m.roughness ?? 1, 0.85);

            // This GLB (ripped LoL rig) marks almost every material alphaMode=BLEND,
            // which makes solid surfaces look waxy and hides the face cards (eyes /
            // nose / mouth) behind the head due to transparent depth-sorting. Convert
            // blend -> alpha cutout: opaque pixels write depth and the face renders on
            // top, while the transparent surround around the eyes is discarded.
            if (m.transparent) {
              m.transparent = false;
              m.alphaTest = 0.5;
              m.depthWrite = true;
              m.side = THREE.DoubleSide; // face/hair cards are single-sided planes
              m.needsUpdate = true;
            }
          });
        }
        if (FREEZE.has(o.name)) frozen.push({ obj: o, pos: o.position.clone() });
      });

      model.updateWorldMatrix(true, true);

      // Accurate height from skeleton bones (world space) — reliable for skinned meshes.
      const tmp = new THREE.Vector3();
      const boneBox = () => {
        const b = new THREE.Box3();
        let any = false;
        model.traverse((o) => { if (o.isBone) { o.getWorldPosition(tmp); b.expandByPoint(tmp); any = true; } });
        return any ? b : new THREE.Box3().setFromObject(model);
      };
      let bb = boneBox();
      const h0 = Math.max(bb.getSize(new THREE.Vector3()).y, 0.001);
      const s = 4.2 / h0;
      model.scale.setScalar(s);
      model.updateWorldMatrix(true, true);
      bb = boneBox();
      const c = bb.getCenter(new THREE.Vector3());
      model.position.x -= c.x;
      model.position.y -= c.y + 0.05;
      model.position.z -= c.z;


      modelGroup.add(model);

      if (gltf.animations && gltf.animations.length) {
        mixer = new THREE.AnimationMixer(model);
        mixer.clipAction(gltf.animations[0]).play();
      }
      api.loaded = true;
      onLoaded && onLoaded();
    },
    (xhr) => { if (xhr.total) onProgress && onProgress(xhr.loaded / xhr.total); },
    (err) => { console.error('[scene] model failed to load', err); onLoaded && onLoaded(); }
  );

  /* ---------------- postprocessing (bloom) ---------------- */
  const composer = new EffectComposer(renderer);
  composer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(
    new THREE.Vector2(sizes.w, sizes.h),
    isMobile ? 0.6 : 0.78, // strength
    0.6,  // radius
    0.82  // threshold
  );
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  /* ---------------- interaction state ---------------- */
  const pointer = { tx: 0, ty: 0, x: 0, y: 0 };
  window.addEventListener('pointermove', (e) => {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
  });

  const api = {
    loaded: false,
    scroll: 0,
    _scrollTarget: 0,
    paused: false,
    setScroll(v) { this._scrollTarget = v; },
  };

  /* ---------------- resize ---------------- */
  function resize() {
    sizes.w = window.innerWidth; sizes.h = window.innerHeight;
    camera.aspect = sizes.w / sizes.h; camera.updateProjectionMatrix();
    frameCamera();
    renderer.setSize(sizes.w, sizes.h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    composer.setSize(sizes.w, sizes.h);
    composer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }
  window.addEventListener('resize', resize);

  document.addEventListener('visibilitychange', () => {
    api.paused = document.hidden;
    if (!api.paused) clock.getDelta();
  });

  /* ---------------- render loop ---------------- */
  const baseX = 0;               // centered behind the DEVELOPER title
  const baseY = isMobile ? 0 : 0.2; // nudge up so the character tucks behind the type
  function tick() {
    requestAnimationFrame(tick);
    if (api.paused) return;

    const delta = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    if (mixer) mixer.update(delta);
    // freeze root / world VFX motion -> character animates in place
    for (let i = 0; i < frozen.length; i++) frozen[i].obj.position.copy(frozen[i].pos);

    api.scroll += (api._scrollTarget - api.scroll) * 0.06;
    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;

    const targetRotY = pointer.x * 0.45 + Math.sin(t * 0.15) * 0.12 + api.scroll * Math.PI * 1.4;
    const targetRotX = pointer.y * 0.1 - 0.02;
    modelGroup.rotation.y += (targetRotY - modelGroup.rotation.y) * 0.06;
    modelGroup.rotation.x += (targetRotX - modelGroup.rotation.x) * 0.06;

    modelGroup.position.y = baseY + Math.sin(t * 0.7) * 0.05 - api.scroll * 0.25;
    modelGroup.position.x = baseX - api.scroll * 0.15;

    rimPurple.intensity = 80 + Math.sin(t * 1.3) * 22;
    rimCyan.intensity = 80 + Math.cos(t * 1.1) * 22;
    groundGlow.material.opacity = 0.7 + Math.sin(t * 1.5) * 0.15;

    particles.rotation.y = t * 0.03;
    particles.position.y = Math.sin(t * 0.2) * 0.3;

    composer.render();
  }
  tick();

  return api;
}
