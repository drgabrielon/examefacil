import { describe, expect, test } from 'vitest';
import {
  clearAdventitious, selectAdventitious, selectBreathing, selectColor,
  selectDietAcceptance, selectDietRoute, selectDiurese, selectEdema, selectEliminationVia,
  selectEvacuations, selectMasses, selectNoAdventitious, selectNoMasses, toggleNegaComplaints,
  selectSupport, selectHydration, setGrade, setPalpation, setPalpationMode, setSupportParams,
  setEdemaParams, toggleComplaint, toggleDescribeComplaints, toggleElderly, toggleSex,
} from './selection';
import { createInitialState } from './serialize';
import { generateDocument } from './serialize';
import { stateWith } from './testUtils';

describe('regras de seleção', () => {
  test('sexo e idoso são independentes; clicar de novo desmarca', () => {
    let s = toggleSex(createInitialState(), 'mulher');
    expect(s.profile.sex).toBe('mulher');
    s = toggleElderly(s);
    expect(s.profile.elderly).toBe(true);
    expect(s.profile.sex).toBe('mulher');
    s = toggleSex(s, 'mulher');
    expect(s.profile.sex).toBe(null);
  });

  test('Eupneico é exclusivo e desmarca taquipneico/dispneico; vice-versa', () => {
    let s = selectBreathing(createInitialState(), 'taquipneico');
    s = selectBreathing(s, 'dispneico');
    expect(s.general.breathing).toMatchObject({ taquipneico: true, dispneico: true });
    s = selectBreathing(s, 'eupneico');
    expect(s.general.breathing).toMatchObject({ eupneico: true, taquipneico: false, dispneico: false });
    s = selectBreathing(s, 'taquipneico');
    expect(s.general.breathing).toMatchObject({ eupneico: false, taquipneico: true });
  });

  test('trocar dispositivo limpa fluxo anterior', () => {
    let s = selectSupport(createInitialState(), 'cateterNasal', 2);
    s = setSupportParams(s, 3);
    expect(s.general.support.flow).toBe(3);
    s = selectSupport(s, 'macronebulizacao', 8);
    expect(s.general.support).toMatchObject({ device: 'macronebulizacao', flow: 8 });
  });

  test('mudar cor/hidratação limpa graduação obsoleta', () => {
    let s = selectColor(createInitialState(), 'hipocorado');
    s = setGrade(s, 'color', 2);
    expect(s.general.color.grade).toBe(2);
    s = selectColor(s, 'corado');
    expect(s.general.color).toMatchObject({ value: 'corado', grade: null });
    s = selectHydration(s, 'desidratado');
    expect(s.general.hydration.value).toBe('desidratado');
  });

  test('queixa positiva desmarca Nega; Nega limpa queixas e descrição', () => {
    let s = toggleComplaint(createInitialState(), 'cefaleia');
    expect(s.complaints.nega).toBe(false);
    s = toggleDescribeComplaints(s);
    expect(s.complaints.describe).toBe(true);
    s = toggleNegaComplaints(s);
    expect(s.complaints).toMatchObject({ nega: true, describe: false });
    expect(s.complaints.items.cefaleia).toBe(false);
  });

  test('dieta: jejum limpa via; via isolada é permitida', () => {
    let s = selectDietAcceptance(createInitialState(), 'boa');
    s = selectDietRoute(s, 'oral');
    s = selectDietAcceptance(s, 'jejum');
    expect(s.complaints.diet).toMatchObject({ acceptance: 'jejum', route: null });
    expect(generateDocument(s).text).toBe('EM JEJUM.');
  });

  test('diurese ausente limpa via; trocar estado preserva via compatível', () => {
    let s = selectDiurese(createInitialState(), 'preservada');
    s = selectEliminationVia(s, 'svd');
    s = selectDiurese(s, 'ausente');
    expect(s.complaints.elimination).toMatchObject({ diurese: 'ausente', via: null });
  });

  test('evacuações ausentes exigem dias; trocar para outro estado limpa dias', () => {
    let s = selectEvacuations(createInitialState(), 'ausentes', 3);
    expect(s.complaints.elimination).toMatchObject({ evacuacoes: 'ausentes', days: 3 });
    s = selectEvacuations(s, 'diarreia');
    expect(s.complaints.elimination).toMatchObject({ evacuacoes: 'diarreia', days: null, daysOrMore: false });
  });

  test('ruídos adventícios: ausência limpa todos; escolher ruído remove ausência', () => {
    let s = selectAdventitious(createInitialState(), 'roncos', 'moderados', 'direita');
    expect(s.ar.none).toBe(false);
    s = selectNoAdventitious(s);
    expect(s.ar).toMatchObject({ none: true, roncos: null });
    s = clearAdventitious(s, 'roncos');
    expect(s.ar.roncos).toBe(null);
  });

  test('massas: nenhuma limpa marcador; multisseleção mantém descrição', () => {
    let s = selectMasses(createInitialState(), { hepatomegalia: true, esplenomegalia: false, describe: true });
    expect(s.abd.masses).toMatchObject({ none: false, hepatomegalia: true, describe: true });
    s = selectNoMasses(s);
    expect(s.abd.masses).toMatchObject({ none: true, hepatomegalia: false, describe: false });
  });

  test('palpação conjunta aplica às duas; mudar para separada preserva achados', () => {
    let s = setPalpation(createInitialState(), 'superficial', { type: 'indolor' });
    expect(s.abd.palpation.profunda).toEqual({ type: 'indolor' });
    s = setPalpationMode(s, 'separada');
    s = setPalpation(s, 'profunda', { type: 'doloroso', intensity: 'moderada', regions: ['epigastrio'] });
    expect(s.abd.palpation).toMatchObject({
      superficial: { type: 'indolor' }, profunda: { type: 'doloroso' },
    });
  });

  test('edema com alteração preserva parâmetros ao alternar', () => {
    let s = selectEdema(createInitialState(), 'com');
    let next = setEdemaParams(s, 2, 'bilateral');
    next = selectEdema(next, 'sem');
    expect(next.mmii.edema).toMatchObject({ value: 'sem', grade: null, side: null });
    expect(s.mmii.edema.value).toBe('com');
  });

  test('selecionar queixa não depende de dieta/diurese (decisão 4.8)', () => {
    const s = stateWith({ complaints: { nega: true, diet: { acceptance: 'baixa' }, elimination: { diurese: 'diminuida' } } });
    expect(s.complaints.nega).toBe(true);
    expect(generateDocument(s).text).toBe('NEGA QUEIXAS NO MOMENTO. BAIXA ACEITAÇÃO DA DIETA. DIURESE DIMINUÍDA.');
  });
});
