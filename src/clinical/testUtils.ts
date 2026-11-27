import { createInitialState, type ClinicalState } from './serialize';

/** Mescla profunda para construir fixtures legíveis a partir do estado inicial. */
export function merge<T>(base: T, patch: unknown): T {
  if (patch === null || typeof patch !== 'object' || Array.isArray(patch)) return patch as T;
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [key, value] of Object.entries(patch as Record<string, unknown>)) {
    const current = out[key];
    out[key] =
      value && typeof value === 'object' && !Array.isArray(value) && current && typeof current === 'object' && !Array.isArray(current)
        ? merge(current, value)
        : value;
  }
  return out as T;
}

export function stateWith(patch: unknown): ClinicalState {
  return merge(createInitialState(), patch);
}
