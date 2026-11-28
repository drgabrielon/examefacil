import { useEffect, useMemo, useRef, useState } from 'react';
import { GeneralColumn } from './components/GeneralColumn';
import { CardioRespColumn } from './components/CardioRespColumn';
import { AbdMmiiColumn } from './components/AbdMmiiColumn';
import { ComplaintsColumn } from './components/ComplaintsColumn';
import { Dialog } from './components/Dialog';
import { RichEditor } from './editor/RichEditor';
import {
  createModel, pendingMarkers, reconcile, type Conflict, type EditorModel, type Resolution,
} from './editor/model';
import {
  applyNormalPhysicalExam, createInitialState, generateDocument,
  type ClinicalState, type GeneratedDocument,
} from './clinical/serialize';
import { hasAnyClinicalSelection } from './clinical/selection';

type Theme = 'light' | 'dark';
type Density = 'ultracompact' | 'compact' | 'comfortable';

interface SavedModel {
  id: string;
  name: string;
  state: ClinicalState;
}

interface Preferences { theme: Theme; density: Density }

const PREFS_KEY = 'examfacil.preferences.v1';
const MODELS_KEY = 'examfacil.models.v1';

function systemTheme(): Theme {
  try {
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function readPreferences(): Preferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return { theme: systemTheme(), density: 'compact' };
    const parsed = JSON.parse(raw) as Partial<Preferences>;
    return {
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      density: parsed.density === 'ultracompact' || parsed.density === 'comfortable' ? parsed.density : 'compact',
    };
  } catch {
    return { theme: systemTheme(), density: 'compact' };
  }
}

function readModels(): SavedModel[] {
  try {
    const raw = localStorage.getItem(MODELS_KEY);
    return raw ? JSON.parse(raw) as SavedModel[] : [];
  } catch {
    return [];
  }
}

/** Remove descrições livres e marcadores antes de salvar um modelo genérico. */
function genericState(state: ClinicalState): ClinicalState {
  const next = structuredClone(state);
  next.abd.masses.describe = false;
  next.mmii.describe = false;
  next.complaints.describe = false;
  return next;
}

const GRADE_GROUP_LABELS = { color: 'Hipocorado', hydration: 'Desidratado', jaundice: 'Ictérico' } as const;
const SOUND_LABELS = { roncos: 'Roncos', sibilos: 'Sibilos', estertores: 'Estertores' } as const;

function incompleteReasons(state: ClinicalState): string[] {
  const reasons: string[] = [];
  const { general, ar, abd, mmii, complaints } = state;
  const support = general.support.device;
  if (support && support !== 'arAmbiente' && support !== 'tqt' && general.support.flow === null) {
    reasons.push('Suporte respiratório: escolha o fluxo (L/min)');
  }
  if (support === 'tqt' && !general.support.tqtRoomAir && general.support.flow === null) {
    reasons.push('TQT: escolha ar ambiente ou fluxo');
  }
  for (const group of ['color', 'hydration', 'jaundice'] as const) {
    const value = general[group].value;
    if (value === 'hipocorado' || value === 'desidratado' || value === 'icterico') {
      if (general[group].grade === null) reasons.push(`${GRADE_GROUP_LABELS[group]}: escolha a graduação (1–4+)`);
    }
  }
  if ((ar.mv.value === 'diminuido' || ar.mv.value === 'abolido') && ar.mv.location === null) {
    reasons.push('Murmúrio vesicular: escolha a localização');
  }
  for (const sound of ['roncos', 'sibilos', 'estertores'] as const) {
    if (!ar.none && ar[sound] && (!ar[sound]!.intensity || !ar[sound]!.location)) {
      reasons.push(`${SOUND_LABELS[sound]}: escolha intensidade e localização`);
    }
  }
  for (const which of ['superficial', 'profunda'] as const) {
    const finding = abd.palpation[which];
    if (finding?.type === 'doloroso' && (!finding.intensity || finding.regions.length === 0)) {
      reasons.push(`Palpação ${which} dolorosa: escolha intensidade e região`);
    }
  }
  if (mmii.edema.value === 'com' && (mmii.edema.grade === null || mmii.edema.side === null)) {
    reasons.push('Edema: escolha graduação e localização');
  }
  if (complaints.elimination.evacuacoes === 'ausentes' && complaints.elimination.days === null && !complaints.elimination.daysOrMore) {
    reasons.push('Evacuações ausentes: escolha os dias');
  }
  return reasons;
}

const SECTION_NAMES: Record<string, string> = {
  profile: 'Estado geral', general: 'Estado geral', acv: 'Aparelho cardiovascular', ar: 'Aparelho respiratório',
  abd: 'Abdome', mmii: 'Membros inferiores', complaints: 'Queixas',
};
const DESCRIBE_NAMES: Record<string, string> = {
  'desc.abd.mass': 'Abdome — descrição de massas', 'desc.mmii': 'Membros inferiores — descrição',
  'desc.complaints': 'Queixas — descrição',
};
const conflictLabel = (id: string) => DESCRIBE_NAMES[id] ?? SECTION_NAMES[id.split('.')[0]] ?? 'Trecho editado';

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);
const COPY_SHORTCUT = isMac ? '⌘+Enter' : 'Ctrl+Enter';

type CopyStatus = 'idle' | 'copied' | 'selected';

export default function App() {
  const [state, setState] = useState<ClinicalState>(createInitialState);
  const [preferences, setPreferences] = useState<Preferences>(readPreferences);
  const [models, setModels] = useState<SavedModel[]>(readModels);
  const [modelsOpen, setModelsOpen] = useState(false);
  const [newModelName, setNewModelName] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [pendingLoad, setPendingLoad] = useState<SavedModel | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<CopyStatus>('idle');
  const modelsMenuRef = useRef<HTMLDivElement>(null);

  const doc = useMemo<GeneratedDocument>(() => generateDocument(state), [state]);
  const [model, setModel] = useState<EditorModel>(() => createModel(generateDocument(createInitialState())));
  const [conflicts, setConflicts] = useState<Conflict[]>([]);
  const resolutionRef = useRef<Resolution>({});
  const modelRef = useRef<EditorModel>(model);
  const docRef = useRef<GeneratedDocument>(doc);

  useEffect(() => {
    if (docRef.current === doc) return;
    docRef.current = doc;
    const result = reconcile(modelRef.current, doc, resolutionRef.current);
    resolutionRef.current = {};
    modelRef.current = result.model;
    setModel(result.model);
    if (result.conflicts.length) setConflicts(result.conflicts);
  }, [doc]);

  useEffect(() => {
    document.documentElement.dataset.theme = preferences.theme;
    document.documentElement.dataset.density = preferences.density;
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(preferences)); } catch { /* armazenamento indisponível */ }
  }, [preferences]);

  useEffect(() => {
    try { localStorage.setItem(MODELS_KEY, JSON.stringify(models)); } catch { /* armazenamento indisponível */ }
  }, [models]);

  // O aviso "copiado" vale só para o texto que foi copiado: qualquer mudança o invalida.
  useEffect(() => { setCopyStatus('idle'); }, [model]);
  useEffect(() => {
    if (copyStatus !== 'copied') return;
    const timer = window.setTimeout(() => setCopyStatus('idle'), 4000);
    return () => window.clearTimeout(timer);
  }, [copyStatus]);

  // Menu de modelos: fecha com Esc ou clique fora.
  useEffect(() => {
    if (!modelsOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!modelsMenuRef.current?.contains(event.target as Node)) setModelsOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setModelsOpen(false);
        modelsMenuRef.current?.querySelector<HTMLButtonElement>('button')?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [modelsOpen]);
  useEffect(() => { if (!modelsOpen) setConfirmDeleteId(null); }, [modelsOpen]);

  const hasWork = hasAnyClinicalSelection(state) || model.segments.length > 0;

  // Nada é salvo automaticamente (privacidade); por isso avisamos antes de fechar/recarregar com trabalho em curso.
  useEffect(() => {
    if (!hasWork) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [hasWork]);

  const handleEditorChange = (next: EditorModel) => {
    modelRef.current = next;
    setModel(next);
  };

  const applyResolution = (id: string, choice: 'keep' | 'apply') => {
    const resolution = { ...resolutionRef.current, [id]: choice };
    resolutionRef.current = resolution;
    const result = reconcile(modelRef.current, docRef.current, resolution);
    modelRef.current = result.model;
    setModel(result.model);
    setConflicts(result.conflicts);
  };

  const doClear = () => {
    const initial = createInitialState();
    setState(initial);
    const fresh = createModel(generateDocument(initial));
    modelRef.current = fresh;
    setModel(fresh);
    docRef.current = generateDocument(initial);
    setConflicts([]);
    resolutionRef.current = {};
    setCopyStatus('idle');
    setConfirmClear(false);
  };

  const loadModel = (item: SavedModel) => {
    setState(structuredClone(item.state));
    setPendingLoad(null);
    setModelsOpen(false);
  };

  const pending = pendingMarkers(model);
  const reasons = incompleteReasons(state);
  const isEmpty = doc.text.trim().length === 0;
  const canCopy = !isEmpty && pending.length === 0 && conflicts.length === 0 && reasons.length === 0;

  const copyBlockedReason = isEmpty
    ? 'Selecione achados para gerar o texto'
    : pending.length > 0
      ? 'Substitua os trechos DESCREVA destacados em amarelo'
      : conflicts.length > 0
        ? 'Resolva as divergências entre texto e seleção'
        : reasons.length > 0
          ? `Complete: ${reasons.join('; ')}`
          : `Copiar texto (${COPY_SHORTCUT})`;

  const copyRef = useRef<() => void>(() => undefined);
  const copy = async () => {
    if (!canCopy) return;
    const text = document.querySelector('.editor-content')?.textContent ?? doc.text;
    const normalized = text.replace(/\r\n/g, '\n');
    try {
      await navigator.clipboard.writeText(normalized);
      setCopyStatus('copied');
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      const editor = document.querySelector('.editor-content');
      if (editor && selection) {
        range.selectNodeContents(editor);
        selection.removeAllRanges();
        selection.addRange(range);
      }
      setCopyStatus('selected');
    }
  };
  copyRef.current = () => { void copy(); };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        copyRef.current();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  const focusFirstMarker = () => {
    const target = document.querySelector<HTMLElement>('.editor-content [data-marker]');
    const editor = document.querySelector<HTMLElement>('.editor-content');
    if (!target || !editor) return;
    editor.focus();
    target.scrollIntoView({ block: 'nearest' });
    const range = document.createRange();
    range.selectNodeContents(target);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
  };

  const saveModel = () => {
    const name = newModelName.trim();
    if (!name) return;
    setModels((current) => [...current, {
      id: `${Date.now()}`,
      name: name.slice(0, 40),
      state: genericState(state),
    }]);
    setNewModelName('');
  };

  return (
    <div className="app">
      <header className="header">
        <h1 className="brand">ExameFácil</h1>
        <span className="header-title">Gerador de exame físico</span>
        <div className="header-actions">
          <button type="button" className="btn-primary" title="Preenche todo o exame físico com achados normais"
            onClick={() => setState((prev) => applyNormalPhysicalExam(prev))}>Exame normal</button>
          <div className="models-menu" ref={modelsMenuRef}>
            <button type="button" aria-expanded={modelsOpen} aria-haspopup="dialog" onClick={() => setModelsOpen((v) => !v)}>
              Modelos <span aria-hidden="true">▾</span>
            </button>
            {modelsOpen && (
              <div className="models-popover" role="dialog" aria-label="Modelos genéricos">
                <label htmlFor="model-name">Salvar seleção atual como modelo</label>
                <div className="model-save">
                  <input id="model-name" value={newModelName} maxLength={40} placeholder="Ex.: enfermaria"
                    onChange={(event) => setNewModelName(event.target.value)}
                    onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); saveModel(); } }} />
                  <button type="button" onClick={saveModel} disabled={!newModelName.trim()}>Salvar</button>
                </div>
                <p className="hint">Não use nomes de pacientes. Descrições livres não são salvas.</p>
                {models.length === 0 ? <p className="hint">Nenhum modelo salvo ainda.</p> : models.map((item) => (
                  <div className="model-item" key={item.id}>
                    {confirmDeleteId === item.id ? (
                      <>
                        <span className="model-confirm">Excluir “{item.name}”?</span>
                        <button type="button" className="danger-link" onClick={() => {
                          setModels((current) => current.filter((m) => m.id !== item.id));
                          setConfirmDeleteId(null);
                        }}>Excluir</button>
                        <button type="button" onClick={() => setConfirmDeleteId(null)}>Cancelar</button>
                      </>
                    ) : (
                      <>
                        <button type="button" className="model-load" title={`Carregar “${item.name}”`}
                          onClick={() => (hasWork ? setPendingLoad(item) : loadModel(item))}>{item.name}</button>
                        <button type="button" className="danger-link model-delete" aria-label={`Excluir ${item.name}`}
                          title="Excluir modelo" onClick={() => setConfirmDeleteId(item.id)}>×</button>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
          <button type="button" className="danger-link" onClick={() => {
            if (hasWork) setConfirmClear(true);
            else doClear();
          }}>Limpar</button>
          <span className="header-divider" aria-hidden="true" />
          <label className="density-label">
            Densidade
            <select value={preferences.density} onChange={(event) => setPreferences((prev) => ({ ...prev, density: event.target.value as Density }))}>
              <option value="ultracompact">Ultracompacta</option>
              <option value="compact">Compacta</option>
              <option value="comfortable">Confortável</option>
            </select>
          </label>
          <button type="button" aria-label={preferences.theme === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'}
            title={preferences.theme === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'}
            onClick={() => setPreferences((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }))}>
            <span aria-hidden="true">{preferences.theme === 'dark' ? '☀' : '☾'}</span>
          </button>
        </div>
      </header>

      <main className="columns">
        <GeneralColumn state={state} setState={setState} />
        <CardioRespColumn state={state} setState={setState} />
        <AbdMmiiColumn state={state} setState={setState} />
        <ComplaintsColumn state={state} setState={setState} />
      </main>

      <section className="editor-panel" aria-labelledby="editor-title">
        <div className="editor-header">
          <h2 id="editor-title" className="editor-title">Texto gerado <span>· editável</span></h2>
          <div className="editor-status" role="status" aria-live="polite">
            {pending.length > 0 && (
              <button type="button" className="pending-badge" onClick={focusFirstMarker} title="Ir para o primeiro trecho DESCREVA">
                Pendências: {pending.length} — substitua o trecho em amarelo
              </button>
            )}
            {conflicts.length > 0 && <span className="conflict-badge">Divergências: {conflicts.length}</span>}
            {reasons.length > 0 && (
              <span className="pending-badge" title={reasons.join('\n')}>
                {reasons[0]}{reasons.length > 1 ? ` (+${reasons.length - 1})` : ''}
              </span>
            )}
            {copyStatus === 'copied' && <span className="copied-badge">✓ Texto copiado</span>}
            {copyStatus === 'selected' && <span className="pending-badge">Texto selecionado — pressione Ctrl+C para copiar</span>}
          </div>
          <span className="copy-wrap" title={copyBlockedReason}>
            <button type="button" className="copy-button" disabled={!canCopy} onClick={() => { void copy(); }}
              aria-keyshortcuts={isMac ? 'Meta+Enter' : 'Control+Enter'}>
              COPIAR
            </button>
          </span>
        </div>
        <RichEditor model={model} onChange={handleEditorChange} />
      </section>

      {conflicts.length > 0 && (
        <Dialog title="Texto e seleções divergem">
          <p>Você editou um trecho que também mudou pela seleção. Escolha qual versão manter.</p>
          {conflicts.map((conflict, index) => (
            <div className="conflict-item" key={conflict.id}>
              <span className="conflict-section">{conflictLabel(conflict.id)}</span>
              <span><strong>Sua edição:</strong> {conflict.edited}</span>
              <span><strong>Nova seleção:</strong> {conflict.generated}</span>
              <span className="conflict-actions">
                <button type="button" data-autofocus={index === 0 ? true : undefined} onClick={() => applyResolution(conflict.id, 'keep')}>Manter edição</button>
                <button type="button" onClick={() => applyResolution(conflict.id, 'apply')}>Aplicar nova seleção</button>
              </span>
            </div>
          ))}
        </Dialog>
      )}

      {confirmClear && (
        <Dialog title="Limpar exame atual?" onCancel={() => setConfirmClear(false)}>
          <p>Perfil, achados, descrições e texto editado serão descartados. Preferências e modelos serão mantidos.</p>
          <div className="conflict-actions">
            <button type="button" data-autofocus onClick={() => setConfirmClear(false)}>Cancelar</button>
            <button type="button" className="btn-danger" onClick={doClear}>Limpar</button>
          </div>
        </Dialog>
      )}

      {pendingLoad && (
        <Dialog title={`Carregar “${pendingLoad.name}”?`} onCancel={() => setPendingLoad(null)}>
          <p>As seleções atuais serão substituídas pelas do modelo. Edições manuais no texto podem ser perdidas.</p>
          <div className="conflict-actions">
            <button type="button" data-autofocus onClick={() => setPendingLoad(null)}>Cancelar</button>
            <button type="button" className="btn-primary" onClick={() => loadModel(pendingLoad)}>Carregar modelo</button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
