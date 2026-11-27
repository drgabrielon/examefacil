import { describe, expect, test } from 'vitest';
import { generateDocument } from './serialize';
import { stateWith } from './testUtils';

const text = (patch: unknown) => generateDocument(stateWith(patch)).text;

describe('estado inicial e perfil', () => {
  test('T01 — nada selecionado gera texto vazio', () => {
    expect(text({})).toBe('');
  });

  test('T02 — sexo isolado não imprime HOMEM/MULHER nem achado', () => {
    expect(text({ profile: { sex: 'mulher' } })).toBe('');
  });

  test('T03 — concordância feminina; substantivos de sistemas permanecem masculinos', () => {
    const result = text({
      profile: { sex: 'mulher', elderly: true },
      general: { wakefulness: 'acordado', consciousness: 'lucidoEOrientado', color: { value: 'corado' } },
      abd: { shape: 'plano' },
      acv: { sounds: 'normofoneticas' },
    });
    expect(result).toContain('PACIENTE IDOSA, ACORDADA, LÚCIDA E ORIENTADA, CORADA.');
    expect(result).toContain('ABDOME: PLANO.');
    expect(result).toContain('BULHAS NORMOFONÉTICAS.');
  });

  test('T04 — ALGO ORIENTADO / ALGO DESORIENTADO literais', () => {
    expect(text({ general: { consciousness: 'algoOrientado' } })).toBe('PACIENTE ALGO ORIENTADO.');
    expect(text({ profile: { sex: 'mulher' }, general: { consciousness: 'algoDesorientado' } })).toBe('PACIENTE ALGO DESORIENTADA.');
  });

  test('fallback masculino com sexo vazio', () => {
    expect(text({ general: { wakefulness: 'acordado' } })).toBe('PACIENTE ACORDADO.');
  });

  test('idoso isolado não gera achado clínico isolado além do prefixo', () => {
    expect(text({ profile: { elderly: true } })).toBe('PACIENTE IDOSO.');
  });
});

describe('padrão e suporte respiratório', () => {
  test('T05 — eupneico em ar ambiente com frase automática', () => {
    expect(text({ general: { breathing: { eupneico: true }, support: { device: 'arAmbiente' } } }))
      .toBe('PACIENTE EUPNEICO EM AR AMBIENTE, SEM SINAIS DE ESFORÇO RESPIRATÓRIO.');
  });

  test('T06 — taquipneico e dispneico coexistem em ordem fixa', () => {
    expect(text({ general: { breathing: { taquipneico: true, dispneico: true } } }))
      .toBe('PACIENTE TAQUIPNEICO E DISPNEICO.');
  });

  test('sem suporte não presume ar ambiente; suporte isolado não presume eupneia', () => {
    expect(text({ general: { breathing: { taquipneico: true } } })).toBe('PACIENTE TAQUIPNEICO.');
    expect(text({ general: { support: { device: 'arAmbiente' } } })).toBe('PACIENTE EM AR AMBIENTE.');
  });

  test('T07 — dispositivos com fluxo e TQT', () => {
    expect(text({ general: { support: { device: 'cateterNasal', flow: 2 } } }))
      .toBe('PACIENTE EM OXIGENOTERAPIA POR CATETER NASAL A 2 L/MIN.');
    expect(text({ general: { support: { device: 'macronebulizacao', flow: 8 } } }))
      .toBe('PACIENTE EM OXIGENOTERAPIA POR MACRONEBULIZAÇÃO A 8 L/MIN.');
    expect(text({ general: { support: { device: 'mascaraReservatorio', flow: 12 } } }))
      .toBe('PACIENTE EM OXIGENOTERAPIA POR MÁSCARA COM RESERVATÓRIO A 12 L/MIN.');
    expect(text({ general: { support: { device: 'tqt', tqtRoomAir: true } } }))
      .toBe('PACIENTE TRAQUEOSTOMIZADO, EM AR AMBIENTE.');
    expect(text({ profile: { sex: 'mulher' }, general: { support: { device: 'tqt', flow: 3 } } }))
      .toBe('PACIENTE TRAQUEOSTOMIZADA, EM OXIGENOTERAPIA POR TRAQUEOSTOMIA A 3 L/MIN.');
  });

  test('fluxo indefinido não gera texto de oxigenoterapia', () => {
    expect(text({ general: { support: { device: 'cateterNasal', flow: null } } })).toBe('');
  });
});

describe('estado geral — achados e ordem', () => {
  test('T08 — graduação de hipocorado, desidratado e icterícia; cianose sem grau', () => {
    const result = text({
      general: {
        color: { value: 'hipocorado', grade: 2 }, hydration: { value: 'desidratado', grade: 1 },
        cyanosis: 'cianotico', jaundice: { value: 'icterico', grade: 3 },
      },
    });
    expect(result).toBe('PACIENTE HIPOCORADO 2/4+, DESIDRATADO 1/4+, CIANÓTICO, ICTÉRICO 3/4+.');
  });

  test('T09 — hemodinâmica e PA apenas no estado geral', () => {
    expect(text({ general: { hemodynamics: 'instavel', bloodPressure: 'hipotenso' }, acv: { rhythm: 'regular' } }))
      .toBe('PACIENTE INSTÁVEL HEMODINAMICAMENTE, HIPOTENSO.\n\nAPARELHO CARDIOVASCULAR: RITMO CARDÍACO REGULAR.');
  });

  test('TENDENDO À HIPOTENSÃO permanece invariável no feminino', () => {
    expect(text({ profile: { sex: 'mulher' }, general: { bloodPressure: 'tendendoHipotensao' } }))
      .toBe('PACIENTE TENDENDO À HIPOTENSÃO.');
  });
});

describe('ACV', () => {
  test('T10 — ACV normal', () => {
    expect(text({ acv: { rhythm: 'regular', sounds: 'normofoneticas', beats: 2, murmurs: 'sem' } }))
      .toBe('APARELHO CARDIOVASCULAR: RITMO CARDÍACO REGULAR, BULHAS NORMOFONÉTICAS EM 2 TEMPOS, SEM SOPROS.');
  });

  test('somente tempos gera fragmento conhecido', () => {
    expect(text({ acv: { beats: 2 } })).toBe('APARELHO CARDIOVASCULAR: BULHAS EM 2 TEMPOS.');
  });
});

describe('AR', () => {
  test('T11 — MV presente sem localização', () => {
    expect(text({ ar: { mv: { value: 'presente' } } })).toBe('APARELHO RESPIRATÓRIO: MURMÚRIO VESICULAR UNIVERSALMENTE AUDÍVEL.');
  });

  test('T12 — MV diminuído/abolido com localização, inclusive EM BASES', () => {
    expect(text({ ar: { mv: { value: 'diminuido', location: 'bases' } } }))
      .toBe('APARELHO RESPIRATÓRIO: MURMÚRIO VESICULAR DIMINUÍDO EM BASES.');
    expect(text({ ar: { mv: { value: 'abolido', location: 'esquerda' } } }))
      .toBe('APARELHO RESPIRATÓRIO: MURMÚRIO VESICULAR ABOLIDO À ESQUERDA.');
  });

  test('T13 — ruídos adventícios independentes e ausência exclusiva', () => {
    expect(text({
      ar: {
        roncos: { intensity: 'moderados', location: 'bilateralmente' },
        sibilos: { intensity: 'discretos', location: 'direita' },
        estertores: { intensity: 'intensos', location: 'esquerda' },
      },
    })).toBe('APARELHO RESPIRATÓRIO: RONCOS MODERADOS BILATERALMENTE, SIBILOS DISCRETOS À DIREITA, ESTERTORES INTENSOS À ESQUERDA.');
    expect(text({ ar: { none: true, roncos: { intensity: 'moderados', location: 'bilateralmente' } } }))
      .toBe('APARELHO RESPIRATÓRIO: SEM RUÍDOS ADVENTÍCIOS.');
  });
});

describe('ABD', () => {
  test('T14 — palpação conjunta indolor', () => {
    expect(text({ abd: { palpation: { superficial: { type: 'indolor' }, profunda: { type: 'indolor' } } } }))
      .toBe('ABDOME: INDOLOR À PALPAÇÃO SUPERFICIAL E PROFUNDA.');
  });

  test('T15 — palpação separada com achados distintos', () => {
    expect(text({
      abd: {
        palpationMode: 'separada',
        palpation: {
          superficial: { type: 'indolor' },
          profunda: { type: 'doloroso', intensity: 'moderada', regions: ['epigastrio', 'mesogastrio'] },
        },
      },
    })).toBe('ABDOME: INDOLOR À PALPAÇÃO SUPERFICIAL, DOLOROSO À PALPAÇÃO PROFUNDA, COM DOR MODERADA EM EPIGÁSTRIO E MESOGÁSTRIO.');
  });

  test('T16 — regiões em ordens de clique distintas fundem o mesmo achado', () => {
    const a = text({
      abd: {
        palpationMode: 'separada',
        palpation: {
          superficial: { type: 'doloroso', intensity: 'moderada', regions: ['epigastrio', 'mesogastrio'] },
          profunda: { type: 'doloroso', intensity: 'moderada', regions: ['mesogastrio', 'epigastrio'] },
        },
      },
    });
    expect(a).toBe('ABDOME: DOLOROSO À PALPAÇÃO SUPERFICIAL E PROFUNDA, COM DOR MODERADA EM EPIGÁSTRIO E MESOGÁSTRIO.');
  });

  test('T17 — massas e visceromegalias com marcador', () => {
    expect(text({ abd: { masses: { hepatomegalia: true, esplenomegalia: true, describe: true } } }))
      .toBe('ABDOME: COM HEPATOMEGALIA E ESPLENOMEGALIA, [DESCREVA MASSAS OU VISCEROMEGALIAS AQUI].');
  });

  test('T18 — normal sem ABDOME, sem À PERCUSSÃO', () => {
    const result = text({
      abd: {
        shape: 'plano', consistency: 'flacido', peristalsis: 'peristaltico',
        palpation: { superficial: { type: 'indolor' }, profunda: { type: 'indolor' } },
        percussion: 'timpatico', masses: { none: true }, peritoneal: 'sem',
      },
    });
    expect(result).toBe('ABDOME: PLANO, FLÁCIDO, PERISTÁLTICO, INDOLOR À PALPAÇÃO SUPERFICIAL E PROFUNDA, TIMPÂNICO, SEM MASSAS OU VISCEROMEGALIAS, SEM SINAIS DE IRRITAÇÃO PERITONEAL.');
    expect(result).toContain('ABDOME');
    expect(result).not.toContain('À PERCUSSÃO');
  });
});

describe('MMII', () => {
  test('T19 — edema com grau e lateralidade', () => {
    expect(text({ mmii: { edema: { value: 'com', grade: 2, side: 'bilateral' } } })).toBe('MEMBROS INFERIORES: EDEMA 2/4+ BILATERAL.');
    expect(text({ mmii: { edema: { value: 'com', grade: 3, side: 'direita' } } })).toBe('MEMBROS INFERIORES: EDEMA 3/4+ À DIREITA.');
  });

  test('T20 — perfusão preservada e extremidades quentes omitidas', () => {
    expect(text({ mmii: { perfusion: 'preservada', temperature: 'quentes' } })).toBe('');
  });

  test('T21 — alterações emitidas na ordem', () => {
    expect(text({ mmii: { perfusion: 'diminuida', temperature: 'frias', tvp: 'sem', calves: 'empastadas' } }))
      .toBe('MEMBROS INFERIORES: PERFUSÃO PERIFÉRICA DIMINUÍDA, PANTURRILHAS EMPASTADAS, EXTREMIDADES FRIAS, SEM SINAIS SUGESTIVOS DE TVP.');
  });
});

describe('queixas, dieta e eliminações', () => {
  test('T22 — nega queixas e queixa positiva são exclusivas na saída', () => {
    expect(text({ complaints: { nega: true } })).toBe('NEGA QUEIXAS NO MOMENTO.');
    expect(text({ complaints: { nega: true, items: { dor: true } } })).toBe('PACIENTE REFERE DOR.');
  });

  test('T23 — lista com vírgulas e E final na ordem estável', () => {
    expect(text({ complaints: { items: { nausea: true, cefaleia: true, tosseSeca: true } } }))
      .toBe('PACIENTE REFERE CEFALEIA, TOSSE SECA E NÁUSEAS.');
  });

  test('T24 — dieta', () => {
    expect(text({ complaints: { diet: { acceptance: 'boa', route: 'oral' } } })).toBe('BOA ACEITAÇÃO DA DIETA POR VIA ORAL.');
    expect(text({ complaints: { diet: { acceptance: 'baixa', route: 'sne' } } })).toBe('BAIXA ACEITAÇÃO DA DIETA POR SNE.');
    expect(text({ complaints: { diet: { route: 'sng' } } })).toBe('DIETA POR SNG.');
    expect(text({ complaints: { diet: { acceptance: 'recusa' } } })).toBe('RECUSA ALIMENTAR.');
    expect(text({ complaints: { diet: { acceptance: 'jejum', route: 'oral' } } })).toBe('EM JEJUM.');
  });

  test('T25 — fusão obrigatória de diurese e evacuações preservadas', () => {
    const cases: Array<[unknown, string]> = [
      [{ diurese: 'preservada', via: 'espontanea', evacuacoes: 'preservadas' }, 'DIURESE ESPONTÂNEA E EVACUAÇÕES PRESERVADAS.'],
      [{ diurese: 'preservada', via: 'fraldas', evacuacoes: 'preservadas' }, 'DIURESE EM FRALDAS E EVACUAÇÕES PRESERVADAS.'],
      [{ diurese: 'preservada', via: 'svd', evacuacoes: 'preservadas' }, 'DIURESE POR SVD E EVACUAÇÕES PRESERVADAS.'],
      [{ diurese: 'preservada', evacuacoes: 'preservadas' }, 'DIURESE E EVACUAÇÕES PRESERVADAS.'],
    ];
    for (const [elimination, expected] of cases) {
      expect(text({ complaints: { elimination } })).toBe(expected);
    }
  });

  test('T26 — uma ou ambas eliminações alteradas', () => {
    expect(text({ complaints: { elimination: { diurese: 'diminuida', evacuacoes: 'preservadas' } } }))
      .toBe('DIURESE DIMINUÍDA. EVACUAÇÕES PRESERVADAS.');
    expect(text({ complaints: { elimination: { diurese: 'diminuida', via: 'svd', evacuacoes: 'ausentes', days: 3 } } }))
      .toBe('DIURESE DIMINUÍDA POR SVD. SEM EVACUAR HÁ 3 DIAS.');
    expect(text({ complaints: { elimination: { diurese: 'preservada', via: 'espontanea', evacuacoes: 'ausentes', days: 3 } } }))
      .toBe('DIURESE ESPONTÂNEA PRESERVADA. SEM EVACUAR HÁ 3 DIAS.');
    expect(text({ complaints: { elimination: { diurese: 'preservada', via: 'svd' } } }))
      .toBe('DIURESE PRESERVADA POR SVD.');
    expect(text({ complaints: { elimination: { evacuacoes: 'ausentes', days: 1 } } }))
      .toBe('SEM EVACUAR HÁ 1 DIA.');
    expect(text({ complaints: { elimination: { evacuacoes: 'ausentes', daysOrMore: true } } }))
      .toBe('SEM EVACUAR HÁ 7 DIAS OU MAIS.');
  });

  test('T27 — três marcadores contextuais pendentes', () => {
    const doc = generateDocument(stateWith({
      abd: { masses: { describe: true } }, mmii: { describe: true }, complaints: { describe: true },
    }));
    expect(doc.markers).toEqual(['desc.complaints', 'desc.abd.mass', 'desc.mmii']);
    expect(doc.text).toContain('[DESCREVA OUTRAS QUEIXAS AQUI].');
    expect(doc.text).toContain('[DESCREVA MASSAS OU VISCEROMEGALIAS AQUI].');
    expect(doc.text).toContain('[DESCREVA ALTERAÇÕES DOS MMII AQUI].');
  });
});

describe('estrutura final', () => {
  test('T34 — somente um sistema não gera prefixos vazios', () => {
    expect(text({ ar: { mv: { value: 'presente' } } })).toBe('APARELHO RESPIRATÓRIO: MURMÚRIO VESICULAR UNIVERSALMENTE AUDÍVEL.');
    expect(text({ complaints: { nega: true } })).toBe('NEGA QUEIXAS NO MOMENTO.');
  });

  test('sem vírgula duplicada, ponto duplo ou undefined', () => {
    const result = text({
      general: { generalStatus: 'bom', bloodPressure: 'normotenso' },
      complaints: { nega: true, diet: { acceptance: 'boa' } },
      abd: { masses: { hepatomegalia: true, describe: true } },
    });
    expect(result).not.toMatch(/,\s*,|\.\s*\.|undefined|null/);
    expect(result.endsWith('.')).toBe(true);
    expect(result.startsWith('\n')).toBe(false);
  });
});
