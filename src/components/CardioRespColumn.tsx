import { OptionButton, OptionGroup, ParamMenu, MultiParamMenu, Row } from './fields';
import { ADVENT_LOCATIONS, MV_LOCATIONS, Single, toggle, type ColumnProps } from './shared';
import { clearAdventitious, selectAdventitious, selectNoAdventitious } from '../clinical/selection';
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
  bilateralmente: 'BIL', direita: 'DIR', esquerda: 'ESQ', bases: 'BASES',
};
const shortLocation = (value?: AdventLocation | MvLocation | null) => SHORT_LOCATION[value ?? ''] ?? '';

export function CardioRespColumn({ state, setState }: ColumnProps) {
  const apply = (fn: (prev: typeof state) => typeof state) => setState(fn);
  const { acv, ar } = state;

  return (
    <section className="card" aria-label="ACV e ausculta pulmonar">
      <h2>ACV</h2>
      <OptionGroup label="Ritmo cardíaco">
        <Single
          value={acv.rhythm}
          options={[{ value: 'regular' as const, label: 'Regular' }, { value: 'irregular' as const, label: 'Irregular' }]}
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
          onSelect={(value) => apply((prev) => ({ ...prev, acv: { ...prev.acv, sounds: toggle(prev.acv.sounds, value) } }))}
        />
      </OptionGroup>
      <OptionGroup label="Tempos">
        <Single
          value={acv.beats === null ? null : String(acv.beats)}
          options={[2, 3, 4].map((n) => ({ value: String(n), label: `${n} tempos` }))}
          onSelect={(value) => apply((prev) => ({ ...prev, acv: { ...prev.acv, beats: prev.acv.beats === Number(value) ? null : Number(value) as 2 | 3 | 4 } }))}
        />
      </OptionGroup>
      <OptionGroup label="Sopros">
        <Single
          value={acv.murmurs}
          options={[{ value: 'sem' as const, label: 'Sem sopros' }, { value: 'com' as const, label: 'Com sopros' }]}
          onSelect={(value) => apply((prev) => ({ ...prev, acv: { ...prev.acv, murmurs: toggle(prev.acv.murmurs, value) } }))}
        />
      </OptionGroup>

      <h2>AR</h2>
      <OptionGroup label="Murmúrio vesicular">
        <OptionButton
          label="Presente" active={ar.mv.value === 'presente'} tone="normal"
          onClick={() => apply((prev) => ({ ...prev, ar: { ...prev.ar, mv: { value: 'presente', location: null } } }))}
        />
        {(['diminuido', 'abolido'] as const).map((value) => (
          <ParamMenu
            key={value}
            label={value === 'diminuido' ? 'Diminuído' : 'Abolido'}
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
              active={sound !== null}
              summary={sound ? `${sound.intensity.slice(0, 3).toUpperCase()} · ${shortLocation(sound.location)}` : undefined}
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
      <Row label="Obs.">
        <span className="hint">Tosse e secreção ficam em Queixas. Sem expansibilidade.</span>
      </Row>
    </section>
  );
}
