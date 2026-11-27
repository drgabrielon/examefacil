import { OptionButton, OptionGroup, MultiParamMenu, Row } from './fields';
import { GRADE_OPTIONS, REGION_TITLES, REGIONS, Single, toggle, type ColumnProps } from './shared';
import {
  applyNormalAbd, applyNormalMmii, clearAbd, clearMmii, selectEdema, selectMasses, selectNoMasses, setEdemaParams, setPalpation,
  setPalpationMode, toggleDescribeMmii, toggleSkin,
} from '../clinical/selection';
import type { Grade, Region } from '../clinical/serialize';

const PAIN_INTENSITY = [
  { value: 'discreta', label: 'Discreta' },
  { value: 'moderada', label: 'Moderada' },
  { value: 'intensa', label: 'Intensa' },
];

const EDEMA_SIDES = [
  { value: 'bilateral', label: 'Bilateral' },
  { value: 'direita', label: 'À direita' },
  { value: 'esquerda', label: 'À esquerda' },
];

export function AbdMmiiColumn({ state, setState }: ColumnProps) {
  const apply = (fn: (prev: typeof state) => typeof state) => setState(fn);
  const { abd, mmii } = state;
  const abdIsNormal = abd.shape === 'plano' && abd.consistency === 'flacido' && abd.peristalsis === 'peristaltico'
    && abd.palpationMode === 'conjunta' && abd.palpation.superficial?.type === 'indolor' && abd.palpation.profunda?.type === 'indolor'
    && abd.percussion === 'timpatico' && abd.masses.none && abd.peritoneal === 'sem';
  const mmiiIsNormal = mmii.edema.value === 'sem' && mmii.perfusion === 'preservada' && mmii.pulses === 'palpaveis'
    && mmii.calves === 'livres' && mmii.temperature === 'quentes' && mmii.tvp === 'sem'
    && !mmii.skin.hiperemia && !mmii.skin.lesoes && !mmii.skin.ulceras && !mmii.skin.troficas && !mmii.describe;
  const setAbd = <K extends keyof typeof abd>(key: K, value: (typeof abd)[K]) =>
    apply((prev) => ({ ...prev, abd: { ...prev.abd, [key]: value } }));
  const setMmii = <K extends keyof typeof mmii>(key: K, value: (typeof mmii)[K]) =>
    apply((prev) => ({ ...prev, mmii: { ...prev.mmii, [key]: value } }));

  const palpationButtons = (which: 'superficial' | 'profunda') => {
    const finding = abd.palpation[which];
    return (
      <>
        <OptionButton
          label="Indolor" active={finding?.type === 'indolor'}
          onClick={() => apply((prev) => setPalpation(prev, which, { type: 'indolor' }))}
        />
        <MultiParamMenu
          label="Doloroso" active={finding?.type === 'doloroso'}
          summary={finding?.type === 'doloroso' ? `${finding.intensity.slice(0, 3).toUpperCase()} · ${finding.regions.length}` : undefined}
          groups={[
            { title: 'Intensidade', options: PAIN_INTENSITY, value: finding?.type === 'doloroso' ? [finding.intensity] : [], required: true },
            {
              title: 'Localização',
              options: REGIONS.map((option) => ({ ...option, label: REGION_TITLES[option.value] })),
              value: finding?.type === 'doloroso' ? finding.regions : [], multiple: true, required: true,
            },
          ]}
          onConfirm={([intensity, regions]) => apply((prev) => setPalpation(prev, which, {
            type: 'doloroso',
            intensity: intensity[0] as 'discreta' | 'moderada' | 'intensa',
            regions: regions as Region[],
          }))}
          onClear={() => apply((prev) => setPalpation(prev, which, null))}
        />
      </>
    );
  };

  return (
    <section className="card" aria-label="Abdome e membros inferiores">
      <div className="section-heading"><h2>Abdome</h2><OptionButton className="section-default" label="Padrão — sem alterações" active={abdIsNormal} tone="normal" onClick={() => apply(applyNormalAbd)} onClear={() => apply(clearAbd)} /></div>
      <OptionGroup label="Formato">
        <Single
          value={abd.shape}
          options={[
            { value: 'plano' as const, label: 'Plano' }, { value: 'globoso' as const, label: 'Globoso' },
            { value: 'escavado' as const, label: 'Escavado' }, { value: 'distendido' as const, label: 'Distendido' },
          ]}
          onSelect={(value) => setAbd('shape', toggle(abd.shape, value))}
        />
      </OptionGroup>
      <Row label="Consistência">
        <Single
          value={abd.consistency}
          options={[{ value: 'flacido' as const, label: 'Flácido' }, { value: 'tenso' as const, label: 'Tenso' }]}
          onSelect={(value) => setAbd('consistency', toggle(abd.consistency, value))}
        />
      </Row>
      <Row label="Peristalse">
        <Single
          value={abd.peristalsis}
          options={[{ value: 'peristaltico' as const, label: 'Peristáltico' }, { value: 'peristalseDebil' as const, label: 'Débil' }]}
          onSelect={(value) => setAbd('peristalsis', toggle(abd.peristalsis, value))}
        />
      </Row>
      <OptionGroup label="Palpação">
        <div className="palpation-mode">
          <OptionButton label="Conjunta" active={abd.palpationMode === 'conjunta' && Boolean(abd.palpation.superficial || abd.palpation.profunda)} onClick={() => apply((prev) => setPalpationMode(prev, 'conjunta'))}
          onClear={() => apply((prev) => ({ ...prev, abd: { ...prev.abd, palpation: { superficial: null, profunda: null } } }))} />
          <OptionButton label="Separada" active={abd.palpationMode === 'separada' && Boolean(abd.palpation.superficial || abd.palpation.profunda)} onClick={() => apply((prev) => setPalpationMode(prev, 'separada'))}
          onClear={() => apply((prev) => ({ ...prev, abd: { ...prev.abd, palpation: { superficial: null, profunda: null } } }))} />
        </div>
        {abd.palpationMode === 'conjunta' ? palpationButtons('superficial') : (
          <div className="palpation-separate">
            <div className="palpation-row"><span>Superficial</span><span className="palpation-row-options">{palpationButtons('superficial')}</span></div>
            <div className="palpation-row"><span>Profunda</span><span className="palpation-row-options">{palpationButtons('profunda')}</span></div>
          </div>
        )}
      </OptionGroup>
      <Row label="Percussão">
        <Single
          value={abd.percussion}
          options={[
            { value: 'timpatico' as const, label: 'Timpânico' }, { value: 'hipertimpatico' as const, label: 'Hipertimpânico' },
            { value: 'maciço' as const, label: 'Maciço' },
          ]}
          onSelect={(value) => setAbd('percussion', toggle(abd.percussion, value))}
        />
      </Row>
      <OptionGroup label="Massas / visceromegalias">
        <OptionButton label="Sem massas" active={abd.masses.none} onClick={() => apply(selectNoMasses)} />
        <MultiParamMenu
          label="Com massas" active={!abd.masses.none && Boolean(abd.masses.hepatomegalia || abd.masses.esplenomegalia || abd.masses.describe)}
          summary={[
            abd.masses.hepatomegalia ? 'HEP' : '', abd.masses.esplenomegalia ? 'ESP' : '', abd.masses.describe ? 'DESC' : '',
          ].filter(Boolean).join(' · ') || undefined}
          groups={[{
            title: "Selecione ao menos um",
            options: [
              { value: 'hepatomegalia', label: 'Hepatomegalia' },
              { value: 'esplenomegalia', label: 'Esplenomegalia' },
              { value: 'describe', label: 'Descrever' },
            ],
            value: [
              ...(abd.masses.hepatomegalia ? ['hepatomegalia'] : []),
              ...(abd.masses.esplenomegalia ? ['esplenomegalia'] : []),
              ...(abd.masses.describe ? ['describe'] : []),
            ],
            multiple: true, required: true,
          }]}
          onConfirm={([values]) => apply((prev) => selectMasses(prev, {
            hepatomegalia: values.includes('hepatomegalia'),
            esplenomegalia: values.includes('esplenomegalia'),
            describe: values.includes('describe'),
          }))}
          onClear={() => apply(selectNoMasses)}
        />
      </OptionGroup>
      <Row label="Irritação peritoneal">
        <Single
          value={abd.peritoneal}
          options={[{ value: 'sem' as const, label: 'Sem sinais' }, { value: 'com' as const, label: 'Com sinais' }]}
          onSelect={(value) => setAbd('peritoneal', toggle(abd.peritoneal, value))}
        />
      </Row>

      <div className="section-heading"><h2>Membros inferiores</h2><OptionButton className="section-default" label="Padrão — sem alterações" active={mmiiIsNormal} tone="normal" onClick={() => apply(applyNormalMmii)} onClear={() => apply(clearMmii)} /></div>
      <OptionGroup label="Edema">
        <OptionButton label="Sem edema" active={mmii.edema.value === 'sem'} onClick={() => apply((prev) => selectEdema(prev, 'sem'))} />
        <MultiParamMenu
          label="Com edema" active={mmii.edema.value === 'com'}
          summary={mmii.edema.value === 'com' ? `${mmii.edema.grade ?? '?'}/4+ · ${mmii.edema.side ?? '?'}` : undefined}
          groups={[
            { title: 'Graduação', options: GRADE_OPTIONS, value: mmii.edema.grade ? [String(mmii.edema.grade)] : [], required: true },
            { title: 'Localização', options: EDEMA_SIDES, value: mmii.edema.side ? [mmii.edema.side] : [], required: true },
          ]}
          onConfirm={([grade, side]) => apply((prev) => setEdemaParams(prev, Number(grade[0]) as Grade, side[0] as 'bilateral' | 'direita' | 'esquerda'))}
          onClear={() => apply((prev) => selectEdema(prev, 'sem'))}
        />
      </OptionGroup>
      <Row label="Perfusão">
        <Single
          value={mmii.perfusion}
          options={[{ value: 'preservada' as const, label: 'Preservada' }, { value: 'diminuida' as const, label: 'Diminuída' }]}
          onSelect={(value) => setMmii('perfusion', toggle(mmii.perfusion, value))}
        />
      </Row>
      <Row label="Pulsos">
        <Single
          value={mmii.pulses}
          options={[
            { value: 'palpaveis' as const, label: 'Palpáveis' }, { value: 'diminuidos' as const, label: 'Diminuídos' },
            { value: 'ausentes' as const, label: 'Ausentes' },
          ]}
          onSelect={(value) => setMmii('pulses', toggle(mmii.pulses, value))}
        />
      </Row>
      <Row label="Panturrilhas">
        <Single
          value={mmii.calves}
          options={[{ value: 'livres' as const, label: 'Livres' }, { value: 'empastadas' as const, label: 'Empastadas' }]}
          onSelect={(value) => setMmii('calves', toggle(mmii.calves, value))}
        />
      </Row>
      <Row label="Temperatura">
        <Single
          value={mmii.temperature}
          options={[{ value: 'quentes' as const, label: 'Quentes' }, { value: 'frias' as const, label: 'Frias' }]}
          onSelect={(value) => setMmii('temperature', toggle(mmii.temperature, value))}
        />
      </Row>
      <Row label="TVP">
        <Single
          value={mmii.tvp}
          options={[{ value: 'sem' as const, label: 'Sem sinais' }, { value: 'com' as const, label: 'Com sinais' }]}
          onSelect={(value) => setMmii('tvp', toggle(mmii.tvp, value))}
        />
      </Row>
      <OptionGroup label="Pele / alterações">
        {([
          ['hiperemia', 'Hiperemia'], ['lesoes', 'Lesões'], ['ulceras', 'Úlceras'], ['troficas', 'Alterações tróficas'],
        ] as const).map(([key, label]) => (
          <OptionButton key={key} label={label} active={mmii.skin[key]} onClick={() => apply((prev) => toggleSkin(prev, key))} />
        ))}
        <OptionButton label="Descrever" active={mmii.describe} onClick={() => apply(toggleDescribeMmii)} />
      </OptionGroup>
    </section>
  );
}
