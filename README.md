# ExameFácil

Gerador local de descrições padronizadas de exame físico e queixas, em português do Brasil. SPA estática, sem backend, sem IA e sem envio de dados clínicos pela rede.

A fonte de verdade funcional é `EXAME.md`. Este README registra as decisões de implementação e as instruções de execução/publicação.

## Como rodar

Requisitos: Node 20+ e npm.

```bash
npm install
npm run dev        # http://localhost:5173
npm run test       # 68 testes (vitest)
npm run typecheck  # checagem estrita de tipos
npm run build      # gera dist/
npm run preview    # serve dist/ localmente
```

No Windows, se `npm` for bloqueado pela política de execução do PowerShell, use `npm.cmd`.

## Arquitetura

| Camada | Arquivo | Responsabilidade |
|---|---|---|
| Tipos e estado | `src/clinical/serialize.ts` | `ClinicalState`, catálogo, estado inicial, preset de exame normal |
| Serializador | `src/clinical/serialize.ts` | Função pura `generateDocument(state)` → blocos com fragmentos e IDs estáveis + texto simples |
| Regras de seleção | `src/clinical/selection.ts` | Exclusividades e limpeza de parâmetros obsoletos |
| Editor | `src/editor/model.ts`, `src/editor/RichEditor.tsx` | Segmentos editáveis, marcadores pendentes, reconciliação de edições |
| Interface | `src/components/*`, `src/App.tsx` | Colunas compactas, menus suspensos, ações globais |

O texto é sempre derivado do estado por uma função pura. O editor mantém edições manuais por ID de fragmento (`src/editor/model.ts`) e só sinaliza conflito quando a seleção altera exatamente o trecho editado.

## Decisões de implementação

Registro das decisões tomadas durante a implementação, conforme solicitação do `EXAME.md`:

1. **Ordem das queixas.** A tabela da seção 4.8 lista Dispneia antes de Tosse produtiva, mas o golden test aprovado da seção 5.2 exige `TOSSE PRODUTIVA, DISPNEIA E NÁUSEAS`. Adotou-se a ordem do golden test (prioridade: texto aprovado), com os ruídos respiratórios antes de Dispneia.
2. **Intervalos ajustados (decisão do usuário).** Traqueostomia: ar ambiente ou **1–10 L/min**. Evacuações ausentes: **1–14 dias** ou **7 ou mais dias**. Máscara com reservatório permanece **1–15 L/min** (foi solicitada explicitamente no documento).
3. **Nega queixas independente** de dieta, diurese e evacuações (seção 4.8 / decisão 9.8). Queixa positiva ou "Descrever outras queixas" desmarca Nega; alterações objetivas não.
4. **Conflito de edição.** Diálogo explícito com "Manter edição" / "Aplicar nova seleção". Fragmento editado cuja seleção não mudou é preservado sem aviso. Fragmentos editados que desapareceram da seleção são mantidos como órfãos, para não perder conteúdo.
5. **Editor rico.** `contenteditable` com `<span data-seg>` por fragmento, marcadores em negrito com realce amarelo, colagem como texto simples e sanitização por escape HTML. Não há HTML vindo do usuário injetado no DOM.
6. **Persistência.** Apenas `examfacil.preferences.v1` (tema/densidade) e `examfacil.models.v1` (modelos genéricos estruturados, sem campos `describe` nem texto livre). Nenhum exame, queixa, descrição ou dado identificador é salvo automaticamente. Recarregar a página começa em branco.
7. **Modelos.** UI mínima no cabeçalho: salvar (com nome), carregar e excluir. Nomes são limitados a 40 caracteres e a interface avisa que não devem conter identificadores.
8. **Prefixo PACIENTE.** Emitido somente quando existe achado físico do estado geral ou quando Idoso(a) foi selecionado. Com apenas queixas/dieta/eliminações, não é inventado cabeçalho de estado geral.
9. **Fallback de sexo vazio.** Masculino, conforme decisão provisória documentada; nenhum campo de identificação é solicitado.
10. **Marcadores.** IDs estáveis: `desc.abd.mass`, `desc.mmii`, `desc.complaints`. Um marcador é considerado pendente enquanto o texto estiver vazio ou contiver `DESCREVA` (inclusive edição parcial). Copiar fica bloqueado enquanto houver pendência, conflito ou parâmetro obrigatório incompleto.
11. **Cores de estado.** Verde = achado normal, laranja = achado alterado, cinza-azulado = escolha neutra (sexo, vias, modo de palpação), amarelo = trecho DESCREVA. Cada grupo declara quais valores são normais (`normal={[...]}` em `Single`). Texto branco sobre as cores sólidas tem contraste ≥ 6:1 nos dois temas.
12. **Desmarcar.** Clicar de novo numa opção ativa a desmarca. Opções com menu reabrem o menu, que tem "Desmarcar". O clique direito continua funcionando como atalho.
13. **Atalhos e avisos.** Ctrl+Enter (⌘+Enter no Mac) copia. O navegador avisa antes de fechar/recarregar com exame em andamento, já que nada é salvo automaticamente.

## Verificação realizada

- `npm run test`: **68 testes aprovados** em 5 arquivos (golden tests literais das seções 5.1 e 5.2, regras de geração T01–T34, regras de seleção, modelo do editor e interação da interface).
- `npm run typecheck`: sem erros (TypeScript estrito).
- `npm run build`: build de produção sem erros; saída em `dist/` (~85 kB gzip de JS, ~2 kB gzip de CSS).
- **Navegador real (Brave, via ferramenta de navegação):** o exemplo normal completo foi reproduzido por cliques na interface com **igualdade literal** ao golden test da seção 5.1; menu de parâmetros abriu no clique e aplicou `HIPOCORADO 2/4+`; marcador pendente bloqueou Copiar e exibiu contador; tema/preferências e lista de modelos foram as únicas chaves gravadas em `localStorage`; nenhum erro de console.
- **Layout medido (revisão de usabilidade, 2026-11-28):** em 1366×768 nenhuma coluna transborda e a página não rola; o editor ocupa 20% da altura e rola por dentro quando o texto é longo. Cada coluna tem `overflow-y: auto`, então nenhuma opção fica escondida atrás do editor mesmo em telas menores ou na densidade confortável. Abaixo de 1200 px de largura a página rola e o editor fica fixo na parte de baixo (verificado em 1024×768).
- **Não verificado:** deploy na Vercel (sem acesso/autorização); o deploy precisa ser feito e confirmado pelo usuário.

## Publicação na Vercel

O projeto é uma SPA Vite estática e não exige variáveis de ambiente.

1. Envie o repositório para um provedor Git (GitHub/GitLab/Bitbucket).
2. No painel da Vercel: **Add New → Project** → importe o repositório.
3. Confirme: Framework Preset **Vite**, Build Command `npm run build`, Output Directory `dist`.
4. Clique em **Deploy**. Para atualizações futuras, basta fazer push; para publicação manual, use `vercel --prod` com a CLI autenticada por você.

Não há credenciais, tokens ou segredos neste repositório. Não faça upload de dados clínicos reais para testes.
