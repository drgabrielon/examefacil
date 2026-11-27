# Plano de execução — ExameFácil (derivado de EXAME.md, seção 10)

Decisões confirmadas pelo usuário:
- Editor rico completo (marcadores em negrito/realce, sanitização, preservação de cursor, merge).
- Layout sem scroll de página nas resoluções-alvo; medir e documentar limites.
- TQT: 1–10 L/min; evacuações ausentes: 1–14 dias e "7 ou mais dias". Máscara com reservatório: 1–15 L/min.
- Nega queixas independente de dieta/diurese/evacuações.
- Conflito de edição: diálogo explícito "Manter edição" / "Aplicar nova seleção".
- Modelos genéricos: UI mínima no cabeçalho.
- Deploy: prepares only; usuário publica no painel/CLI autenticada. Sem credenciais no projeto.

## Fases (TDD: teste falhando → código mínimo → verde → refactor)

- [ ] F0 Scaffolding: package.json, tsconfig, vite/vitest, index.html, README inicial
- [x] F1 Tipos + catálogo + estado inicial + preset Exame Normal
- [x] F2 Serializador puro com fragmentos e golden tests (5.1 e 5.2) — 37 testes verdes
- [x] F3 Regras de seleção (exclusividades, menus, validação de parâmetros)
- [x] F4 Componentes compactos: OptionButton, OptionGroup, ParamMenu, editor, ações globais
- [x] F5 Integração: 6 módulos, temas, layout, preferências/modelos, marcadores, merge
- [x] F6 Testes de interação (7 testes RTL) e responsividade medida em navegador real
- [x] F7 Typecheck, testes, build; documentar limitações no README
