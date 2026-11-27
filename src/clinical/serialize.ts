// Serializador puro: funções determinísticas de estado clínico para texto.
// Nenhuma dependência de UI, rede ou armazenamento.

export type Sex = 'homem' | 'mulher' | null;
export type Grade = 1 | 2 | 3 | 4;
export type MarkerId = 'desc.abd.mass' | 'desc.mmii' | 'desc.complaints';

export const MARKERS: Record<MarkerId, string> = {
  'desc.abd.mass': '[DESCREVA MASSAS OU VISCEROMEGALIAS AQUI]',
  'desc.mmii': '[DESCREVA ALTERAÇÕES DOS MMII AQUI]',
  'desc.complaints': '[DESCREVA OUTRAS QUEIXAS AQUI]',
};

export type GeneralStatus = 'bom' | 'regular' | 'mau';
export type Wakefulness = 'acordado' | 'sonolento' | 'dormindo';
export type Consciousness = 'lucidoEOrientado' | 'algoOrientado' | 'algoDesorientado' | 'desorientado' | 'torporoso';
export type Interaction = 'interagindoBem' | 'interagindoLimitesDoenca' | 'semInteracao' | 'semInteracaoDoenca';
export type SupportDevice = 'arAmbiente' | 'cateterNasal' | 'macronebulizacao' | 'mascaraReservatorio' | 'tqt';
export type BloodPressure = 'normotenso' | 'hipertenso' | 'hipotenso' | 'tendendoHipertensao' | 'tendendoHipotensao';

export interface GeneralState {
  generalStatus: GeneralStatus | null;
  wakefulness: Wakefulness | null;
  consciousness: Consciousness | null;
  interaction: Interaction | null;
  breathing: { eupneico: boolean; taquipneico: boolean; dispneico: boolean };
  support: { device: SupportDevice | null; flow: number | null; tqtRoomAir: boolean };
  color: { value: 'corado' | 'hipocorado' | null; grade: Grade | null };
  hydration: { value: 'hidratado' | 'desidratado' | null; grade: Grade | null };
  cyanosis: 'acianotico' | 'cianotico' | null;
  jaundice: { value: 'anicterico' | 'icterico' | null; grade: Grade | null };
  temperature: 'afebril' | 'febril' | null;
  hemodynamics: 'estavel' | 'instavel' | null;
  bloodPressure: BloodPressure | null;
}

export interface AcvState {
  rhythm: 'regular' | 'irregular' | null;
  sounds: 'normofoneticas' | 'hipofoneticas' | 'hiperfoneticas' | null;
  beats: 2 | 3 | 4 | null;
  murmurs: 'sem' | 'com' | null;
}

export type MvLocation = 'bilateralmente' | 'direita' | 'esquerda' | 'bases';
export type AdventLocation = 'bilateralmente' | 'direita' | 'esquerda';
export type AdventIntensity = 'discretos' | 'moderados' | 'intensos';
export interface AdventitiousSound { intensity: AdventIntensity; location: AdventLocation }

export interface ArState {
  mv: { value: 'presente' | 'diminuido' | 'abolido' | null; location: MvLocation | null };
  none: boolean;
  roncos: AdventitiousSound | null;
  sibilos: AdventitiousSound | null;
  estertores: AdventitiousSound | null;
}

export type Region =
  | 'quadranteSuperiorDireito' | 'quadranteSuperiorEsquerdo'
  | 'quadranteInferiorDireito' | 'quadranteInferiorEsquerdo'
  | 'epigastrio' | 'mesogastrio' | 'hipogastrio';

export type PalpationFinding =
  | { type: 'indolor' }
  | { type: 'doloroso'; intensity: 'discreta' | 'moderada' | 'intensa'; regions: Region[] };

export interface AbdState {
  shape: 'plano' | 'globoso' | 'escavado' | 'distendido' | null;
  consistency: 'flacido' | 'tenso' | null;
  peristalsis: 'peristaltico' | 'peristalseDebil' | null;
  palpationMode: 'conjunta' | 'separada';
  palpation: { superficial: PalpationFinding | null; profunda: PalpationFinding | null };
  percussion: 'timpatico' | 'hipertimpatico' | 'maciço' | null;
  masses: { none: boolean; hepatomegalia: boolean; esplenomegalia: boolean; describe: boolean };
  peritoneal: 'sem' | 'com' | null;
}

export interface MmiiState {
  edema: { value: 'sem' | 'com' | null; grade: Grade | null; side: 'bilateral' | 'direita' | 'esquerda' | null };
  perfusion: 'preservada' | 'diminuida' | null;
  pulses: 'palpaveis' | 'diminuidos' | 'ausentes' | null;
  calves: 'livres' | 'empastadas' | null;
  temperature: 'quentes' | 'frias' | null;
  tvp: 'sem' | 'com' | null;
  skin: { hiperemia: boolean; lesoes: boolean; ulceras: boolean; troficas: boolean };
  describe: boolean;
}

export type ComplaintKey =
  | 'dor' | 'cefaleia' | 'tontura' | 'astenia' | 'malEstar' | 'febre'
  | 'tosseSeca' | 'tosseProdutiva' | 'secrecaoRespiratoria' | 'dispneia'
  | 'nausea' | 'vomitos' | 'dorAbdominal' | 'distensaoAbdominal' | 'pirose'
  | 'disuria' | 'hematuria';

export const COMPLAINT_ORDER: ComplaintKey[] = [
  'dor', 'cefaleia', 'tontura', 'astenia', 'malEstar', 'febre',
  'tosseSeca', 'tosseProdutiva', 'secrecaoRespiratoria', 'dispneia',
  'nausea', 'vomitos', 'dorAbdominal', 'distensaoAbdominal', 'pirose',
  'disuria', 'hematuria',
];

export const COMPLAINT_LABELS: Record<ComplaintKey, string> = {
  dor: 'DOR', cefaleia: 'CEFALEIA', tontura: 'TONTURA', astenia: 'ASTENIA',
  malEstar: 'MAL-ESTAR', febre: 'FEBRE', tosseSeca: 'TOSSE SECA',
  tosseProdutiva: 'TOSSE PRODUTIVA', secrecaoRespiratoria: 'SECREÇÃO RESPIRATÓRIA',
  dispneia: 'DISPNEIA', nausea: 'NÁUSEAS', vomitos: 'VÔMITOS',
  dorAbdominal: 'DOR ABDOMINAL', distensaoAbdominal: 'DISTENSÃO ABDOMINAL',
  pirose: 'PIROSE', disuria: 'DISÚRIA', hematuria: 'HEMATÚRIA',
};

export interface ComplaintsState {
  nega: boolean;
  items: Record<ComplaintKey, boolean>;
  describe: boolean;
  diet: { acceptance: 'boa' | 'parcial' | 'baixa' | 'recusa' | 'jejum' | null; route: 'oral' | 'sne' | 'sng' | 'gastrostomia' | null };
  elimination: {
    diurese: 'preservada' | 'diminuida' | 'ausente' | null;
    via: 'espontanea' | 'fraldas' | 'svd' | null;
    evacuacoes: 'preservadas' | 'diarreia' | 'constipacao' | 'ausentes' | null;
    days: number | null;
    daysOrMore: boolean;
  };
}

export interface ClinicalState {
  profile: { sex: Sex; elderly: boolean };
  general: GeneralState;
  acv: AcvState;
  ar: ArState;
  abd: AbdState;
  mmii: MmiiState;
  complaints: ComplaintsState;
}

export function createInitialState(): ClinicalState {
  return {
    profile: { sex: null, elderly: false },
    general: {
      generalStatus: null, wakefulness: null, consciousness: null, interaction: null,
      breathing: { eupneico: false, taquipneico: false, dispneico: false },
      support: { device: null, flow: null, tqtRoomAir: false },
      color: { value: null, grade: null }, hydration: { value: null, grade: null },
      cyanosis: null, jaundice: { value: null, grade: null }, temperature: null,
      hemodynamics: null, bloodPressure: null,
    },
    acv: { rhythm: null, sounds: null, beats: null, murmurs: null },
    ar: {
      mv: { value: null, location: null }, none: false,
      roncos: null, sibilos: null, estertores: null,
    },
    abd: {
      shape: null, consistency: null, peristalsis: null,
      palpationMode: 'conjunta', palpation: { superficial: null, profunda: null },
      percussion: null,
      masses: { none: false, hepatomegalia: false, esplenomegalia: false, describe: false },
      peritoneal: null,
    },
    mmii: {
      edema: { value: null, grade: null, side: null },
      perfusion: null, pulses: null, calves: null, temperature: null, tvp: null,
      skin: { hiperemia: false, lesoes: false, ulceras: false, troficas: false },
      describe: false,
    },
    complaints: {
      nega: false,
      items: COMPLAINT_ORDER.reduce((acc, key) => { acc[key] = false; return acc; }, {} as Record<ComplaintKey, boolean>),
      describe: false,
      diet: { acceptance: null, route: null },
      elimination: { diurese: null, via: null, evacuacoes: null, days: null, daysOrMore: false },
    },
  };
}

/** Preenche somente o exame físico normal. Perfil e queixas permanecem intactos. */
export function applyNormalPhysicalExam(state: ClinicalState): ClinicalState {
  return {
    ...state,
    general: {
      generalStatus: 'bom', wakefulness: 'acordado', consciousness: 'lucidoEOrientado',
      interaction: 'interagindoBem',
      breathing: { eupneico: true, taquipneico: false, dispneico: false },
      support: { device: 'arAmbiente', flow: null, tqtRoomAir: false },
      color: { value: 'corado', grade: null }, hydration: { value: 'hidratado', grade: null },
      cyanosis: 'acianotico', jaundice: { value: 'anicterico', grade: null },
      temperature: 'afebril', hemodynamics: 'estavel', bloodPressure: 'normotenso',
    },
    acv: { rhythm: 'regular', sounds: 'normofoneticas', beats: 2, murmurs: 'sem' },
    ar: {
      mv: { value: 'presente', location: null }, none: true,
      roncos: null, sibilos: null, estertores: null,
    },
    abd: {
      shape: 'plano', consistency: 'flacido', peristalsis: 'peristaltico',
      palpationMode: 'conjunta',
      palpation: { superficial: { type: 'indolor' }, profunda: { type: 'indolor' } },
      percussion: 'timpatico',
      masses: { none: true, hepatomegalia: false, esplenomegalia: false, describe: false },
      peritoneal: 'sem',
    },
    mmii: {
      edema: { value: 'sem', grade: null, side: null },
      perfusion: 'preservada', pulses: 'palpaveis', calves: 'livres',
      temperature: 'quentes', tvp: 'sem',
      skin: { hiperemia: false, lesoes: false, ulceras: false, troficas: false },
      describe: false,
    },
  };
}

// ---------------------------------------------------------------------------
// Serialização

type Separator = ', ' | '. ' | ' ' | '';

export interface Fragment {
  id: string;
  text: string;
  /** Separador emitido depois do fragmento. */
  sep: Separator;
  marker?: MarkerId;
}

export interface Block {
  id: 'general' | 'acv' | 'ar' | 'abd' | 'mmii';
  label?: string;
  fragments: Fragment[];
}

export interface GeneratedDocument {
  blocks: Block[];
  text: string;
  markers: MarkerId[];
}

const upper = (value: string) => value.toLocaleUpperCase('pt-BR');

class BlockBuilder {
  readonly fragments: Fragment[] = [];

  add(id: string, text: string, sep: Separator = ', ', marker?: MarkerId): void {
    if (!text) return;
    if (sep === '. ' && this.fragments.length) {
      this.fragments[this.fragments.length - 1].sep = '. ';
    }
    this.fragments.push({ id, text, sep, marker });
  }

  sentence(id: string, text: string, marker?: MarkerId): void {
    this.add(id, text, '. ', marker);
  }
}

function feminine(state: ClinicalState): boolean {
  return state.profile.sex === 'mulher';
}

function f(state: ClinicalState, masculine: string, feminineForm: string): string {
  return feminine(state) ? feminineForm : masculine;
}

function joinList(items: string[]): string {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  return `${items.slice(0, -1).join(', ')} E ${items[items.length - 1]}`;
}

function gradeText(grade: Grade | null): string {
  return grade === null ? '' : ` ${grade}/4+`;
}

const MV_LOCATION: Record<MvLocation, string> = {
  bilateralmente: 'BILATERALMENTE', direita: 'À DIREITA', esquerda: 'À ESQUERDA', bases: 'EM BASES',
};
const ADVENT_LOCATION: Record<AdventLocation, string> = {
  bilateralmente: 'BILATERALMENTE', direita: 'À DIREITA', esquerda: 'À ESQUERDA',
};

function buildGeneral(state: ClinicalState): Block {
  const b = new BlockBuilder();
  const g = state.general;

  // O prefixo PACIENTE só existe quando há achado físico do estado geral (ou IDOSO explícito).
  // Se houver apenas queixas/dieta/eliminações, não se inventa cabeçalho de estado geral.
  const prefix: Fragment = {
    id: 'profile.patient',
    text: `PACIENTE${state.profile.elderly ? ` ${f(state, 'IDOSO', 'IDOSA')}` : ''}`,
    sep: state.profile.elderly ? ', ' : ' ',
  };

  if (g.generalStatus) {
    b.add('general.status', `EM ${g.generalStatus.toLocaleUpperCase('pt-BR')} ESTADO GERAL`);
  }
  if (g.wakefulness) {
    const wakefulness: Record<Wakefulness, string> = {
      acordado: f(state, 'ACORDADO', 'ACORDADA'),
      sonolento: f(state, 'SONOLENTO', 'SONOLENTA'),
      dormindo: 'DORMINDO',
    };
    b.add('general.wakefulness', wakefulness[g.wakefulness]);
  }
  if (g.consciousness) {
    const value = g.consciousness;
    let text: string;
    switch (value) {
      case 'lucidoEOrientado': text = f(state, 'LÚCIDO E ORIENTADO', 'LÚCIDA E ORIENTADA'); break;
      case 'algoOrientado': text = f(state, 'ALGO ORIENTADO', 'ALGO ORIENTADA'); break;
      case 'algoDesorientado': text = f(state, 'ALGO DESORIENTADO', 'ALGO DESORIENTADA'); break;
      case 'desorientado': text = f(state, 'DESORIENTADO', 'DESORIENTADA'); break;
      case 'torporoso': text = f(state, 'TORPOROSO', 'TORPOROSA'); break;
    }
    b.add('general.consciousness', text);
  }
  if (g.interaction) {
    const interactionText: Record<Interaction, string> = {
      interagindoBem: 'INTERAGINDO BEM',
      interagindoLimitesDoenca: 'INTERAGINDO DENTRO DE SEUS LIMITES DEVIDO À DOENÇA DE BASE',
      semInteracao: 'SEM INTERAÇÃO',
      semInteracaoDoenca: 'SEM INTERAÇÃO DEVIDO À DOENÇA DE BASE',
    };
    b.add('general.interaction', interactionText[g.interaction]);
  }

  // Padrão respiratório + suporte (mesmo fragmento, com regras próprias de junção).
  const patterns: string[] = [];
  if (g.breathing.eupneico) patterns.push(f(state, 'EUPNEICO', 'EUPNEICA'));
  if (g.breathing.taquipneico) patterns.push(f(state, 'TAQUIPNEICO', 'TAQUIPNEICA'));
  if (g.breathing.dispneico) patterns.push(f(state, 'DISPNEICO', 'DISPNEICA'));
  const patternText = joinList(patterns);
  const s = g.support;
  let supportText = '';
  if (s.device === 'arAmbiente') supportText = 'EM AR AMBIENTE';
  else if (s.device === 'cateterNasal' && s.flow !== null) supportText = `EM OXIGENOTERAPIA POR CATETER NASAL A ${s.flow} L/MIN`;
  else if (s.device === 'macronebulizacao' && s.flow !== null) supportText = `EM OXIGENOTERAPIA POR MACRONEBULIZAÇÃO A ${s.flow} L/MIN`;
  else if (s.device === 'mascaraReservatorio' && s.flow !== null) supportText = `EM OXIGENOTERAPIA POR MÁSCARA COM RESERVATÓRIO A ${s.flow} L/MIN`;
  else if (s.device === 'tqt') {
    supportText = `${f(state, 'TRAQUEOSTOMIZADO', 'TRAQUEOSTOMIZADA')}, ${s.tqtRoomAir ? 'EM AR AMBIENTE' : s.flow !== null ? `EM OXIGENOTERAPIA POR TRAQUEOSTOMIA A ${s.flow} L/MIN` : ''}`.replace(/, $/, '');
  }
  let respiratory = '';
  if (patternText && supportText) {
    respiratory = s.device === 'tqt' ? `${patternText}, ${supportText}` : `${patternText} ${supportText}`;
  } else {
    respiratory = patternText || supportText;
  }
  if (g.breathing.eupneico) respiratory += `${respiratory ? ', ' : ''}SEM SINAIS DE ESFORÇO RESPIRATÓRIO`;
  b.add('general.respiratory', respiratory);

  if (g.color.value) {
    const base = g.color.value === 'corado' ? f(state, 'CORADO', 'CORADA') : f(state, 'HIPOCORADO', 'HIPOCORADA');
    b.add('general.color', `${base}${gradeText(g.color.grade)}`);
  }
  if (g.hydration.value) {
    const base = g.hydration.value === 'hidratado' ? f(state, 'HIDRATADO', 'HIDRATADA') : f(state, 'DESIDRATADO', 'DESIDRATADA');
    b.add('general.hydration', `${base}${gradeText(g.hydration.grade)}`);
  }
  if (g.cyanosis) {
    b.add('general.cyanosis', g.cyanosis === 'acianotico' ? f(state, 'ACIANÓTICO', 'ACIANÓTICA') : f(state, 'CIANÓTICO', 'CIANÓTICA'));
  }
  if (g.jaundice.value) {
    const base = g.jaundice.value === 'anicterico' ? f(state, 'ANICTÉRICO', 'ANICTÉRICA') : f(state, 'ICTÉRICO', 'ICTÉRICA');
    b.add('general.jaundice', `${base}${gradeText(g.jaundice.grade)}`);
  }
  if (g.temperature) b.add('general.temperature', g.temperature.toLocaleUpperCase('pt-BR'));
  if (g.hemodynamics) b.add('general.hemodynamics', g.hemodynamics === 'estavel' ? 'ESTÁVEL HEMODINAMICAMENTE' : 'INSTÁVEL HEMODINAMICAMENTE');
  if (g.bloodPressure) {
    const bp: Record<BloodPressure, string> = {
      normotenso: f(state, 'NORMOTENSO', 'NORMOTENSA'),
      hipertenso: f(state, 'HIPERTENSO', 'HIPERTENSA'),
      hipotenso: f(state, 'HIPOTENSO', 'HIPOTENSA'),
      tendendoHipertensao: 'TENDENDO À HIPERTENSÃO',
      tendendoHipotensao: 'TENDENDO À HIPOTENSÃO',
    };
    b.add('general.bloodPressure', bp[g.bloodPressure]);
  }

  if (b.fragments.length > 0 || state.profile.elderly) b.fragments.unshift(prefix);

  // Queixas e informações complementares: mesmas frases, mesmo parágrafo.
  const c = state.complaints;
  const positiveComplaints = COMPLAINT_ORDER.filter((key) => c.items[key]);
  if (c.nega && positiveComplaints.length === 0) {
    b.sentence('complaints.nega', 'NEGA QUEIXAS NO MOMENTO');
  } else if (positiveComplaints.length) {
    b.sentence('complaints.list', `PACIENTE REFERE ${joinList(positiveComplaints.map((key) => COMPLAINT_LABELS[key]))}`);
  }
  if (c.describe) b.sentence('desc.complaints', MARKERS['desc.complaints'], 'desc.complaints');

  if (c.diet.acceptance === 'jejum') {
    b.sentence('complaints.diet', 'EM JEJUM');
  } else {
    const acceptance: Record<string, string> = {
      boa: 'BOA ACEITAÇÃO DA DIETA', parcial: 'ACEITAÇÃO PARCIAL DA DIETA',
      baixa: 'BAIXA ACEITAÇÃO DA DIETA', recusa: 'RECUSA ALIMENTAR',
    };
    const route: Record<string, string> = {
      oral: 'POR VIA ORAL', sne: 'POR SNE', sng: 'POR SNG', gastrostomia: 'POR GASTROSTOMIA',
    };
    const a = c.diet.acceptance ? acceptance[c.diet.acceptance] : '';
    const r = c.diet.route ? route[c.diet.route] : '';
    let dietText = '';
    if (a && r) dietText = `${a} ${r}`;
    else if (a) dietText = a;
    else if (r) dietText = `DIETA ${r}`;
    if (dietText) b.sentence('complaints.diet', dietText);
  }

  const e = c.elimination;
  if (e.diurese === 'preservada' && e.evacuacoes === 'preservadas') {
    const via: Record<string, string> = { espontanea: 'ESPONTÂNEA', fraldas: 'EM FRALDAS', svd: 'POR SVD' };
    b.sentence('complaints.elimination', `DIURESE ${e.via ? `${via[e.via]} ` : ''}E EVACUAÇÕES PRESERVADAS`.replace(/\s+/g, ' '));
  } else {
    let diureseText = '';
    const viaText: Record<string, string> = { espontanea: 'ESPONTÂNEA', fraldas: 'EM FRALDAS', svd: 'POR SVD' };
    if (e.diurese === 'preservada') {
      if (e.via === 'svd') diureseText = 'DIURESE PRESERVADA POR SVD';
      else if (e.via) diureseText = `DIURESE ${viaText[e.via]} PRESERVADA`;
      else diureseText = 'DIURESE PRESERVADA';
    } else if (e.diurese === 'diminuida') {
      diureseText = `DIURESE DIMINUÍDA${e.via ? ` ${viaText[e.via]}` : ''}`;
    } else if (e.diurese === 'ausente') {
      diureseText = 'DIURESE AUSENTE';
    } else if (e.via) {
      diureseText = `DIURESE ${viaText[e.via]}`;
    }
    if (diureseText) b.sentence('complaints.diurese', diureseText);

    let evacText = '';
    if (e.evacuacoes === 'preservadas') evacText = 'EVACUAÇÕES PRESERVADAS';
    else if (e.evacuacoes === 'diarreia') evacText = 'APRESENTANDO DIARREIA';
    else if (e.evacuacoes === 'constipacao') evacText = 'APRESENTANDO CONSTIPAÇÃO';
    else if (e.evacuacoes === 'ausentes' && (e.days !== null || e.daysOrMore)) {
      evacText = e.daysOrMore || e.days === 7
        ? 'SEM EVACUAR HÁ 7 DIAS OU MAIS'
        : `SEM EVACUAR HÁ ${e.days} ${e.days === 1 ? 'DIA' : 'DIAS'}`;
    }
    if (evacText) b.sentence('complaints.evacuacoes', evacText);
  }

  return { id: 'general', fragments: b.fragments };
}

function buildAcv(state: ClinicalState): Block {
  const b = new BlockBuilder();
  const a = state.acv;
  if (a.rhythm) b.add('acv.rhythm', `RITMO CARDÍACO ${a.rhythm.toLocaleUpperCase('pt-BR')}`);
  let bulhas = '';
  if (a.sounds) {
    const sounds: Record<string, string> = {
      normofoneticas: 'NORMOFONÉTICAS', hipofoneticas: 'HIPOFONÉTICAS', hiperfoneticas: 'HIPERFONÉTICAS',
    };
    bulhas = `BULHAS ${sounds[a.sounds]}`;
  } else if (a.beats) {
    bulhas = 'BULHAS';
  }
  if (a.beats) bulhas += `${bulhas ? ' ' : ''}EM ${a.beats} TEMPOS`;
  if (bulhas) b.add('acv.bulhas', bulhas);
  if (a.murmurs) b.add('acv.murmurs', a.murmurs === 'sem' ? 'SEM SOPROS' : 'COM SOPROS');
  return { id: 'acv', label: 'APARELHO CARDIOVASCULAR', fragments: b.fragments };
}

function buildAr(state: ClinicalState): Block {
  const b = new BlockBuilder();
  const ar = state.ar;
  if (ar.mv.value) {
    let text = 'MURMÚRIO VESICULAR ';
    if (ar.mv.value === 'presente') text += 'UNIVERSALMENTE AUDÍVEL';
    else text += `${ar.mv.value === 'diminuido' ? 'DIMINUÍDO' : 'ABOLIDO'}${ar.mv.location ? ` ${MV_LOCATION[ar.mv.location]}` : ''}`;
    b.add('ar.mv', text);
  }
  if (ar.none) {
    b.add('ar.adventitious', 'SEM RUÍDOS ADVENTÍCIOS');
  } else {
    const sounds: Array<[string, AdventitiousSound | null]> = [
      ['ar.roncos', ar.roncos], ['ar.sibilos', ar.sibilos], ['ar.estertores', ar.estertores],
    ];
    for (const [id, sound] of sounds) {
      if (!sound) continue;
      const name = id === 'ar.roncos' ? 'RONCOS' : id === 'ar.sibilos' ? 'SIBILOS' : 'ESTERTORES';
      b.add(id, `${name} ${sound.intensity.toLocaleUpperCase('pt-BR')} ${ADVENT_LOCATION[sound.location]}`);
    }
  }
  return { id: 'ar', label: 'APARELHO RESPIRATÓRIO', fragments: b.fragments };
}

const REGION_LABELS: Record<Region, string> = {
  quadranteSuperiorDireito: 'QUADRANTE SUPERIOR DIREITO',
  quadranteSuperiorEsquerdo: 'QUADRANTE SUPERIOR ESQUERDO',
  quadranteInferiorDireito: 'QUADRANTE INFERIOR DIREITO',
  quadranteInferiorEsquerdo: 'QUADRANTE INFERIOR ESQUERDO',
  epigastrio: 'EPIGÁSTRIO', mesogastrio: 'MESOGÁSTRIO', hipogastrio: 'HIPOGASTRIO',
};

function sameFinding(a: PalpationFinding, b: PalpationFinding): boolean {
  if (a.type !== b.type) return false;
  if (a.type === 'indolor' || b.type === 'indolor') return true;
  const regionsA = [...a.regions].sort().join('|');
  const regionsB = [...b.regions].sort().join('|');
  return a.intensity === b.intensity && regionsA === regionsB;
}

function palpationText(finding: PalpationFinding, both: boolean): string {
  const surface = both ? 'À PALPAÇÃO SUPERFICIAL E PROFUNDA' : 'À PALPAÇÃO SUPERFICIAL';
  if (finding.type === 'indolor') return `INDOLOR ${surface}`;
  const regions = joinList(finding.regions.map((r) => REGION_LABELS[r]));
  const suffix = `, COM DOR ${finding.intensity.toLocaleUpperCase('pt-BR')} EM ${regions}`;
  return `DOLOROSO ${surface}${suffix}`;
}

function buildAbd(state: ClinicalState): Block {
  const b = new BlockBuilder();
  const a = state.abd;
  if (a.shape) b.add('abd.shape', a.shape.toLocaleUpperCase('pt-BR'));
  if (a.consistency) {
    const consistency: Record<string, string> = { flacido: 'FLÁCIDO', tenso: 'TENSO' };
    b.add('abd.consistency', consistency[a.consistency]);
  }
  if (a.peristalsis) {
    b.add('abd.peristalsis', a.peristalsis === 'peristaltico' ? 'PERISTÁLTICO' : 'PERISTALSE DÉBIL');
  }

  const superficial = a.palpation.superficial;
  const profunda = a.palpation.profunda;
  if (a.palpationMode === 'separada' && superficial && profunda && !sameFinding(superficial, profunda)) {
    b.add('abd.palpation.superficial', palpationText(superficial, false));
    if (profunda.type === 'doloroso') {
      b.add('abd.palpation.profunda', `DOLOROSO ${'À PALPAÇÃO PROFUNDA'}, COM DOR ${profunda.intensity.toLocaleUpperCase('pt-BR')} EM ${joinList(profunda.regions.map((r) => REGION_LABELS[r]))}`);
    } else {
      b.add('abd.palpation.profunda', `INDOLOR À PALPAÇÃO PROFUNDA`);
    }
  } else {
    const finding = superficial ?? profunda;
    if (finding) b.add('abd.palpation', palpationText(finding, a.palpationMode === 'conjunta' || (!!superficial && !!profunda)));
  }

  if (a.percussion) {
    const percussion: Record<string, string> = {
      timpatico: 'TIMPÂNICO', hipertimpatico: 'HIPERTIMPÂNICO', maciço: 'MACIÇO',
    };
    b.add('abd.percussion', percussion[a.percussion]);
  }
  if (a.masses.none) {
    b.add('abd.masses', 'SEM MASSAS OU VISCEROMEGALIAS');
  } else {
    const found: string[] = [];
    if (a.masses.hepatomegalia) found.push('HEPATOMEGALIA');
    if (a.masses.esplenomegalia) found.push('ESPLENOMEGALIA');
    if (found.length) b.add('abd.masses', `COM ${found.join(' E ')}`);
    if (a.masses.describe) b.add('desc.abd.mass', MARKERS['desc.abd.mass'], ', ', 'desc.abd.mass');
  }
  if (a.peritoneal) {
    b.add('abd.peritoneal', a.peritoneal === 'sem' ? 'SEM SINAIS DE IRRITAÇÃO PERITONEAL' : 'COM SINAIS DE IRRITAÇÃO PERITONEAL');
  }
  return { id: 'abd', label: 'ABDOME', fragments: b.fragments };
}

function buildMmii(state: ClinicalState): Block {
  const b = new BlockBuilder();
  const m = state.mmii;
  if (m.edema.value) {
    if (m.edema.value === 'sem') b.add('mmii.edema', 'SEM EDEMAS');
    else {
      const side: Record<string, string> = { bilateral: 'BILATERAL', direita: 'À DIREITA', esquerda: 'À ESQUERDA' };
      b.add('mmii.edema', `EDEMA${gradeText(m.edema.grade)} ${m.edema.side ? side[m.edema.side] : ''}`.trim());
    }
  }
  if (m.perfusion === 'diminuida') b.add('mmii.perfusion', 'PERFUSÃO PERIFÉRICA DIMINUÍDA');
  if (m.pulses) {
    const pulses: Record<string, string> = { palpaveis: 'PALPÁVEIS', diminuidos: 'DIMINUÍDOS', ausentes: 'AUSENTES' };
    b.add('mmii.pulses', `PULSOS PERIFÉRICOS ${pulses[m.pulses]}`);
  }
  if (m.calves) b.add('mmii.calves', `PANTURRILHAS ${m.calves.toLocaleUpperCase('pt-BR')}`);
  if (m.temperature === 'frias') b.add('mmii.temperature', 'EXTREMIDADES FRIAS');
  if (m.tvp) b.add('mmii.tvp', m.tvp === 'sem' ? 'SEM SINAIS SUGESTIVOS DE TVP' : 'COM SINAIS SUGESTIVOS DE TVP');
  const skin: Array<[keyof typeof m.skin, string]> = [
    ['hiperemia', 'HIPEREMIA'], ['lesoes', 'LESÕES'], ['ulceras', 'ÚLCERAS'], ['troficas', 'ALTERAÇÕES TRÓFICAS'],
  ];
  const skinLabels = skin.filter(([key]) => m.skin[key]).map(([, label]) => label);
  if (skinLabels.length) b.add('mmii.skin', `PRESENÇA DE ${joinList(skinLabels)}`);
  if (m.describe) b.sentence('desc.mmii', MARKERS['desc.mmii'], 'desc.mmii');
  return { id: 'mmii', label: 'MEMBROS INFERIORES', fragments: b.fragments };
}

function renderBlock(block: Block): string {
  let text = block.label ? `${block.label}: ` : '';
  for (const fragment of block.fragments) text += `${fragment.text}${fragment.sep}`;
  return `${upper(text).replace(/[,.]?\s*$/, '')}.`;
}

/** Gera o documento completo. Texto puro, sem formatação, com IDs estáveis por fragmento. */
export function generateDocument(state: ClinicalState): GeneratedDocument {
  const candidates = [buildGeneral(state), buildAcv(state), buildAr(state), buildAbd(state), buildMmii(state)];
  const blocks = candidates.filter((block) => block.fragments.length > 0);
  if (blocks.length === 0) return { blocks: [], text: '', markers: [] };

  const rendered = blocks.map(renderBlock);
  const text = `${rendered[0]}${rendered.length > 1 ? `\n\n${rendered.slice(1).join('\n')}` : ''}`;
  const markers = blocks.flatMap((block) => block.fragments.flatMap((f) => (f.marker ? [f.marker] : [])));
  return { blocks, text, markers };
}
