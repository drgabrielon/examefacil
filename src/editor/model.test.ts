import { describe, expect, test } from 'vitest';
import { createInitialState, generateDocument } from '../clinical/serialize';
import { stateWith } from '../clinical/testUtils';
import {
  createModel, isPending, pendingMarkers, plainText, reconcile, setSegmentText,
  type Resolution,
} from './model';

describe('modelo do editor', () => {
  test('cria segmentos a partir do documento gerado e conta marcadores pendentes', () => {
    const state = stateWith({
      complaints: { describe: true },
      abd: { masses: { describe: true } },
      mmii: { describe: true },
    });
    const doc = generateDocument(state);
    const model = createModel(doc);
    expect(pendingMarkers(model)).toEqual(['desc.complaints', 'desc.abd.mass', 'desc.mmii']);
    expect(plainText(model)).toBe(doc.text);
  });

  test('preencher marcador remove apenas a pendência correspondente', () => {
    const state = stateWith({ abd: { masses: { describe: true } }, mmii: { describe: true } });
    const model = createModel(generateDocument(state));
    const edited = setSegmentText(model, 'desc.abd.mass', 'HEPATOMEGALIA 3 CM');
    expect(pendingMarkers(edited)).toEqual(['desc.mmii']);
    expect(plainText(edited)).toContain('HEPATOMEGALIA 3 CM');
  });

  test('edição em um sistema é preservada quando outro sistema muda', () => {
    const state = stateWith({ acv: { rhythm: 'regular' } });
    const model = setSegmentText(createModel(generateDocument(state)), 'acv.rhythm', 'RITMO IRREGULAR ANOTADO');
    const newState = stateWith({ acv: { rhythm: 'regular' }, abd: { shape: 'globoso' } });
    const result = reconcile(model, generateDocument(newState));
    expect(result.conflicts).toHaveLength(0);
    expect(result.model.segments.find((s) => s.id === 'acv.rhythm')?.text).toBe('RITMO IRREGULAR ANOTADO');
    expect(result.model.segments.find((s) => s.id === 'abd.shape')?.text).toBe('GLOBOSO');
  });

  test('conflito no mesmo fragmento é sinalizado e não sobrescreve', () => {
    const state = stateWith({ acv: { rhythm: 'regular' } });
    const model = setSegmentText(createModel(generateDocument(state)), 'acv.rhythm', 'EDITADO');
    const newState = stateWith({ acv: { rhythm: 'irregular' } });
    const result = reconcile(model, generateDocument(newState));
    expect(result.conflicts).toEqual([{ id: 'acv.rhythm', edited: 'EDITADO', generated: 'RITMO CARDÍACO IRREGULAR' }]);
    expect(result.model.segments.find((s) => s.id === 'acv.rhythm')?.text).toBe('EDITADO');
  });

  test('resolução explícita aplica a nova seleção', () => {
    const state = stateWith({ acv: { rhythm: 'regular' } });
    const model = setSegmentText(createModel(generateDocument(state)), 'acv.rhythm', 'EDITADO');
    const resolution: Resolution = { 'acv.rhythm': 'apply' };
    const result = reconcile(model, generateDocument(stateWith({ acv: { rhythm: 'irregular' } })), resolution);
    expect(result.conflicts).toHaveLength(0);
    expect(result.model.segments.find((s) => s.id === 'acv.rhythm')?.text).toBe('RITMO CARDÍACO IRREGULAR');
  });

  test('resolução explícita mantém a edição', () => {
    const state = stateWith({ acv: { rhythm: 'regular' } });
    const model = setSegmentText(createModel(generateDocument(state)), 'acv.rhythm', 'EDITADO');
    const resolution: Resolution = { 'acv.rhythm': 'keep' };
    const result = reconcile(model, generateDocument(stateWith({ acv: { rhythm: 'irregular' } })), resolution);
    expect(result.conflicts).toHaveLength(0);
    expect(result.model.segments.find((s) => s.id === 'acv.rhythm')?.text).toBe('EDITADO');
  });

  test('limpar gera modelo vazio', () => {
    const doc = generateDocument(createInitialState());
    expect(createModel(doc).segments).toEqual([]);
    expect(plainText(createModel(doc))).toBe('');
  });

  test(' marcador parcialmente editado continua pendente', () => {
    const model = createModel(generateDocument(stateWith({ mmii: { describe: true } })));
    const partial = setSegmentText(model, 'desc.mmii', '[DESCREVA ALTERAÇÕES');
    expect(isPending(partial.segments.find((s) => s.id === 'desc.mmii')!)).toBe(true);
  });
});
