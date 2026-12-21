const SETS = ["ABCDEFGHJKLMNPQRSTUVWXYZ", "abcdefghijkmnopqrstuvwxyz", "23456789", "!@#$%&*-_+?"];

/** Случайный пароль: есть заглавные, строчные, цифры и знаки; без похожих символов (0/O, 1/l). */
export function generatePassword(length = 14) {
  const all = SETS.join("");
  const pick = (set: string) => set[crypto.getRandomValues(new Uint32Array(1))[0]! % set.length]!;
  const chars = [
    ...SETS.map(pick),
    ...Array.from({ length: length - SETS.length }, () => pick(all)),
  ];
  for (let i = chars.length - 1; i > 0; i--) {
    const j = crypto.getRandomValues(new Uint32Array(1))[0]! % (i + 1);
    [chars[i], chars[j]] = [chars[j]!, chars[i]!];
  }
  return chars.join("");
}
