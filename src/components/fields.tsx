import { useEffect, useRef, useState, type ReactNode } from 'react';

export type Tone = 'neutral' | 'normal' | 'altered' | 'warning' | 'danger';

export interface OptionButtonProps {
  label: string;
  active?: boolean;
  tone?: Tone;
  summary?: string;
  onClick: () => void;
  onClear?: () => void;
  title?: string;
  disabled?: boolean;
  className?: string;
  /** Quando ativo e com onClear, um novo clique desmarca (padrão). Menus usam false: o clique reabre o menu. */
  clickClears?: boolean;
  /** Descrição por extenso de siglas (ex.: CN → Cateter nasal). */
  hint?: string;
}

export function OptionButton({
  label, active = false, tone = 'neutral', summary, onClick, title, disabled, className = '',
  onClear, clickClears = true, hint,
}: OptionButtonProps) {
  const clearsOnClick = active && clickClears && onClear !== undefined;
  const base = hint ? `${label} — ${hint}` : label;
  const tooltip = title ?? (active
    ? `${base}${clickClears ? ' (clique novamente para desmarcar)' : ' (clique para alterar)'}`
    : base);
  return (
    <button
      type="button"
      className={`opt ${active ? `is-active tone-${tone}` : ''} ${className}`.trim()}
      aria-pressed={active}
      aria-label={summary ? `${label}: ${summary}` : label}
      title={tooltip}
      onClick={clearsOnClick ? onClear : onClick}
      onContextMenu={(event) => {
        event.preventDefault();
        if (active || onClear) (onClear ?? onClick)();
      }}
      disabled={disabled}
    >
      <span>{label}</span>
      {summary && <small>{summary}</small>}
    </button>
  );
}

export function OptionGroup({ label, children, compact = false }: { label: string; children: ReactNode; compact?: boolean }) {
  return (
    <fieldset className={`group ${compact ? 'group-compact' : ''}`}>
      <legend>{label}</legend>
      <div className="group-options">{children}</div>
    </fieldset>
  );
}

export interface MenuOption { value: string; label: string }

const EMPTY_SELECTION: string[] = [];

export interface ParamMenuProps {
  label: string;
  question?: string;
  active: boolean;
  tone?: Tone;
  summary?: string;
  options: MenuOption[];
  initial?: string[];
  multiple?: boolean;
  required?: boolean;
  onConfirm: (values: string[]) => void;
  onClear?: () => void;
  disabled?: boolean;
  hint?: string;
}

/** Botão que abre, no mesmo clique, um menu ancorado para parâmetros. */
export function ParamMenu({
  label, question, active, tone = 'neutral', summary, options, initial = EMPTY_SELECTION, multiple = false,
  required = true, onConfirm, onClear, disabled, hint,
}: ParamMenuProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<string[]>(initial);
  const [pos, setPos] = useState({ left: 0, top: 0 });
  const wrapper = useRef<HTMLSpanElement>(null);
  const firstOption = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    setDraft(initial);
    const rect = wrapper.current?.getBoundingClientRect();
    if (rect) {
      setPos({
        left: Math.max(4, Math.min(rect.left, window.innerWidth - 270)),
        top: Math.max(4, Math.min(rect.bottom + 2, window.innerHeight - 230)),
      });
    }
    firstOption.current?.focus();
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapper.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const toggleValue = (value: string) => {
    if (!multiple) {
      setDraft([value]);
      onConfirm([value]);
      setOpen(false);
      return;
    }
    setDraft((current) => current.includes(value) ? current.filter((v) => v !== value) : [...current, value]);
  };

  const confirm = () => {
    if (required && draft.length === 0) return;
    onConfirm(draft);
    setOpen(false);
  };

  return (
    <span className="param-wrap" ref={wrapper}>
      <OptionButton
        label={label}
        active={active}
        tone={tone}
        summary={summary}
        onClick={() => setOpen((value) => !value)}
        onClear={onClear ? () => { onClear(); setOpen(false); } : undefined}
        clickClears={false}
        hint={hint}
        disabled={disabled}
      />
      {open && (
        <span className="popover" style={{ left: pos.left, top: pos.top }} role="dialog" aria-label={`Parâmetros de ${label}`}>
          <span className="popover-title">{question ?? label}</span>
          <span className="popover-options" role={multiple ? 'group' : 'radiogroup'}>
            {options.map((option, index) => {
              const checked = draft.includes(option.value);
              return (
                <button
                  key={option.value}
                  type="button"
                  ref={index === 0 ? firstOption : undefined}
                  className={`opt popover-opt ${checked ? 'is-active tone-neutral' : ''}`}
                  role={multiple ? 'checkbox' : 'radio'}
                  aria-checked={checked}
                  onClick={() => toggleValue(option.value)}
                  onContextMenu={(event) => {
                    event.preventDefault();
                    if (checked && onClear) { onClear(); setOpen(false); }
                  }}
                >
                  {option.label}
                </button>
              );
            })}
          </span>
          <span className="popover-actions">
            {multiple && <button type="button" onClick={confirm} disabled={required && draft.length === 0}>Confirmar</button>}
            <button type="button" onClick={() => setOpen(false)}>Cancelar</button>
            {onClear && active && <button type="button" className="danger-link" onClick={() => { onClear(); setOpen(false); }}>Desmarcar</button>}
          </span>
        </span>
      )}
    </span>
  );
}

export function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="row">
      <span className="row-label">{label}</span>
      <span className="row-options">{children}</span>
    </div>
  );
}

export interface DraftGroup {
  title: string;
  options: MenuOption[];
  value: string[];
  multiple?: boolean;
  required?: boolean;
}

/** Menu com dois ou mais parâmetros (ex.: intensidade + localização), confirmado em conjunto. */
export function MultiParamMenu({
  label, question, active, tone = 'neutral', summary, groups, onConfirm, onClear, disabled, showConfirm, showClear, hint,
}: {
  label: string;
  question?: string;
  active: boolean;
  tone?: Tone;
  summary?: string;
  groups: DraftGroup[];
  onConfirm: (values: string[][]) => void;
  onClear?: () => void;
  disabled?: boolean;
  showConfirm?: boolean;
  showClear?: boolean;
  hint?: string;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<string[][]>(groups.map((group) => group.value));
  const [pos, setPos] = useState({ left: 0, top: 0 });
  const wrapper = useRef<HTMLSpanElement>(null);
  const firstOption = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    setDraft(groups.map((group) => group.value));
    const rect = wrapper.current?.getBoundingClientRect();
    if (rect) {
      setPos({
        left: Math.max(4, Math.min(rect.left, window.innerWidth - 270)),
        top: Math.max(4, Math.min(rect.bottom + 2, window.innerHeight - 240)),
      });
    }
    firstOption.current?.focus();
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapper.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const valid = draft.every((values, index) => !groups[index].required || values.length > 0);
  const confirmVisible = showConfirm !== false;
  const clearVisible = showClear !== false;

  return (
    <span className="param-wrap" ref={wrapper}>
      <OptionButton label={label} active={active} tone={tone} summary={summary} onClick={() => setOpen((v) => !v)} onClear={onClear ? () => { onClear(); setOpen(false); } : undefined} clickClears={false} hint={hint} disabled={disabled} />
      {open && (
        <span className="popover" style={{ left: pos.left, top: pos.top }} role="dialog" aria-label={`Parâmetros de ${label}`}>
          <span className="popover-title">{question ?? label}</span>
          {groups.map((group, gi) => (
            <span className="popover-group" key={group.title}>
              <span className="popover-group-title">{group.title}</span>
              <span className="popover-options" role={group.multiple ? 'group' : 'radiogroup'}>
                {group.options.map((option, oi) => {
                  const checked = draft[gi].includes(option.value);
                  return (
                    <button
                      key={option.value}
                      type="button"
                      ref={gi === 0 && oi === 0 ? firstOption : undefined}
                      className={`opt popover-opt ${checked ? 'is-active tone-neutral' : ''}`}
                      role={group.multiple ? 'checkbox' : 'radio'}
                      aria-checked={checked}
                      onContextMenu={(event) => {
                        event.preventDefault();
                        if (checked && onClear) { onClear(); setOpen(false); }
                      }}
                      onClick={() => {
                        const nextDraft = draft.map((values, i) => {
                          if (i !== gi) return values;
                          if (!group.multiple) return [option.value];
                          return values.includes(option.value) ? values.filter((v) => v !== option.value) : [...values, option.value];
                        });
                        setDraft(nextDraft);
                        if (!confirmVisible && !group.multiple) { onConfirm(nextDraft); setOpen(false); }
                      }}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </span>
            </span>
          ))}
          <span className="popover-actions">
            {confirmVisible && <button type="button" onClick={() => { onConfirm(draft); setOpen(false); }} disabled={!valid}>Confirmar</button>}
            <button type="button" onClick={() => setOpen(false)}>Cancelar</button>
            {clearVisible && onClear && active && <button type="button" className="danger-link" onClick={() => { onClear(); setOpen(false); }}>Desmarcar</button>}
          </span>
        </span>
      )}
    </span>
  );
}
