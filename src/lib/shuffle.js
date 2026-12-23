/**
 * Deterministic seeded shuffle so SSR HTML and client hydration match identically.
 * Uses a simple mulberry32 PRNG derived from a numeric seed.
 */
function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function stringToSeed(input) {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function seededShuffle(items, seedInput = 42) {
  const seed = typeof seedInput === "string" ? stringToSeed(seedInput) : seedInput;
  const rng = mulberry32(seed);
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  // Ensure order differs from original when possible (length >= 2)
  if (copy.length >= 2 && copy.every((item, idx) => item === items[idx])) {
    [copy[0], copy[1]] = [copy[1], copy[0]];
  }
  return copy;
}
