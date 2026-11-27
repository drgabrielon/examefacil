import { useEffect, useMemo, useRef, useState } from 'react';
import { GeneralColumn } from './components/GeneralColumn';
import { CardioRespColumn } from './components/CardioRespColumn';
import { AbdMmiiColumn } from './components/AbdMmiiColumn';
import { ComplaintsColumn } from './components/ComplaintsColumn';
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

function readPreferences(): Preferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return { theme: 'light', density: 'compact' };
    const parsed = JSON.parse(raw) as Partial<Preferences>;
    return {
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      density: parsed.density === 'ultracompact' || parsed.density === 'comfortable' ? parsed.density : 'compact',
    };
  } catch {
    return { theme: 'light', density: 'compact' };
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

function incompleteReasons(state: ClinicalState): string[] {
  const reasons: string[] = [];
  const { general, ar, abd, mmii, complaints } = state;
  const support = general.support.device;
  if (support && support !== 'arAmbiente' && support !== 'tqt' && general.support.flow === null) {
    reasons.push('Definir fluxo de oxigenoterapia');
  }
  if (support === 'tqt' && !general.support.tqtRoomAir && general.support.flow === null) {
    reasons.push('Definir ar ambiente ou fluxo de traqueostomia');
  }
  for (const group of ['color', 'hydration', 'jaundice'] as const) {
    const value = general[group].value;
    if (value === 'hipocorado' || value === 'desidratado' || value === 'icterico') {
      if (general[group].grade === null) reasons.push(`Definir graduação de ${group}`);
    }
  }
  if ((ar.mv.value === 'diminuido' || ar.mv.value === 'abolido') && ar.mv.location === null) {
    reasons.push('Definir localização do murmúrio vesicular');
  }
  for (const sound of ['roncos', 'sibilos', 'estertores'] as const) {
    if (!ar.none && ar[sound] && (!ar[sound]!.intensity || !ar[sound]!.location)) {
      reasons.push(`Concluir parâmetros de ${sound}`);
    }
  }
  for (const which of ['superficial', 'profunda'] as const) {
    const finding = abd.palpation[which];
    if (finding?.type === 'doloroso' && (!finding.intensity || finding.regions.length === 0)) {
      reasons.push(`Concluir dor à palpação ${which}`);
    }
  }
  if (mmii.edema.value === 'com' && (mmii.edema.grade === null || mmii.edema.side === null)) {
    reasons.push('Concluir graduação/localização do edema');
  }
  if (complaints.elimination.evacuacoes === 'ausentes' && complaints.elimination.days === null && !complaints.elimination.daysOrMore) {
    reasons.push('Definir dias sem evacuar');
  }
  return reasons;
}

export default function App() {
  const [state, setState] = useState<ClinicalState>(createInitialState);
  const [preferences, setPreferences] = useState<Preferences>(readPreferences);
  const [models, setModels] = useState<SavedModel[]>(readModels);
  const [modelsOpen, setModelsOpen] = useState(false);
  const [newModelName, setNewModelName] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [copied, setCopied] = useState(false);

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
    setCopied(false);
    setConfirmClear(false);
  };

  const pending = pendingMarkers(model);
  const reasons = incompleteReasons(state);
  const canCopy = doc.text.trim().length > 0 && pending.length === 0 && conflicts.length === 0 && reasons.length === 0;

  const copy = async () => {
    if (!canCopy) return;
    const text = document.querySelector('.editor-content')?.textContent ?? doc.text;
    const normalized = text.replace(/\r\n/g, '\n');
    try {
      await navigator.clipboard.writeText(normalized);
      setCopied(true);
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      const editor = document.querySelector('.editor-content');
      if (editor && selection) {
        range.selectNodeContents(editor);
        selection.removeAllRanges();
        selection.addRange(range);
      }
      setCopied(false);
    }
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
        <span className="brand">ExameFácil</span>
        <span className="header-title">Gerador de exame físico</span>
        <div className="header-actions">
          <button type="button" onClick={() => setState((prev) => applyNormalPhysicalExam(prev))}>Exame normal</button>
          <button type="button" className="danger-link" onClick={() => {
            if (hasAnyClinicalSelection(state) || model.segments.length) setConfirmClear(true);
            else doClear();
          }}>Limpar</button>
          <div className="models-menu">
            <button type="button" aria-expanded={modelsOpen} onClick={() => setModelsOpen((v) => !v)}>Modelos</button>
            {modelsOpen && (
              <div className="models-popover" role="dialog" aria-label="Modelos genéricos">
                <label htmlFor="model-name">Nome do modelo genérico</label>
                <input id="model-name" value={newModelName} maxLength={40} placeholder="Ex.: enfermaria"
                  onChange={(event) => setNewModelName(event.target.value)} />
                <button type="button" onClick={saveModel} disabled={!newModelName.trim()}>Salvar</button>
                <p className="hint">Sem texto clínico livre ou identificadores.</p>
                {models.length === 0 ? <p className="hint">Nenhum modelo salvo.</p> : models.map((item) => (
                  <div className="model-item" key={item.id}>
                    <button type="button" onClick={() => { setState(structuredClone(item.state)); setModelsOpen(false); }}>{item.name}</button>
                    <button type="button" className="danger-link" aria-label={`Excluir ${item.name}`}
                      onClick={() => setModels((current) => current.filter((m) => m.id !== item.id))}>×</button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <label className="density-label">
            Densidade
            <select value={preferences.density} onChange={(event) => setPreferences((prev) => ({ ...prev, density: event.target.value as Density }))}>
              <option value="ultracompact">Ultra</option>
              <option value="compact">Compacta</option>
              <option value="comfortable">Confortável</option>
            </select>
          </label>
          <button type="button" aria-label="Alternar tema" title="Alternar tema"
            onClick={() => setPreferences((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }))}>
            {preferences.theme === 'dark' ? '☀' : '☾'}
          </button>
        </div>
      </header>

      <main className="columns">
        <GeneralColumn state={state} setState={setState} />
        <CardioRespColumn state={state} setState={setState} />
        <AbdMmiiColumn state={state} setState={setState} />
        <ComplaintsColumn state={state} setState={setState} />
      </main>

      <section className="editor-panel" aria-label="Texto gerado">
        <div className="editor-header">
          <strong>TEXTO GERADO — editável</strong>
          <span className="editor-status" role="status">
            {pending.length > 0 && <span className="pending-badge">Pendências: {pending.length}</span>}
            {conflicts.length > 0 && <span className="conflict-badge">Divergências: {conflicts.length}</span>}
            {reasons.length > 0 && <span className="pending-badge">{reasons[0]}</span>}
            {copied && <span>Texto copiado</span>}
          </span>
          <button type="button" className="copy-button" disabled={!canCopy} onClick={copy}>COPIAR</button>
        </div>
        <RichEditor model={model} onChange={handleEditorChange} />
      </section>

      {conflicts.length > 0 && (
        <div className="dialog-backdrop" role="dialog" aria-modal="true" aria-label="Conflito de edição">
          <div className="dialog">
            <h2>Texto e seleções divergem</h2>
            <p>Escolha como resolver cada trecho editado que também mudou pela seleção.</p>
            {conflicts.map((conflict) => (
              <div className="conflict-item" key={conflict.id}>
                <code>{conflict.id}</code>
                <span><strong>Editado:</strong> {conflict.edited}</span>
                <span><strong>Nova seleção:</strong> {conflict.generated}</span>
                <span className="conflict-actions">
                  <button type="button" onClick={() => applyResolution(conflict.id, 'keep')}>Manter edição</button>
                  <button type="button" onClick={() => applyResolution(conflict.id, 'apply')}>Aplicar nova seleção</button>
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {confirmClear && (
        <div className="dialog-backdrop" role="dialog" aria-modal="true" aria-label="Confirmar limpeza">
          <div className="dialog">
            <h2>Limpar exame atual?</h2>
            <p>Perfil, achados, descrições e texto editado serão descartados. Preferências e modelos serão mantidos.</p>
            <div className="conflict-actions">
              <button type="button" className="danger-link" onClick={doClear}>Limpar</button>
              <button type="button" onClick={() => setConfirmClear(false)}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
