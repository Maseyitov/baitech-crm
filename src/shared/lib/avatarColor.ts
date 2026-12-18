/** Цвета аватаров: насыщенные, белые буквы читаются и в светлой, и в тёмной теме. */
export const AVATAR_COLORS = ["#2f6fd0", "#038d4b", "#b86b1f", "#7a4cc2", "#0e7490", "#c2405b"];

/** Постоянный цвет для человека: по id или по имени. */
export function avatarColor(seed: string | number) {
  const s = String(seed);
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return AVATAR_COLORS[h % AVATAR_COLORS.length]!;
}
