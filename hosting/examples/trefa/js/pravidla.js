export const TARGET = 110;

/** Přesnost zásahu: 0 = vedle, 1–3 body podle vzdálenosti od terče. */
export function points(radius) {
  const distance = Math.abs(radius - TARGET);
  if (distance <= 6) return 3;
  if (distance <= 16) return 2;
  return distance <= 30 ? 1 : 0;
}

export const speed = (score) => 130 + score * 9;
