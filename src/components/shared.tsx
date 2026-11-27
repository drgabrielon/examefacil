import type { Dispatch, SetStateAction } from 'react';
import type { ClinicalState } from '../clinical/serialize';
import { OptionButton, type MenuOption, type Tone } from './fields';

export type SetState = Dispatch<SetStateAction<ClinicalState>>;
export interface ColumnProps { state: ClinicalState; setState: SetState }

export const rangeOptions = (from: number, to: number): MenuOption[] =>
  Array.from({ length: to - from + 1 }, (_, index) => {
    const value = String(from + index);
    return { value, label: value };
  });

export const GRADE_OPTIONS: MenuOption[] = [1, 2, 3, 4].map((grade) => ({ value: String(grade), label: `${grade}/4+` }));

export const MV_LOCATIONS: MenuOption[] = [
  { value: 'bilateralmente', label: 'Bilateralmente' },
  { value: 'direita', label: 'À direita' },
  { value: 'esquerda', label: 'À esquerda' },
  { value: 'bases', label: 'Em bases' },
];

export const ADVENT_LOCATIONS: MenuOption[] = MV_LOCATIONS.filter((option) => option.value !== 'bases');

export const REGIONS: MenuOption[] = [
  { value: 'quadranteSuperiorDireito', label: 'QSD' },
  { value: 'quadranteSuperiorEsquerdo', label: 'QSE' },
  { value: 'quadranteInferiorDireito', label: 'QID' },
  { value: 'quadranteInferiorEsquerdo', label: 'QIE' },
  { value: 'epigastrio', label: 'Epigástrio' },
  { value: 'mesogastrio', label: 'Mesogástrio' },
  { value: 'hipogastrio', label: 'Hipogástrio' },
];

export const REGION_TITLES: Record<string, string> = {
  quadranteSuperiorDireito: 'Quadrante superior direito',
  quadranteSuperiorEsquerdo: 'Quadrante superior esquerdo',
  quadranteInferiorDireito: 'Quadrante inferior direito',
  quadranteInferiorEsquerdo: 'Quadrante inferior esquerdo',
  epigastrio: 'Epigástrio', mesogastrio: 'Mesogástrio', hipogastrio: 'Hipogástrio',
};

export function Single<T extends string>({
  value, options, onSelect,
}: {
  value: T | null;
  options: Array<{ value: T; label: string; tone?: Tone }>;
  onSelect: (value: T) => void;
}) {
  return (
    <>
      {options.map((option) => (
        <OptionButton
          key={option.value}
          label={option.label}
          active={value === option.value}
          tone={option.tone ?? (['bom', 'acordado', 'lucidoEOrientado', 'interagindoBem', 'eupneico', 'estavel', 'normotenso'].includes(option.value) ? 'normal' : 'altered')}
          onClick={() => onSelect(option.value)}
        />
      ))}
    </>
  );
}

export const toggle = <T,>(current: T | null, value: T): T | null => current === value ? null : value;
