import { getMoonIllumination } from "suncalc";
import { atmosphere } from "./effects";
import { lighting } from "./light";
// Use one small tile instead of updating a full-screen canvas every frame.
function starTile() {
  let seed = 907;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const tile = document.createElement("canvas");
  tile.width = 853;
  tile.height = 577;
  const ctx = tile.getContext("2d");
  ctx.fillStyle = "#e0eaff";
  for (let i = 0; i < 80; i++) {
    ctx.globalAlpha = 0.18 + rand() * 0.43;
    const size = i % 4 ? 1 : 2;
    ctx.fillRect(
      Math.floor(rand() * tile.width),
      Math.floor(rand() * tile.height),
      size,
      size,
    );
  }
  return "url(" + tile.toDataURL() + ")";
}
function scene(canvas, dark, now, weather, onLight) {
  const { colors, sun, moon, night, sunlight, tint } = lighting(now, dark);
  const [
    sky,
    horizon,
    cloud,
    solar,
    far,
    farShade,
    near,
    nearShade,
    woods,
    pines,
    ink,
  ] = colors;
  const effects = atmosphere(weather, dark, night, tint);
  const body = document.body;
  body.style.setProperty("--sky", sky);
  body.style.setProperty("--night-fade", night * 0.62);
  body.style.setProperty(
    "--stars",
    body.dataset.stars === "hide" ? 0 : night * effects.visibility ** 2,
  );
  if (dark && night && !body.style.getPropertyValue("--constellations"))
    body.style.setProperty("--constellations", starTile());
  onLight(night > 0.5);
  const foreground = canvas.cloneNode(false);
  let c = foreground.getContext("2d");
  let seed = 430;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function box(x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(Math.floor(x), Math.floor(y), w, h);
  }
  function line(x, y, a, b, color) {
    let n = Math.max(Math.abs(x - a), Math.abs(y - b));
    for (let k = 0; k <= n; k++)
      box(x + ((a - x) * k) / n, y + ((b - y) * k) / n, 1, 1, color);
  }
  const stars = Array.from({ length: 90 }, () => [rand() * 500, rand() * 60]);
  const clouds = [
    [237, 27],
    [127, 51],
    [361, 17],
    [86, 34],
    [449, 24],
    [142, 39],
  ].map(([x, y]) => ({
    x,
    strips: Array.from({ length: 7 }, () => [
      rand() * 25,
      y - rand() * 3,
      Math.floor(rand() * 19) + 3,
    ]),
  }));
  const birds = [
    [190, 33],
    [201, 28],
    [205, 37],
    [349, 41],
  ];
  const { season, events } = body.dataset;
  const phase = body.dataset.moon === "real" ? getMoonIllumination(now) : null;
  const still =
    body.dataset.motion === "still" ||
    matchMedia("(prefers-reduced-motion: reduce)").matches;
  function details(t) {
    if (still) return;
    const fireflies = season === "summer";
    const color = {
      spring: "#ff9fbf",
      summer: "#fbff84",
      autumn: "#ffa552",
      winter: "#f4fbff",
    }[season];
    if (color && !["snow", "storm", "rain"].includes(weather.kind)) {
      for (let j = 0; j < 68; j++) {
        const x = (j * 157 + 6 + Math.sin(j + t * 0.7) * 4 + t * 2) % 500;
        const y = fireflies
          ? 72 + Math.sin(j + t) * 6 + (j % 23)
          : ((j * 41 + t * (4 + (j % 4))) % 80) + 24;
        c.globalAlpha =
          (fireflies ? night : Math.min(1, (y - 24) / 20)) *
          (0.62 + 0.38 * Math.sin(t * 2 + j));
        box(x, y, fireflies || season === "winter" ? 1 : 2, 1, color);
      }
    }
    const age = t % 58;
    if (events === "yes" && night && age > 12 && age < 13.6) {
      for (let j = 0; j < 22; j++) {
        c.globalAlpha =
          night *
          effects.visibility *
          (1 - j / 22) *
          Math.sin(((age - 12) * Math.PI) / 1.6);
        box(
          365 - (age - 12) * 50 + j,
          12 + (age - 12) * 16 - j / 3,
          1,
          1,
          "white",
        );
      }
    }
    c.globalAlpha = 1;
  }
  function frame(t) {
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.fillStyle = gradient;
    c.fillRect(0, 0, 500, 104);
    if (night && body.dataset.stars !== "hide")
      stars.forEach(([x, y], i) => {
        if ((x - moon.x) ** 2 + (y - moon.y) ** 2 < 14 ** 2) return;
        c.globalAlpha =
          night *
          effects.visibility *
          Math.min(1, y / 18) *
          (0.68 + (i % 3 === 0 ? 0.26 * Math.sin(t * 1.3 + i) : 0));
        box(x, y, 1, 1, "white");
      });
    function disc({ x, y }, radius, color, alpha) {
      if (!alpha) return;
      c.globalAlpha = alpha;
      for (let i = -radius; i <= radius; i++) {
        const w = Math.round(Math.sqrt(radius * radius + radius / 2 - i * i));
        box(x - w, y + i, 2 * w + 1, 1, color);
      }
    }
    disc(sun, 16, solar, sunlight * effects.visibility);
    if (night) {
      const glow = c.createRadialGradient(
        moon.x,
        moon.y,
        8,
        moon.x,
        moon.y,
        36,
      );
      glow.addColorStop(0, "#ffe8b639");
      glow.addColorStop(1, "#ffe8b600");
      c.fillStyle = glow;
      for (let y = Math.max(0, moon.y - 36); y < moon.y + 36; y++) {
        c.globalAlpha = night * effects.visibility * Math.min(1, y / 12);
        c.fillRect(moon.x - 36, y, 72, 1);
      }
    }
    if (!phase) disc(moon, 12, "#fff1c8", night * effects.visibility);
    else if (night) {
      disc(moon, 12, ink, night * effects.visibility * 0.58);
      c.globalAlpha = night * effects.visibility;
      for (let y = -12; y <= 12; y++) {
        const w = Math.round(Math.sqrt(150 - y * y));
        const width = Math.round((2 * w + 1) * phase.fraction);
        box(
          moon.x + (phase.waxing ? w + 1 - width : -w),
          moon.y + y,
          width,
          1,
          "#fff1c8",
        );
      }
    }
    c.globalAlpha = 1;
    clouds.forEach(({ x, strips }, i) => {
      const left = ((x + 50 + Math.floor(t * (0.45 + i * 0.08))) % 550) - 50;
      for (const [offset, y, w] of strips) box(left + offset, y, w, 2, cloud);
    });
    effects.sky(c, t);
    c.globalAlpha = (1 - night) * effects.birds;
    birds.forEach(([x, y], i) => {
      const left = ((x + 8 + Math.floor(t * (i === 3 ? 2 : 2.8))) % 508) - 8;
      const top = y + Math.round(1.5 * Math.sin(t * 0.65 + i));
      // Two wingbeats followed by a longer glide.
      const phase = (t + i * 0.35) % 5;
      const lift =
        phase < 1.6 ? Math.round(2 * Math.cos(phase * Math.PI * 2.5)) : 2;
      line(left, top + 2 - lift, left + 3, top + 2, ink);
      line(left + 3, top + 2, left + 6, top + 1 - lift, ink);
    });
    c.globalAlpha = 1;
    c.drawImage(foreground, 0, 0);
    effects.front(c, t);
    details(t);
  }
  function ridge(points, color, rough, shade) {
    let ys = [];
    function segment(x, y, a, b) {
      if (a - x <= 1) {
        ys[x] = Math.round(y);
        return;
      }
      let m = (x + a) >> 1,
        h = (y + b) / 2 + (rand() - 0.5) * rough * Math.pow(a - x, 0.7);
      segment(x, y, m, h);
      segment(m, h, a, b);
    }
    for (let j = 1; j < points.length; j++)
      segment(...points[j - 1], ...points[j]);
    for (let x = 0; x < 500; x++) {
      let y = ys[x];
      box(x, y, 1, 100, color);
      if (shade)
        for (let k = 0; k < 32; k++) {
          let t = x - Math.floor(k * 0.74);
          if (ys[t + 3] > ys[t - 3] && rand() > 0.08 + k * 0.022)
            box(x, y + k, 1, 1, shade);
        }
    }
    return ys;
  }
  ridge(
    [
      [0, 50],
      [38, 22],
      [82, 53],
      [110, 38],
      [150, 70],
      [219, 40],
      [256, 58],
      [280, 44],
      [321, 55],
      [378, 22],
      [417, 45],
      [471, 29],
      [500, 40],
    ],
    far,
    0.95,
    farShade,
  );
  ridge(
    [
      [0, 31],
      [24, 47],
      [65, 29],
      [98, 60],
      [121, 50],
      [169, 65],
      [191, 55],
      [225, 66],
      [253, 37],
      [292, 65],
      [311, 68],
      [352, 44],
      [365, 49],
      [392, 35],
      [440, 56],
      [500, 30],
    ],
    near,
    0.86,
    nearShade,
  );
  function pine(x, y, h, col) {
    box(x, y - h, 1, h + 1, col);
    for (let i = 2; i < h * 0.9; i++) {
      let w = i * 0.22 * (0.5 + rand() * 0.65);
      for (let j = -Math.floor(w); j <= w; j++)
        if (rand() > 0.15)
          box(x + j, y - h + i + Math.abs(j) * 0.68, 1, 2, col);
    }
  }
  for (const [pts, color, height] of [
    [
      [
        [0, 57],
        [75, 50],
        [135, 81],
        [191, 64],
        [245, 70],
        [307, 82],
        [412, 56],
        [500, 61],
      ],
      woods,
      6,
    ],
    [
      [
        [0, 36],
        [70, 69],
        [160, 86],
        [213, 74],
        [284, 88],
        [381, 71],
        [433, 54],
        [500, 41],
      ],
      pines,
      11,
    ],
    [
      [
        [0, 50],
        [46, 63],
        [102, 84],
        [188, 93],
        [226, 85],
        [278, 96],
        [368, 86],
        [420, 65],
        [500, 60],
      ],
      ink,
      17,
    ],
  ]) {
    const y = ridge(pts, color, 0.42);
    for (let i = 0; i < 500; i += 1 + Math.floor(rand() * 3))
      pine(i, y[i] + 1, Math.floor(rand() * height) + 3, color);
  }
  const x = 416;
  for (let d of [-1, 1]) line(x + d * 5, 40, x + d * 9, 70, ink);
  for (let y = 42; y < 65; y += 10) {
    line(x - 6, y, x + 6, y + 10, ink);
    line(x + 6, y, x - 6, y + 10, ink);
  }
  box(x - 12, 40, 25, 2, ink);
  box(x - 8, 32, 17, 8, ink);
  for (let i = -6; i < 7; i += 4) box(x + i, 33, 3, 4, "#ffcd98");
  for (let j = 0; j < 6; j++) box(x - j * 2, 26 + j, 4 * j + 1, 1, ink);
  box(x, 19, 1, 9, ink);
  box(x + 5, 23, 1, 7, ink);
  for (let i = -12; i <= 12; i += 4) box(x + i, 37, 1, 4, ink);
  box(x - 12, 37, 25, 1, ink);
  for (const [a, b, h] of [
    [10, 78, 73],
    [31, 76, 45],
    [55, 88, 49],
    [89, 95, 34],
    [130, 96, 23],
    [482, 79, 67],
    [461, 82, 46],
    [497, 80, 54],
    [448, 75, 35],
    [392, 89, 33],
    [374, 95, 24],
    [214, 100, 13],
    [190, 98, 21],
    [173, 97, 26],
  ])
    pine(a, b, h, ink);

  c = canvas.getContext("2d");
  const gradient = c.createLinearGradient(0, 0, 0, 78);
  gradient.addColorStop(0, sky.replace("rgb(", "rgba(").replace(")", ",0)"));
  gradient.addColorStop(0.4, sky);
  gradient.addColorStop(1, horizon);
  return frame;
}
export function landscape(canvas, dark, weather, onLight) {
  let minute, draw;
  function frame(t) {
    const now = new Date();
    const key = Math.floor(now.getTime() / 60000);
    if (minute !== key) {
      draw = scene(canvas, dark, now, weather, onLight);
      minute = key;
    }
    draw(t);
  }
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let timer,
    elapsed = 0,
    start;
  function sync() {
    if (timer !== undefined) {
      clearInterval(timer);
      timer = undefined;
      if (start !== undefined) elapsed += performance.now() - start;
    }
    if (document.hidden) return;
    frame(elapsed / 1000);
    if (reduced.matches || document.body.dataset.motion === "still") {
      start = undefined;
      timer = setInterval(() => frame(elapsed / 1000), 10000);
      return;
    }
    start = performance.now();
    timer = setInterval(
      () => frame((elapsed + performance.now() - start) / 1000),
      125,
    );
  }
  sync();
  reduced.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  return () => {
    clearInterval(timer);
    reduced.removeEventListener("change", sync);
    document.removeEventListener("visibilitychange", sync);
  };
}
