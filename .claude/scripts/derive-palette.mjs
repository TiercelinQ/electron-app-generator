// Role: derive a project palette from one accent and run the WCAG AA check (design-system.md sections 2 and 12).
// Inputs: <accentHex> [--bg #hex] [--bg-subtle #hex] [--text #hex] [--border #hex]
//   The four overrides apply to the light theme; the dark theme keeps its tinted targets.
// Outputs: stdout = JSON { source, hue, accent, light, dark, adjusted, contrast, failures }; stderr = usage errors.
//   adjusted = derived tokens moved by the AA floor (theme, token, from, to).
// Exit codes: 0 ok (contrast failures are reported, not blocking), 4 invalid argument.
// Command replaced: /electron-p1-scoping, palette derivation and contrast check.
// Example: node .claude/scripts/derive-palette.mjs "#0D9488" --bg "#FFFDFB"
// Not for the default Steel Blue palette without override: the tables of design-system.md section 2 are canonical.

const OVERRIDES = ["--bg", "--bg-subtle", "--text", "--border"];

// Tinted neutrals: [S, L] per theme, design-system.md section 2.
const NEUTRALS = {
  bg: { light: [0, 100], dark: [19, 8] },
  "bg-subtle": { light: [27, 96], dark: [17, 12] },
  "bg-elevated": { dark: [17, 16] },
  "bg-muted": { light: [25, 92], dark: [17, 20] },
  text: { light: [33, 9], dark: [24, 96] },
  "text-subtle": { light: [11, 40], dark: [13, 68] },
  "text-muted": { light: [12, 64], dark: [11, 42] },
  border: { light: [19, 86], dark: [14, 26] },
  "border-subtle": { light: [22, 91], dark: [16, 20] },
  "border-strong": { light: [14, 50], dark: [16, 54] },
};

// Semantic anchors: hue, then [S, L] per theme.
const SEMANTICS = {
  success: { hue: 152, light: [48, 38], dark: [42, 60] },
  warning: { hue: 38, light: [62, 40], dark: [56, 60] },
  danger: { hue: 355, light: [52, 48], dark: [46, 62] },
};

const WHITE = "#FFFFFF";

function fail(message) {
  console.error(message);
  console.error("Usage: derive-palette.mjs <accentHex> [--bg #hex] [--bg-subtle #hex] [--text #hex] [--border #hex]");
  process.exit(4);
}

function parseHex(value, label) {
  const match = /^#?([0-9a-f]{6})$/i.exec(value ?? "");
  if (!match) fail(`Invalid hex for ${label}: ${value ?? "(missing)"}`);
  return `#${match[1].toUpperCase()}`;
}

const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (rgb) => `#${rgb.map((c) => Math.round(c).toString(16).padStart(2, "0")).join("").toUpperCase()}`;

function toHsl(hex) {
  const [r, g, b] = toRgb(hex).map((c) => c / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return [0, 0, l * 100];
  const s = d / (1 - Math.abs(2 * l - 1));
  let h;
  if (max === r) h = ((g - b) / d + 6) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h * 60, s * 100, l * 100];
}

function fromHsl(h, s, l) {
  const sat = s / 100;
  const light = Math.min(100, Math.max(0, l)) / 100;
  const a = sat * Math.min(light, 1 - light);
  const channel = (n) => {
    const k = (n + (((h % 360) + 360) % 360) / 30) % 12;
    return (light - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255;
  };
  return toHex([channel(0), channel(8), channel(4)]);
}

// sRGB mix: `share` is the part of `to` in the result.
function mix(from, to, share) {
  const a = toRgb(from);
  const b = toRgb(to);
  return toHex(a.map((c, i) => c * (1 - share) + b[i] * share));
}

function luminance(hex) {
  const [r, g, b] = toRgb(hex).map((c) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function neutrals(hue, theme, overrides) {
  const out = {};
  for (const [token, targets] of Object.entries(NEUTRALS)) {
    if (targets[theme]) out[token] = fromHsl(hue, ...targets[theme]);
  }
  if (theme === "light") {
    if (overrides["--bg"]) out.bg = overrides["--bg"];
    if (overrides["--bg-subtle"]) {
      out["bg-subtle"] = overrides["--bg-subtle"];
      const [h, s, l] = toHsl(overrides["--bg-subtle"]);
      out["bg-muted"] = fromHsl(h, s, l - 3.5);
    }
    if (overrides["--text"]) {
      out.text = overrides["--text"];
      out["text-subtle"] = mix(out.text, out.bg, 0.45);
      out["text-muted"] = mix(out.text, out.bg, 0.62);
    }
    if (overrides["--border"]) {
      out.border = overrides["--border"];
      out["border-subtle"] = mix(out.border, out.bg, 0.5);
      out["border-strong"] = mix(out.border, out.text, 0.12);
    }
    out["bg-elevated"] = out.bg;
  }
  out["bg-panel"] = theme === "light" ? out["bg-subtle"] : out["bg-elevated"];
  return out;
}

// AA floor (design-system.md section 2): a derived token that fails moves by steps of 1 point of lightness
// until every pair passes; a token that passes keeps its value. Steps run on the integer lightness, which
// reproduces the named-palette table of design-system.md.
function floor(start, [h, s, l], direction, pairs) {
  const passes = (c) => pairs.every(([other, target]) => ratio(c, other) >= target);
  let color = start;
  let lightness = Math.round(l);
  while (!passes(color) && lightness + direction >= 0 && lightness + direction <= 100) {
    lightness += direction;
    color = fromHsl(h, s, lightness);
  }
  return { color, lightness };
}

function semanticHue(accentHue, anchor) {
  const angle = ((accentHue - anchor + 540) % 360) - 180;
  return anchor + Math.max(-10, Math.min(10, angle)) * 0.6;
}

const argv = process.argv.slice(2);
const overrides = {};
const positional = [];
for (let i = 0; i < argv.length; i += 1) {
  if (OVERRIDES.includes(argv[i])) {
    overrides[argv[i]] = parseHex(argv[i + 1], argv[i]);
    i += 1;
  } else {
    positional.push(argv[i]);
  }
}
if (positional.length !== 1) fail("Exactly one accent hex is expected.");
const source = parseHex(positional[0], "accent");

const [hue, saturation] = toHsl(source);
const light = neutrals(hue, "light", overrides);
const dark = neutrals(hue, "dark", overrides);

const SURFACES = ["bg", "bg-subtle", "bg-elevated", "bg-muted"];
const STATUSES = ["success", "warning", "danger"];
const adjusted = [];

function settle(holder, theme, token, hsl, direction, pairs) {
  const from = holder[token];
  const result = floor(from, hsl, direction, pairs);
  if (result.color !== from) adjusted.push({ theme, token, from, to: result.color });
  holder[token] = result.color;
  return result.lightness;
}

for (const [name, spec] of Object.entries(SEMANTICS)) {
  const h = semanticHue(hue, spec.hue);
  light[`${name}-600`] = fromHsl(h, ...spec.light);
  dark[`${name}-600`] = fromHsl(h, ...spec.dark);
  light[`${name}-50`] = mix(light.bg, light[`${name}-600`], 0.08);
  dark[`${name}-50`] = mix(dark.bg, dark[`${name}-600`], 0.18);
}

const accent = {
  "primary-50": fromHsl(hue, saturation, 95),
  "primary-400": fromHsl(hue, saturation, 70),
  "primary-600": source,
  "primary-900": fromHsl(hue, saturation, 25),
  "text-on-primary": WHITE,
  "text-on-danger": WHITE,
};

const darkened = settle(accent, "accent", "primary-600", toHsl(source), -1, [
  [WHITE, 4.5],
  [light.bg, 4.5],
  [light["bg-subtle"], 4.5],
  [accent["primary-50"], 4.5],
]);
accent["primary-700"] = fromHsl(hue, saturation, darkened - 3);
accent["primary-800"] = fromHsl(hue, saturation, darkened - 6);

// Foreground neutrals move away from the canvas. Tokens chosen by the user are never moved.
for (const [name, theme] of [["light", light], ["dark", dark]]) {
  const direction = luminance(theme.text) < luminance(theme.bg) ? -1 : 1;
  const surfaces = SURFACES.map((token) => theme[token]);
  const soft = STATUSES.map((status) => theme[`${status}-50`]);
  if (name === "light") soft.push(accent["primary-50"]);
  settle(theme, name, "text-subtle", toHsl(theme["text-subtle"]), direction, [...surfaces, ...soft].map((c) => [c, 4.5]));
  settle(theme, name, "border-strong", toHsl(theme["border-strong"]), direction, surfaces.map((c) => [c, 3]));
}

settle(accent, "accent", "primary-400", [hue, saturation, 70], 1, [
  [dark.bg, 4.5],
  [dark["bg-subtle"], 4.5],
]);
settle(accent, "accent", "primary-900", [hue, saturation, 25], -1, [
  [accent["primary-400"], 4.5],
  [dark["text-subtle"], 4.5],
  [dark.text, 4.5],
]);

light["info-600"] = accent["primary-600"];
light["info-50"] = accent["primary-50"];
dark["info-600"] = accent["primary-400"];
dark["info-50"] = accent["primary-900"];

const dangerHue = semanticHue(hue, SEMANTICS.danger.hue);
const [dangerS, dangerL] = SEMANTICS.danger.light;
for (const theme of [light, dark]) {
  theme["danger-fill"] = light["danger-600"];
  theme["danger-700"] = fromHsl(dangerHue, dangerS, dangerL - 7);
  theme["danger-800"] = fromHsl(dangerHue, dangerS, dangerL - 13);
}

// Pairs of design-system.md section 12.
const contrast = [];
function check(theme, pair, foreground, background, target) {
  const value = ratio(foreground, background);
  contrast.push({ theme, pair, ratio: Number(value.toFixed(2)), target, pass: value >= target });
}
for (const [name, theme] of [["light", light], ["dark", dark]]) {
  const primary = theme["info-600"];
  const primaryBg = theme["info-50"];
  check(name, "text/bg", theme.text, theme.bg, 4.5);
  check(name, "text/primary-bg", theme.text, primaryBg, 4.5);
  for (const surface of SURFACES) {
    check(name, `text-subtle/${surface}`, theme["text-subtle"], theme[surface], 4.5);
    check(name, `border-strong/${surface}`, theme["border-strong"], theme[surface], 3);
  }
  check(name, "text-subtle/primary-bg", theme["text-subtle"], primaryBg, 4.5);
  check(name, "primary/bg", primary, theme.bg, 4.5);
  check(name, "primary/bg-subtle", primary, theme["bg-subtle"], 4.5);
  check(name, "primary/primary-bg", primary, primaryBg, 4.5);
  for (const stop of ["primary-600", "primary-700", "primary-800"]) {
    check(name, `text-on-primary/${stop}`, WHITE, accent[stop], 4.5);
  }
  check(name, "text-on-danger/danger-fill", WHITE, theme["danger-fill"], 4.5);
  for (const status of STATUSES) {
    check(name, `text-subtle/${status}-50`, theme["text-subtle"], theme[`${status}-50`], 4.5);
  }
  for (const status of [...STATUSES, "info"]) {
    // danger-600 is also the error helper text, hence the text threshold against bg.
    check(name, `${status}-600/bg`, theme[`${status}-600`], theme.bg, status === "danger" ? 4.5 : 3);
    check(name, `${status}-600/${status}-50`, theme[`${status}-600`], theme[`${status}-50`], 3);
  }
}

console.log(
  JSON.stringify(
    {
      source,
      hue: Number(hue.toFixed(2)),
      accent,
      light,
      dark,
      adjusted,
      contrast,
      failures: contrast.filter((c) => !c.pass),
    },
    null,
    2
  )
);
