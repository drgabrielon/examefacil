import { OptionButton, OptionGroup, ParamMenu, MultiParamMenu } from './fields';
import { ADVENT_LOCATIONS, MV_LOCATIONS, Single, toggle, type ColumnProps } from './shared';
import { applyNormalAcv, applyNormalAr, clearAcv, clearAr, clearAdventitious, selectAdventitious, selectNoAdventitious } from '../clinical/selection';
import type { AdventLocation, AdventIntensity, MvLocation } from '../clinical/serialize';

const INTENSITY_OPTIONS = [
  { value: 'discretos', label: 'Discretos' },
  { value: 'moderados', label: 'Moderados' },
  { value: 'intensos', label: 'Intensos' },
];

const SOUND_LABELS = {
  roncos: 'Roncos', sibilos: 'Sibilos', estertores: 'Estertores',
} as const;

const SHORT_LOCATION: Record<string, string> = {
  bilateralmente: 'bilat.', direita: 'à dir.', esquerda: 'à esq.', bases: 'bases',
};
const SHORT_INTENSITY: Record<string, string> = { discretos: 'disc.', moderados: 'mod.', intensos: 'int.' };
const shortLocation = (value?: AdventLocation | MvLocation | null) => SHORT_LOCATION[value ?? ''] ?? '';

export function CardioRespColumn({ state, setState }: ColumnProps) {
  const apply = (fn: (prev: typeof state) => typeof state) => setState(fn);
  const { acv, ar } = state;
  const acvIsNormal = acv.rhythm === 'regular' && acv.sounds === 'normofoneticas' && acv.beats === 2 && acv.murmurs === 'sem';
  const arIsNormal = ar.mv.value === 'presente' && ar.mv.location === null && ar.none && !ar.roncos && !ar.sibilos && !ar.estertores;

  return (
    <section className="card" aria-label="ACV e ausculta pulmonar">
      <div className="section-heading"><h2>Aparelho cardiovascular</h2><OptionButton className="section-default" label="Sem alterações" title="Preenche esta seção com achados normais (clique de novo para limpar a seção)" active={acvIsNormal} tone="normal" onClick={() => apply(applyNormalAcv)} onClear={() => apply(clearAcv)} /></div>
      <OptionGroup label="Ritmo cardíaco">
        <Single
          value={acv.rhythm}
          options={[{ value: 'regular' as const, label: 'Regular' }, { value: 'irregular' as const, label: 'Irregular' }]}
          normal={['regular']}
          onSelect={(value) => apply((prev) => ({ ...prev, acv: { ...prev.acv, rhythm: toggle(prev.acv.rhythm, value) } }))}
        />
      </OptionGroup>
      <OptionGroup label="Bulhas / fonese">
        <Single
          value={acv.sounds}
          options={[
            { value: 'normofoneticas' as const, label: 'Normofonéticas' },
            { value: 'hipofoneticas' as const, label: 'Hipofonéticas' },
            { value: 'hiperfoneticas' as const, label: 'Hiperfonéticas' },
          ]}
          normal={['normofoneticas']}
          onSelect={(value) => apply((prev) => ({ ...prev, acv: { ...prev.acv, sounds: toggle(prev.acv.sounds, value) } }))}
        />
      </OptionGroup>
      <OptionGroup label="Tempos">
        <Single
          value={acv.beats === null ? null : String(acv.beats)}
          options={[2, 3, 4].map((n) => ({ value: String(n), label: `${n} tempos` }))}
          normal={['2']}
          onSelect={(value) => apply((prev) => ({ ...prev, acv: { ...prev.acv, beats: prev.acv.beats === Number(value) ? null : Number(value) as 2 | 3 | 4 } }))}
        />
      </OptionGroup>
      <OptionGroup label="Sopros">
        <Single
          value={acv.murmurs}
          options={[{ value: 'sem' as const, label: 'Sem sopros' }, { value: 'com' as const, label: 'Com sopros' }]}
          normal={['sem']}
          onSelect={(value) => apply((prev) => ({ ...prev, acv: { ...prev.acv, murmurs: toggle(prev.acv.murmurs, value) } }))}
        />
      </OptionGroup>

      <div className="section-heading"><h2>Aparelho respiratório</h2><OptionButton className="section-default" label="Sem alterações" title="Preenche esta seção com achados normais (clique de novo para limpar a seção)" active={arIsNormal} tone="normal" onClick={() => apply(applyNormalAr)} onClear={() => apply(clearAr)} /></div>
      <OptionGroup label="Murmúrio vesicular">
        <OptionButton
          label="Presente" active={ar.mv.value === 'presente'} tone="normal"
          onClick={() => apply((prev) => ({ ...prev, ar: { ...prev.ar, mv: { value: 'presente', location: null } } }))}
          onClear={() => apply((prev) => ({ ...prev, ar: { ...prev.ar, mv: { value: null, location: null } } }))}
        />
        {(['diminuido', 'abolido'] as const).map((value) => (
          <ParamMenu
            key={value}
            label={value === 'diminuido' ? 'Diminuído' : 'Abolido'}
            tone="altered"
            active={ar.mv.value === value}
            summary={ar.mv.value === value && ar.mv.location ? shortLocation(ar.mv.location) : undefined}
            options={MV_LOCATIONS}
            onConfirm={([location]) => apply((prev) => ({ ...prev, ar: { ...prev.ar, mv: { value, location: location as MvLocation } } }))}
            onClear={() => apply((prev) => ({ ...prev, ar: { ...prev.ar, mv: { value: null, location: null } } }))}
          />
        ))}
      </OptionGroup>
      <OptionGroup label="Ruídos adventícios">
        <OptionButton label="Sem ruídos" active={ar.none} tone="normal" onClick={() => apply(selectNoAdventitious)} />
        {(['roncos', 'sibilos', 'estertores'] as const).map((key) => {
          const sound = ar[key];
          return (
            <MultiParamMenu
              key={key}
              label={SOUND_LABELS[key]}
              tone="altered"
              active={sound !== null}
              summary={sound ? `${SHORT_INTENSITY[sound.intensity] ?? sound.intensity} · ${shortLocation(sound.location)}` : undefined}
              groups={[
                { title: 'Intensidade', options: INTENSITY_OPTIONS, value: sound ? [sound.intensity] : [], required: true },
                { title: 'Localização', options: ADVENT_LOCATIONS, value: sound ? [sound.location] : [], required: true },
              ]}
              onConfirm={([intensity, location]) => apply((prev) => selectAdventitious(
                prev, key, intensity[0] as AdventIntensity, location[0] as AdventLocation,
              ))}
              onClear={() => apply((prev) => clearAdventitious(prev, key))}
            />
          );
        })}
      </OptionGroup>
    </section>
  );
}
