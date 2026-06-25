const STYLES = ["micah", "lorelei", "notionists", "avataaars", "big-smile", "personas"];
const BG_COLORS = ["b6e3f4", "c0aede", "ffd5dc", "d1f4d0", "ffe4b5"];

export function getAvatarUrl(seed: string): string {
  const styleIndex = (seed.charCodeAt(0) || 0) % STYLES.length;
  const bgIndex = (seed.charCodeAt(1) || 0) % BG_COLORS.length;
  return `https://api.dicebear.com/7.x/${STYLES[styleIndex]}/svg?seed=${encodeURIComponent(seed)}&backgroundColor=${BG_COLORS[bgIndex]}`;
}

export const FREE_AVATARS = [
  "alpha1", "beta2", "gamma3", "delta4", "epsilon5", "zeta6",
];

export const PREMIUM_AVATARS = [
  "eta7", "theta8", "iota9", "kappa10", "lambda11", "mu12",
  "nu13", "xi14", "omicron15", "pi16", "rho17", "sigma18",
];

export const ALL_AVATARS = [...FREE_AVATARS, ...PREMIUM_AVATARS];
