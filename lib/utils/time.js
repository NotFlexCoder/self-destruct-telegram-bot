const MULTIPLIERS = {
  s: 1000,
  m: 60000,
  h: 3600000,
  d: 86400000,
  w: 604800000,
  mon: 2592000000,
  y: 31536000000,
};

const ALIASES = {
  s: "s",
  sec: "s",
  secs: "s",
  second: "s",
  seconds: "s",
  m: "m",
  min: "m",
  mins: "m",
  minute: "m",
  minutes: "m",
  h: "h",
  hr: "h",
  hrs: "h",
  hour: "h",
  hours: "h",
  d: "d",
  day: "d",
  days: "d",
  w: "w",
  wk: "w",
  wks: "w",
  week: "w",
  weeks: "w",
  mo: "mon",
  mon: "mon",
  mons: "mon",
  month: "mon",
  months: "mon",
  y: "y",
  yr: "y",
  yrs: "y",
  year: "y",
  years: "y",
};

export const MIN_MS = 1000;
export const MAX_MS = 365 * 86400000;

export function parseDuration(input) {
  const raw = String(input ?? "")
    .toLowerCase()
    .trim();
  if (!raw) return null;
  if (/^\d+(\.\d+)?$/.test(raw)) return Math.round(Number(raw) * 1000);

  const compact = raw.replace(/[\s,]+/g, "");
  const pattern = /(\d+(?:\.\d+)?)([a-z]+)/g;
  let total = 0;
  let cursor = 0;
  let found = false;

  for (const match of compact.matchAll(pattern)) {
    if (match.index !== cursor) return null;
    const unit = ALIASES[match[2]];
    if (!unit) return null;
    total += Number(match[1]) * MULTIPLIERS[unit];
    cursor = match.index + match[0].length;
    found = true;
  }

  if (!found || cursor !== compact.length) return null;
  return Math.round(total);
}

const STEPS = [
  ["year", 31536000000],
  ["month", 2592000000],
  ["week", 604800000],
  ["day", 86400000],
  ["hour", 3600000],
  ["minute", 60000],
  ["second", 1000],
];

export function formatDuration(ms) {
  let left = Math.max(0, Math.round(ms / 1000) * 1000);
  if (left === 0) return "0 seconds";
  const parts = [];
  for (const [name, size] of STEPS) {
    if (left >= size) {
      const count = Math.floor(left / size);
      left -= count * size;
      parts.push(`${count} ${name}${count === 1 ? "" : "s"}`);
    }
    if (parts.length === 3) break;
  }
  return parts.join(" ");
}

export function shortDuration(ms) {
  const seconds = Math.round(ms / 1000);
  if (seconds % 86400 === 0) return `${seconds / 86400}d`;
  if (seconds % 3600 === 0) return `${seconds / 3600}h`;
  if (seconds % 60 === 0) return `${seconds / 60}m`;
  return `${seconds}s`;
}
