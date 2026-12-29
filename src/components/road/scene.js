/*
  The road. The car stays at the origin and the world moves past it. Choosing
  another rental type morphs the car and regrows the place around it.
*/
import {
  AmbientLight,
  BackSide,
  BoxGeometry,
  BufferAttribute,
  CanvasTexture,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  Fog,
  HemisphereLight,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  NeutralToneMapping,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Quaternion,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { CAR_SPECS, typeById } from "@/lib/carTypes";
import { createCar } from "./car";

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const LANE_FAR = -5.6; // far edge of the tarmac
const LANE_NEAR = 2.3;
const SPAN = 150; // length of roadside that repeats

/* small seeded random, so every visitor sees the same street */
function seeded(seed) {
  let a = seed;
  return () => {
    a = (a * 1664525 + 1013904223) % 4294967296;
    return a / 4294967296;
  };
}

function colored(geo, hex) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  if (g !== geo) geo.dispose();
  g.deleteAttribute("uv");
  const c = new Color(hex);
  const n = g.attributes.position.count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.toArray(arr, i * 3);
  g.setAttribute("color", new BufferAttribute(arr, 3));
  return g;
}
function merged(parts) {
  const g = mergeGeometries(parts);
  parts.forEach((p) => p.dispose());
  return g;
}

function treeGeometry(lite) {
  const trunk = new CylinderGeometry(0.1, 0.17, 1.7, 6);
  trunk.translate(0, 0.85, 0);
  const a = new IcosahedronGeometry(1.25, lite ? 0 : 1);
  a.scale(1, 1.15, 1);
  a.translate(0, 2.7, 0);
  const b = new IcosahedronGeometry(0.85, lite ? 0 : 1);
  b.translate(0.75, 2.1, 0.3);
  return merged([colored(trunk, "#6b5442"), colored(a, "#ffffff"), colored(b, "#e2ead8")]);
}

function palmGeometry() {
  const parts = [];
  let x = 0;
  for (let i = 0; i < 5; i++) {
    const seg = new CylinderGeometry(0.11 - i * 0.008, 0.13 - i * 0.008, 1.15, 6);
    x += i * 0.05;
    seg.rotateZ(-0.05 * i);
    seg.translate(x, 0.55 + i * 1.08, 0);
    parts.push(colored(seg, "#c2a585"));
  }
  for (let i = 0; i < 8; i++) {
    const leaf = new ConeGeometry(0.24, 2.3, 3, 4);
    leaf.scale(1, 1, 0.16);
    leaf.rotateZ(-Math.PI / 2);
    leaf.translate(1.1, 0, 0);
    const p = leaf.attributes.position;
    for (let k = 0; k < p.count; k++) {
      const lx = p.getX(k);
      p.setY(k, p.getY(k) + 0.28 * lx - 0.34 * lx * lx * 0.72);
    }
    leaf.rotateY((i / 8) * Math.PI * 2);
    leaf.translate(x + 0.05, 5.3, 0);
    parts.push(colored(leaf, i % 2 ? "#6d9a4e" : "#5a8743"));
  }
  const g = merged(parts);
  g.computeVertexNormals();
  return g;
}

function lampGeometry() {
  const post = new CylinderGeometry(0.05, 0.08, 5.4, 6);
  post.translate(0, 2.7, 0);
  const arm = new BoxGeometry(0.08, 0.08, 1.7);
  arm.translate(0, 5.36, 0.8);
  return merged([colored(post, "#8d9998"), colored(arm, "#8d9998")]);
}

/* A plain facade: rows of windows, some lit at night. */
function facadeTexture(night) {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 160;
  const g = c.getContext("2d");
  const r = seeded(night ? 11 : 7);
  g.fillStyle = night ? "#000" : "#fff";
  g.fillRect(0, 0, 128, 160);
  for (let y = 0; y < 5; y++)
    for (let x = 0; x < 4; x++) {
      const lit = r() > 0.45;
      g.fillStyle = night ? (lit ? "#ffcf87" : "#0b0f12") : "#75878a";
      g.fillRect(9 + x * 30, 10 + y * 31, 19, 20);
      if (!night) {
        g.fillStyle = "#a9babb";
        g.fillRect(9 + x * 30, 10 + y * 31, 19, 6);
      }
    }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  return t;
}

const FOG_GLSL = `
  vec3 haze(vec3 c, float d){ return mix(c, uFog, smoothstep(uNear, uFar, d)); }`;

export function createRoadScene(canvas, opts) {
  const { type = "Sedan", night = false, intro = false, lite = false, still = false, focus, onLost } = opts;

  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    stencil: false,
    powerPreference: "high-performance",
  });
  renderer.toneMapping = NeutralToneMapping;
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 260);
  const trash = [];
  const keep = (x) => (trash.push(x), x);

  /* ---------- reflections: a plain photo studio, built once ---------- */
  {
    const studio = new Scene();
    const box = (w, h, d, x, y, z, v) => {
      const m = new Mesh(
        new BoxGeometry(w, h, d),
        new MeshBasicMaterial({ color: new Color(v, v, v * 1.02), side: BackSide }),
      );
      m.position.set(x, y, z);
      studio.add(m);
      return m;
    };
    box(60, 30, 60, 0, 15, 0, 0.62);
    const ground = box(60, 0.4, 60, 0, -0.6, 0, 0.13);
    ground.material.side = 2;
    for (const [w, h, d, x, y, z, v] of [
      [22, 0.4, 5, 0, 14, 0, 7],
      [24, 3.4, 0.4, 0, 8, 18, 4.2],
      [24, 2.4, 0.4, 0, 9, -18, 3],
      [0.4, 4, 12, 20, 8, 0, 3.4],
    ]) {
      box(w, h, d, x, y, z, v).material.side = 2;
    }
    const pm = new PMREMGenerator(renderer);
    const rt = pm.fromScene(studio, 0.03);
    scene.environment = rt.texture;
    keep(rt);
    pm.dispose();
    studio.traverse((o) => {
      o.geometry?.dispose();
      o.material?.dispose();
    });
  }

  /* ---------- state that every place defines ---------- */
  const read = (t) => ({
    skyTop: new Color(t.sky[0]),
    skyLow: new Color(t.sky[1]),
    ground: new Color(t.ground),
    road: new Color(t.road),
    far: new Color(t.far),
    sun: new Color(t.sun),
    paint: new Color(t.paint),
    light: t.light,
    night: t.dark ? 1 : 0,
    hills: t.hills,
    city: t.city,
    sea: t.sea,
    tree: t.props.tree,
    building: t.props.building,
    palm: t.props.palm,
    lamp: t.props.lamp,
  });
  const copyPlace = (p) => {
    const o = {};
    for (const k in p) o[k] = p[k].isColor ? p[k].clone() : p[k];
    return o;
  };
  const place = read(typeById(type, night));
  let from = copyPlace(place);
  let to = place;
  const spec = { ...CAR_SPECS[typeById(type).id] };
  let specFrom = { ...spec };
  let specTo = spec;
  let morph = 1;

  /* ---------- lights ---------- */
  const hemi = new HemisphereLight("#ffffff", "#888888", 1.4);
  const sun = new DirectionalLight("#ffffff", 2.2);
  sun.position.set(6, 10, 9);
  const fill = new AmbientLight("#ffffff", 0.25);
  scene.add(hemi, sun, fill);
  scene.fog = new Fog("#ffffff", 34, 120);

  /* ---------- sky ---------- */
  const shared = {
    uFog: { value: new Color() },
    uNear: { value: 34 },
    uFar: { value: 120 },
  };
  const sky = new Mesh(
    keep(new SphereGeometry(200, 24, 14)),
    keep(
      new ShaderMaterial({
        side: BackSide,
        depthWrite: false,
        uniforms: {
          uTop: { value: new Color() },
          uLow: shared.uFog,
          uSun: { value: new Color() },
          uNight: { value: 0 },
        },
        vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
        fragmentShader: `
          varying vec3 vP; uniform vec3 uTop,uLow,uSun; uniform float uNight;
          void main(){
            float h = clamp(vP.y * 2.4, 0., 1.);
            vec3 c = mix(uLow, uTop, pow(h, .72));
            float s = max(dot(normalize(vP), normalize(vec3(-.35,.16,-.9))), 0.);
            c = mix(c, uSun, pow(s, 26.) * .55 * (1. - uNight * .55) + pow(s, 900.) * (1. - uNight * .4));
            // stars, thinning out towards the horizon
            vec3 p = vP * 90.; vec3 id = floor(p);
            float r = fract(sin(dot(id, vec3(12.99,78.23,37.72))) * 43758.55);
            float star = step(.988, r) * smoothstep(.34, .0, length(fract(p) - .5));
            c += vec3(.75,.85,1.) * star * uNight * smoothstep(.1, .5, vP.y) * fract(r * 517.);
            gl_FragColor = vec4(c, 1.);
            #include <colorspace_fragment>
          }`,
      }),
    ),
  );
  sky.renderOrder = -10;
  scene.add(sky);

  /* ---------- ground, road markings and sea in one plane ---------- */
  const groundU = {
    ...shared,
    uGround: { value: new Color() },
    uRoad: { value: new Color() },
    uSeaC: { value: new Color("#3c9fb4") },
    uTravel: { value: 0 },
    uSea: { value: 0 },
    uNight: { value: 0 },
    uTime: { value: 0 },
  };
  const ground = new Mesh(
    keep(new PlaneGeometry(300, 260).rotateX(-Math.PI / 2)),
    keep(
      new ShaderMaterial({
        uniforms: groundU,
        vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
        fragmentShader: `
          varying vec3 vW;
          uniform vec3 uGround,uRoad,uSeaC,uFog; uniform float uNear,uFar,uTravel,uSea,uNight,uTime;
          ${FOG_GLSL}
          float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3,289.1))) * 43758.5453); }
          float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
            return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
          float band(float v, float c, float w){ float a = fwidth(v) + .0001; return smoothstep(w + a, w - a, abs(v - c)); }
          void main(){
            float x = mod(vW.x + uTravel, 480.); float z = vW.z;
            float d = length(vW - cameraPosition);
            float near = 1. - smoothstep(12., 46., d);
            // verge
            float n = noise(vec2(x * .55, z * .55));
            vec3 c = uGround * (.93 + .12 * n + near * .07 * (noise(vec2(x*5., z*5.)) - .5));
            // sea, with a pale shoreline
            float shore = -15. + 1.6 * sin(x * .11) + .9 * sin(x * .27);
            float inSea = smoothstep(shore + .4, shore - .4, z) * uSea;
            float swell = sin(z * 1.5 + uTime * .9 + noise(vec2(x*.2, z*.4)) * 5.);
            vec3 sea = uSeaC * (1. + .10 * swell * smoothstep(70., 16., d));
            sea = mix(sea, vec3(.93,.97,.95), smoothstep(1.5, .2, shore - z + .5*swell) * .8);
            sea *= 1. - uNight * vec3(.86,.76,.58);
            c = mix(c, sea, inSea);
            // tarmac
            float aw = fwidth(z) + .001;
            float onRoad = smoothstep(${LANE_FAR.toFixed(2)} - aw, ${LANE_FAR.toFixed(2)} + aw, z) * (1. - smoothstep(${LANE_NEAR.toFixed(2)} - aw, ${LANE_NEAR.toFixed(2)} + aw, z));
            vec3 r = uRoad * (.97 + near * .10 * (hash(floor(vec2(x, z) * 34.)) - .5));
            r *= 1. - .05 * (band(z, .78, .26) + band(z, -.78, .26));
            float dashX = abs(fract(x / 6.) - .5) * 6.;
            float ax = fwidth(vW.x) + .001;
            float dash = band(z, -1.72, .075) * smoothstep(1.5 + ax, 1.5 - ax, dashX);
            float edge = band(z, ${(LANE_NEAR - 0.35).toFixed(2)}, .06) + band(z, ${(LANE_FAR + 0.35).toFixed(2)}, .06);
            vec3 white = vec3(.93,.94,.91) * (1. - uNight * .35);
            r = mix(r, white, clamp(dash + edge, 0., 1.) * .92);
            // headlight pools
            float beam = uNight * smoothstep(2., 4.2, vW.x) * (1. - smoothstep(5., 17., vW.x)) * exp(-pow(z / (.65 + vW.x * .11), 2.));
            r += vec3(.85,.80,.62) * beam * .52;
            c = mix(c, r, onRoad);
            gl_FragColor = vec4(haze(c, d), 1.);
            #include <colorspace_fragment>
          }`,
      }),
    ),
  );
  ground.position.z = -40;
  scene.add(ground);

  /* ---------- horizon: hills that can turn into a skyline ---------- */
  const horizon = [
    { z: -46, h: 7, f: 0.05, mixFar: 0.05, move: 0.42 },
    { z: -66, h: 12, f: 0.032, mixFar: 0.4, move: 0.24 },
    { z: -92, h: 20, f: 0.02, mixFar: 0.68, move: 0.1 },
  ].map((l, i) => {
    const u = {
      ...shared,
      uFarC: { value: new Color() },
      uH: { value: l.h },
      uAmp: { value: 0 },
      uCity: { value: 0 },
      uNight: groundU.uNight,
      uOff: { value: 0 },
      uF: { value: l.f },
      uMix: { value: l.mixFar },
      uSeed: { value: i * 37.7 },
    };
    const m = new Mesh(
      keep(new PlaneGeometry(420, l.h * 1.6)),
      keep(
        new ShaderMaterial({
          uniforms: u,
          transparent: true,
          depthWrite: false,
          vertexShader: `varying vec2 vP; void main(){ vP = vec2(position.x, uv.y * ${(l.h * 1.6).toFixed(2)}); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
          fragmentShader: `
            varying vec2 vP; uniform vec3 uFarC,uFog; uniform float uH,uAmp,uCity,uNight,uOff,uF,uMix,uSeed;
            float hash(float p){ return fract(sin(p * 91.17 + uSeed) * 4758.5); }
            void main(){
              float x = vP.x + uOff;
              float hill = .5 + .28 * sin(x * uF + uSeed) + .16 * sin(x * uF * 2.3 + uSeed * 2.) + .06 * sin(x * uF * 6.1);
              float cell = 3.6; float id = floor(x / cell); float inCell = fract(x / cell);
              float block = .22 + .75 * pow(hash(id), 1.6); block *= step(.05, inCell);
              float top = mix(hill * uAmp, max(block, .2) * .95, uCity) * uH;
              float a = 1. - smoothstep(top - fwidth(vP.y) - .02, top + .02, vP.y);
              if (a < .01) discard;
              vec3 c = mix(uFarC, uFog, uMix + .18 * (1. - vP.y / uH));
              vec2 w = vec2(fract(inCell * 5.), fract(vP.y / .72));
              float lit = step(.3, w.x) * step(w.x, .72) * step(.35, w.y) * step(w.y, .75) * step(.62, hash(id * 13. + floor(inCell * 5.) * 7. + floor(vP.y / .72) * 3.));
              c += vec3(.85,.62,.32) * lit * uCity * uNight * (.62 - uMix * .5);
              gl_FragColor = vec4(c, a);
              #include <colorspace_fragment>
            }`,
        }),
      ),
    );
    m.position.set(0, l.h * 0.8 - 0.3, l.z);
    m.renderOrder = -5 - i;
    scene.add(m);
    return { mesh: m, u, move: l.move };
  });

  /* ---------- roadside ---------- */
  const facade = keep(facadeTexture(false));
  const facadeNight = keep(facadeTexture(true));
  const plain = keep(new MeshLambertMaterial({ vertexColors: true }));
  const houseMat = keep(
    new MeshLambertMaterial({ map: facade, emissive: "#ffffff", emissiveMap: facadeNight, emissiveIntensity: 0 }),
  );
  const bulbMat = keep(new MeshBasicMaterial({ color: "#fff2cf" }));
  const postMat = keep(new MeshLambertMaterial({ vertexColors: true }));

  const many = lite ? 0.6 : 1;
  const rnd = seeded(4);
  const fields = [];
  const field = (key, geo, mat, count, place3, tints) => {
    const n = Math.max(6, Math.round(count));
    const mesh = new InstancedMesh(keep(geo), mat, n);
    mesh.frustumCulled = false;
    const items = [];
    for (let i = 0; i < n; i++) {
      const p = place3(i, n, rnd);
      items.push({ ...p, rank: (i * 0.618) % 1 });
      if (tints) mesh.setColorAt(i, new Color(tints[Math.floor(rnd() * tints.length)]));
    }
    scene.add(mesh);
    fields.push({ key, mesh, items });
    return mesh;
  };
  const along = (i, n, r, j = 0.7) => ((i + (r() - 0.5) * j) / n) * SPAN;

  field("tree", treeGeometry(lite), plain, 46 * many, (i, n, r) => ({
    x: along(i, n, r, 1.6), z: -9.4 - Math.pow(r(), 1.4) * 24, s: 0.85 + r() * 0.85, ry: r() * 6,
  }), ["#5f8a4a", "#74994f", "#4d7a4c", "#86a457"]);

  field("palm", palmGeometry(), plain, 16 * many, (i, n, r) => ({
    x: along(i, n, r, 0.5), z: -9.4 - (i % 3) * 1.7 - r(), s: 0.82 + r() * 0.34, ry: r() * 6,
    // plain white, only so it shares the trees' shader: a mix of tinted and
    // untinted meshes on one material makes three.js re-check it every frame
  }), ["#ffffff"]);

  const house = new BoxGeometry(6.4, 8, 5.4);
  house.translate(0, 4, 0);
  field("building", house, houseMat, 22, (i, n, r) => ({
    x: along(i, n, r, 0.12), z: -14.5 - r() * 2.4, s: 0.8 + r() * 0.28, sy: 0.42 + r() * 0.62, ry: 0,
  }), ["#e8dcc6", "#d9c1ab", "#cfd8d6", "#e9e6dc", "#c9a48e", "#b9c7c4"]);

  field("lamp", lampGeometry(), postMat, 9, (i, n) => ({ x: (i / n) * SPAN, z: -7, s: 1, ry: 0 }));
  const bulb = new BoxGeometry(0.24, 0.07, 0.6);
  bulb.translate(0, 5.3, 1.5);
  field("lamp", bulb, bulbMat, 9, (i, n) => ({ x: (i / n) * SPAN, z: -7, s: 1, ry: 0 }));

  // reflector posts: always there, they give the road its speed
  const post = new BoxGeometry(0.11, 0.85, 0.09);
  post.translate(0, 0.42, 0);
  const cap = new BoxGeometry(0.115, 0.16, 0.095);
  cap.translate(0, 0.68, 0);
  field("post", merged([colored(post, "#f3f4ef"), colored(cap, "#c4291f")]), postMat, 15, (i, n) => ({
    x: (i / n) * SPAN, z: -6.4, s: 1, ry: 0,
  }));

  /* ---------- car and its shadow ---------- */
  const car = createCar({ lite });
  scene.add(car.group);
  const shadow = new Mesh(
    keep(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2)),
    keep(
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        vertexShader: `varying vec2 vU; void main(){ vU = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
        fragmentShader: `varying vec2 vU; void main(){
          vec2 q = abs(vU); float d = length(max(q - vec2(.66,.42), 0.) / vec2(.34,.58));
          gl_FragColor = vec4(.03,.05,.05, .66 * pow(1. - clamp(d,0.,1.), 1.7)); }`,
      }),
    ),
  );
  shadow.position.y = 0.012;
  scene.add(shadow);

  /* ---------- apply a (possibly in-between) place ---------- */
  const now = copyPlace(place);
  const treeTint = new Color();
  function applyPlace(t) {
    for (const k in now) {
      if (now[k].isColor) now[k].copy(from[k]).lerp(to[k], t);
      else now[k] = mix(from[k], to[k], t);
    }
    shared.uFog.value.copy(now.skyLow);
    scene.fog.color.copy(now.skyLow);
    sky.material.uniforms.uTop.value.copy(now.skyTop);
    sky.material.uniforms.uSun.value.copy(now.sun);
    sky.material.uniforms.uNight.value = now.night;
    groundU.uGround.value.copy(now.ground);
    groundU.uRoad.value.copy(now.road);
    groundU.uSea.value = now.sea;
    groundU.uNight.value = now.night;
    for (const l of horizon) {
      l.u.uFarC.value.copy(now.far);
      l.u.uAmp.value = now.hills * (l.move > 0.2 ? 1 - now.sea : 1);
      l.u.uCity.value = clamp(now.city, 0, 1) > 0.5 ? (now.city - 0.5) * 2 : 0;
    }
    hemi.color.copy(now.skyTop).lerp(treeTint.set("#ffffff"), 0.5);
    hemi.groundColor.copy(now.ground);
    hemi.intensity = 1.9 * now.light;
    sun.color.copy(now.sun);
    sun.intensity = 2.5 * now.light;
    scene.environmentIntensity = mix(0.32, 0.92, clamp(now.light, 0, 1));
    houseMat.emissiveIntensity = now.night * 0.95;
    bulbMat.color.set(now.night > 0.5 ? "#fff0c4" : "#dfe5e2");
    car.paintColor.copy(now.paint);
    car.setLights(now.night);
  }
  function applySpec(t) {
    for (const k in specTo) spec[k] = mix(specFrom[k], specTo[k], t);
    car.setSpec(spec);
    shadow.scale.set(spec.L * 1.24, 1, spec.W * 1.62);
  }

  const m4 = new Matrix4();
  const pos = new Vector3();
  const scl = new Vector3();
  const q = new Quaternion();
  const up = new Vector3(0, 1, 0);
  let travel = 0;
  function layRoadside() {
    for (const f of fields) {
      const amount = f.key === "post" ? 1 : now[f.key];
      f.mesh.visible = amount > 0.01;
      if (!f.mesh.visible) continue;
      f.items.forEach((it, i) => {
        // each object has its own threshold, so places thin out and fill up
        const grow = clamp((amount - it.rank * 0.86) * 7, 0, 1);
        const x = ((((it.x - travel) % SPAN) + SPAN) % SPAN) - SPAN / 2;
        pos.set(x, 0, it.z);
        q.setFromAxisAngle(up, it.ry);
        const s = it.s * (grow > 0 ? 1 - Math.pow(1 - grow, 3) : 0) || 0.0001;
        scl.set(s, s * (it.sy || 1), s);
        m4.compose(pos, q, scl);
        f.mesh.setMatrixAt(i, m4);
      });
      f.mesh.instanceMatrix.needsUpdate = true;
    }
  }

  /* ---------- camera ---------- */
  const REST = 0.86; // front three-quarter view
  let yaw = REST;
  let yawTo = REST;
  let nudgeX = 0;
  let nudgeY = 0;
  let nx = 0;
  let ny = 0;
  let width = 1;
  let height = 1;
  const look = new Vector3();
  function aim() {
    const f = focus?.(width, height) || { x: 0.5, y: 0.6, size: 0.6 };
    // distance at which the car fills the asked-for share of the width
    const vfov = (camera.fov * Math.PI) / 180;
    const across = 5.3 / f.size;
    const dist = clamp(across / 2 / Math.tan(vfov / 2) / camera.aspect, 6.5, 26);
    const a = yaw + nx * 0.05;
    const lift = 0.13 + ny * 0.025;
    camera.position.set(
      Math.cos(a) * Math.cos(lift) * dist,
      0.62 + Math.sin(lift) * dist,
      Math.sin(a) * Math.cos(lift) * dist,
    );
    look.set(0, 0.62, 0);
    camera.lookAt(look);
    camera.setViewOffset(width, height, (0.5 - f.x) * width, (0.5 - f.y) * height, width, height);
  }

  /* ---------- size and quality ---------- */
  let dprCap = lite ? 1.5 : 1.75;
  function resize() {
    const r = canvas.parentElement.getBoundingClientRect();
    width = Math.max(1, Math.round(r.width));
    height = Math.max(1, Math.round(r.height));
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (!running) draw(0);
  }

  let running = false;
  let raf = 0;
  let last = 0;
  let speed = still ? 0 : 1;
  let speedTo = speed;
  let clock = 0;
  let slow = 0;
  let frames = 0;
  let half = false;
  let arrive = intro && !still ? 0 : 1; // 0 = still off screen, 1 = in place
  let leave = 0; // follows the page as the hero scrolls away
  let leaveTo = 0;

  function draw(dt) {
    clock += dt;
    if (morph < 1) {
      morph = Math.min(1, morph + dt / 1.05);
      const e = ease(morph);
      applyPlace(e);
      applySpec(e);
    }
    speed += (speedTo - speed) * Math.min(1, dt * 2.2);
    // ease off through a change of car, then pull away again
    if (arrive < 1) arrive = Math.min(1, arrive + dt / 1.7);
    leave += (leaveTo - leave) * Math.min(1, dt * 6);
    const v = (1 + (1 - arrive) * 0.8 + leave * 1.6) * 11 * speed * (1 - 0.55 * Math.sin(Math.PI * morph) * (morph < 1 ? 1 : 0));
    travel = (travel + v * dt) % (SPAN * 480);
    car.roll(v * dt);
    groundU.uTravel.value = travel % 480;
    groundU.uTime.value = clock % 600;
    for (const l of horizon) l.u.uOff.value = (travel * l.move) % 20000;
    // a little life in the suspension
    const bob = speed * 0.006;
    car.group.position.y = Math.sin(clock * 7.3) * bob * 0.5 + Math.sin(clock * 3.1) * bob;
    const settle = 1 - Math.pow(1 - arrive, 3);
    const x = (settle - 1) * 13 + leave * leave * 9;
    car.group.position.x = x;
    shadow.position.x = x;
    // squats under power, dips as it slows to its mark
    car.group.rotation.z = leave * 0.016 - Math.sin(Math.PI * settle) * (1 - arrive) * 0.05;
    car.group.rotation.x = Math.sin(clock * 2.3) * bob * 0.35;

    yaw += (yawTo - yaw) * Math.min(1, dt * 7);
    nx += (nudgeX - nx) * Math.min(1, dt * 3);
    ny += (nudgeY - ny) * Math.min(1, dt * 3);
    aim();
    layRoadside();
    renderer.render(scene, camera);
  }

  function loop(t) {
    raf = requestAnimationFrame(loop);
    // an even 30 frames a second looks better than an uneven 40
    if (half && t - last < 30) return;
    const dt = Math.min(0.05, (t - last) / 1000 || 0);
    // if this device keeps missing frames: lower the resolution, then the rate
    // (loading and changes of car are always bumpy, so those don't count)
    if (last && t - last < 200 && clock > 3 && morph === 1) {
      frames++;
      if (t - last > 24) slow++;
      if (frames >= 90) {
        if (slow > 45 && !half) {
          if (dprCap > 1) {
            dprCap = Math.max(1, dprCap - 0.4);
            resize();
          } else half = true;
        }
        frames = slow = 0;
      }
    }
    last = t;
    draw(dt);
  }
  const start = () => {
    if (running || still) return;
    running = true;
    last = 0;
    raf = requestAnimationFrame(loop);
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(raf);
  };

  const lost = (e) => {
    e.preventDefault();
    stop();
    onLost?.();
  };
  canvas.addEventListener("webglcontextlost", lost);

  applyPlace(1);
  applySpec(1);
  resize();
  draw(0);

  return {
    start,
    stop,
    resize,
    setType(id, dark) {
      const t = typeById(id, dark);
      from = copyPlace(now);
      to = read(t);
      specFrom = { ...spec };
      specTo = CAR_SPECS[t.id];
      if (still) {
        morph = 1;
        applyPlace(1);
        applySpec(1);
        draw(0);
      } else morph = 0;
    },
    turn(dx) {
      yawTo = clamp(yawTo + dx, 0.3, Math.PI - 0.3);
      if (!running) {
        yaw = yawTo;
        draw(0);
      }
    },
    nudge(x, y) {
      nudgeX = x;
      nudgeY = y;
    },
    leave(p) {
      leaveTo = clamp(p, 0, 1);
    },
    drive(on) {
      speedTo = on ? 1 : 0;
    },
    dispose() {
      stop();
      canvas.removeEventListener("webglcontextlost", lost);
      car.dispose();
      fields.forEach((f) => f.mesh.dispose());
      trash.forEach((t) => t.dispose());
      renderer.dispose();
    },
  };
}
