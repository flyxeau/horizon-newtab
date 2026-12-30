import { t } from "./locale";
import { options, defaults, stored } from "./studio";
const $ = (selector) => document.querySelector(selector);
const blank = { name: "", link: "", avatar: "", dashboard: "" };
const brand = "icons/horizon.svg";
const profile = () => ({
  ...blank,
  dashboard: localStorage.tabDashboard || "",
  ...JSON.parse(localStorage.tabProfile || "{}"),
});
export const style = () => ({
  ...stored(),
  appearance: localStorage.tabAppearance || "auto",
  seconds: localStorage.tabSeconds || "no",
  palette: localStorage.tabPalette || "original",
  shape: localStorage.tabShape || "soft",
  motion: localStorage.tabMotion || "auto",
});
const choices = {
  ...options,
  appearance: ["auto", "light", "dark"],
  seconds: ["yes", "no"],
  palette: ["original", "forest", "lilac", "clay"],
  shape: ["soft", "square", "circle"],
  motion: ["auto", "still"],
};
const names = {
  original: t("Alpin"),
  forest: t("Forêt"),
  lilac: t("Lilas"),
  clay: t("Argile"),
};
export function drawProfile() {
  const p = profile(),
    s = style(),
    identity = $(".identity"),
    dash = $("#dashboard");
  identity.querySelector("strong").textContent = p.name || "Horizon";
  identity.querySelector("img").src = p.avatar || brand;
  if (p.link) {
    identity.href = p.link;
    identity.title = p.link;
  } else {
    identity.removeAttribute("href");
    identity.removeAttribute("title");
  }
  dash.hidden = !p.dashboard;
  if (p.dashboard) dash.href = p.dashboard;
  else dash.removeAttribute("href");
  document.body.dataset.palette = s.palette;
  document.body.dataset.shape = s.shape;
}
function check(valid) {
  if (!valid) throw Error(t("Fichier Horizon invalide ou incompatible."));
}
function url(value, optional = false) {
  if (optional && value === "") return "";
  check(
    typeof value === "string" && value.length <= 4096 && URL.canParse(value),
  );
  const u = new URL(value);
  check(["https:", "http:"].includes(u.protocol) && !u.username && !u.password);
  return u.href;
}
async function inspect(data, logos) {
  check(data?.format === "horizon" && data.version === 1 && data.style);
  const out = { style: {} };
  for (const [k, allowed] of Object.entries(choices)) {
    const value = data.style[k] ?? defaults[k];
    check(
      k === "customColor"
        ? typeof value === "string" && /^#[a-f0-9]{6}$/i.test(value)
        : allowed.includes(value),
    );
    out.style[k] = value;
  }
  if (data.profile) {
    const { name, avatar, link, dashboard } = data.profile;
    check(
      typeof name === "string" &&
        name.length <= 60 &&
        typeof avatar === "string",
    );
    if (avatar) {
      check(
        avatar.length < 1600000 &&
          /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(avatar),
      );
      const img = new Image();
      img.src = avatar;
      await img.decode();
    }
    out.profile = {
      name,
      avatar,
      link: url(link, true),
      dashboard: url(dashboard, true),
    };
  }
  if (data.apps !== undefined) {
    check(Array.isArray(data.apps) && data.apps.length <= 500);

    out.apps = data.apps.map(
      ({ name, url: href, img, folder = "", pinned = true }) => {
        check(typeof pinned === "boolean");
        check(typeof folder === "string" && folder.length <= 40);
        check(
          typeof name === "string" &&
            name.trim() &&
            name.length <= 60 &&
            typeof img === "string",
        );
        if (img && !logos.includes(img)) check(url(img).startsWith("https:"));
        return { name, url: url(href), img, folder: folder.trim(), pinned };
      },
    );
  }
  return out;
}
export function store(data) {
  const s = data.style;
  const entries = {
    tabStudio: JSON.stringify(
      Object.fromEntries(Object.keys(options).map((k) => [k, s[k]])),
    ),
    tabAppearance: s.appearance,
    tabSeconds: s.seconds,
    tabPalette: s.palette,
    tabMotion: s.motion,
    tabShape: s.shape,
  };
  if (data.profile) {
    entries.tabProfile = JSON.stringify(data.profile);
    entries.tabDashboard = data.profile.dashboard;
  }
  if (data.apps) {
    entries.tabApps = JSON.stringify(data.apps);
  }
  const old = new Map();
  try {
    for (const [key, value] of Object.entries(entries)) {
      old.set(key, localStorage.getItem(key));
      localStorage.setItem(key, value);
    }
  } catch {
    for (const [key, val] of [...old].reverse())
      if (val === null) localStorage.removeItem(key);
      else localStorage.setItem(key, val);
    throw Error(t("Stockage insuffisant. Essaie une image plus petite."));
  }
}
async function portrait(file) {
  check(
    ["image/jpeg", "image/png", "image/webp"].includes(file.type) &&
      file.size <= 10000000,
  );
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 192;
  const side = Math.min(bitmap.width, bitmap.height);
  canvas
    .getContext("2d")
    .drawImage(
      bitmap,
      (bitmap.width - side) / 2,
      (bitmap.height - side) / 2,
      side,
      side,
      0,
      0,
      192,
      192,
    );
  bitmap.close();
  return canvas.toDataURL("image/webp", 0.9);
}
export function customize({ apps, logos, apply }) {
  const form = $("#customize"),
    msg = $("#themeMessage"),
    review = $("#review");
  const current = profile();
  let avatar = current.avatar,
    palette = style().palette;
  function tab(share) {
    $("#profilePane").hidden = share;
    $("#sharePane").hidden = !share;
    $("#profileTab").setAttribute("aria-pressed", !share);
    $("#shareTab").setAttribute("aria-pressed", share);
    msg.textContent = "";
  }
  $("#profileTab").onclick = () => tab(false);
  $("#shareTab").onclick = () => tab(true);
  function picture(src) {
    avatar = src;
    $("#portrait").src = avatar || brand;
    $("#removeAvatar").hidden = !avatar;
  }
  function setColor(color) {
    palette = color;
    for (const button of form.querySelectorAll("[data-color]"))
      button.setAttribute("aria-pressed", button.dataset.color === palette);
  }
  function fill(p, s) {
    form.nickname.value = p.name;
    form.profileLink.value = p.link;
    form.dashboard.value = p.dashboard;
    form.shape.value = s.shape;
    form.motion.value = s.motion;
    picture(p.avatar);
    setColor(s.palette);
  }
  fill(current, style());
  for (const button of form.querySelectorAll("[data-color]"))
    button.onclick = () => setColor(button.dataset.color);
  $("#resetProfile").onclick = () =>
    fill(blank, { shape: "soft", motion: "auto", palette: "original" });
  $("#removeAvatar").onclick = () => picture("");
  $("#pickAvatar").onclick = () => $("#avatarFile").click();
  $("#avatarFile").onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const save =
      form.querySelector("button[type=submit]") ||
      form.querySelector(".primary");
    save.disabled = true;
    try {
      picture(await portrait(file));
      msg.textContent = "";
    } catch {
      msg.textContent = t(
        "Image illisible. Choisis un PNG, JPEG ou WebP de moins de 10 Mo.",
      );
    } finally {
      save.disabled = false;
      e.target.value = "";
    }
  };
  function commit(data) {
    try {
      store(data);
      apply(data);
      $("dialog").close();
    } catch (err) {
      msg.textContent = err.message;
    }
  }
  form.onsubmit = (e) => {
    e.preventDefault();
    if ($("#profilePane").hidden) return;
    try {
      const p = {
        name: form.nickname.value.trim(),
        avatar,
        link: url(form.profileLink.value, true),
        dashboard: url(form.dashboard.value, true),
      };
      commit({
        profile: p,
        style: {
          ...style(),
          palette,
          shape: form.shape.value,
          motion: form.motion.value,
        },
      });
    } catch {
      msg.textContent = t("Utilise des liens HTTP ou HTTPS sans identifiants.");
    }
  };
  form.withApps.onchange = form.withProfile.onchange = () =>
    ($("#shareWarning").hidden = !(
      form.withProfile.checked || form.withApps.checked
    ));
  $("#download").onclick = async () => {
    const data = { format: "horizon", version: 1, style: style() };
    if (form.withProfile.checked) data.profile = profile();
    if (form.withApps.checked) {
      data.apps = apps;
    }
    try {
      await inspect(data, logos);
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      check(blob.size < 3000000);
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "Horizon-" + names[data.style.palette] + ".json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      msg.textContent = t(
        "Fichier prêt. Seules les options cochées accompagnent le style.",
      );
    } catch {
      msg.textContent = t(
        "Export impossible. Vérifie la taille des images et les adresses de tes raccourcis.",
      );
    }
  };
  $("#pickTheme").onclick = () => $("#themeFile").click();
  $("#themeFile").onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    review.hidden = true;
    msg.textContent = "";
    try {
      check(file.size < 3000000);
      const data = await inspect(JSON.parse(await file.text()), logos);
      const parts = [t("Palette ") + names[data.style.palette]];
      if (data.profile)
        parts.push(t("Profil et liens de ") + (data.profile.name || "Horizon"));
      if (data.apps) {
        parts.push(data.apps.length + t(" raccourcis"));
        if (data.apps.some((a) => a.img && !logos.includes(a.img)))
          parts.push(t("Images distantes chargées à l’ouverture"));
      }
      $("#contents").textContent =
        parts.join(" · ") +
        t(". Ces éléments remplaceront les réglages correspondants.");
      $("#applyTheme").onclick = () => commit(data);
      review.hidden = false;
    } catch {
      msg.textContent = t(
        "Thème invalide ou incompatible. Aucun changement appliqué.",
      );
    } finally {
      e.target.value = "";
    }
  };
}
