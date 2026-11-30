/* Opening sequence: "NS-01".
 *
 * Plays on a first visit. A procedurally modelled survey vessel glides in over
 * a deep starfield, jumps to warp (stars stretch into streaks while the lens
 * widens), and drops out beside a dotted globe. That globe is the hero globe:
 * same geometry, same materials, and the same projection the explainer canvas
 * uses for `.hero__scene`, placed exactly where the hero will draw it. A lens
 * then opens from its centre onto the live page, so the dots carry straight on
 * into the site -- a match cut from the flight to the hero. When the hero globe
 * is off screen (phones, a scrolled page) the lens opens at the centre and the
 * globe dives through it instead.
 *
 * The gate in index.html decides whether to play (first visit in seven days;
 * never for reduced motion, data saver, bots, automated browsers, deep links
 * or without WebGL), paints the overlay with the first frame and removes it if
 * this module fails or arrives late. This module swaps in the live scene and,
 * once the lens has opened or the visitor skips, frees every GPU resource and
 * its WebGL context, leaving the page exactly as it is without the intro.
 *
 * Timeline (s): 0-2 ignition and glide, 2-3.3 warp, 3.3-4.8 arrival, then a
 * 1 s lens reveal. Any key, click, tap, scroll or swipe skips to the reveal.
 */

import * as THREE from "three";

const ACCENT = new THREE.Color(0x8b93ff);
const FLARE = new THREE.Color(0xff8566);
const SPACE = 0x05060a;

const AUTO_EXIT = 4.8;
const EXIT = 1.0;
const SKIP_GRACE = 0.25;
// How explainers-3d.js frames the hero globe: a 45° camera at 4.2 / zoom.
const HERO_FOV = 45;
const HERO_DIST = 4.2;
// Wing tip to wing tip plus margin, for fitting the ship to narrow screens.
const SHIP_SPAN = 4.4;

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);
const easeInCubic = (x) => x * x * x;
const easeInOutCubic = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOutExpo = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));

// ── Star shaders ────────────────────────────────────────────────────────────
// Stars travel toward the lens in the vertex shader, so a field of thousands
// costs two draw calls and no per-frame buffer uploads.
const STAR_POINT_VS = /* glsl */ `
  uniform float uTravel, uDepth, uTime, uPixelRatio, uFade;
  attribute vec3 aBase;
  attribute float aSeed;
  varying float vAlpha;
  varying float vSeed;
  void main() {
    float z = mod(aBase.z + uTravel, uDepth) - uDepth;
    vec4 mv = modelViewMatrix * vec4(aBase.xy, z, 1.0);
    gl_Position = projectionMatrix * mv;
    float far = smoothstep(-uDepth, -uDepth * 0.55, z);
    float near = 1.0 - smoothstep(-3.0, -0.4, z);
    float twinkle = 0.72 + 0.28 * sin(uTime * (1.3 + aSeed * 3.1) + aSeed * 40.0);
    vAlpha = far * near * twinkle * uFade;
    vSeed = aSeed;
    gl_PointSize = clamp((0.8 + aSeed * 1.9) * uPixelRatio * (58.0 / -mv.z), 0.0, 6.5 * uPixelRatio);
  }`;

const STAR_LINE_VS = /* glsl */ `
  uniform float uTravel, uDepth, uStreak, uFade;
  attribute vec3 aBase;
  attribute float aSeed;
  attribute float aEnd;
  varying float vAlpha;
  varying float vSeed;
  void main() {
    float z = mod(aBase.z + uTravel, uDepth) - uDepth;
    float zz = z - aEnd * uStreak * (0.35 + 0.65 * aSeed);
    vec4 mv = modelViewMatrix * vec4(aBase.xy, zz, 1.0);
    gl_Position = projectionMatrix * mv;
    float far = smoothstep(-uDepth, -uDepth * 0.5, z);
    float near = 1.0 - smoothstep(-2.0, 0.0, z);
    vAlpha = far * near * (1.0 - aEnd) * uFade;
    vSeed = aSeed;
  }`;

const STAR_FS = /* glsl */ `
  uniform vec3 uCold, uWarm;
  uniform float uWarp, uOpacity;
  uniform bool uRound;
  varying float vAlpha;
  varying float vSeed;
  void main() {
    float a = 1.0;
    if (uRound) {
      vec2 c = gl_PointCoord - 0.5;
      a = smoothstep(0.25, 0.0, dot(c, c));
    }
    vec3 tint = vSeed > 0.84 ? uWarm : uCold;
    vec3 col = mix(vec3(1.0), tint, 0.3 + 0.45 * uWarp);
    gl_FragColor = vec4(col, a * vAlpha * uOpacity);
    #include <colorspace_fragment>
  }`;

function starMaterial(vertexShader, round, uniforms) {
  return new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader: STAR_FS,
    uniforms: Object.assign({ uRound: { value: round }, uOpacity: { value: 1 } }, uniforms),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

// One field drawn twice from the same data: points at rest, streaks at speed.
function buildStars(count, pixelRatio) {
  const DEPTH = 220;
  const base = new Float32Array(count * 3);
  const seed = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    // An annulus flattened into a faint galactic band. Nothing sits on the
    // axis, where a star could never streak.
    const r = 1.1 + Math.sqrt(Math.random()) * 46;
    const a = Math.random() * Math.PI * 2;
    base[i * 3] = Math.cos(a) * r;
    base[i * 3 + 1] = Math.sin(a) * r * 0.62;
    base[i * 3 + 2] = -Math.random() * DEPTH;
    seed[i] = Math.random();
  }
  const uniforms = {
    uTravel: { value: 0 },
    uDepth: { value: DEPTH },
    uStreak: { value: 0 },
    uTime: { value: 0 },
    uFade: { value: 0 },
    uWarp: { value: 0 },
    uPixelRatio: { value: pixelRatio },
    uCold: { value: ACCENT.clone() },
    uWarm: { value: FLARE.clone() },
  };

  const pointGeo = new THREE.BufferGeometry();
  pointGeo.setAttribute("position", new THREE.BufferAttribute(base, 3));
  pointGeo.setAttribute("aBase", new THREE.BufferAttribute(base, 3));
  pointGeo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
  const points = new THREE.Points(pointGeo, starMaterial(STAR_POINT_VS, true, uniforms));
  points.frustumCulled = false;

  const lineBase = new Float32Array(count * 6);
  const lineSeed = new Float32Array(count * 2);
  const lineEnd = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    for (let k = 0; k < 2; k++) {
      lineBase.set(base.subarray(i * 3, i * 3 + 3), (i * 2 + k) * 3);
      lineSeed[i * 2 + k] = seed[i];
      lineEnd[i * 2 + k] = k;
    }
  }
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute("position", new THREE.BufferAttribute(lineBase, 3));
  lineGeo.setAttribute("aBase", new THREE.BufferAttribute(lineBase, 3));
  lineGeo.setAttribute("aSeed", new THREE.BufferAttribute(lineSeed, 1));
  lineGeo.setAttribute("aEnd", new THREE.BufferAttribute(lineEnd, 1));
  const lineMat = starMaterial(STAR_LINE_VS, false, uniforms);
  const lines = new THREE.LineSegments(lineGeo, lineMat);
  lines.frustumCulled = false;

  return { points, lines, uniforms, lineMat };
}

// Full-screen nebula behind everything: domain-warped fbm in the site's
// indigo and coral, a soft core that brightens through the warp, a vignette.
// Drawn straight in clip space, so it never moves with the camera.
function buildNebula() {
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uWarp: { value: 0 },
      uFade: { value: 0 },
      uAspect: { value: new THREE.Vector2(1, 1) },
      uA: { value: new THREE.Color(0x1d2160) },
      uB: { value: new THREE.Color(0x5a2632) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy, 0.9999, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uWarp, uFade;
      uniform vec2 uAspect;
      uniform vec3 uA, uB;
      varying vec2 vUv;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
                   mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
      }
      float fbm(vec2 p) {
        float v = 0.0, a = 0.5;
        for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
        return v;
      }
      void main() {
        vec2 p = (vUv - 0.5) * uAspect;
        float r = length(p);
        vec2 q = p * 1.7 + vec2(uTime * 0.018, -uTime * 0.011);
        float n = fbm(q + 0.8 * fbm(q * 1.6 + uTime * 0.03));
        vec3 col = uA * smoothstep(0.38, 0.95, n) * 0.9;
        col += uB * smoothstep(0.62, 1.0, n) * 0.75;
        col += uA * (0.22 + 0.9 * uWarp) * exp(-r * r * (7.0 - 4.5 * uWarp));
        col *= 1.0 - smoothstep(0.35, 1.05, r) * 0.7;
        gl_FragColor = vec4(col * uFade, 1.0);
        #include <colorspace_fragment>
      }`,
    depthTest: false,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return { mesh, uniforms: material.uniforms };
}

// A soft radial glow for engine bloom, nav lights and the warp flash.
function glowTexture() {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.18, "rgba(255,255,255,.55)");
  g.addColorStop(0.5, "rgba(255,255,255,.12)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function glowSprite(map, color, scale) {
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
  }));
  sprite.scale.setScalar(scale);
  return sprite;
}

// A gradient sky in the accent hues with one warm "sun", baked to an
// environment map so the metallic hull has something to reflect.
function buildEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const geo = new THREE.SphereGeometry(10, 32, 16);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: {
      uTop: { value: ACCENT.clone().multiplyScalar(1.3) },
      uBottom: { value: new THREE.Color(SPACE) },
      uSun: { value: FLARE.clone().multiplyScalar(3.2) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uTop, uBottom, uSun;
      varying vec3 vDir;
      void main() {
        float h = vDir.y * 0.5 + 0.5;
        vec3 c = mix(uBottom, uTop, smoothstep(0.3, 1.0, h));
        c += uSun * pow(max(dot(vDir, normalize(vec3(0.6, 0.25, -0.75))), 0.0), 22.0);
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(geo, mat));
  const target = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  geo.dispose();
  mat.dispose();
  return target;
}

// The vessel: an original, procedurally modelled survey ship, nose down -Z.
// A lathed hull flattened into a low wedge, swept wings, raked fins, twin
// nacelles, accent running lights and two exhaust plumes.
function buildShip(envMap, glowMap) {
  const ship = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x2b3047, metalness: 0.85, roughness: 0.27, envMap, envMapIntensity: 1.15 });
  const wingMat = new THREE.MeshStandardMaterial({ color: 0x363d5a, metalness: 0.7, roughness: 0.36, envMap, envMapIntensity: 1, side: THREE.DoubleSide });
  const trimMat = new THREE.MeshBasicMaterial({ color: ACCENT, toneMapped: false });
  const coreMat = new THREE.MeshBasicMaterial({ color: FLARE.clone().lerp(new THREE.Color(0xffffff), 0.35), toneMapped: false });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x0c0e18, metalness: 0.9, roughness: 0.06, envMap, envMapIntensity: 1.6, emissive: FLARE, emissiveIntensity: 0.22,
  });

  const profile = [[0, -1.35], [0.2, -1.32], [0.3, -1.15], [0.36, -0.7], [0.4, -0.2], [0.36, 0.35], [0.27, 0.85], [0.15, 1.3], [0.05, 1.62], [0, 1.76]]
    .map(([r, y]) => new THREE.Vector2(r, y));
  const hullGeo = new THREE.LatheGeometry(profile, 44);
  hullGeo.rotateX(-Math.PI / 2);
  hullGeo.scale(1.25, 0.55, 1);
  ship.add(new THREE.Mesh(hullGeo, hullMat));

  const canopy = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), glassMat);
  canopy.scale.set(0.19, 0.11, 0.5);
  canopy.position.set(0, 0.16, -0.5);
  ship.add(canopy);

  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0.55);
  wingShape.lineTo(1.72, -0.5);
  wingShape.lineTo(1.84, -0.82);
  wingShape.lineTo(0, -0.95);
  wingShape.closePath();
  const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
    depth: 0.045, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.022, bevelSegments: 2, curveSegments: 1,
  });
  wingGeo.rotateX(-Math.PI / 2);
  const tips = [];
  [1, -1].forEach((side) => {
    const wing = new THREE.Mesh(wingGeo, wingMat);
    wing.scale.x = side;
    wing.position.set(0.3 * side, -0.07, 0.12);
    wing.rotation.z = 0.07 * side;
    ship.add(wing);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.016, 1.55), trimMat);
    strip.position.set(0.47 * side, 0.03, -0.12);
    strip.rotation.y = 0.075 * side;
    ship.add(strip);
    const tip = glowSprite(glowMap, side > 0 ? ACCENT : FLARE, 0.34);
    tip.position.set(2.05 * side, 0.0, 0.62);
    ship.add(tip);
    tips.push(tip);
  });

  // Fins rake back toward the tail and cant outward.
  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0);
  finShape.lineTo(0.62, 0);
  finShape.lineTo(0.95, 0.5);
  finShape.lineTo(0.72, 0.52);
  finShape.closePath();
  const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.03, bevelEnabled: false });
  finGeo.rotateY(-Math.PI / 2);
  [1, -1].forEach((side) => {
    const fin = new THREE.Mesh(finGeo, wingMat);
    fin.position.set(0.2 * side, 0.12, 0.15);
    fin.rotation.z = -0.38 * side;
    ship.add(fin);
  });

  const plumes = [];
  const flares = [];
  const nacelleGeo = new THREE.CylinderGeometry(0.13, 0.15, 0.72, 24);
  nacelleGeo.rotateX(Math.PI / 2);
  const ringGeo = new THREE.TorusGeometry(0.125, 0.022, 10, 32);
  const coreGeo = new THREE.CircleGeometry(0.11, 24);
  const plumeGeo = new THREE.ConeGeometry(0.11, 1, 24, 1, true);
  plumeGeo.rotateX(Math.PI / 2);
  plumeGeo.translate(0, 0, 0.5);
  [1, -1].forEach((side) => {
    const x = 0.36 * side;
    const nacelle = new THREE.Mesh(nacelleGeo, hullMat);
    nacelle.position.set(x, -0.04, 0.95);
    ship.add(nacelle);
    const ring = new THREE.Mesh(ringGeo, trimMat);
    ring.position.set(x, -0.04, 1.31);
    ship.add(ring);
    const core = new THREE.Mesh(coreGeo, coreMat);
    core.position.set(x, -0.04, 1.315);
    ship.add(core);
    const plume = new THREE.Mesh(plumeGeo, new THREE.ShaderMaterial({
      uniforms: {
        uThrust: { value: 0 },
        uTime: { value: 0 },
        uCore: { value: new THREE.Color(0xffe2d6) },
        uEdge: { value: ACCENT.clone() },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */ `
        uniform float uThrust, uTime;
        uniform vec3 uCore, uEdge;
        varying vec2 vUv;
        void main() {
          float along = 1.0 - vUv.y;
          float flicker = 0.82 + 0.18 * sin(uTime * 41.0 + vUv.x * 31.0) * sin(uTime * 17.0);
          float a = pow(along, 1.5) * flicker * uThrust;
          vec3 col = mix(uEdge, uCore, pow(along, 3.0));
          gl_FragColor = vec4(col * a, a);
          #include <colorspace_fragment>
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    }));
    plume.position.set(x, -0.04, 1.32);
    ship.add(plume);
    plumes.push(plume);
    const flare = glowSprite(glowMap, FLARE, 0.9);
    flare.position.set(x, -0.04, 1.42);
    ship.add(flare);
    flares.push(flare);
  });

  const under = new THREE.PointLight(ACCENT, 5, 6, 2);
  under.position.set(0, -0.9, 0.4);
  ship.add(under);

  return {
    group: ship,
    // `thrust` 0..1.65 drives plume length, glow and the underside light.
    update(t, thrust) {
      plumes.forEach((plume, i) => {
        plume.material.uniforms.uThrust.value = Math.min(1.2, thrust);
        plume.material.uniforms.uTime.value = t + i * 0.37;
        plume.scale.set(1, 1, 0.35 + thrust * 1.15);
      });
      flares.forEach((flare, i) => {
        flare.scale.setScalar(0.55 + thrust * 0.9 + Math.sin(t * 31 + i) * 0.04);
        flare.material.opacity = Math.min(1, 0.35 + thrust * 0.7);
      });
      const blink = Math.pow(0.5 + 0.5 * Math.sin(t * 5.2), 6);
      tips.forEach((tip) => { tip.material.opacity = 0.25 + blink * 0.75; });
      under.intensity = 2 + thrust * 4;
    },
  };
}

// The hero globe, rebuilt as explainers-3d.js builds it (points, shell, ring,
// materials, rotation) so the two coincide dot for dot at the hand-off. The
// halo and the coral orbit are space dressing; they peel away with the lens.
function buildGlobe(glowMap) {
  const outer = new THREE.Group();
  const inner = new THREE.Group();
  const pts = [];
  const count = 900;
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = Math.PI * (3 - Math.sqrt(5)) * i;
    pts.push(Math.cos(theta) * r, y, Math.sin(theta) * r);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  const cloud = new THREE.Points(geo, new THREE.PointsMaterial({
    color: ACCENT, size: 0.028, sizeAttenuation: true, transparent: true, opacity: 0, toneMapped: false,
  }));
  const shell = new THREE.LineSegments(
    new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1.005, 1)),
    new THREE.LineBasicMaterial({ color: ACCENT, transparent: true, opacity: 0, toneMapped: false })
  );
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.34, 0.006, 6, 160),
    new THREE.MeshBasicMaterial({ color: ACCENT, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })
  );
  ring.rotation.x = Math.PI / 3;
  inner.add(cloud, shell, ring);

  const halo = glowSprite(glowMap, ACCENT, 4.4);
  halo.material.opacity = 0;
  const orbit = new THREE.Mesh(
    new THREE.TorusGeometry(1.72, 0.004, 6, 200),
    new THREE.MeshBasicMaterial({ color: FLARE, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })
  );
  orbit.rotation.set(Math.PI / 2.25, 0.45, 0);
  outer.add(halo, inner, orbit);
  outer.visible = false;

  return {
    group: outer,
    set(k, dressing) {
      outer.visible = k > 0.001;
      cloud.material.opacity = 0.85 * k;
      shell.material.opacity = 0.22 * k;
      ring.material.opacity = 0.42 * k;
      halo.material.opacity = 0.2 * k * dressing;
      orbit.material.opacity = 0.32 * k * dressing;
    },
    // The explainer's update(t), on the clock handed to it at the reveal.
    spin(t) {
      inner.rotation.y = t * 0.18;
      inner.rotation.x = Math.sin(t * 0.12) * 0.16;
      orbit.rotation.z = -t * 0.08;
    },
  };
}

// The lens, drawn as the frame's last pass: it cuts a soft-edged hole in the
// canvas's alpha around the globe's centre and lays a faint indigo-to-coral
// glow along its rim. Doing this in WebGL rather than with a CSS mask keeps
// the reveal inside the same frame as the scene, with no new layer to paint.
function buildLens() {
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uCenter: { value: new THREE.Vector2() },
      uRadius: { value: 0 },
      uFeather: { value: 1 },
      uGlow: { value: 0 },
      uCold: { value: ACCENT.clone() },
      uWarm: { value: FLARE.clone() },
    },
    vertexShader: /* glsl */ `
      void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform vec2 uCenter;
      uniform float uRadius, uFeather, uGlow;
      uniform vec3 uCold, uWarm;
      void main() {
        float d = distance(gl_FragCoord.xy, uCenter);
        float inner = uRadius - uFeather;
        float hole = 1.0 - smoothstep(inner, uRadius, d);
        float band = smoothstep(inner, inner + uFeather * 0.55, d) * (1.0 - smoothstep(uRadius - uFeather * 0.3, uRadius, d));
        vec3 glow = mix(uCold, uWarm, smoothstep(inner + uFeather * 0.3, uRadius, d)) * band * uGlow * 0.24;
        gl_FragColor = vec4(glow, hole);
      }`,
    depthTest: false,
    depthWrite: false,
    transparent: true,
    // rgb' = glow + rgb * (1 - hole); a' = a * (1 - hole): premultiplied, so
    // the page shows through the hole and the glow lies over both.
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    blendEquationAlpha: THREE.AddEquation,
    blendSrcAlpha: THREE.ZeroFactor,
    blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false;
  const scene = new THREE.Scene();
  scene.add(mesh);
  return { scene, uniforms: material.uniforms };
}

const STATUS = [
  [0, "Ignition · calibrating weights"],
  [1.95, "Warp · survey science → AI"],
  [3.3, "Arrival · estimate converged"],
];

// ── Sequence ────────────────────────────────────────────────────────────────
function run(overlay, api, hooks) {
  const html = document.documentElement;
  const canvas = overlay.querySelector(".intro__canvas");
  if (!canvas) return false;
  const hud = {
    v: overlay.querySelector("[data-v]"),
    d: overlay.querySelector("[data-d]"),
    status: overlay.querySelector("[data-status]"),
    bar: overlay.querySelector(".intro__bar i"),
  };
  const small = Math.min(window.innerWidth, window.innerHeight) < 600;

  // An alpha canvas, though every pixel is opaque until the lens opens. The
  // compositor cannot treat it as an occluder, so the page beneath stays
  // painted through the flight and the reveal has nothing left to raster.
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch (e) {
    return false;
  }
  // The nebula is a full-screen shader, so cap the drawing buffer near 2.6 MP
  // and let a slow device step down once more after its first frames.
  let quality = 1;
  const pixelRatioFor = () => Math.max(0.8, quality * Math.max(1, Math.min(
    window.devicePixelRatio || 1, small ? 1.5 : 1.75, Math.sqrt(2.6e6 / (window.innerWidth * window.innerHeight))
  )));
  renderer.setPixelRatio(pixelRatioFor());
  renderer.setClearColor(SPACE, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.autoClear = false;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, 0.05, 400);
  const globeScene = new THREE.Scene();
  const globeCam = new THREE.PerspectiveCamera(HERO_FOV, 1, 0.05, 100);
  const glowMap = glowTexture();
  const env = buildEnvironment(renderer);
  const nebula = buildNebula();
  const stars = buildStars(small ? 1900 : 3600, renderer.getPixelRatio());
  const ship = buildShip(env.texture, glowMap);
  const globe = buildGlobe(glowMap);
  const flash = glowSprite(glowMap, new THREE.Color(0xffffff), 1);
  flash.material.opacity = 0;
  const lensPass = buildLens();

  scene.add(nebula.mesh, stars.points, stars.lines, ship.group, flash);
  scene.add(new THREE.HemisphereLight(ACCENT, SPACE, 0.6));
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(-3, 4, 5);
  const rim = new THREE.DirectionalLight(FLARE, 2.2);
  rim.position.set(4, 1.5, -6);
  scene.add(key, rim);
  globeScene.add(globe.group);

  const shipHero = new THREE.Vector3(small ? 0 : 0.1, -0.3, -1.4);
  const camBase = new THREE.Vector3();
  const shipStart = new THREE.Vector3();
  let lens = { x: window.innerWidth / 2, y: window.innerHeight / 2, end: 1, r0: 0 };
  let match = false;
  let target = null;
  const box = { cx: 0, cy: 0, h: 1, zoom: 1.45 };

  // Where the hero draws its globe, if that is on screen; else a centred box.
  // React may not have committed when the flight starts, and fonts can still
  // move the hero, so this runs a few times a second until the lens opens.
  function measure() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const el = document.querySelector(".hero__scene");
    if (el) {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      if (r.height >= 160 && cx > 0 && cx < vw && cy > 0 && cy < vh) {
        match = true;
        return { cx, cy, h: r.height, zoom: Math.max(1, parseFloat(el.getAttribute("data-scene-zoom")) || 1) };
      }
    }
    match = false;
    return { cx: vw / 2, cy: vh * 0.46, h: Math.min(vh * 0.6, vw * 0.95), zoom: 1.45 };
  }

  // Frame the globe camera as a window onto an on-axis view centred on the
  // hero box: the explainer's own projection, placed where the hero draws it.
  function applyBox() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const halfW = Math.max(box.cx, vw - box.cx);
    const halfH = Math.max(box.cy, vh - box.cy);
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(HERO_FOV / 2));
    const dist = HERO_DIST / box.zoom;
    globeCam.fov = THREE.MathUtils.radToDeg(2 * Math.atan(tanHalf * (2 * halfH) / box.h));
    globeCam.position.set(0, 0, dist);
    globeCam.setViewOffset(2 * halfW, 2 * halfH, halfW - box.cx, halfH - box.cy, vw, vh);
    const globeR = (Math.tan(Math.asin(1 / dist)) / tanHalf) * (box.h / 2);
    lens = { x: box.cx, y: box.cy, end: Math.hypot(halfW, halfH), r0: match ? globeR * 0.2 : 0 };
  }

  function frameGlobe() {
    target = measure();
    Object.assign(box, target);
    applyBox();
  }

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const pr = pixelRatioFor();
    renderer.setPixelRatio(pr);
    renderer.setSize(w, h, false);
    stars.uniforms.uPixelRatio.value = pr;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    nebula.uniforms.uAspect.value.set(Math.max(1, w / h), Math.max(1, h / w));
    // Portrait screens pull the camera back until the ship spans ~68% width.
    const fit = SHIP_SPAN / (0.68 * camera.aspect * 2 * Math.tan(THREE.MathUtils.degToRad(27.5)));
    camBase.set(0, 0.22, shipHero.z + Math.max(6.4, fit));
    shipStart.set(2.7, -1.9, camBase.z - 1.6);
    frameGlobe();
  }

  let t0 = 0;
  let last = 0;
  let travel = 0;
  let exitAt = null;
  let raf = 0;
  let frameNo = 0;
  let statusIdx = 0;
  let done = false;
  let arrived = false;
  const samples = [];
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function dispose() {
    const free = (obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach((m) => m.dispose());
    };
    scene.traverse(free);
    globeScene.traverse(free);
    lensPass.scene.traverse(free);
    glowMap.dispose();
    env.dispose();
    renderer.dispose();
    if (renderer.forceContextLoss) renderer.forceContextLoss();
  }

  function beginExit(t) {
    if (exitAt !== null) return;
    exitAt = t;
    overlay.classList.add("is-leaving");
    html.setAttribute("data-intro", "leaving");
    if (hooks && hooks.handoff) hooks.handoff(t);
    api.reveal();
  }

  // Scroll and swipe inside the first instant are ignored (momentum carried
  // over from the previous page). A key or a click is deliberate: if it lands
  // before the first frame or inside that instant it is queued, not dropped.
  let pendingSkip = false;
  function skip(e) {
    if (done || exitAt !== null) return;
    const deliberate = !e || e.type === "keydown" || e.type === "pointerdown";
    const t = t0 ? (performance.now() - t0) / 1000 : 0;
    if (t0 && t >= SKIP_GRACE) beginExit(t);
    else if (deliberate) pendingSkip = true;
  }

  function onKey(e) {
    if (exitAt !== null || e.key === "Tab" || e.metaKey || e.ctrlKey || e.altKey || /^(Shift|Control|Alt|Meta)$/.test(e.key)) return;
    e.preventDefault();
    e.stopPropagation();
    skip(e);
  }
  function onPointerMove(e) {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
  }
  function onHidden() { if (document.hidden) finish(); }
  function onMotion(e) { if (e.matches) finish(); }
  function onLost() { finish(); }

  const listeners = [
    [window, "keydown", onKey, true],
    [window, "wheel", skip, { passive: true }],
    [window, "touchmove", skip, { passive: true }],
    [window, "pointermove", onPointerMove, { passive: true }],
    [window, "resize", resize, { passive: true }],
    [overlay, "pointerdown", skip, false],
    [document, "visibilitychange", onHidden, false],
    [canvas, "webglcontextlost", onLost, false],
  ];
  const attach = () => {
    listeners.forEach(([target, type, fn, opts]) => target.addEventListener(type, fn, opts));
    if (motion.addEventListener) motion.addEventListener("change", onMotion);
  };
  const detach = () => {
    listeners.forEach(([target, type, fn, opts]) => target.removeEventListener(type, fn, opts));
    if (motion.removeEventListener) motion.removeEventListener("change", onMotion);
  };

  function setStatus(text) {
    hud.status.classList.add("is-out");
    setTimeout(() => {
      hud.status.textContent = text;
      hud.status.classList.remove("is-out");
    }, 220);
  }

  function step(now) {
    if (!t0) t0 = now;
    const t = (now - t0) / 1000;
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;

    // One quality step-down if the first second runs below ~48 fps.
    if (last && frameNo > 8 && samples.length < 30) {
      samples.push(now - last);
      if (samples.length === 30 && quality === 1) {
        const median = samples.slice().sort((a, b) => a - b)[15];
        if (median > 20.5) { quality = 0.72; resize(); }
      }
    }
    last = now;
    frameNo += 1;

    if (exitAt === null && (t >= AUTO_EXIT || (pendingSkip && t >= SKIP_GRACE))) beginExit(t);
    const exitP = exitAt === null ? 0 : clamp01((t - exitAt) / EXIT);

    // Speed: a slow drift, an ease into warp, then a long exponential settle.
    const up = easeInCubic(seg(t, 2.0, 3.2));
    const down = easeOutExpo(seg(t, 3.2, 4.4));
    const warp = t < 3.2 ? up : 1 - down;
    const speed = 0.9 + 74 * warp;
    travel += speed * dt;

    const fade = easeOutCubic(seg(t, 0, 0.9));
    stars.uniforms.uTime.value = t;
    stars.uniforms.uTravel.value = travel;
    stars.uniforms.uStreak.value = Math.min(9, speed * 0.11);
    stars.uniforms.uFade.value = fade * (1 - exitP * 0.6);
    stars.uniforms.uWarp.value = warp;
    stars.lineMat.uniforms.uOpacity.value = clamp01((speed - 2.5) / 14);
    nebula.uniforms.uTime.value = t;
    nebula.uniforms.uWarp.value = warp;
    nebula.uniforms.uFade.value = fade;

    // A light, damped parallax toward the pointer.
    const follow = 1 - Math.exp(-dt * 2.5);
    pointer.x += (pointer.tx - pointer.x) * follow;
    pointer.y += (pointer.ty - pointer.y) * follow;

    // Ship: glide in banking, a held hero beat, then punch into warp.
    const enter = easeOutCubic(seg(t, 0.25, 2.0));
    const go = easeInCubic(seg(t, 2.0, 3.05));
    const hold = enter * (1 - go);
    const bob = Math.sin(t * 1.7) * 0.045;
    ship.group.position.set(
      lerp(shipStart.x, shipHero.x, enter),
      lerp(shipStart.y, shipHero.y, enter) + bob * enter + go * 0.7,
      lerp(shipStart.z, shipHero.z, enter) - go * 75
    );
    ship.group.rotation.set(
      lerp(-0.16, 0.06, enter) + Math.sin(t * 1.3) * 0.02 + pointer.y * 0.06 * hold,
      lerp(0.55, 0, enter) - pointer.x * 0.08 * hold,
      lerp(-0.78, 0.03, enter) + Math.sin(t * 0.9) * 0.025 - pointer.x * 0.12 * hold
    );
    ship.group.visible = t < 3.15;
    ship.update(t, 0.25 + 0.6 * easeOutCubic(seg(t, 0.5, 1.6)) + 0.8 * go);

    // The jump: a white flash where the ship vanishes into the streaks.
    const flashK = Math.exp(-Math.pow((t - 3.05) / 0.14, 2));
    flash.position.copy(ship.group.position);
    flash.scale.setScalar(2 + flashK * 14);
    flash.material.opacity = flashK * 0.9;

    // Camera: wider lens and a fine shake at speed.
    camera.fov = 55 + 24 * warp;
    camera.updateProjectionMatrix();
    const shake = 0.035 * warp;
    camera.position.set(
      camBase.x + Math.sin(t * 37) * shake + Math.sin(t * 0.45) * 0.08 + pointer.x * 0.3,
      camBase.y + Math.cos(t * 29) * shake - pointer.y * 0.18,
      camBase.z
    );
    const arrive = easeOutCubic(seg(t, 3.35, 4.4));
    camera.lookAt(lerp(ship.group.position.x * 0.25, 0, warp), lerp(-0.2, 0.05, arrive), -12);

    // Arrival: the globe flies in along its own view axis and settles where
    // the hero will draw it, gliding after the hero box if layout moves it.
    // Centred (no hero globe on screen), it drifts closer and dissolves.
    if (exitAt === null) {
      if (frameNo % 12 === 0) target = measure();
      if (target) {
        const k = arrive > 0 ? 1 - Math.exp(-dt * 6) : 1;
        box.cx += (target.cx - box.cx) * k;
        box.cy += (target.cy - box.cy) * k;
        box.h += (target.h - box.h) * k;
        box.zoom = target.zoom;
        applyBox();
      }
    }
    const fadeOut = match ? 1 : 1 - easeInCubic(exitP);
    globe.set(arrive * fadeOut, 1 - exitP);
    globe.group.position.z = lerp(-26, 0, arrive) + (match ? 0 : easeInCubic(exitP) * 0.9);
    globe.spin(t);

    renderer.clear();
    renderer.render(scene, camera);
    if (globe.group.visible) {
      renderer.clearDepth();
      renderer.render(globeScene, globeCam);
    }
    if (exitAt !== null) {
      const pr = renderer.getPixelRatio();
      const feather = 0.16 * Math.max(window.innerWidth, window.innerHeight);
      const u = lensPass.uniforms;
      u.uCenter.value.set(lens.x * pr, (window.innerHeight - lens.y) * pr);
      u.uFeather.value = feather * pr;
      u.uRadius.value = lerp(lens.r0, lens.end + feather, easeInOutCubic(exitP)) * pr;
      u.uGlow.value = Math.sin(Math.PI * Math.min(1, exitP * 1.15));
      renderer.render(lensPass.scene, camera);
    }

    // HUD: telemetry at ~15 fps (text-node edits, which the app's childList
    // observer ignores), phase captions, progress.
    if (frameNo % 4 === 0) {
      hud.v.firstChild.nodeValue = (speed * 0.13).toFixed(2) + "c";
      hud.d.firstChild.nodeValue = (travel * 0.109).toFixed(2) + " ly";
    }
    const nextStatus = STATUS.reduce((idx, [at], i) => (t >= at ? i : idx), 0);
    if (nextStatus !== statusIdx) {
      statusIdx = nextStatus;
      setStatus(STATUS[statusIdx][1]);
    }
    if (!arrived && t >= 3.55 && exitAt === null) {
      arrived = true;
      overlay.classList.add("is-arrived");
    }
    hud.bar.style.transform = "scaleX(" + (exitAt === null ? Math.min(1, t / AUTO_EXIT) : 1).toFixed(4) + ")";
    // The cover's flat backdrop gives way once the canvas holds a frame.
    if (frameNo === 1) overlay.classList.add("is-live");
    if (exitP >= 1) finish();
  }

  function frame(now) {
    raf = 0;
    if (done) return;
    try {
      step(now);
    } catch (e) {
      finish();
      return;
    }
    if (!done) raf = requestAnimationFrame(frame);
  }

  function finish() {
    if (done) return;
    done = true;
    if (raf) cancelAnimationFrame(raf);
    detach();
    try { dispose(); } catch (e) { /* context already gone */ }
    if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
    html.setAttribute("data-intro", "landed");
    try { localStorage.setItem("intro-seen", String(Date.now())); } catch (e) { /* storage blocked */ }
    api.finish(); // also drops ?intro= from the URL
    // The hero's arrival transitions are keyed to "landed"; drop the flag
    // once they have played out.
    setTimeout(() => {
      if (html.getAttribute("data-intro") === "landed") html.removeAttribute("data-intro");
    }, 1700);
  }

  function start() {
    if (html.getAttribute("data-intro") !== "cover") {
      done = true;
      dispose();
      return;
    }
    html.setAttribute("data-intro", "running");
    attach();
    raf = requestAnimationFrame(frame);
  }

  function fail() {
    if (done) return;
    done = true;
    if (raf) cancelAnimationFrame(raf);
    detach();
    try { dispose(); } catch (e) { /* context already gone */ }
    if (html.getAttribute("data-intro") === "running") html.setAttribute("data-intro", "cover");
    api.abort(false);
  }

  resize();
  // Compile every program before the clock starts -- off the main thread
  // where the browser allows it -- so no early frame stalls on a shader.
  const compile = (s, c) => (renderer.compileAsync ? renderer.compileAsync(s, c) : Promise.resolve(renderer.compile(s, c)));
  globe.set(1, 1); // compile the globe with every part visible
  compile(scene, camera)
    .then(() => compile(globeScene, globeCam))
    .then(() => compile(lensPass.scene, camera))
    .then(() => {
      globe.set(0, 1);
      start();
    })
    .catch(fail);
  return true;
}

// Called once when the explainers bundle evaluates. Acts only if the gate in
// index.html chose to play and has not already given up on the intro.
export function maybeStartIntro(hooks) {
  const api = window.PORTFOLIO_INTRO;
  if (!api || document.documentElement.getAttribute("data-intro") !== "cover") return;
  const overlay = document.getElementById("intro");
  let started = false;
  try {
    started = Boolean(overlay) && run(overlay, api, hooks);
  } catch (e) {
    started = false;
  }
  if (!started) api.abort(false);
}
