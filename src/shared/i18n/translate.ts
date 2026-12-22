import { KY } from "./ky";
import { getLang, onLangChange, type Lang } from "./lang";

const ATTRS = ["placeholder", "title", "aria-label"] as const;
const UNITS: Record<string, string> = { млн: "млн", тыс: "миң", млрд: "млрд" };
const SKIP = new Set(["SCRIPT", "STYLE", "TEXTAREA", "CODE", "PRE"]);

/** Перевод одной строки: точное совпадение и частые формы «Поле:», «+ …», «← …», «… · 3». */
export function translate(src: string, lang: Lang = getLang()): string {
  if (lang === "ru") return src;
  const s = src.trim();
  if (!s || !/[А-Яа-яЁё]/.test(s)) return src;
  const out = tr(s);
  if (out === null) return src;
  const lead = src.slice(0, src.indexOf(s));
  const tail = src.slice(src.indexOf(s) + s.length);
  return lead + out + tail;
}

function tr(s: string): string | null {
  const hit = KY[s];
  if (hit !== undefined) return hit;
  let m = /^(.+?)\s*:$/.exec(s);
  if (m && KY[m[1]!]) return `${KY[m[1]!]}:`;
  m = /^([+←→✓]\s*)(.+)$/.exec(s);
  if (m) {
    const r = tr(m[2]!);
    if (r !== null) return m[1] + r;
  }
  m = /^(.+?)\s*([→…])$/.exec(s);
  if (m && KY[m[1]!]) return `${KY[m[1]!]} ${m[2]}`;
  // «Готовность: 42%», «Загружено файлов: 1» — переводим подпись, значение оставляем
  m = /^([^:]+?):\s+(.+)$/.exec(s);
  if (m && KY[m[1]!]) return `${KY[m[1]!]}: ${tr(m[2]!) ?? m[2]}`;
  m = /^(.+?)\s*·\s*(\d+)$/.exec(s);
  if (m && KY[m[1]!]) return `${KY[m[1]!]} · ${m[2]}`;
  // «4,7 млн сом», «600 тыс» — сумма с сокращением
  m = /^([+−-]?[\d\s,.]+)\s(млн|тыс|млрд)(\s+сом)?$/.exec(s);
  if (m) return `${m[1]} ${UNITS[m[2]!]}${m[3] ?? ""}`;
  m = /^(.+?)\s*\*$/.exec(s);
  if (m && KY[m[1]!]) return `${KY[m[1]!]} *`;
  return null;
}

/** Исходный русский текст, чтобы вернуть его при переключении обратно на RU. */
const srcText = new WeakMap<Text, { ru: string; out: string }>();
const srcAttr = new WeakMap<Element, Record<string, { ru: string; out: string }>>();

const skip = (el: Element | null) =>
  !el || SKIP.has(el.tagName) || !!el.closest("[translate='no'], [contenteditable='true']");

function doText(node: Text, lang: Lang) {
  if (skip(node.parentElement)) return;
  const cur = node.nodeValue ?? "";
  const seen = srcText.get(node);
  if (seen && cur === seen.out) return;
  const out = translate(cur, lang);
  if (out !== cur) {
    srcText.set(node, { ru: cur, out });
    node.nodeValue = out;
  } else if (seen) srcText.delete(node);
}

function doAttrs(el: Element, lang: Lang) {
  if (skip(el)) return;
  for (const a of ATTRS) {
    const cur = el.getAttribute(a);
    if (cur == null) continue;
    const map = srcAttr.get(el) ?? {};
    if (map[a] && map[a].out === cur) continue;
    const out = translate(cur, lang);
    if (out !== cur) {
      map[a] = { ru: cur, out };
      srcAttr.set(el, map);
      el.setAttribute(a, out);
    }
  }
}

function walk(root: Node, lang: Lang) {
  if (root.nodeType === Node.TEXT_NODE) return doText(root as Text, lang);
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  doAttrs(root as Element, lang);
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  for (let n = tw.nextNode(); n; n = tw.nextNode())
    if (n.nodeType === Node.TEXT_NODE) doText(n as Text, lang);
    else doAttrs(n as Element, lang);
}

/** Вернуть русский текст во всём документе. */
function restore(root: Node) {
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  for (let n = tw.nextNode(); n; n = tw.nextNode()) {
    if (n.nodeType === Node.TEXT_NODE) {
      const t = n as Text;
      const seen = srcText.get(t);
      if (seen && t.nodeValue === seen.out) t.nodeValue = seen.ru;
      srcText.delete(t);
    } else {
      const el = n as Element;
      const map = srcAttr.get(el);
      if (!map) continue;
      for (const [a, v] of Object.entries(map))
        if (el.getAttribute(a) === v.out) el.setAttribute(a, v.ru);
      srcAttr.delete(el);
    }
  }
}

/**
 * Перевод интерфейса на лету: React рисует русский текст, а наблюдатель подменяет
 * его кыргызским по словарю. Данные пользователей (поля ввода) не трогаются.
 */
export function startTranslator() {
  let lang = getLang();
  document.documentElement.lang = lang;
  const obs = new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === "characterData") doText(m.target as Text, lang);
      else if (m.type === "attributes") doAttrs(m.target as Element, lang);
      else m.addedNodes.forEach((n) => walk(n, lang));
    }
  });
  const on = () => {
    walk(document.body, lang);
    obs.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: [...ATTRS],
    });
  };
  if (lang === "ky") on();
  onLangChange((next) => {
    lang = next;
    if (next === "ky") {
      obs.disconnect();
      on();
    } else {
      obs.disconnect();
      restore(document.body);
    }
  });
}
