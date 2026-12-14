/** Новогодний сезон, как у бэкенда: с 1 декабря по 20 января (или ?ny=1 для проверки). */
export function isNewYearSeason(d = new Date()) {
  const m = d.getMonth();
  return m === 11 || (m === 0 && d.getDate() <= 20) || /[?&]ny=1/.test(location.search);
}
