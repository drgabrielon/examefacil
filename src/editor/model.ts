// Modelo do editor: segmentos com IDs estáveis, edições manuais e marcadores pendentes.
import {
  MARKERS,
  type Block,
  type GeneratedDocument,
  type MarkerId,
} from '../clinical/serialize';

export interface Segment {
  id: string;
  text: string;
  sep: Block['fragments'][number]['sep'];
  blockId: Block['id'];
  label?: string;
  marker?: MarkerId;
  pending: boolean;
  edited: boolean;
}

export interface EditorModel {
  segments: Segment[];
  /** Texto gerado na última reconciliação, por ID de fragmento. */
  generated: Record<string, string>;
}

export interface Conflict {
  id: string;
  edited: string;
  generated: string;
}

export type Resolution = Record<string, 'keep' | 'apply'>;

function isPlaceholderText(text: string): boolean {
  const value = text.trim();
  return value === '' || value.toLocaleUpperCase('pt-BR').includes('DESCREVA');
}

export function isPending(segment: Segment): boolean {
  return segment.marker !== undefined && isPlaceholderText(segment.text);
}

export function createModel(doc: GeneratedDocument): EditorModel {
  const segments: Segment[] = [];
  const generated: Record<string, string> = {};
  for (const block of doc.blocks) {
    for (const fragment of block.fragments) {
      generated[fragment.id] = fragment.text;
      segments.push({
        id: fragment.id,
        text: fragment.text,
        sep: fragment.sep,
        blockId: block.id,
        label: block.label,
        marker: fragment.marker,
        pending: fragment.marker ? isPlaceholderText(fragment.text) : false,
        edited: false,
      });
    }
  }
  return { segments, generated };
}

export function setSegmentText(model: EditorModel, id: string, text: string): EditorModel {
  return {
    ...model,
    segments: model.segments.map((segment) =>
      segment.id === id
        ? { ...segment, text, edited: true, pending: segment.marker ? isPlaceholderText(text) : false }
        : segment,
    ),
  };
}

export function removeSegment(model: EditorModel, id: string): EditorModel {
  return { ...model, segments: model.segments.filter((segment) => segment.id !== id) };
}

export function pendingMarkers(model: EditorModel): MarkerId[] {
  return model.segments.filter(isPending).flatMap((segment) => (segment.marker ? [segment.marker] : []));
}

/** Texto simples do modelo, usado como estado inicial do editor e em testes. */
export function plainText(model: EditorModel): string {
  const groups = new Map<Block['id'], Segment[]>();
  for (const segment of model.segments) {
    const list = groups.get(segment.blockId) ?? [];
    list.push(segment);
    groups.set(segment.blockId, list);
  }
  const order: Block['id'][] = ['general', 'acv', 'ar', 'abd', 'mmii'];
  const rendered = order.flatMap((id) => {
    const list = groups.get(id);
    if (!list || list.length === 0) return [];
    let text = list[0].label ? `${list[0].label}: ` : '';
    for (const segment of list) text += `${segment.text}${segment.sep}`;
    return [`${text.replace(/[,.]?\s*$/, '')}.`];
  });
  if (rendered.length === 0) return '';
  return `${rendered[0]}${rendered.length > 1 ? `\n\n${rendered.slice(1).join('\n')}` : ''}`;
}

/**
 * Reconcilia edições manuais com um novo documento gerado.
 * - Fragmento editado cujo texto gerado não mudou: preserva a edição.
 * - Fragmento editado cujo texto gerado mudou: conflito explícito (ou resolução fornecida).
 * - Fragmentos editados que desapareceram: preservados como órfãos, para não perder conteúdo.
 */
export function reconcile(
  model: EditorModel,
  doc: GeneratedDocument,
  resolution: Resolution = {},
): { model: EditorModel; conflicts: Conflict[] } {
  const segments: Segment[] = [];
  const generated: Record<string, string> = {};
  const conflicts: Conflict[] = [];
  const presentIds = new Set<string>();

  for (const block of doc.blocks) {
    for (const fragment of block.fragments) {
      presentIds.add(fragment.id);
      generated[fragment.id] = fragment.text;
      const previous = model.segments.find((segment) => segment.id === fragment.id);
      const next: Segment = {
        id: fragment.id,
        text: fragment.text,
        sep: fragment.sep,
        blockId: block.id,
        label: block.label,
        marker: fragment.marker,
        pending: fragment.marker ? true : false,
        edited: false,
      };

      if (!previous?.edited) {
        segments.push(next);
        continue;
      }

      const unchanged = model.generated[fragment.id] === fragment.text;
      if (unchanged) {
        segments.push(previous);
        continue;
      }

      const choice = resolution[fragment.id];
      if (choice === 'apply') {
        segments.push(next);
      } else {
        segments.push(previous);
        if (choice !== 'keep') {
          conflicts.push({ id: fragment.id, edited: previous.text, generated: fragment.text });
        }
      }
    }
  }

  // Preserva edições órfãs (fragmento removido pela nova seleção).
  for (const previous of model.segments) {
    if (previous.edited && !presentIds.has(previous.id)) segments.push(previous);
  }

  return { model: { segments, generated }, conflicts };
}

export function markerLabel(marker: MarkerId): string {
  return MARKERS[marker];
}
