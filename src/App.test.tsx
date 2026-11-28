import { beforeAll, describe, expect, test } from 'vitest';
import { fireEvent, render } from '@testing-library/react';
import App from './App';

beforeAll(() => {
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText: async () => undefined },
  });
});

const editorText = () => document.querySelector('.editor-content')?.textContent ?? '';

function button(label: string, root: ParentNode = document): HTMLButtonElement {
  const found = [...root.querySelectorAll('button')].find((element) => element.textContent?.trim() === label);
  if (!found) throw new Error(`Botão não encontrado: ${label}`);
  return found as HTMLButtonElement;
}

function click(label: string, root: ParentNode = document) {
  fireEvent.click(button(label, root));
}

describe('interação da aplicação', () => {
  test('T01 — ao abrir, nada está selecionado e o editor está vazio', () => {
    render(<App />);
    expect(editorText()).toBe('');
    expect(document.querySelectorAll('.opt.is-active.tone-normal')).toHaveLength(0);
    expect(button('COPIAR').disabled).toBe(true);
  });

  test('T31 — Exame normal preenche o físico e preserva perfil e queixas', () => {
    render(<App />);
    click('Mulher');
    click('Nega queixas no momento');
    click('Exame normal');
    const text = editorText();
    expect(text).toContain('ACORDADA,');
    expect(text).toContain('NEGA QUEIXAS NO MOMENTO.');
    expect(text).toContain('ABDOME: PLANO, FLÁCIDO, PERISTÁLTICO');
  });

  test('T07 — menu abre no clique, confirma parâmetro e fecha', () => {
    render(<App />);
    click('Hipocorado');
    expect(document.querySelector('.popover-title')?.textContent).toBe('Hipocorado');
    click('2/4+');
    expect(document.querySelector('.popover')).toBeNull();
    expect(editorText()).toContain('HIPOCORADO 2/4+');
  });

  test('T37 — Escape fecha o menu sem aplicar o parâmetro', () => {
    render(<App />);
    click('Hipocorado');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(document.querySelector('.popover')).toBeNull();
    expect(editorText()).not.toContain('HIPOCORADO');
  });

  test('T27 — marcador pendente bloqueia cópia e exibe contador', () => {
    render(<App />);
    click('Exame normal');
    const cards = document.querySelectorAll('.card');
    click('Descrever', cards[2]);
    expect(document.querySelectorAll('.marker')).toHaveLength(1);
    expect(document.querySelector('.editor-status')?.textContent).toContain('Pendências: 1');
    expect(button('COPIAR').disabled).toBe(true);
  });

  test('T40 — nenhuma seleção clínica é persistida automaticamente', () => {
    render(<App />);
    click('Exame normal');
    click('Homem');
    const store = typeof localStorage === 'undefined' ? null : localStorage;
    const stored = store ? Object.keys(store).map((key) => store.getItem(key) ?? '') : [];
    expect(stored.some((value) => /EXAME|HIPOCORADO|PACIENTE/.test(value))).toBe(false);
  });

  test('UX — achados normais usam o tom normal e o padrão respiratório mostra seleção', () => {
    render(<App />);
    click('Exame normal');
    const rhythm = button('Regular', document.querySelectorAll('.card')[1]);
    expect(rhythm.classList.contains('tone-normal')).toBe(true);
    for (const label of ['Normofonéticas', '2 tempos', 'Acianótico', 'Afebril', 'Plano', 'Timpânico', 'Palpáveis', 'Eupneico']) {
      const element = button(label);
      expect(element.getAttribute('aria-pressed'), label).toBe('true');
      expect(element.classList.contains('tone-normal'), label).toBe(true);
    }
    expect(document.querySelectorAll('.opt.is-active.tone-altered')).toHaveLength(0);
  });

  test('UX — novo clique em opção ativa com desmarcação a desmarca', () => {
    render(<App />);
    click('Ar ambiente');
    expect(button('Ar ambiente').getAttribute('aria-pressed')).toBe('true');
    click('Ar ambiente');
    expect(button('Ar ambiente').getAttribute('aria-pressed')).toBe('false');
  });

  test('UX — Esc cancela o diálogo de limpeza sem apagar', () => {
    render(<App />);
    click('Exame normal');
    click('Limpar', document.querySelector('.header') as ParentNode);
    expect(document.querySelector('.dialog')).not.toBeNull();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(document.querySelector('.dialog')).toBeNull();
    expect(editorText()).toContain('ABDOME');
  });

  test('T33 — Limpar reinicia o exame com confirmação', () => {
    render(<App />);
    click('Exame normal');
    const header = document.querySelector('.header') as ParentNode;
    click('Limpar', header);
    click('Limpar', document.querySelector('.dialog') as ParentNode);
    expect(editorText()).toBe('');
  });
});
