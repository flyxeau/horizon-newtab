// Fixed particle seeds keep the animation continuous when the sun advances.
export function atmosphere(weather, dark, night, tint) {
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
  const rgb = (a, b) => tint(a.map((v, i) => v + (b[i] - v) * shade), 0.76);
  const rainColor = tint([195, 220, 236], 0.65);
  const haze = rgb([220, 230, 236], [94, 109, 138]);
  const overcast = rgb(storm ? [101, 114, 139] : [159, 180, 197], [45, 55, 78]);
  // In light mode at night, keep the rain layer dark down to the ridges.
  const lowerSky = dark ? haze : rgb([220, 230, 236], [38, 45, 70]);
  const puff = rgb([245, 248, 250], [115, 130, 156]);
  let seed = 213;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // Pixel silhouettes, built once in columns with a lit upper edge.
  const banks = Array.from({ length: Math.round(cover * 10) }, (_, i) => {
    const width = 46 + Math.floor(random() * 52);
    const peaks = [0.23, 0.47, 0.68, 0.81].map((x) => ({
      x: (x + random() * 0.07) * width,
      height: (x === 0.47 ? 8 : 3) + random() * 5,
      radius: width * (0.12 + random() * 0.12),
    }));
    const columns = Array.from({ length: width }, (_, x) => {
      const h = Math.max(0, ...peaks.map((p) =>
        p.height * (1 - ((x - p.x) / p.radius) ** 2),
      ));
      return 1 + Math.round(h);
    });
    const sprite = document.createElement("canvas");
    sprite.width = width;
    sprite.height = 18;
    const ctx = sprite.getContext("2d");
    ctx.fillStyle = puff;
    columns.forEach((h, x) => {
      ctx.globalAlpha = storm ? 0.12 : 0.23;
      ctx.fillRect(x, 14 - h, 1, h);
      if (h > 2) {
        ctx.globalAlpha = 0.17;
        ctx.fillRect(x, 14 - h, 1, 1);
      }
    });
    ctx.globalAlpha = 0.16;
    ctx.fillRect(9, 16, Math.floor(width * 0.48), 1);
    return {
      x: (i * 62 + random() * 30) % 620,
      y: 17 + Math.floor(random() * 25),
      speed: (0.4 + random()) * (1 + wind * 0.65),
      sprite,
    };
  });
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
    grad.addColorStop(dark ? 0.45 : 0.45 + night * 0.18, overcast);
    grad.addColorStop(1, lowerSky);
    c.globalAlpha = cover * (storm ? 0.78 : 0.46);
    c.fillStyle = grad;
    c.fillRect(0, 0, 500, 74);
    if (!fog)
      for (const bank of banks) {
        const left = Math.floor((bank.x + bank.speed * t) % 620) - 110;
        c.globalAlpha = cover;
        c.drawImage(bank.sprite, left, bank.y - 14);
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
        c.fillStyle = snow ? "white" : rainColor;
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
    visibility: 1 - cover * (fog ? 0.96 : storm ? 0.97 : 0.55),
    birds: rain || snow || fog ? 0 : 1,
  };
}
