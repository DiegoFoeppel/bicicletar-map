import type { ProtectionClass, WayFeature, WayKind } from "@/data/types";

/** Guarda o que está escondido: por padrão tudo aparece. */
export type WayFilters = {
  hiddenKinds: ReadonlySet<WayKind>;
  hiddenClasses: ReadonlySet<ProtectionClass>;
};

export const NO_FILTERS: WayFilters = { hiddenKinds: new Set(), hiddenClasses: new Set() };

export function toggle<T>(set: ReadonlySet<T>, value: T): Set<T> {
  const next = new Set(set);
  if (!next.delete(value)) next.add(value);
  return next;
}

export const isVisible = (way: WayFeature, { hiddenKinds, hiddenClasses }: WayFilters) =>
  !hiddenKinds.has(way.properties.kind) && !hiddenClasses.has(way.properties.protection);
