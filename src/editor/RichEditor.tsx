import { useEffect, useRef } from 'react';
import type { Block } from '../clinical/serialize';
import { isPending, setSegmentText, type EditorModel, type Segment } from './model';

const ORDER: Block['id'][] = ['general', 'acv', 'ar', 'abd', 'mmii'];

const escapeHtml = (value: string) => value
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

function renderHtml(model: EditorModel): string {
  const groups = new Map<Block['id'], Segment[]>();
  for (const segment of model.segments) {
    const list = groups.get(segment.blockId) ?? [];
    list.push(segment);
    groups.set(segment.blockId, list);
  }
  const blocks = ORDER.flatMap((id) => {
    const list = groups.get(id);
    if (!list?.length) return [];
    const label = list[0].label ? `<span class="editor-label">${escapeHtml(list[0].label)}: </span>` : '';
    const body = list.map((segment) => {
      const markerClass = segment.marker && isPending(segment) ? ' class="marker"' : '';
      const data = segment.marker && isPending(segment) ? ` data-marker="${segment.marker}"` : '';
      return `<span data-seg="${segment.id}"${data}${markerClass}>${escapeHtml(segment.text)}</span>${escapeHtml(segment.sep)}`;
    }).join('').replace(/[,.]?\s*$/, '');
    return [{ id, html: `${label}${body}.` }];
  });

  let html = '';
  blocks.forEach((block, index) => {
    html += block.html;
    if (index < blocks.length - 1) html += index === 0 && blocks[0].id === 'general' ? '\n\n' : '\n';
  });
  return html;
}

function caretOffset(root: HTMLElement): number | null {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0 || !root.contains(selection.anchorNode)) return null;
  const range = selection.getRangeAt(0).cloneRange();
  range.selectNodeContents(root);
  range.setEnd(selection.getRangeAt(0).endContainer, selection.getRangeAt(0).endOffset);
  return range.toString().length;
}

function restoreCaret(root: HTMLElement, offset: number): void {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let remaining = offset;
  let node = walker.nextNode();
  while (node) {
    const length = node.textContent?.length ?? 0;
    if (remaining <= length) {
      const range = document.createRange();
      range.setStart(node, remaining);
      range.collapse(true);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      return;
    }
    remaining -= length;
    node = walker.nextNode();
  }
}

export interface RichEditorProps {
  model: EditorModel;
  onChange: (model: EditorModel) => void;
}

export function RichEditor({ model, onChange }: RichEditorProps) {
  const root = useRef<HTMLDivElement>(null);
  const skipRender = useRef(false);
  const lastModel = useRef<EditorModel | null>(null);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    if (skipRender.current) {
      skipRender.current = false;
      lastModel.current = model;
      return;
    }
    if (lastModel.current === model) return;
    const focused = document.activeElement === element;
    const offset = focused ? caretOffset(element) : null;
    element.innerHTML = renderHtml(model);
    if (offset !== null) restoreCaret(element, offset);
    lastModel.current = model;
  }, [model]);

  const syncFromDom = () => {
    const element = root.current;
    if (!element) return;
    const nodes = Array.from(element.querySelectorAll<HTMLElement>('[data-seg]'));
    const ids = new Set(nodes.map((node) => node.dataset.seg));
    let next: EditorModel = {
      ...model,
      segments: model.segments.filter((segment) => ids.has(segment.id)),
    };
    for (const node of nodes) {
      const id = node.dataset.seg;
      const text = node.textContent ?? '';
      if (!id) continue;
      const segment = next.segments.find((item) => item.id === id);
      const pending = segment?.marker
        ? text.trim() === '' || text.toLocaleUpperCase('pt-BR').includes('DESCREVA')
        : false;
      next = setSegmentText(next, id, text);
      next.segments = next.segments.map((item) => item.id === id ? { ...item, pending } : item);
    }
    skipRender.current = true;
    onChange(next);
  };

  return (
    <div
      ref={root}
      className="editor-content"
      contentEditable
      role="textbox"
      aria-multiline="true"
      aria-label="Texto gerado, editável"
      spellCheck={false}
      onInput={syncFromDom}
      onPaste={(event) => {
        event.preventDefault();
        const text = event.clipboardData.getData('text/plain');
        if (typeof document.execCommand === 'function') document.execCommand('insertText', false, text);
        else syncFromDom();
      }}
      onClick={(event) => {
        const target = (event.target as HTMLElement).closest<HTMLElement>('[data-marker]');
        if (!target) return;
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(target);
        selection?.removeAllRanges();
        selection?.addRange(range);
      }}
    />
  );
}
