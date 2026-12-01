/* =============================================================
   SËNSE — logo « ·· » 3D scrollant + aura (poussière bleue/blanche)
   Canvas fixe (z-index:-1) : le logo roule au scroll, passe de
   droite à gauche puis gauche à droite, tumble sur tous les axes,
   et traverse DERRIÈRE le texte des sections sombres.
   Zone = de [data-logo3d-start] à [data-logo3d-end].
   ============================================================= */
(async function () {
  const reduce = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  const startEl = document.querySelector('[data-logo3d-start]');
  const endEl = document.querySelector('[data-logo3d-end]');
  // décor : on l'évite sur petit écran (perf + layout mobile), si reduced-motion
  // et sur machines modestes (peu de coeurs CPU / RAM)
  const lowp = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
  if (!startEl || !endEl || reduce || lowp || window.innerWidth < 760) return;

  // Three.js (~800 Ko) n'est chargé QU'APRÈS la page, en tâche de fond,
  // et seulement si le watchdog perf n'a pas dégradé la machine entre-temps.
  await new Promise((res) => {
    if (document.readyState === 'complete') res();
    else window.addEventListener('load', res, { once: true });
  });
  await new Promise((res) => ('requestIdleCallback' in window)
    ? requestIdleCallback(() => res(), { timeout: 3000 })
    : setTimeout(res, 800));
  // … et seulement quand le visiteur approche de la zone du logo (FAQ), pas pour ceux qui lisent le haut de page
  if ('IntersectionObserver' in window) {
    await new Promise((res) => {
      const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); res(); } }, { rootMargin: '1500px 0px' });
      io.observe(startEl);
    });
  }
  if (window.SENSE_LOWP) return;
  const THREE = await import('three');
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
  if (window.SENSE_LOWP) return;

  let canvas = document.getElementById('logo3d');
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'logo3d';
    document.body.appendChild(canvas);
  }
  const glbPath = canvas.dataset.glb || 'sense-logo-3d.glb';

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const CAM_Z = 9;
  const camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, CAM_Z);

  /* ----- environnement sombre (cubes très noirs, arêtes brillantes) ----- */
  const pmrem = new THREE.PMREMGenerator(renderer);
  (function buildEnv() {
    const env = new THREE.Scene();
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(60, 40, 24),
      new THREE.ShaderMaterial({
        side: THREE.BackSide, depthWrite: false,
        uniforms: { topColor: { value: new THREE.Color('#474b54') }, botColor: { value: new THREE.Color('#0c0c0e') } },
        vertexShader: 'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
        fragmentShader: 'varying vec3 vP; uniform vec3 topColor; uniform vec3 botColor;' +
          'void main(){ float h=clamp(normalize(vP).y*0.5+0.5,0.0,1.0); gl_FragColor=vec4(mix(botColor,topColor,pow(h,0.8)),1.0); }'
      })
    );
    env.add(dome);
    [[-6, 1, 3, 0.6, 14, 0.4], [6, 2, 2, 0.6, 14, -0.4], [-2, 7, -3, 0.45, 11, 0.2], [3, -5, 2, 0.45, 13, -0.2], [0, 1, 7, 0.9, 16, 0]]
      .forEach(function (b) {
        const mat = new THREE.MeshStandardMaterial();
        mat.color = new THREE.Color(0x000000);
        mat.emissive = new THREE.Color('#eef2fc');
        mat.emissiveIntensity = 11;
        const m = new THREE.Mesh(new THREE.BoxGeometry(b[3], b[4], 0.05), mat);
        m.position.set(b[0], b[1], b[2]); m.rotation.y = b[5];
        env.add(m);
      });
    scene.environment = pmrem.fromScene(env, 0.035).texture;
  })();

  /* ----- le logo (GLB validé) ----- */
  const logo = new THREE.Group();
  scene.add(logo);
  let loaded = false;
  new GLTFLoader().load(glbPath, function (g) {
    g.scene.traverse(function (o) { if (o.isMesh) { o.material.envMapIntensity = 2.0; o.frustumCulled = false; } });
    logo.add(g.scene);
    loaded = true;
    window.__L3D = { logo: logo, p: function () { return zoneProgress(); }, loaded: function () { return loaded; } };
  }, undefined, function (e) { console.warn('[logo3d] GLB load failed', e); });

  /* ----- aura : poussière bleue + éclats blancs (particules additives) ----- */
  const COUNT = 560;
  const pPos = new Float32Array(COUNT * 3), pCol = new Float32Array(COUNT * 3);
  const pAlpha = new Float32Array(COUNT), pSize = new Float32Array(COUNT);
  const pVel = new Float32Array(COUNT * 3), pLife = new Float32Array(COUNT);
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3).setUsage(THREE.DynamicDrawUsage));
  pGeo.setAttribute('aColor', new THREE.BufferAttribute(pCol, 3).setUsage(THREE.DynamicDrawUsage));
  pGeo.setAttribute('aAlpha', new THREE.BufferAttribute(pAlpha, 1).setUsage(THREE.DynamicDrawUsage));
  pGeo.setAttribute('aSize', new THREE.BufferAttribute(pSize, 1).setUsage(THREE.DynamicDrawUsage));
  const pMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending,
    vertexShader:
      'attribute vec3 aColor; attribute float aAlpha; attribute float aSize; varying vec3 vC; varying float vA;' +
      'void main(){ vC=aColor; vA=aAlpha; vec4 mv=modelViewMatrix*vec4(position,1.0);' +
      'gl_PointSize=aSize*(330.0/ -mv.z); gl_Position=projectionMatrix*mv; }',
    fragmentShader:
      'varying vec3 vC; varying float vA; void main(){ float d=length(gl_PointCoord-vec2(0.5));' +
      'if(d>0.5) discard; float a=smoothstep(0.5,0.0,d); gl_FragColor=vec4(vC, a*vA); }'
  });
  const points = new THREE.Points(pGeo, pMat);
  points.frustumCulled = false;
  points.visible = false;   // ⚑ aura désactivée : logo discret, sans traînée bleue

  const BLUE = new THREE.Color('#1500FF');
  const BLUEL = new THREE.Color('#5a5aff');
  const WHITE = new THREE.Color('#eaf0ff');
  let cursor = 0;
  function emit(pos, n, vx, vy) {
    for (let k = 0; k < n; k++) {
      const i = cursor; cursor = (cursor + 1) % COUNT;
      // nuage plus large + quelques grains lointains => effet « poussière »
      const spread = Math.random() < 0.3 ? 1.7 : 0.85;
      pPos[i * 3] = pos.x + (Math.random() - 0.5) * spread;
      pPos[i * 3 + 1] = pos.y + (Math.random() - 0.5) * spread;
      pPos[i * 3 + 2] = pos.z + (Math.random() - 0.5) * spread;
      pVel[i * 3] = (Math.random() - 0.5) * 0.85 - vx * 0.4;
      pVel[i * 3 + 1] = (Math.random() - 0.5) * 0.85 - vy * 0.4 + 0.1;
      pVel[i * 3 + 2] = (Math.random() - 0.5) * 0.85;
      const r = Math.random();
      const c = r < 0.46 ? BLUE : (r < 0.74 ? BLUEL : WHITE);   // surtout bleu, éclats blancs
      const b = 0.35 + Math.random() * 0.55;                     // plus discret
      pCol[i * 3] = c.r * b; pCol[i * 3 + 1] = c.g * b; pCol[i * 3 + 2] = c.b * b;
      pLife[i] = 0.7 + Math.random() * 0.5;
      pSize[i] = (Math.random() < 0.12 ? 8 : 2.8) * (0.5 + Math.random() * 1.0);  // grains fins + rares éclats
      pAlpha[i] = 0;
    }
  }
  let liveCount = 0;
  function updateAura(dt) {
    liveCount = 0;
    for (let i = 0; i < COUNT; i++) {
      if (pLife[i] > 0) {
        liveCount++;
        pLife[i] -= dt * 0.52;
        if (pLife[i] < 0) pLife[i] = 0;
        pPos[i * 3] += pVel[i * 3] * dt;
        pPos[i * 3 + 1] += pVel[i * 3 + 1] * dt;
        pPos[i * 3 + 2] += pVel[i * 3 + 2] * dt;
        pVel[i * 3] *= 0.95; pVel[i * 3 + 1] *= 0.95; pVel[i * 3 + 2] *= 0.95;
        pAlpha[i] = Math.sin(Math.min(pLife[i], 1.0) * Math.PI) * 0.42;
      } else if (pAlpha[i] !== 0) { pAlpha[i] = 0; }
    }
    pGeo.attributes.position.needsUpdate = true;
    pGeo.attributes.aColor.needsUpdate = true;
    pGeo.attributes.aAlpha.needsUpdate = true;
    pGeo.attributes.aSize.needsUpdate = true;
  }

  /* ----- helpers ----- */
  function worldHalf() {
    const hh = Math.tan(camera.fov * Math.PI / 360) * CAM_Z;
    return { hh: hh, hw: hh * camera.aspect };
  }
  function smooth(e0, e1, x) { const t = Math.min(Math.max((x - e0) / (e1 - e0), 0), 1); return t * t * (3 - 2 * t); }
  function zoneProgress() {
    const top = startEl.getBoundingClientRect().top + window.scrollY;
    const bot = endEl.getBoundingClientRect().top + window.scrollY + endEl.offsetHeight;
    return (window.scrollY + window.innerHeight * 0.5 - top) / (bot - top);
  }

  /* ----- mini effet : halo doux derrière le logo (discret, s'intensifie à la fusion) ----- */
  const glowTex = (function () {
    const cv = document.createElement('canvas'); cv.width = cv.height = 128;
    const g = cv.getContext('2d');
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, 'rgba(214,222,248,0.85)');
    grd.addColorStop(0.42, 'rgba(150,166,226,0.18)');
    grd.addColorStop(1, 'rgba(150,166,226,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx;
  })();
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false, opacity: 0 }));
  glow.visible = false;
  scene.add(glow);
  const glowPos = new THREE.Vector3();
  let glowSeen = false;

  /* ----- fusion finale : les cubes se posent en « ·· » sur l'ancre du bloc Contact ----- */
  const mergeAnchor = document.getElementById('mergeAnchor');
  const _av = new THREE.Vector3();
  function anchorWorld() {
    const r = mergeAnchor.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const wh = worldHalf();
    _av.set(((cx / window.innerWidth) * 2 - 1) * wh.hw, -((cy / window.innerHeight) * 2 - 1) * wh.hh, 0);
    return _av;
  }
  const MERGE_SCALE = 0.4;

  /* ----- boucle ----- */
  const clock = new THREE.Clock();
  const prev = new THREE.Vector3();
  let hadPrev = false;
  const SCALE = 0.18;                                   // très discret en route (gros seulement à la fusion)

  // fusion : angle résiduel le plus proche (± demi-tour max) pour éviter de dérouler
  // plusieurs tours complets pendant que le logo se pose
  const TAU = Math.PI * 2;
  function nearAngle(a) { return a - Math.round(a / TAU) * TAU; }
  let mergeFrom = null;                                 // rotation figée à l'entrée de la fusion

  // section blanche « Pensé pour l'algorithme » : le logo passe DEVANT (noir sur blanc)
  const frontEl = document.querySelector('[data-logo3d-front]');
  const _v = new THREE.Vector3();
  let zNow = -1;
  function logoScreenY() { _v.copy(logo.position).project(camera); return (1 - (_v.y * 0.5 + 0.5)) * window.innerHeight; }

  function frame() {
    // coupe-circuit : si le watchdog perf a dégradé la page en cours de route,
    // on arrête définitivement le rendu 3D et on masque le canvas
    if (window.SENSE_LOWP) { canvas.style.display = 'none'; return; }
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    const p = zoneProgress();
    const inZone = p > -0.04 && p < 1.15 && loaded;
    let frontMode = false;

    if (inZone) {
      logo.visible = true;
      const wh = worldHalf();
      const ampX = wh.hw * 0.58, ampY = wh.hh * 0.34;
      const sweepX = Math.cos(p * Math.PI * 2.5) * ampX;     // ~1 aller-retour (zone raccourcie : studios → fusion, calmé)
      const sweepY = Math.sin(p * Math.PI * 3) * ampY;       // ondule verticalement
      const wake = smooth(0.0, 0.14, p);                     // « naissance » : entre calme puis roule
      const rX = p * Math.PI * 4 * wake + t * 0.1;
      const rY = p * Math.PI * 5.5 * wake;
      const rZ = p * Math.PI * 2.5 * wake;
      const edgeIn = smooth(-0.04, 0.06, p);
      // fusion pilotée par la position ÉCRAN de l'ancre (les cubes se posent quand l'ancre arrive au centre-haut)
      let m = 0;
      if (mergeAnchor) {
        const ar = mergeAnchor.getBoundingClientRect();
        m = smooth(window.innerHeight * 0.92, window.innerHeight * 0.4, ar.top + ar.height / 2);
      }

      if (m > 0) {
        if (!mergeFrom) mergeFrom = { x: nearAngle(rX), y: nearAngle(rY), z: nearAngle(rZ) };  // même orientation visuelle, sans les tours cumulés
        const a = anchorWorld();
        logo.position.set(sweepX + (a.x - sweepX) * m, sweepY + (a.y - sweepY) * m, 0);
        const rm = (1 - m) * (1 - m);                        // ralentit le roulement puis se pose en « ·· »
        logo.rotation.set(mergeFrom.x * rm + 0.22 * m, mergeFrom.y * rm + 0.4 * m, mergeFrom.z * rm);   // léger 3/4 : chrome sombre + arêtes brillantes
        logo.scale.setScalar((SCALE + (MERGE_SCALE - SCALE) * m) * Math.max(edgeIn, 0.0001));
      } else {
        mergeFrom = null;
        logo.position.set(sweepX, sweepY, 0);
        logo.rotation.set(rX, rY, rZ);
        logo.scale.setScalar(SCALE * Math.max(edgeIn, 0.0001));
      }

      // lueur douce qui TRAÎNE derrière le logo (discret en route, plus présente à la fusion)
      glow.visible = true;
      if (!glowSeen) { glowPos.copy(logo.position); glowSeen = true; }
      glowPos.lerp(logo.position, 0.16);                     // suit avec retard => petite traîne lumineuse
      glow.position.copy(glowPos);
      glow.scale.setScalar(logo.scale.x * (5.5 + m * 4));
      glow.material.opacity = (0.14 + 0.3 * m) * (0.85 + 0.15 * Math.sin(t * 2));

      // sur la section blanche : le logo passe DEVANT (noir sur blanc)
      if (frontEl && m < 0.05) {
        const r = frontEl.getBoundingClientRect();
        const sy = logoScreenY();
        frontMode = sy > r.top + 30 && sy < r.bottom - 30;
      }
    } else {
      logo.visible = false;
      glow.visible = false;
      glowSeen = false;
      hadPrev = false;
      mergeFrom = null;
    }

    // bascule du plan : -1 (derrière le texte, sections sombres) / 1 (devant le panneau blanc)
    const zWant = frontMode ? 1 : -1;
    if (zWant !== zNow) { canvas.style.zIndex = String(zWant); zNow = zWant; }

    updateAura(dt);

    // ne rend que s'il y a quelque chose à dessiner (perf)
    if (logo.visible || liveCount > 0) renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  window.addEventListener('resize', function () {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }, { passive: true });
})();
