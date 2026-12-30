import { solarPhase } from "./solar";
// Each pair contains the light and dark browser variants of a scene.
// Sky, horizon, clouds, sun, distant peaks, near peaks, woods, pines, silhouettes.
const palettes = {
  night: [
    "8391b6 303854 64709a ffe6bf 68769a 526182 414e72 343f5c 28324e 19243c 10182a",
    "202840 555779 37415c ffe6bf 535f81 414d70 354364 2a3756 222e47 131e30 090e19",
  ],
  dawn: [
    "ffcfbf ffd098 ffe9cf ff864e dfb5aa c29398 b59299 987f90 756c80 504b60 292937",
    "764e68 f5a06f b87580 ffd096 bf8080 a56571 8d5d70 724c66 503c58 332a43 181729",
  ],
  day: [
    "d1e8fa fff5dd ffffff ffb849 c5d5df a5bbcc 91a9bc 758da1 586e80 405367 232c38",
    "28476b 759aba 597e9f ffce78 708ca6 577491 496784 3e5874 30465d 213348 111c2c",
  ],
  dusk: [
    "f6ac97 ffaf58 ffdab1 ff6939 dca288 c38377 b87869 955e62 804c55 503747 291f30",
    "6f3b61 f87845 ba5e57 ffad56 b66561 96505b 81485b 663855 482b46 301f36 160f24",
  ],
};
const smooth = (x) => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
};
const numbers = Object.fromEntries(
  Object.entries(palettes).map(([name, variants]) => [
    name,
    variants.map((row) =>
      row
        .split(" ")
        .map((hex) => hex.match(/../g).map((pair) => parseInt(pair, 16))),
    ),
  ]),
);
// Shadow, midtone and highlight anchors shared by scenery and weather.
const seasonal = {
  spring: [
    [22, 14, 30],
    [99, 50, 87],
    [193, 109, 141],
    [246, 181, 187],
    [255, 245, 237],
  ],
  summer: [
    [3, 15, 18],
    [15, 75, 67],
    [66, 151, 121],
    [159, 208, 156],
    [255, 250, 222],
  ],
  autumn: [
    [26, 10, 26],
    [107, 43, 59],
    [209, 95, 52],
    [255, 177, 80],
    [255, 241, 207],
  ],
  winter: [
    [5, 12, 30],
    [33, 59, 105],
    [96, 143, 205],
    [201, 227, 251],
    [248, 254, 255],
  ],
};
const ramps = {
  original: [
    [2, 6, 15],
    [33, 65, 110],
    [83, 141, 200],
    [158, 204, 239],
    [251, 253, 255],
  ],
  forest: [
    [2, 10, 9],
    [21, 78, 64],
    [68, 149, 113],
    [146, 211, 176],
    [249, 255, 246],
  ],
  lilac: [
    [11, 6, 20],
    [75, 54, 111],
    [147, 112, 193],
    [204, 182, 232],
    [255, 250, 255],
  ],
  clay: [
    [15, 7, 7],
    [104, 49, 37],
    [180, 103, 77],
    [235, 174, 137],
    [255, 252, 240],
  ],
};
export function lighting(now, dark) {
  const { morning, delta, dayProgress, nightProgress } = solarPhase(now);
  const glow = morning ? "dawn" : "dusk";
  const a = numbers[delta < 0 ? "night" : glow][+dark];
  const b = numbers[delta < 0 ? glow : "day"][+dark];
  const blend = delta < 0 ? smooth(1 + delta / 1.1) : smooth(delta / 1.8);
  // Preserve the warm light around sunrise and sunset, especially in the sky.
  const warmth = delta < 0 ? blend : 1 - blend;
  const { palette, season } = document.body.dataset;
  const baseRamp = ramps[palette] || ramps.original;
  const ramp =
    seasonal[season]?.map((row, i) =>
      row.map((v, j) => v * 0.66 + baseRamp[i][j] * 0.34),
    ) || baseRamp;
  const tint = (rgb, strength = 0.88) => {
    const level = (rgb[0] * 0.21 + rgb[1] * 0.72 + rgb[2] * 0.07) / 64;
    const i = Math.floor(level);
    const channels = rgb.map((value, j) => {
      const base = ramp[i][j];
      const target = base + (level - i) * (ramp[i + 1][j] - base);
      return Math.round(value + (target - value) * strength);
    });
    return "rgb(" + channels.join(",") + ")";
  };
  const colors = a.map((rgb, i) => {
    const mixed = rgb.map((v, j) => v + (b[i][j] - v) * blend);
    if (i === 3) return tint(mixed, 0);
    return tint(mixed, 0.88 - warmth * (i < 3 ? 0.72 : 0.38));
  });
  const sun = {
    x: Math.round(139 + 195 * dayProgress),
    y: Math.round(
      49 - 29 * Math.sin(Math.PI * dayProgress) + Math.max(0, -delta) * 44,
    ),
  };
  const moon = {
    x: Math.round(136 + 205 * nightProgress),
    y: Math.round(57 - 34 * Math.sin(Math.PI * nightProgress)),
  };
  return {
    colors,
    tint,
    sun,
    moon,
    night: smooth(-delta / 0.95),
    sunlight: smooth(1 + delta / 0.56),
  };
}
