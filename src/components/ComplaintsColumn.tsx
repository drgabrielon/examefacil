import { OptionButton, OptionGroup, MultiParamMenu, Row } from './fields';
import { Single, rangeOptions, type ColumnProps } from './shared';
import {
  selectDietAcceptance, selectDietRoute, selectDiurese, selectEliminationVia,
  selectEvacuations, toggleComplaint, toggleDescribeComplaints, toggleNegaComplaints,
} from '../clinical/selection';
import { COMPLAINT_LABELS, COMPLAINT_ORDER, type ComplaintKey } from '../clinical/serialize';

const COMPLAINT_GROUPS: Array<{ title: string; keys: ComplaintKey[] }> = [
  { title: 'Gerais', keys: ['dor', 'cefaleia', 'tontura', 'astenia', 'malEstar', 'febre'] },
  { title: 'Respiratórias', keys: ['tosseSeca', 'tosseProdutiva', 'secrecaoRespiratoria', 'dispneia'] },
  { title: 'Gastrointestinais', keys: ['nausea', 'vomitos', 'dorAbdominal', 'distensaoAbdominal', 'pirose'] },
  { title: 'Urinárias', keys: ['disuria', 'hematuria'] },
];

export function ComplaintsColumn({ state, setState }: ColumnProps) {
  const apply = (fn: (prev: typeof state) => typeof state) => setState(fn);
  const c = state.complaints;
  const e = c.elimination;
  const clearEvacuations = (prev: typeof state) => ({
    ...prev,
    complaints: {
      ...prev.complaints,
      elimination: { ...prev.complaints.elimination, evacuacoes: null, days: null, daysOrMore: false },
    },
  });

  return (
    <section className="card" aria-label="Queixas e informações complementares">
      <h2>Queixas</h2>
      <OptionGroup label="Nega">
        <OptionButton label="Nega queixas no momento" active={c.nega} onClick={() => apply(toggleNegaComplaints)} />
      </OptionGroup>
      {COMPLAINT_GROUPS.map((group) => (
        <OptionGroup key={group.title} label={group.title} compact>
          {group.keys.map((key) => (
            <OptionButton
              key={key}
              label={COMPLAINT_LABELS[key].toLowerCase()}
              active={c.items[key]}
              tone="altered"
              onClick={() => apply((prev) => toggleComplaint(prev, key))}
            />
          ))}
        </OptionGroup>
      ))}
      <OptionGroup label="Outras">
        <OptionButton label="Descrever" active={c.describe} onClick={() => apply(toggleDescribeComplaints)} />
      </OptionGroup>

      <h2>Dieta</h2>
      <OptionGroup label="Aceitação">
        <Single
          value={c.diet.acceptance}
          options={[
            { value: 'boa' as const, label: 'Boa' }, { value: 'parcial' as const, label: 'Parcial' },
            { value: 'baixa' as const, label: 'Baixa' }, { value: 'recusa' as const, label: 'Recusa' },
            { value: 'jejum' as const, label: 'Em jejum' },
          ]}
          onSelect={(value) => apply((prev) => selectDietAcceptance(prev, value))}
        />
      </OptionGroup>
      <OptionGroup label="Via de alimentação">
        <Single
          value={c.diet.route}
          options={[
            { value: 'oral' as const, label: 'Oral' }, { value: 'sne' as const, label: 'SNE' },
            { value: 'sng' as const, label: 'SNG' }, { value: 'gastrostomia' as const, label: 'Gastrostomia' },
          ]}
          onSelect={(value) => apply((prev) => selectDietRoute(prev, value))}
        />
      </OptionGroup>

      <h2>Eliminações</h2>
      <Row label="Diurese">
        <Single
          value={e.diurese}
          options={[
            { value: 'preservada' as const, label: 'Preservada' }, { value: 'diminuida' as const, label: 'Diminuída' },
            { value: 'ausente' as const, label: 'Ausente' },
          ]}
          onSelect={(value) => apply((prev) => selectDiurese(prev, value))}
        />
      </Row>
      <Row label="Via urinária">
        <Single
          value={e.via}
          options={[
            { value: 'espontanea' as const, label: 'Espontânea' }, { value: 'fraldas' as const, label: 'Fraldas' },
            { value: 'svd' as const, label: 'SVD' },
          ]}
          onSelect={(value) => apply((prev) => selectEliminationVia(prev, value))}
        />
      </Row>
      <OptionGroup label="Evacuações">
        <OptionButton label="Preservadas" active={e.evacuacoes === 'preservadas'} onClick={() => apply((prev) => selectEvacuations(prev, 'preservadas'))} onClear={() => apply(clearEvacuations)} />
        <OptionButton label="Diarreia" active={e.evacuacoes === 'diarreia'} onClick={() => apply((prev) => selectEvacuations(prev, 'diarreia'))} onClear={() => apply(clearEvacuations)} />
        <OptionButton label="Constipação" active={e.evacuacoes === 'constipacao'} onClick={() => apply((prev) => selectEvacuations(prev, 'constipacao'))} onClear={() => apply(clearEvacuations)} />
        <MultiParamMenu
          label="Ausentes" question="Quantos dias sem evacuar?" active={e.evacuacoes === 'ausentes'} showConfirm={false} showClear={false}
          summary={e.evacuacoes === 'ausentes' ? (e.daysOrMore ? '7+ dias' : `${e.days ?? '?'} dia(s)`) : undefined}
          groups={[{
            title: 'Dias sem evacuar',
            options: [...rangeOptions(1, 14), { value: '7+', label: '7 ou mais' }],
            value: e.evacuacoes === 'ausentes' ? [e.daysOrMore ? '7+' : String(e.days ?? 3)] : [],
            required: true,
          }]}
          onConfirm={([days]) => apply((prev) => selectEvacuations(
            prev, 'ausentes', days[0] === '7+' ? 7 : Number(days[0]), days[0] === '7+',
          ))}
          onClear={() => apply(clearEvacuations)}
        />
      </OptionGroup>
      <Row label="Obs.">
        <span className="hint">{COMPLAINT_ORDER.length} queixas disponíveis; Nega é independente de dieta/eliminações.</span>
      </Row>
    </section>
  );
}
