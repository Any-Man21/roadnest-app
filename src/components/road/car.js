/*
  A car made of maths. One surface function describes the lower body and one
  describes the cabin; every visible part (paint, glass, lights, door lines) is
  a patch of those surfaces. Because the topology never changes, moving from a
  sedan to a van is just a change of numbers, so the car can morph.
*/
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  SphereGeometry,
  Vector2,
  Color,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const spow = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);

/* ---------- lower body ---------- */

// Bonnet, belt and boot height along the car (before the ends are rounded).
function topLine(s, x) {
  const h = s.L / 2;
  const bonnet = mix(s.hH, s.hN, Math.pow(clamp((x - s.A) / (h - s.A), 0, 1), 1.7));
  const belt = mix(s.hD, s.hB, smooth(-h, -h * 0.2, x));
  return mix(belt, bonnet, smooth(s.A - 0.5, s.A + 0.12, x));
}

const archOf = (s) => s.R + 0.055;

// Lower edge of the bodywork: straight sills with real cut-outs for the wheels.
function lowLine(s, x, inside) {
  const h = s.L / 2;
  let y = s.c + 0.1 * smooth(h - 0.42, h, Math.abs(x));
  if (inside) {
    const a = archOf(s);
    const dx = x - (inside > 0 ? s.xf : s.xr);
    y = Math.max(y, s.R + Math.sqrt(Math.max(0, a * a - dx * dx)));
  }
  return y;
}

// Half width of the body at x, with the corners rounded in plan.
function planWidth(s, x) {
  const n = clamp(Math.abs((2 * x) / s.L), 0, 1);
  const round = Math.pow(1 - Math.pow(n, s.p), 1 / s.p);
  const hip = (c) => Math.exp(-Math.pow((x - c) / 0.42, 2)) * 0.028;
  return (s.W / 2 - 0.028 + hip(s.xf) + hip(s.xr)) * round;
}

/*
  v runs over one half of the section: 0 = centre of the bonnet/boot,
  VS = the widest point of the flank, 1 = the sill.
*/
const VS = 0.55;
function bodyPoint(s, x, v, side, inside, out) {
  const h = s.L / 2;
  const w = planWidth(s, x);
  const end = 1 - Math.pow(clamp(Math.abs(x) / h, 0, 1), 14);
  const lo = lowLine(s, x, inside);
  let top = topLine(s, x);
  const waist = s.c + (top - s.c) * 0.6;
  top = mix(waist + 0.02, top, Math.pow(end, 0.45));
  const midY = Math.max(waist, lo + 0.012);

  if (v <= VS) {
    const th = (v / VS) * (Math.PI / 2);
    const e = 2 / 5.2;
    out[0] = x;
    out[1] = midY + Math.max(0.01, top - midY) * Math.pow(Math.cos(th), e);
    out[2] = side * w * Math.pow(Math.sin(th), e) * (1 - 0.03 * Math.cos(th));
  } else {
    const k = (v - VS) / (1 - VS);
    const y = mix(midY, lo, k);
    const drop = (midY - y) / Math.max(0.05, midY - s.c);
    out[0] = x;
    out[1] = y;
    // a soft crease half way down keeps the flank from looking inflated
    const crease = 0.016 * Math.exp(-Math.pow((drop - 0.42) / 0.16, 2));
    out[2] = side * w * (1 - 0.055 * drop * drop - crease);
  }
  return out;
}

/* ---------- cabin ---------- */

// Point on the cabin at plan position (nx, nz on a rounded unit square) and height t.
function cabinPoint(s, nx, nz, t, out, grow = 0) {
  const base = Math.min(s.hB, s.hH) - 0.12;
  const rho = Math.pow(Math.max(0, 1 - Math.pow(t, s.m)), 1 / s.m);
  const front = mix(s.A + 0.16, s.B, t);
  const back = mix(s.D - 0.1, s.C, t);
  const cx = mix((s.A + s.D) / 2, (s.B + s.C) / 2, t);
  const half = (s.W / 2 - 0.045) * mix(1, s.tw, smooth(0.12, 1, t));
  const px = nx >= 0 ? front - cx : cx - back;
  out[0] = cx + nx * rho * (px + grow);
  // the roof falls a little towards the back
  out[1] = base + (s.roof - base) * t * (1 - 0.035 * Math.pow(clamp(-nx, 0, 1), 2) * t) + grow * 0.3;
  out[2] = nz * rho * (half + grow);
  return out;
}
const PLAN = 4.6;
const across = (n) => Math.pow(Math.max(0, 1 - Math.pow(Math.abs(n), PLAN)), 1 / PLAN);

/* ---------- grids ---------- */

function grid(nu, nv, closed) {
  const geo = new BufferGeometry();
  const pos = new Float32Array(nu * nv * 3);
  const idx = [];
  const cu = closed ? nu : nu - 1;
  for (let i = 0; i < cu; i++) {
    const i2 = (i + 1) % nu;
    for (let j = 0; j < nv - 1; j++) {
      const a = i * nv + j;
      const b = i2 * nv + j;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  geo.setAttribute("position", new BufferAttribute(pos, 3));
  geo.setIndex(idx);
  return { geo, pos, nu, nv };
}

// Stations along the body. Doubled at each arch edge so the cut-outs stay crisp.
function stations(s, lite) {
  const h = s.L / 2;
  const a = archOf(s);
  const out = [];
  const arcN = lite ? 14 : 20;
  const endN = lite ? 12 : 16;
  const run = (from, to, n, inside) => {
    for (let i = 0; i <= n; i++) out.push([mix(from, to, i / n), inside]);
  };
  const arc = (c, inside) => {
    for (let i = 0; i <= arcN; i++)
      out.push([c - a * Math.cos((Math.PI * i) / arcN), inside]);
  };
  // rear end, bunched up where the corner turns
  for (let i = 0; i <= endN; i++)
    out.push([mix(-h, s.xr - a, 1 - Math.cos((Math.PI / 2) * (i / endN))), 0]);
  arc(s.xr, -1);
  run(s.xr + a, s.xf - a, lite ? 12 : 18, 0);
  arc(s.xf, 1);
  for (let i = 0; i <= endN; i++)
    out.push([mix(s.xf + a, h, Math.sin((Math.PI / 2) * (i / endN))), 0]);
  return out;
}

const P = [0, 0, 0];

export function createCar({ lite = false } = {}) {
  const group = new Group();
  const updaters = [];
  const disposables = [];
  const keep = (x) => (disposables.push(x), x);

  const paint = keep(
    new MeshStandardMaterial({ color: "#ffbf1f", roughness: 0.27, metalness: 0.18, envMapIntensity: 1.1, side: DoubleSide }),
  );
  const glass = keep(
    new MeshStandardMaterial({ polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, color: "#12201f", roughness: 0.06, metalness: 0.35, envMapIntensity: 1.25, side: DoubleSide }),
  );
  const trim = keep(new MeshStandardMaterial({ color: "#151b1b", roughness: 0.75, side: DoubleSide }));
  const seam = keep(new MeshBasicMaterial({ color: "#0d1212", transparent: true, opacity: 0.42, side: DoubleSide, forceSinglePass: true }));
  const lamp = keep(
    new MeshStandardMaterial({ color: "#f4f7f4", emissive: "#fff3d0", emissiveIntensity: 0.4, roughness: 0.2, side: DoubleSide }),
  );
  const tail = keep(
    new MeshStandardMaterial({ color: "#b3170f", emissive: "#ff2a16", emissiveIntensity: 0.4, roughness: 0.3, side: DoubleSide }),
  );
  const plateMat = keep(new MeshStandardMaterial({ color: "#f6f4e8", roughness: 0.6, side: DoubleSide }));

  const addMesh = (geo, mat) => {
    keep(geo);
    const m = new Mesh(geo, mat);
    m.frustumCulled = false;
    group.add(m);
    return m;
  };

  /* paint: body */
  {
    const st0 = stations({ L: 4, xf: 1, xr: -1, R: 0.3 }, lite).length;
    const half = lite ? 15 : 21;
    const nv = half * 2 - 1;
    const g = grid(st0, nv);
    addMesh(g.geo, paint);
    updaters.push((s) => {
      const st = stations(s, lite);
      let k = 0;
      for (let i = 0; i < st.length; i++) {
        for (let j = 0; j < nv; j++) {
          const q = (j - (half - 1)) / (half - 1); // -1 .. 1 across the car
          bodyPoint(s, st[i][0], Math.abs(q), q < 0 ? -1 : 1, st[i][1], P);
          g.pos[k++] = P[0];
          g.pos[k++] = P[1];
          g.pos[k++] = P[2];
        }
      }
      g.geo.attributes.position.needsUpdate = true;
      g.geo.computeVertexNormals();
    });
  }

  /* paint: cabin shell */
  {
    const nu = lite ? 44 : 64;
    const nv = lite ? 14 : 20;
    const g = grid(nu, nv, true);
    addMesh(g.geo, paint);
    updaters.push((s) => {
      let k = 0;
      for (let i = 0; i < nu; i++) {
        const a = (i / nu) * Math.PI * 2;
        const nx = spow(Math.cos(a), 2 / PLAN);
        const nz = spow(Math.sin(a), 2 / PLAN);
        for (let j = 0; j < nv; j++) {
          const q = j / (nv - 1);
          const t = Math.pow(Math.sin(q * (Math.PI / 2)), 2 / s.m) * (q === 0 ? 0 : 1);
          cabinPoint(s, nx, nz, t, P);
          g.pos[k++] = P[0];
          g.pos[k++] = P[1];
          g.pos[k++] = P[2];
        }
      }
      g.geo.attributes.position.needsUpdate = true;
      g.geo.computeVertexNormals();
    });
  }

  /* generic patch: fn(spec, u, v, out) */
  const patch = (nu, nv, mat, fn) => {
    const g = grid(nu, nv);
    const mesh = addMesh(g.geo, mat);
    updaters.push((s) => {
      let k = 0;
      for (let i = 0; i < nu; i++)
        for (let j = 0; j < nv; j++) {
          fn(s, i / (nu - 1), j / (nv - 1), P);
          g.pos[k++] = P[0];
          g.pos[k++] = P[1];
          g.pos[k++] = P[2];
        }
      g.geo.attributes.position.needsUpdate = true;
      g.geo.computeVertexNormals();
    });
    return mesh;
  };

  /* glass. Heights are in cabin units, so they follow the roof as it morphs. */
  const glassLow = (s) => {
    const base = Math.min(s.hB, s.hH) - 0.12;
    return clamp((s.hB + 0.045 - base) / (s.roof - base), 0, 0.9);
  };
  const G = 0.01;
  const nArc = lite ? 8 : 12;
  const nUp = lite ? 6 : 8;

  patch(nArc * 2, nUp, glass, (s, u, v, o) => {
    const lo = clamp((s.hH + 0.01 - (Math.min(s.hB, s.hH) - 0.12)) / (s.roof - Math.min(s.hB, s.hH) + 0.12), 0, 0.9);
    const nz = mix(-0.93, 0.93, u);
    cabinPoint(s, across(nz), nz, mix(lo, 0.9, v), o, G);
  });
  patch(nArc * 2, nUp, glass, (s, u, v, o) => {
    const nz = mix(-0.88, 0.88, u);
    cabinPoint(s, -across(nz), nz, mix(glassLow(s) + 0.03, 0.88, v), o, G);
  });
  for (const side of [-1, 1]) {
    // front and rear door windows, either side of the middle pillar
    const pane = (a, b) =>
      patch(nArc, nUp, glass, (s, u, v, o) => {
        const nx = mix(a, b, u);
        cabinPoint(s, nx, side * across(nx), mix(glassLow(s), 0.87, v), o, G);
      });
    pane(0.9, 0.1);
    pane(0.03, -0.86);
  }

  /* lights, grille, plates: patches of the nose and tail */
  const nose = (s, z, y, o, lift = 0.012) => {
    // find x on the front corner for a given width position
    const wMax = s.W / 2;
    const n = clamp(Math.abs(z) / wMax, 0, 0.995);
    o[0] = (s.L / 2) * Math.pow(1 - Math.pow(n, s.p), 1 / s.p) * 0.998 + lift;
    o[1] = y;
    o[2] = z;
  };
  const tailEnd = (s, z, y, o, lift = 0.012) => {
    nose(s, z, y, o, lift);
    o[0] = -o[0];
  };
  const noseTop = (s) => s.c + (s.hN - s.c) * 0.6;
  const tailTop = (s) => s.c + (s.hD - s.c) * 0.6;

  for (const side of [-1, 1]) {
    patch(10, 4, lamp, (s, u, v, o) => {
      const z = side * mix(0.56, 0.975, u) * (s.W / 2);
      // slim on the inside, taller towards the corner
      const open = mix(0.012, 0.05, Math.pow(u, 0.6));
      nose(s, z, noseTop(s) + 0.035 + mix(-open, open * 0.8, v), o, 0.012);
    });
    patch(10, 4, tail, (s, u, v, o) => {
      const z = side * mix(0.42, 0.965, u) * (s.W / 2);
      tailEnd(s, z, tailTop(s) + mix(-0.05, 0.06, v), o, 0.016);
    });
  }
  // lower grille and rear bumper insert
  patch(14, 3, trim, (s, u, v, o) => {
    const z = mix(-0.62, 0.62, u) * (s.W / 2);
    nose(s, z, mix(s.c + 0.09, noseTop(s) - 0.09, v), o, 0.014);
  });
  patch(14, 3, trim, (s, u, v, o) => {
    const z = mix(-0.7, 0.7, u) * (s.W / 2);
    tailEnd(s, z, mix(s.c + 0.09, s.c + 0.2, v), o, 0.014);
  });
  patch(4, 2, plateMat, (s, u, v, o) =>
    nose(s, mix(-0.24, 0.24, u), s.c + mix(0.14, 0.24, v), o, 0.03),
  );
  patch(4, 2, plateMat, (s, u, v, o) =>
    tailEnd(s, mix(-0.24, 0.24, u), tailTop(s) - mix(0.1, 0.2, v), o, 0.03),
  );

  /* door lines and handles, on both flanks */
  for (const side of [-1, 1]) {
    const line = (xOf) =>
      patch(2, 14, seam, (s, u, v, o) => {
        bodyPoint(s, xOf(s) + (u - 0.5) * 0.014, mix(VS * 0.86, 0.94, v), side, 0, o);
        o[2] += side * 0.004;
      });
    line((s) => Math.min(s.A - 0.12, s.xf - archOf(s) - 0.08));
    line((s) => mix(s.A, s.D, 0.45));
    line((s) => Math.max(mix(s.A, s.D, 0.84), s.xr + archOf(s) + 0.06));
    // sill
    patch(16, 3, trim, (s, u, v, o) => {
      const x = mix(s.xr + archOf(s) + 0.01, s.xf - archOf(s) - 0.01, u);
      bodyPoint(s, x, mix(0.93, 1, v), side, 0, o);
      o[2] += side * 0.006;
    });
    for (const at of [0.4, 0.76])
      patch(4, 2, trim, (s, u, v, o) => {
        const x = mix(s.A, s.D, at) + (u - 0.5) * 0.17;
        bodyPoint(s, x, 0.6, side, 0, o);
        o[1] += (v - 0.5) * 0.022 + 0.02;
        o[2] += side * 0.012;
      });
  }

  /* dark tub behind the arches, and mirrors */
  const tubGeo = keep(new BoxGeometry(1, 1, 1));
  const tub = new Mesh(tubGeo, trim);
  group.add(tub);
  const mirrorGeo = keep(new SphereGeometry(0.1, 14, 10).scale(0.75, 0.62, 1.1));
  const mirrors = [-1, 1].map((side) => {
    const m = new Mesh(mirrorGeo, paint);
    m.userData.side = side;
    group.add(m);
    return m;
  });

  /* wheels */
  const seg = lite ? 26 : 40;
  const tyreGeo = keep(
    new LatheGeometry(
      [
        [0.64, -0.3], [0.9, -0.33], [0.985, -0.27], [1, -0.12],
        [1, 0.12], [0.985, 0.27], [0.9, 0.33], [0.64, 0.3],
      ].map(([r, y]) => new Vector2(r, y)),
      seg,
    ).rotateX(Math.PI / 2),
  );
  const tyreMat = keep(new MeshStandardMaterial({ color: "#161a1a", roughness: 0.92, side: DoubleSide }));
  const rimMat = keep(new MeshStandardMaterial({ color: "#cfd6d6", roughness: 0.3, metalness: 0.75 }));
  const rimParts = [];
  for (let i = 0; i < 5; i++) {
    for (const d of [-0.085, 0.085]) {
      const b = new BoxGeometry(0.075, 0.5, 0.05);
      b.translate(d, 0.36, 0.25);
      b.rotateZ((i / 5) * Math.PI * 2);
      rimParts.push(b);
    }
  }
  const lip = new LatheGeometry([new Vector2(0.6, 0.29), new Vector2(0.665, 0.31), new Vector2(0.67, 0.2)], seg);
  lip.rotateX(Math.PI / 2);
  const hub = new CylinderGeometry(0.13, 0.13, 0.08, 14);
  hub.rotateX(Math.PI / 2);
  hub.translate(0, 0, 0.25);
  rimParts.push(lip, hub);
  const rimGeo = keep(mergeGeometries(rimParts));
  rimParts.forEach((g) => g.dispose());
  const discGeo = keep(new CylinderGeometry(0.65, 0.65, 0.1, seg).rotateX(Math.PI / 2));

  const liningGeo = keep(new CylinderGeometry(1.17, 1.17, 0.04, seg).rotateX(Math.PI / 2));
  const liningMat = keep(new MeshBasicMaterial({ color: "#0c1010" }));

  const wheels = [];
  for (const front of [true, false])
    for (const side of [-1, 1]) {
      const w = new Group();
      const spin = new Group();
      spin.add(new Mesh(tyreGeo, tyreMat), new Mesh(rimGeo, rimMat));
      const disc = new Mesh(discGeo, trim);
      disc.position.z = 0.06;
      spin.add(disc);
      if (side < 0) spin.scale.z = -1;
      // the dark lining you see above and behind the tyre
      const lining = new Mesh(liningGeo, liningMat);
      lining.position.z = side * -0.36;
      w.add(spin, lining);
      w.userData = { front, side, spin };
      group.add(w);
      wheels.push(w);
    }
  // the far-side rim is mirrored, which flips its faces
  rimMat.side = DoubleSide;

  const setSpec = (s) => {
    for (const u of updaters) u(s);
    tub.scale.set(s.L * 0.86, Math.max(0.2, s.hN * 0.84 - s.c), s.W * 0.62);
    tub.position.y = s.c + tub.scale.y / 2 + 0.03;
    for (const m of mirrors) {
      m.position.set(s.A - 0.3, s.hB + 0.09, m.userData.side * (s.W / 2 - 0.01));
    }
    for (const w of wheels) {
      const { front, side } = w.userData;
      w.scale.setScalar(s.R);
      w.position.set(front ? s.xf : s.xr, s.R, side * (s.W / 2 - s.R * 0.33 - 0.02));
    }
  };

  const tmp = new Color();
  return {
    group,
    setSpec,
    setPaint: (c) => paint.color.copy(tmp.set(c)),
    paintColor: paint.color,
    setLights: (n) => {
      lamp.emissiveIntensity = 0.25 + n * 2.6;
      tail.emissiveIntensity = 0.35 + n * 1.8;
    },
    roll: (distance) => {
      for (const w of wheels) w.userData.spin.rotation.z -= distance / w.scale.x;
    },
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}
