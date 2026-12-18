import { lazy, type ComponentType } from "react";

/** Страница из модуля, загружаемая при первом открытии (React.lazy для именованного экспорта). */
export function lazyPage<M extends Record<K, ComponentType>, K extends keyof M & string>(
  load: () => Promise<M>,
  name: K,
) {
  return lazy(async () => ({ default: (await load())[name] }));
}
