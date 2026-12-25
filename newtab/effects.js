// Fixed particle seeds keep the animation continuous when the sun advances.
export function atmosphere(weather, dark, night) {
  const { kind, wind = 0, amount = 0 } = weather;
  const snow = kind === "snow",
    fog = kind === "fog",
    storm = kind === "storm",
    rain = storm || kind === "rain";
  const cover =
    kind === "off"
      ? 0
      : kind === "clear"
        ? weather.cover * 0.45
        : kind === "cloud"
          ? Math.max(0.4, weather.cover)
          : 1;
  const shade = dark ? 1 : night;
  const tint = (a, b) => a.map((v, i) => Math.round(v + (b[i] - v) * shade));
  const rgb = (a, b) => "rgb(" + tint(a, b).join(",") + ")";
  const haze = rgb([220, 230, 236], [94, 109, 138]);
  const overcast = rgb(storm ? [101, 114, 139] : [159, 180, 197], [45, 55, 78]);
  const puff = rgb([245, 248, 250], [115, 130, 156]);
  let seed = 213;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const banks = Array.from({ length: Math.round(cover * 14) }, (_, i) => ({
    x: random() * 620,
    y: 9 + random() * 30,
    speed: (0.4 + random()) * (1 + wind * 0.65),
    parts: Array.from({ length: 9 }, (_, j) => [
      j * 8,
      Math.round((1 - Math.abs(j - 4) / 5) * (5 + random() * 12)),
    ]),
    col: i % 3 === 0 ? overcast : puff,
  }));
  const drops = Array.from(
    { length: Math.round((storm ? 175 : 110) * amount + 35) },
    () => [random() * 500, random() * 112, random()],
  );
  function mist(c, opacity) {
    const grad = c.createLinearGradient(0, 0, 0, 100);
    grad.addColorStop(0, "transparent");
    grad.addColorStop(0.58, haze);
    grad.addColorStop(1, "transparent");
    c.globalAlpha = opacity;
    c.fillStyle = grad;
    c.fillRect(0, 0, 500, 104);
    c.globalAlpha = 1;
  }
  function sky(c, t) {
    if (!cover) return;
    const grad = c.createLinearGradient(0, 0, 0, 70);
    grad.addColorStop(0, "transparent");
    grad.addColorStop(0.45, overcast);
    grad.addColorStop(1, haze);
    c.globalAlpha = cover * (storm ? 0.94 : 0.69);
    c.fillStyle = grad;
    c.fillRect(0, 0, 500, 74);
    if (!fog)
      for (const bank of banks) {
        c.globalAlpha = cover * (storm ? 0.24 : 0.48);
        c.fillStyle = bank.col;
        const left = Math.floor((bank.x + bank.speed * t) % 620) - 110;
        for (const [x, h] of bank.parts)
          c.fillRect(left + x, Math.round(bank.y - h * 0.7), 9, h);
      }
    c.globalAlpha = 1;
  }
  function front(c, t) {
    if (!cover) return;
    mist(c, fog ? 0.62 : snow ? 0.32 : cover * 0.12);
    if (fog) {
      for (let i = 0; i < 14; i++) {
        c.fillStyle = haze;
        c.globalAlpha = 0.065;
        const x = Math.floor((i * 177 + t * (1 + (i % 3))) % 800) - 300;
        const y = 38 + i * 3 + Math.round(2 * Math.sin(i + t * 0.22));
        for (let n = 0; n < 6; n++)
          c.fillRect(x + 24 * n, y - (n % 3), 210 - 25 * n, 4 + (n % 2));
      }
    }
    if (storm) {
      const pulse = Math.max(0, 1 - Math.abs(((t + 4) % 18) - 9) / 1.4);
      if (pulse) mist(c, pulse * 0.21);
    }
    if (rain || snow)
      for (const [x, y, z] of drops) {
        const py =
          Math.floor((y + t * (snow ? 4 + 6 * z : 36 + 24 * z)) % 112) - 6;
        const drift = snow ? Math.sin(t * 0.8 + y) * 3 : 0;
        const px = Math.floor(
          (x + drift + 500 + t * (snow ? 1 + wind : 7 + wind * 4)) % 500,
        );
        c.globalAlpha =
          Math.min(1, Math.max(0, py / 20)) *
          (snow ? 0.58 + z * 0.4 : 0.26 + z * 0.3);
        c.fillStyle = snow ? "white" : "#c3dcec";
        if (snow) {
          const size = z > 0.91 ? 2 : 1;
          c.fillRect(px, py, size, size);
        } else {
          c.fillRect(px, py, 1, 2);
          c.fillRect(px + 1, py + 2, 1, z > 0.6 ? 3 : 2);
        }
      }
    c.globalAlpha = 1;
  }
  return {
    sky,
    front,
    visibility: 1 - cover * (fog ? 0.96 : storm ? 0.97 : 0.82),
    birds: rain || snow || fog ? 0 : 1,
  };
}
