/*
  The seven rental types. Every picture of a car on this site is drawn from
  these numbers: the 3D car in the hero, and the flat side views used in the
  type picker, empty states and photo placeholders.

  Sizes are metres. The car points towards +x and x = 0 is its middle.
    L length   W width   R wheel radius   c ground clearance
    xf / xr    front / rear axle
    hN hH hB hD   height of nose, bonnet, belt line, boot
    roof       roof height
    A B C D    windscreen base, roof front, roof rear, rear glass base
    p / m      how square the plan / the roof is (higher = boxier)
    tw         roof width compared with body width
*/
export const CAR_SPECS = {
  Sedan: { L: 4.72, W: 1.84, R: 0.34, c: 0.2, xf: 1.42, xr: -1.36, hN: 0.7, hH: 0.93, hB: 0.96, hD: 1.0, roof: 1.46, A: 1.02, B: 0.18, C: -0.92, D: -1.72, p: 6, m: 6, tw: 0.74 },
  SUV: { L: 4.72, W: 1.96, R: 0.4, c: 0.28, xf: 1.44, xr: -1.4, hN: 0.94, hH: 1.13, hB: 1.16, hD: 1.18, roof: 1.8, A: 1.04, B: 0.42, C: -1.86, D: -2.24, p: 8, m: 9, tw: 0.8 },
  Sports: { L: 4.5, W: 1.96, R: 0.36, c: 0.14, xf: 1.34, xr: -1.26, hN: 0.56, hH: 0.79, hB: 0.87, hD: 0.92, roof: 1.26, A: 0.92, B: 0.02, C: -0.52, D: -1.86, p: 4.6, m: 5, tw: 0.66 },
  Electric: { L: 4.76, W: 1.9, R: 0.37, c: 0.17, xf: 1.5, xr: -1.42, hN: 0.66, hH: 0.9, hB: 0.95, hD: 1.05, roof: 1.45, A: 1.3, B: 0.2, C: -0.6, D: -2.08, p: 5, m: 5, tw: 0.7 },
  Hatchback: { L: 3.94, W: 1.74, R: 0.32, c: 0.18, xf: 1.2, xr: -1.22, hN: 0.72, hH: 0.94, hB: 0.98, hD: 1.0, roof: 1.5, A: 0.98, B: 0.34, C: -1.46, D: -1.86, p: 5.4, m: 7, tw: 0.76 },
  Van: { L: 4.96, W: 1.96, R: 0.35, c: 0.21, xf: 1.62, xr: -1.5, hN: 0.88, hH: 1.12, hB: 1.14, hD: 1.14, roof: 1.96, A: 1.84, B: 0.96, C: -2.16, D: -2.4, p: 8, m: 10, tw: 0.82 },
  Luxury: { L: 5.26, W: 1.92, R: 0.38, c: 0.18, xf: 1.7, xr: -1.5, hN: 0.82, hH: 0.99, hB: 1.01, hD: 1.0, roof: 1.49, A: 0.98, B: 0.22, C: -0.98, D: -1.86, p: 7, m: 6, tw: 0.74 },
};

/*
  Where each type is happiest. `ink` is the text colour over the sky.
  Props are 0..1 amounts of each roadside object.
*/
export const CAR_TYPES = [
  {
    id: "Sedan",
    plural: "Sedans",
    line: "Four seats, a proper boot, and an easy weekday drive.",
    paint: "#2c62a0",
    dark: false,
    sky: ["#a9cfe2", "#e6eee9"],
    ground: "#93ab84",
    road: "#59615f",
    far: "#a9beb4",
    sun: "#fff1d6",
    light: 1,
    props: { tree: 0.55, building: 0.55, palm: 0, lamp: 0.7 },
    hills: 0.35, city: 0.55, sea: 0,
  },
  {
    id: "SUV",
    plural: "SUVs",
    line: "Higher seats and bigger wheels, for when the road runs out.",
    paint: "#c4502b",
    dark: false,
    sky: ["#8fc4cf", "#e3ecdf"],
    ground: "#7e9c62",
    road: "#6a6a60",
    far: "#7fa39a",
    sun: "#fff3d2",
    light: 1.05,
    props: { tree: 1, building: 0, palm: 0, lamp: 0 },
    hills: 1, city: 0, sea: 0,
  },
  {
    id: "Sports",
    plural: "Sports cars",
    line: "Two good seats, and the long way round.",
    paint: "#ffbf1f",
    dark: false,
    sky: ["#6fc0dc", "#e4f1ec"],
    ground: "#d9cba0",
    road: "#565d5f",
    far: "#8fb9c2",
    sun: "#fff6de",
    light: 1.12,
    props: { tree: 0, building: 0, palm: 1, lamp: 0 },
    hills: 0.4, city: 0, sea: 1,
  },
  {
    id: "Electric",
    plural: "Electric cars",
    line: "Quiet through the city, even after midnight.",
    paint: "#dfe9ea",
    dark: true,
    sky: ["#0f2234", "#33566a"],
    ground: "#1d2f33",
    road: "#232c30",
    far: "#1c3646",
    sun: "#9fc6df",
    light: 0.42,
    props: { tree: 0.15, building: 1, palm: 0, lamp: 1 },
    hills: 0.5, city: 1, sea: 0,
  },
  {
    id: "Hatchback",
    plural: "Hatchbacks",
    line: "Small enough to park, big enough for the shopping.",
    paint: "#3f9d84",
    dark: false,
    sky: ["#b7d3d8", "#f3ead9"],
    ground: "#b3aa94",
    road: "#5d605e",
    far: "#c4bba6",
    sun: "#ffeccb",
    light: 1,
    props: { tree: 0.25, building: 1, palm: 0, lamp: 0.6 },
    hills: 0.4, city: 0.9, sea: 0,
  },
  {
    id: "Van",
    plural: "Vans",
    line: "Everyone in one car, bags included.",
    paint: "#e8ecea",
    dark: false,
    sky: ["#86bfe0", "#e9f1e2"],
    ground: "#a3bb62",
    road: "#626862",
    far: "#93b487",
    sun: "#fff4d3",
    light: 1.08,
    props: { tree: 0.7, building: 0.12, palm: 0, lamp: 0 },
    hills: 0.6, city: 0, sea: 0,
  },
  {
    id: "Luxury",
    plural: "Luxury cars",
    line: "A quieter cabin for the evenings that matter.",
    paint: "#3a1f2b",
    dark: true,
    sky: ["#3b3558", "#e59a72"],
    ground: "#4b4a48",
    road: "#34353a",
    far: "#6b5566",
    sun: "#ffbf8f",
    light: 0.72,
    props: { tree: 0.45, building: 0.1, palm: 0, lamp: 0.9 },
    hills: 0.7, city: 0.2, sea: 0,
  },
];

/* The same places after dark, for the navy theme: every sky is a navy one,
   the street lamps are on, and each type keeps its own horizon. */
const NIGHT = {
  Sedan: { sky: ["#070d1c", "#1d3c69"], ground: "#13242f", far: "#122746" },
  SUV: { sky: ["#060c1a", "#1c4460"], ground: "#122a2b", far: "#10283f" },
  Sports: { sky: ["#060c1e", "#20508a"], ground: "#2a3245", far: "#14305a" },
  Electric: { sky: ["#050a16", "#1b3a60"], ground: "#101c2c", far: "#0f2340" },
  Hatchback: { sky: ["#080d1f", "#2b3f72"], ground: "#1b2335", far: "#1a2a50" },
  Van: { sky: ["#060d1d", "#1e4670"], ground: "#14282f", far: "#112a48" },
  Luxury: { sky: ["#0b0d22", "#3b3f78"], ground: "#191e30", far: "#22264c" },
};
export const NIGHT_ROAD = "#1a2435";
const NIGHT_PLACES = CAR_TYPES.map((t) => ({
  ...t,
  ...NIGHT[t.id],
  dark: true,
  road: NIGHT_ROAD,
  sun: "#a8caff",
  light: 0.5,
  props: { ...t.props, lamp: Math.max(t.props.lamp, 0.8) },
}));

export const TYPE_IDS = CAR_TYPES.map((t) => t.id);
export const typeById = (id, night = false) => {
  const list = night ? NIGHT_PLACES : CAR_TYPES;
  return list.find((t) => t.id === id) || list[0];
};

const f = (n) => Number(n.toFixed(2));

/* Flat side view, in centimetres, nose to the right. Drawn on a 560 x 210 box. */
export function sideView(id) {
  const s = CAR_SPECS[id] || CAR_SPECS.Sedan;
  const X = (x) => f(280 + x * 100);
  const Y = (y) => f(204 - y * 100);
  const h = s.L / 2;
  const arch = s.R + 0.06;

  const body = [
    `M${X(-h + 0.04)} ${Y(s.c + 0.08)}`,
    `Q${X(-h)} ${Y(s.hD * 0.7)} ${X(-h + 0.06)} ${Y(s.hD - 0.08)}`,
    `Q${X(-h + 0.08)} ${Y(s.hD)} ${X(-h + 0.2)} ${Y(s.hD)}`,
    `L${X(s.D)} ${Y(s.hD)}`,
    `L${X(s.C - 0.12)} ${Y(s.roof - 0.09)}`,
    `Q${X(s.C)} ${Y(s.roof)} ${X(s.C + 0.2)} ${Y(s.roof)}`,
    `L${X(s.B - 0.18)} ${Y(s.roof)}`,
    `Q${X(s.B)} ${Y(s.roof)} ${X(s.B + 0.14)} ${Y(s.roof - 0.08)}`,
    `L${X(s.A)} ${Y(s.hH)}`,
    `Q${X(h - 0.3)} ${Y(s.hH - 0.03)} ${X(h - 0.07)} ${Y(s.hN)}`,
    `Q${X(h)} ${Y(s.hN - 0.08)} ${X(h - 0.02)} ${Y(s.c + 0.08)}`,
    `L${X(h - 0.08)} ${Y(s.c)}`,
    `L${X(s.xf + arch)} ${Y(s.c)}`,
    `A${f(arch * 100)} ${f(arch * 100)} 0 0 0 ${X(s.xf - arch)} ${Y(s.c)}`,
    `L${X(s.xr + arch)} ${Y(s.c)}`,
    `A${f(arch * 100)} ${f(arch * 100)} 0 0 0 ${X(s.xr - arch)} ${Y(s.c)}`,
    `L${X(-h + 0.1)} ${Y(s.c)}Z`,
  ].join("");

  const g = 0.075;
  const mid = (s.B + s.C) / 2 + 0.05;
  const top = s.roof - g - 0.01;
  const low = s.hB + 0.05;
  const lean = (a, b, y) => a + ((b - a) * (y - s.hB)) / (s.roof - s.hB);
  const glass =
    `M${X(lean(s.A, s.B, low) - 0.16)} ${Y(low)}L${X(lean(s.A, s.B, top) - 0.1)} ${Y(top)}` +
    `L${X(mid + 0.04)} ${Y(top)}L${X(mid + 0.04)} ${Y(low)}Z` +
    `M${X(mid - 0.04)} ${Y(low)}L${X(mid - 0.04)} ${Y(top)}` +
    `L${X(lean(s.D, s.C, top) + 0.12)} ${Y(top)}L${X(lean(s.D, s.C, low) + 0.24)} ${Y(low)}Z`;

  return {
    body,
    glass,
    wheels: [s.xf, s.xr].map((x) => ({
      cx: X(x),
      cy: Y(s.R),
      r: f(s.R * 100),
    })),
  };
}
