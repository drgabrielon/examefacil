// Regras puras de seleção: exclusividades e limpeza de parâmetros obsoletos.
import {
  createInitialState,
  type ClinicalState,
  type ComplaintKey,
  type Grade,
  type SupportDevice,
  type PalpationFinding,
} from './serialize';

const clone = (state: ClinicalState): ClinicalState => structuredClone(state);

export function applyNormalAcv(state: ClinicalState): ClinicalState {
  const next = clone(state);
  next.acv = { rhythm: 'regular', sounds: 'normofoneticas', beats: 2, murmurs: 'sem' };
  return next;
}

export function clearAcv(state: ClinicalState): ClinicalState {
  const next = clone(state);
  next.acv = createInitialState().acv;
  return next;
}

export function applyNormalAr(state: ClinicalState): ClinicalState {
  const next = clone(state);
  next.ar = {
    mv: { value: 'presente', location: null }, none: true,
    roncos: null, sibilos: null, estertores: null,
  };
  return next;
}

export function clearAr(state: ClinicalState): ClinicalState {
  const next = clone(state);
  next.ar = createInitialState().ar;
  return next;
}

export function applyNormalAbd(state: ClinicalState): ClinicalState {
  const next = clone(state);
  next.abd = {
    shape: 'plano', consistency: 'flacido', peristalsis: 'peristaltico',
    palpationMode: 'conjunta',
    palpation: { superficial: { type: 'indolor' }, profunda: { type: 'indolor' } },
    percussion: 'timpatico',
    masses: { none: true, hepatomegalia: false, esplenomegalia: false, describe: false },
    peritoneal: 'sem',
  };
  return next;
}

export function clearAbd(state: ClinicalState): ClinicalState {
  const next = clone(state);
  next.abd = createInitialState().abd;
  return next;
}

export function applyNormalMmii(state: ClinicalState): ClinicalState {
  const next = clone(state);
  next.mmii = {
    edema: { value: 'sem', grade: null, side: null },
    perfusion: 'preservada', pulses: 'palpaveis', calves: 'livres',
    temperature: 'quentes', tvp: 'sem',
    skin: { hiperemia: false, lesoes: false, ulceras: false, troficas: false },
    describe: false,
  };
  return next;
}

export function clearMmii(state: ClinicalState): ClinicalState {
  const next = clone(state);
  next.mmii = createInitialState().mmii;
  return next;
}

export function toggleSex(state: ClinicalState, value: 'homem' | 'mulher'): ClinicalState {
  const next = clone(state);
  next.profile.sex = next.profile.sex === value ? null : value;
  return next;
}

export function toggleElderly(state: ClinicalState): ClinicalState {
  const next = clone(state);
  next.profile.elderly = !next.profile.elderly;
  return next;
}

export function selectBreathing(state: ClinicalState, kind: 'eupneico' | 'taquipneico' | 'dispneico'): ClinicalState {
  const next = clone(state);
  const b = next.general.breathing;
  if (kind === 'eupneico') {
    const enable = !b.eupneico;
    b.eupneico = enable;
    if (enable) { b.taquipneico = false; b.dispneico = false; }
  } else {
    b[kind] = !b[kind];
    if (b[kind]) b.eupneico = false;
  }
  return next;
}

export function selectSupport(state: ClinicalState, device: SupportDevice | null, flow: number | null = null, tqtRoomAir = false): ClinicalState {
  const next = clone(state);
  const current = next.general.support;
  if (current.device === device && device !== null) return next; // reabertura edita parâmetro
  next.general.support = { device, flow: flow ?? null, tqtRoomAir };
  return next;
}

export function setSupportParams(state: ClinicalState, flow: number | null, tqtRoomAir = false): ClinicalState {
  const next = clone(state);
  next.general.support = { ...next.general.support, flow, tqtRoomAir };
  return next;
}

export function selectColor(state: ClinicalState, value: 'corado' | 'hipocorado'): ClinicalState {
  const next = clone(state);
  next.general.color = next.general.color.value === value
    ? { value: null, grade: null }
    : { value, grade: null };
  return next;
}

export function selectHydration(state: ClinicalState, value: 'hidratado' | 'desidratado'): ClinicalState {
  const next = clone(state);
  next.general.hydration = next.general.hydration.value === value
    ? { value: null, grade: null }
    : { value, grade: null };
  return next;
}

export function selectJaundice(state: ClinicalState, value: 'anicterico' | 'icterico'): ClinicalState {
  const next = clone(state);
  next.general.jaundice = next.general.jaundice.value === value
    ? { value: null, grade: null }
    : { value, grade: null };
  return next;
}

export function setGrade(state: ClinicalState, group: 'color' | 'hydration' | 'jaundice', grade: Grade): ClinicalState {
  const next = clone(state);
  next.general[group].grade = grade;
  return next;
}

export function toggleNegaComplaints(state: ClinicalState): ClinicalState {
  const next = clone(state);
  const c = next.complaints;
  if (!c.nega) {
    c.nega = true;
    for (const key of Object.keys(c.items) as ComplaintKey[]) c.items[key] = false;
    c.describe = false;
  } else {
    c.nega = false;
  }
  return next;
}

export function toggleComplaint(state: ClinicalState, key: ComplaintKey): ClinicalState {
  const next = clone(state);
  const c = next.complaints;
  c.items[key] = !c.items[key];
  if (c.items[key]) c.nega = false;
  return next;
}

export function toggleDescribeComplaints(state: ClinicalState): ClinicalState {
  const next = clone(state);
  const c = next.complaints;
  c.describe = !c.describe;
  if (c.describe) c.nega = false;
  return next;
}

export function selectDietAcceptance(state: ClinicalState, value: 'boa' | 'parcial' | 'baixa' | 'recusa' | 'jejum'): ClinicalState {
  const next = clone(state);
  const d = next.complaints.diet;
  if (d.acceptance === value) d.acceptance = null;
  else d.acceptance = value;
  if (d.acceptance === 'jejum') d.route = null;
  return next;
}

export function selectDietRoute(state: ClinicalState, value: 'oral' | 'sne' | 'sng' | 'gastrostomia'): ClinicalState {
  const next = clone(state);
  const d = next.complaints.diet;
  if (d.acceptance === 'jejum') return next;
  d.route = d.route === value ? null : value;
  return next;
}

export function selectDiurese(state: ClinicalState, value: 'preservada' | 'diminuida' | 'ausente'): ClinicalState {
  const next = clone(state);
  const e = next.complaints.elimination;
  e.diurese = e.diurese === value ? null : value;
  if (e.diurese === 'ausente') e.via = null;
  return next;
}

export function selectEliminationVia(state: ClinicalState, value: 'espontanea' | 'fraldas' | 'svd'): ClinicalState {
  const next = clone(state);
  const e = next.complaints.elimination;
  if (e.diurese === 'ausente') return next;
  e.via = e.via === value ? null : value;
  return next;
}

export function selectEvacuations(state: ClinicalState, value: 'preservadas' | 'diarreia' | 'constipacao' | 'ausentes', days: number | null = null, daysOrMore = false): ClinicalState {
  const next = clone(state);
  const e = next.complaints.elimination;
  const changed = e.evacuacoes !== value;
  e.evacuacoes = changed || e.evacuacoes !== 'ausentes' ? value : null;
  e.days = e.evacuacoes === 'ausentes' ? (days ?? 3) : null;
  e.daysOrMore = e.evacuacoes === 'ausentes' ? daysOrMore : false;
  return next;
}

export function selectAdventitious(state: ClinicalState, key: 'roncos' | 'sibilos' | 'estertores', intensity: 'discretos' | 'moderados' | 'intensos', location: 'bilateralmente' | 'direita' | 'esquerda'): ClinicalState {
  const next = clone(state);
  next.ar.none = false;
  next.ar[key] = { intensity, location };
  return next;
}

export function selectNoAdventitious(state: ClinicalState): ClinicalState {
  const next = clone(state);
  next.ar.none = !next.ar.none;
  if (next.ar.none) { next.ar.roncos = null; next.ar.sibilos = null; next.ar.estertores = null; }
  return next;
}

export function clearAdventitious(state: ClinicalState, key: 'roncos' | 'sibilos' | 'estertores'): ClinicalState {
  const next = clone(state);
  next.ar[key] = null;
  return next;
}

export function selectMasses(state: ClinicalState, options: { hepatomegalia: boolean; esplenomegalia: boolean; describe: boolean }): ClinicalState {
  const next = clone(state);
  const hasAny = options.hepatomegalia || options.esplenomegalia || options.describe;
  next.abd.masses = hasAny
    ? { none: false, ...options }
    : { none: true, hepatomegalia: false, esplenomegalia: false, describe: false };
  return next;
}

export function selectNoMasses(state: ClinicalState): ClinicalState {
  const next = clone(state);
  next.abd.masses = { none: true, hepatomegalia: false, esplenomegalia: false, describe: false };
  return next;
}

export function setPalpation(state: ClinicalState, which: 'superficial' | 'profunda', finding: PalpationFinding | null): ClinicalState {
  const next = clone(state);
  next.abd.palpation[which] = finding;
  if (next.abd.palpationMode === 'conjunta') {
    next.abd.palpation[which === 'superficial' ? 'profunda' : 'superficial'] = finding;
  }
  return next;
}

export function setPalpationMode(state: ClinicalState, mode: 'conjunta' | 'separada'): ClinicalState {
  const next = clone(state);
  next.abd.palpationMode = mode;
  return next;
}

export function selectEdema(state: ClinicalState, value: 'sem' | 'com'): ClinicalState {
  const next = clone(state);
  const current = next.mmii.edema;
  next.mmii.edema = current.value === value && value === 'sem'
    ? { value: null, grade: null, side: null }
    : value === 'sem'
      ? { value: 'sem', grade: null, side: null }
      : { value: 'com', grade: current.value === 'com' ? current.grade : null, side: current.value === 'com' ? current.side : null };
  return next;
}

export function setEdemaParams(state: ClinicalState, grade: Grade, side: 'bilateral' | 'direita' | 'esquerda'): ClinicalState {
  const next = clone(state);
  next.mmii.edema = { value: 'com', grade, side };
  return next;
}

export function toggleDescribeMmii(state: ClinicalState): ClinicalState {
  const next = clone(state);
  next.mmii.describe = !next.mmii.describe;
  return next;
}

export function toggleSkin(state: ClinicalState, key: keyof ClinicalState['mmii']['skin']): ClinicalState {
  const next = clone(state);
  next.mmii.skin[key] = !next.mmii.skin[key];
  return next;
}

export function hasAnyClinicalSelection(state: ClinicalState): boolean {
  const initial = createInitialState();
  return JSON.stringify(state) !== JSON.stringify(initial);
}
