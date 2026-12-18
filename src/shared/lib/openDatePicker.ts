const TYPES = new Set(["date", "datetime-local", "month", "time"]);

/** Клик в любом месте поля даты открывает календарь, а не только по иконке. */
export function openDatePickerOnClick() {
  document.addEventListener("click", (e) => {
    const el = e.target;
    if (!(el instanceof HTMLInputElement) || !TYPES.has(el.type)) return;
    if (el.disabled || el.readOnly) return;
    try {
      el.showPicker?.();
    } catch {
      /* браузер не даёт открыть календарь программно — остаётся обычный клик */
    }
  });
}
