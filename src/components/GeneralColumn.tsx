import { OptionButton, OptionGroup, ParamMenu, Row } from './fields';
import { GRADE_OPTIONS, Single, rangeOptions, toggle, type ColumnProps } from './shared';
import {
  selectBreathing, selectColor, selectHydration, selectJaundice, selectSupport,
  setGrade, toggleElderly, toggleSex,
} from '../clinical/selection';

export function GeneralColumn({ state, setState }: ColumnProps) {
  const apply = (fn: (prev: typeof state) => typeof state) => setState(fn);
  const g = state.general;
  const set = <K extends keyof typeof g>(key: K, value: (typeof g)[K]) =>
    apply((prev) => ({ ...prev, general: { ...prev.general, [key]: value } }));

  return (
    <section className="card" aria-label="Estado geral">
      <h2>Estado geral</h2>

      <OptionGroup label="Perfil">
        <Single
          value={state.profile.sex}
          options={[{ value: 'homem' as const, label: 'Homem' }, { value: 'mulher' as const, label: 'Mulher' }]}
          onSelect={(value) => apply((prev) => toggleSex(prev, value))}
        />
        <OptionButton label="Idoso(a)" active={state.profile.elderly} onClick={() => apply(toggleElderly)} />
      </OptionGroup>

      <OptionGroup label="Estado geral">
        <Single
          value={g.generalStatus}
          options={[
            { value: 'bom' as const, label: 'Bom', tone: 'normal' },
            { value: 'regular' as const, label: 'Regular', tone: 'altered' },
            { value: 'mau' as const, label: 'Mau', tone: 'altered' },
          ]}
          onSelect={(value) => set('generalStatus', toggle(g.generalStatus, value))}
        />
      </OptionGroup>

      <OptionGroup label="Vigília">
        <Single
          value={g.wakefulness}
          options={[
            { value: 'acordado' as const, label: 'Acordado' },
            { value: 'sonolento' as const, label: 'Sonolento' },
            { value: 'dormindo' as const, label: 'Dormindo' },
          ]}
          onSelect={(value) => set('wakefulness', toggle(g.wakefulness, value))}
        />
      </OptionGroup>

      <OptionGroup label="Consciência / orientação">
        <Single
          value={g.consciousness}
          options={[
            { value: 'lucidoEOrientado' as const, label: 'Lúcido e orientado' },
            { value: 'algoOrientado' as const, label: 'Algo orientado' },
            { value: 'algoDesorientado' as const, label: 'Algo desorientado' },
            { value: 'desorientado' as const, label: 'Desorientado' },
            { value: 'torporoso' as const, label: 'Torporoso' },
          ]}
          onSelect={(value) => set('consciousness', toggle(g.consciousness, value))}
        />
      </OptionGroup>

      <OptionGroup label="Interação">
        <Single
          value={g.interaction}
          options={[
            { value: 'interagindoBem' as const, label: 'Interagindo bem' },
            { value: 'interagindoLimitesDoenca' as const, label: 'Dentro dos limites (doença de base)' },
            { value: 'semInteracao' as const, label: 'Sem interação' },
            { value: 'semInteracaoDoenca' as const, label: 'Sem interação (doença de base)' },
          ]}
          onSelect={(value) => set('interaction', toggle(g.interaction, value))}
        />
      </OptionGroup>

      <OptionGroup label="Padrão respiratório">
        <Single
          value={null}
          options={[
            { value: 'eupneico' as const, label: 'Eupneico' },
            { value: 'taquipneico' as const, label: 'Taquipneico' },
            { value: 'dispneico' as const, label: 'Dispneico' },
          ]}
          onSelect={(value) => apply((prev) => selectBreathing(prev, value))}
        />
      </OptionGroup>

      <OptionGroup label="Suporte respiratório">
        <OptionButton label="Ar ambiente" active={g.support.device === 'arAmbiente'} onClick={() => apply((prev) => selectSupport(prev, 'arAmbiente'))}
          onClear={() => apply((prev) => selectSupport(prev, null))} />
        <ParamMenu
          label="CN" question="Quantos L/min?" active={g.support.device === 'cateterNasal'} summary={g.support.device === 'cateterNasal' && g.support.flow ? `${g.support.flow} L/min` : undefined}
          options={rangeOptions(1, 6)} onConfirm={([flow]) => apply((prev) => selectSupport(prev, 'cateterNasal', Number(flow)))}
          onClear={() => apply((prev) => selectSupport(prev, null))}
        />
        <ParamMenu
          label="MacroNBZ" question="Quantos L/min?" active={g.support.device === 'macronebulizacao'} summary={g.support.device === 'macronebulizacao' && g.support.flow ? `${g.support.flow} L/min` : undefined}
          options={rangeOptions(5, 15)} onConfirm={([flow]) => apply((prev) => selectSupport(prev, 'macronebulizacao', Number(flow)))}
          onClear={() => apply((prev) => selectSupport(prev, null))}
        />
        <ParamMenu
          label="Reservatório" question="Quantos L/min?" active={g.support.device === 'mascaraReservatorio'} summary={g.support.device === 'mascaraReservatorio' && g.support.flow ? `${g.support.flow} L/min` : undefined}
          options={rangeOptions(1, 15)} onConfirm={([flow]) => apply((prev) => selectSupport(prev, 'mascaraReservatorio', Number(flow)))}
          onClear={() => apply((prev) => selectSupport(prev, null))}
        />
        <ParamMenu
          label="TQT" active={g.support.device === 'tqt'}
          summary={g.support.tqtRoomAir ? 'ar ambiente' : g.support.flow !== null ? `${g.support.flow} L/min` : undefined}
          options={[{ value: 'ar', label: 'Em ar ambiente' }, ...rangeOptions(1, 10)]}
          onConfirm={([value]) => apply((prev) => value === 'ar'
            ? selectSupport(prev, 'tqt', null, true)
            : selectSupport(prev, 'tqt', Number(value), false))}
          onClear={() => apply((prev) => selectSupport(prev, null))}
        />
      </OptionGroup>

      <Row label="Coloração">
        <OptionButton label="Corado" active={g.color.value === 'corado'} onClick={() => apply((prev) => selectColor(prev, 'corado'))} />
        <ParamMenu
          label="Hipocorado" active={g.color.value === 'hipocorado'} summary={g.color.grade ? `${g.color.grade}/4+` : undefined}
          options={GRADE_OPTIONS} onConfirm={([grade]) => apply((prev) => setGrade(selectColor(prev, 'hipocorado'), 'color', Number(grade) as 1 | 2 | 3 | 4))}
          onClear={() => apply((prev) => selectColor(prev, 'corado'))}
        />
      </Row>
      <Row label="Hidratação">
        <OptionButton label="Hidratado" active={g.hydration.value === 'hidratado'} onClick={() => apply((prev) => selectHydration(prev, 'hidratado'))} />
        <ParamMenu
          label="Desidratado" active={g.hydration.value === 'desidratado'} summary={g.hydration.grade ? `${g.hydration.grade}/4+` : undefined}
          options={GRADE_OPTIONS} onConfirm={([grade]) => apply((prev) => setGrade(selectHydration(prev, 'desidratado'), 'hydration', Number(grade) as 1 | 2 | 3 | 4))}
          onClear={() => apply((prev) => selectHydration(prev, 'hidratado'))}
        />
      </Row>
      <Row label="Cianose">
        <Single
          value={g.cyanosis}
          options={[{ value: 'acianotico' as const, label: 'Acianótico' }, { value: 'cianotico' as const, label: 'Cianótico' }]}
          onSelect={(value) => set('cyanosis', toggle(g.cyanosis, value))}
        />
      </Row>
      <Row label="Icterícia">
        <OptionButton label="Anictérico" active={g.jaundice.value === 'anicterico'} onClick={() => apply((prev) => selectJaundice(prev, 'anicterico'))} />
        <ParamMenu
          label="Ictérico" active={g.jaundice.value === 'icterico'} summary={g.jaundice.grade ? `${g.jaundice.grade}/4+` : undefined}
          options={GRADE_OPTIONS} onConfirm={([grade]) => apply((prev) => setGrade(selectJaundice(prev, 'icterico'), 'jaundice', Number(grade) as 1 | 2 | 3 | 4))}
          onClear={() => apply((prev) => selectJaundice(prev, 'anicterico'))}
        />
      </Row>
      <Row label="Temperatura">
        <Single
          value={g.temperature}
          options={[{ value: 'afebril' as const, label: 'Afebril' }, { value: 'febril' as const, label: 'Febril' }]}
          onSelect={(value) => set('temperature', toggle(g.temperature, value))}
        />
      </Row>
      <Row label="Hemodinâmica">
        <Single
          value={g.hemodynamics}
          options={[{ value: 'estavel' as const, label: 'Estável' }, { value: 'instavel' as const, label: 'Instável' }]}
          onSelect={(value) => set('hemodynamics', toggle(g.hemodynamics, value))}
        />
      </Row>
      <Row label="Pressão arterial">
        <Single
          value={g.bloodPressure}
          options={[
            { value: 'normotenso' as const, label: 'Normotenso' },
            { value: 'hipertenso' as const, label: 'Hipertenso' },
            { value: 'hipotenso' as const, label: 'Hipotenso' },
            { value: 'tendendoHipertensao' as const, label: 'Tend. hipertensão' },
            { value: 'tendendoHipotensao' as const, label: 'Tend. hipotensão' },
          ]}
          onSelect={(value) => set('bloodPressure', toggle(g.bloodPressure, value))}
        />
      </Row>
    </section>
  );
}
