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

/**
 * Grupo de escolha única. `normal` lista os valores que representam achado normal (verde);
 * os demais valores do grupo são alterados (laranja). Sem `normal`, o grupo é neutro
 * (ex.: sexo, via de alimentação), sem conotação clínica.
 */
export function Single<T extends string>({
  value, options, onSelect, normal,
}: {
  value: T | null;
  options: Array<{ value: T; label: string; tone?: Tone; hint?: string }>;
  onSelect: (value: T) => void;
  normal?: readonly T[];
}) {
  const toneOf = (option: { value: T; tone?: Tone }): Tone => {
    if (option.tone) return option.tone;
    if (!normal) return 'neutral';
    return normal.includes(option.value) ? 'normal' : 'altered';
  };
  return (
    <>
      {options.map((option) => (
        <OptionButton
          key={option.value}
          label={option.label}
          hint={option.hint}
          active={value === option.value}
          tone={toneOf(option)}
          onClick={() => onSelect(option.value)}
        />
      ))}
    </>
  );
}

const SHORT_REGION: Record<string, string> = {
  quadranteSuperiorDireito: 'QSD', quadranteSuperiorEsquerdo: 'QSE',
  quadranteInferiorDireito: 'QID', quadranteInferiorEsquerdo: 'QIE',
  epigastrio: 'epig.', mesogastrio: 'mesog.', hipogastrio: 'hipog.',
};
export const shortRegions = (regions: string[]) => regions.map((r) => SHORT_REGION[r] ?? r).join(', ');

export const toggle =<T,>(current: T | null, value: T): T | null => current === value ? null : value;
