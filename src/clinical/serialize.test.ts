import { describe, expect, test } from 'vitest';
import {
  applyNormalPhysicalExam,
  createInitialState,
  generateDocument,
  type ClinicalState,
} from './serialize';

/** Mescla profunda para construir fixtures legíveis a partir do estado inicial. */
function merge<T>(base: T, patch: unknown): T {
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

const GOLDEN_NORMAL = `PACIENTE IDOSO, EM BOM ESTADO GERAL, ACORDADO, LÚCIDO E ORIENTADO, INTERAGINDO BEM, EUPNEICO EM AR AMBIENTE, SEM SINAIS DE ESFORÇO RESPIRATÓRIO, CORADO, HIDRATADO, ACIANÓTICO, ANICTÉRICO, AFEBRIL, ESTÁVEL HEMODINAMICAMENTE, NORMOTENSO. NEGA QUEIXAS NO MOMENTO. BOA ACEITAÇÃO DA DIETA POR VIA ORAL. DIURESE ESPONTÂNEA E EVACUAÇÕES PRESERVADAS.

APARELHO CARDIOVASCULAR: RITMO CARDÍACO REGULAR, BULHAS NORMOFONÉTICAS EM 2 TEMPOS, SEM SOPROS.
APARELHO RESPIRATÓRIO: MURMÚRIO VESICULAR UNIVERSALMENTE AUDÍVEL, SEM RUÍDOS ADVENTÍCIOS.
ABDOME: PLANO, FLÁCIDO, PERISTÁLTICO, INDOLOR À PALPAÇÃO SUPERFICIAL E PROFUNDA, TIMPÂNICO, SEM MASSAS OU VISCEROMEGALIAS, SEM SINAIS DE IRRITAÇÃO PERITONEAL.
MEMBROS INFERIORES: SEM EDEMAS, PULSOS PERIFÉRICOS PALPÁVEIS, PANTURRILHAS LIVRES, SEM SINAIS SUGESTIVOS DE TVP.`;

const GOLDEN_ALTERADO = `PACIENTE IDOSA, EM REGULAR ESTADO GERAL, SONOLENTA, ALGO DESORIENTADA, INTERAGINDO DENTRO DE SEUS LIMITES DEVIDO À DOENÇA DE BASE, TAQUIPNEICA E DISPNEICA EM OXIGENOTERAPIA POR CATETER NASAL A 3 L/MIN, HIPOCORADA 2/4+, DESIDRATADA 1/4+, ACIANÓTICA, ICTÉRICA 2/4+, FEBRIL, ESTÁVEL HEMODINAMICAMENTE, TENDENDO À HIPOTENSÃO. PACIENTE REFERE TOSSE PRODUTIVA, DISPNEIA E NÁUSEAS. [DESCREVA OUTRAS QUEIXAS AQUI]. BAIXA ACEITAÇÃO DA DIETA POR VIA ORAL. DIURESE DIMINUÍDA POR SVD. SEM EVACUAR HÁ 3 DIAS.

APARELHO CARDIOVASCULAR: RITMO CARDÍACO IRREGULAR, BULHAS HIPOFONÉTICAS EM 2 TEMPOS, COM SOPROS.
APARELHO RESPIRATÓRIO: MURMÚRIO VESICULAR DIMINUÍDO EM BASES, RONCOS MODERADOS BILATERALMENTE, ESTERTORES DISCRETOS À DIREITA.
ABDOME: GLOBOSO, FLÁCIDO, PERISTALSE DÉBIL, INDOLOR À PALPAÇÃO SUPERFICIAL, DOLOROSO À PALPAÇÃO PROFUNDA, COM DOR MODERADA EM EPIGÁSTRIO E MESOGÁSTRIO, HIPERTIMPÂNICO, COM HEPATOMEGALIA, SEM SINAIS DE IRRITAÇÃO PERITONEAL.
MEMBROS INFERIORES: EDEMA 3/4+ BILATERAL, PERFUSÃO PERIFÉRICA DIMINUÍDA, PULSOS PERIFÉRICOS DIMINUÍDOS, PANTURRILHAS LIVRES, EXTREMIDADES FRIAS, SEM SINAIS SUGESTIVOS DE TVP, PRESENÇA DE ÚLCERAS. [DESCREVA ALTERAÇÕES DOS MMII AQUI].`;

describe('golden tests — textos aprovados (seção 5)', () => {
  test('T35 — exame normal completo com perfil e informações complementares', () => {
    const base = applyNormalPhysicalExam(createInitialState());
    const state = merge(base, {
      profile: { sex: 'homem', elderly: true },
      complaints: {
        nega: true,
        diet: { acceptance: 'boa', route: 'oral' },
        elimination: { diurese: 'preservada', via: 'espontanea', evacuacoes: 'preservadas' },
      },
    }) as ClinicalState;

    expect(generateDocument(state).text).toBe(GOLDEN_NORMAL);
  });

  test('T36 — exame com alterações, marcadores e ordem literal', () => {
    const state = merge(createInitialState(), {
      profile: { sex: 'mulher', elderly: true },
      general: {
        generalStatus: 'regular',
        wakefulness: 'sonolento',
        consciousness: 'algoDesorientado',
        interaction: 'interagindoLimitesDoenca',
        breathing: { eupneico: false, taquipneico: true, dispneico: true },
        support: { device: 'cateterNasal', flow: 3 },
        color: { value: 'hipocorado', grade: 2 },
        hydration: { value: 'desidratado', grade: 1 },
        cyanosis: 'acianotico',
        jaundice: { value: 'icterico', grade: 2 },
        temperature: 'febril',
        hemodynamics: 'estavel',
        bloodPressure: 'tendendoHipotensao',
      },
      acv: { rhythm: 'irregular', sounds: 'hipofoneticas', beats: 2, murmurs: 'com' },
      ar: {
        mv: { value: 'diminuido', location: 'bases' },
        none: false,
        roncos: { intensity: 'moderados', location: 'bilateralmente' },
        estertores: { intensity: 'discretos', location: 'direita' },
      },
      abd: {
        shape: 'globoso',
        consistency: 'flacido',
        peristalsis: 'peristalseDebil',
        palpationMode: 'separada',
        palpation: {
          superficial: { type: 'indolor' },
          profunda: { type: 'doloroso', intensity: 'moderada', regions: ['epigastrio', 'mesogastrio'] },
        },
        percussion: 'hipertimpatico',
        masses: { none: false, hepatomegalia: true },
        peritoneal: 'sem',
      },
      mmii: {
        edema: { value: 'com', grade: 3, side: 'bilateral' },
        perfusion: 'diminuida',
        pulses: 'diminuidos',
        calves: 'livres',
        temperature: 'frias',
        tvp: 'sem',
        skin: { ulceras: true },
        describe: true,
      },
      complaints: {
        items: { tosseProdutiva: true, dispneia: true, nausea: true },
        describe: true,
        diet: { acceptance: 'baixa', route: 'oral' },
        elimination: { diurese: 'diminuida', via: 'svd', evacuacoes: 'ausentes', days: 3 },
      },
    }) as ClinicalState;

    expect(generateDocument(state).text).toBe(GOLDEN_ALTERADO);
  });
});
