# EXAMEFÁCIL — Especificação integral para implementação no OpenCode

**Documento de requisitos e prompt de execução** · Idioma: português do Brasil (pt-BR)

> OpenCode: utilize este arquivo como fonte de verdade do projeto. Implemente o aplicativo funcional completo, não apenas um mockup. As decisões mais recentes aqui registradas substituem os protótipos anteriores. Não acrescente achados, módulos ou regras clínicas por iniciativa própria. Resolva os detalhes técnicos conforme as recomendações e registre as decisões de implementação no README. Execute build e testes antes de considerar o trabalho pronto.

## 1. Objetivo e escopo

Criar um site simples, rápido e gratuito para médicos elaborarem descrições padronizadas de exame físico e queixas de pacientes adultos e idosos. O médico seleciona achados em botões; o aplicativo compõe automaticamente um texto médico em CAPS LOCK, livremente editável e copiável para o prontuário.

- Nome de trabalho: **ExameFácil** (não é marca definitiva).
- Público: médicos; uso prioritário em navegador desktop, especialmente durante atendimento e evolução de enfermaria.
- Hospedagem pretendida: Vercel, com projeto estático compatível com o plano gratuito quando elegível. Não é necessário backend, banco de dados, login, API de IA ou infraestrutura de servidor.
- Geração determinística, por regras locais, sem IA. Não inferir normalidade ou achados de campos não selecionados, salvo regras explícitas deste documento.
- Escopo fechado: Estado geral, ACV, AR, ABD, MMII e Queixas/informações complementares. Não criar módulos adicionais de neurologia, membros superiores, pele geral, dispositivos/acessos gerais, pediatria ou neonatologia. As opções específicas de pele dos MMII, suporte respiratório, dieta e diurese permanecem no escopo.
- O sistema é uma ferramenta de documentação, não de diagnóstico ou prescrição. Os achados devem ser conferidos pelo médico.

## 2. Implementação técnica e entregáveis

### 2.1 Arquitetura recomendada (decisão técnica delegada)

- React + TypeScript + Vite, CSS moderno (CSS Grid/Flexbox e variáveis de tema). Uma SPA estática é suficiente. Se já existir repositório com stack equivalente, preserve-o desde que todos os requisitos sejam satisfeitos.
- Use versões estáveis compatíveis entre si, gerenciador npm e lockfile. Evite dependências grandes desnecessárias. Um editor rich text leve ou `contenteditable` bem controlado é aceitável.
- Separe o estado clínico tipado, catálogo de opções, validação, serializador de texto, editor e componentes visuais. O texto deve ser uma função pura do estado, independentemente da interface. Mantenha identificadores internos estáveis por campo e por fragmento de texto.
- Não utilize serviços de terceiros para geração, fontes remotas, rastreamento ou análise comportamental. Use fontes de sistema. Não inclua dados clínicos em query strings, logs, telemetria, histórico de navegação, URLs ou relatórios de erros.
- Persistir **somente** preferências de interface (tema, densidade) e modelos genéricos explicitamente salvos pelo usuário em `localStorage`. Nunca salvar automaticamente exame atual, queixas, texto editado, descrições livres de pacientes ou dados identificadores. Recarregar a página inicia novo exame em branco. Modelos devem ser genéricos, sem texto clínico livre ou identificadores; não implementar exportação/importação por padrão.
- Não solicitar nome, CPF, prontuário, data de nascimento ou outras identificações. Nenhuma requisição de rede contendo seleções ou texto do paciente. O site estático pode ser servido pela infraestrutura da Vercel, mas processamento clínico é local.

### 2.2 Entregáveis

1. Aplicativo completo e funcional, não somente HTML ilustrativo.
2. Código-fonte organizado, documentação no `README.md`, instruções de desenvolvimento e deploy.
3. Testes unitários do gerador e das regras de seleção; testes de interação e responsividade (preferencialmente Playwright ou equivalente).
4. Build de produção sem erros, checagem de tipos e testes executados.
5. Projeto pronto para importar na Vercel. Para Vite: comando de build `npm run build`, diretório de saída `dist`, configuração SPA somente se houver rotas que necessitem fallback. Não exigir variáveis de ambiente para o funcionamento. Não alegar deploy realizado sem acesso e confirmação do usuário.

Comandos sugeridos: `npm install`, `npm run dev`, `npm run test`, `npm run build`, `npm run preview`. Defina os scripts necessários no package.json. Informe no README como importar o repositório na Vercel e publicar pelo painel ou CLI autenticada. Não fazer upload de dados clínicos de teste reais.

## 3. Interface desktop — uma única tela

### 3.1 Layout visual

A preferência é uma estação de trabalho médica moderna, limpa e extremamente compacta. **Todas as opções principais visíveis na mesma página, sem abas, acordeões, navegação lateral ou scroll de página nas resoluções desktop suportadas.** Os parâmetros complementares só aparecem em menus suspensos quando acionados.

Proposta visual a implementar (larguras ajustáveis; a organização clínica é obrigatória): quatro colunas, com editor de largura total na parte inferior.

```text
┌──────────────────────────────────────────────────────────────────────────┐
│ ExameFácil       Gerador de exame físico       Exame normal | Limpar | ☾ │
├─────────────────┬────────────────┬────────────────────┬──────────────────┤
│ ESTADO GERAL    │ ACV            │ ABD                │ QUEIXAS          │
│ Perfil          │ Ritmo          │ Formato            │ Gerais           │
│ Estado geral    │ Bulhas         │ Consistência       │ Respiratórias    │
│ Vigília         │ Tempos         │ Peristalse         │ Gastrointestinais│
│ Consciência     │ Sopros         │ Palpação           │ Outras queixas   │
│ Interação       │                │ Percussão          │ Aceitação dieta  │
│ Padrão resp.    │ AR             │ Massas/viscero.    │ Via alimentação  │
│ Suporte O2      │ MV             │ Irritação perit.   │ Diurese          │
│ Coloração       │ Ruídos advent. │ MMII               │ Via diurese      │
│ Hidratação      │                │ Edema              │ Queixas urinárias│
│ Cianose         │                │ Perfusão / Pulsos  │ Evacuações       │
│ Icterícia       │                │ Panturrilhas/Temp. │                  │
│ Temperatura     │                │ TVP / Pele         │                  │
│ Hemodinâmica/PA │                │ Descrever          │                  │
├─────────────────┴────────────────┴────────────────────┴──────────────────┤
│ TEXTO GERADO — editável                          Pendências | COPIAR    │
│ Primeiro parágrafo corrido: estado geral + queixas + dieta + eliminações │
│                                                                          │
│ ACV: ...                                                                 │
│ AR: ...                                                                  │
│ ABD: ...                                                                 │
│ MMII: ...                                                                │
└──────────────────────────────────────────────────────────────────────────┘
```

- Ordem dos sistemas: ACV → AR → ABD → MMII. Hemodinâmica e PA podem ficar no cartão de estado geral, pois pertencem a esse bloco no texto. Queixas ficam na quarta coluna por conveniência visual, mas no primeiro parágrafo do texto.
- Distribuir grupos e larguras de forma adaptativa para evitar uma coluna muito longa e outra vazia; usar linhas horizontais com rótulo ao lado das opções quando couber. A divisão de quatro colunas acima é sugestão visual, não exigência de proporções rígidas.
- Cabeçalho compacto (~40–48 px), margens de 8–12 px, espaçamento entre opções ~4 px, tipografia preferencial 11–13 px para opções e 12–14 px para editor. Não sacrificar legibilidade ou acessibilidade apenas para caber. Botões de seleção compactos, não cartões gigantes por campo.
- Editor sempre disponível, área inferior fixa no grid de viewport, não um rodapé flutuando sobre os controles. Se o texto ultrapassar a altura, permitir scroll **interno do editor**, nunca cortar conteúdo. Menus longos podem ter scroll interno. No modo de palpação separada, acomodar as duas linhas sem deslocar o editor.
- Priorizar testes em 1920×1080, 1600×900 e 1366×768 de tela, considerando a área útil real do navegador (ex.: 1366×650/700 CSS px após barras). Testar também 1920×950 e 1600×800 de viewport. No desktop de referência, `document` não deve ter overflow vertical/horizontal. Se for tecnicamente impossível em viewport muito baixo, zoom ampliado ou tela móvel, usar fallback acessível com rolagem, em vez de esconder opções ou reduzir fonte a ponto ilegível. Documentar limites comprovados e não alegar sucesso sem teste.
- Sem imagens decorativas, rodapé, animações demoradas, banners ou outras distrações.
- Alternar tema claro/escuro; salvar preferência localmente. Proposta de paleta: fundo claro cinza muito claro, cartões brancos, textos grafite; fundo escuro azul-cinza, cartões escuros. Cinza para não selecionado, verde-petróleo (#327B80) para selecionado normal, laranja discreto (#A45E32) para selecionado alterado, amarelo para pendência, vermelho discreto para Limpar. Não depender apenas de cor: usar estado visual, foco e `aria-pressed` ou equivalentes.
- Densidade compacta por padrão; níveis ultracompacto e confortável são sugestões, não exigência de três modos. Se implementados, persistir preferência e deixar claro que modo confortável pode exigir scroll em telas pequenas.

### 3.2 Menus suspensos e controles

- Campos mutuamente exclusivos: selecionar um desmarca o anterior; clicar novamente numa opção simples permite desmarcá-la. Multisseleção somente nos casos explicitados.
- Quando clicar em opção com parâmetro, abrir o menu imediatamente no mesmo clique, ancorado ao botão, sem criar uma nova caixa abaixo do formulário. Posicionar acima/lateralmente se necessário para evitar corte. Fechar após escolha de parâmetro único. Para múltiplos parâmetros (ruídos, edema, dor), confirmar ao concluir.
- Indicar parâmetros selecionados no próprio botão ou resumo compacto (ex.: `CN · 3 L/min`, `Hipocorado · 2/4+`). Reabrir para editar; oferecer Desmarcar/Cancelar. Cancelar sem confirmação mantém o valor anterior. Limpar parâmetros obsoletos quando trocar/desmarcar opção.
- Usar teclado, foco visível, Escape fecha menu, clique externo fecha sem aplicar rascunho. Não bloquear acesso aos botões de texto. Não usar `window.alert` para cada seleção.
- Todas as opções iniciam desmarcadas (inclusive perfil e queixas). Nada é pré-selecionado automaticamente na abertura.

## 4. Estado clínico e regras de geração

### 4.1 Perfil do paciente

| Campo | Opções | Regra |
|---|---|---|
| Sexo para concordância | Homem, Mulher | Exclusivas; não imprimir HOMEM/MULHER no texto |
| Idoso(a) | botão independente | Pode coexistir com Homem ou Mulher; imprime IDOSO/IDOSA após PACIENTE |

Exemplos: Homem + Idoso → `PACIENTE IDOSO, ...`; Mulher + Idoso → `PACIENTE IDOSA, ...`; sem idoso → `PACIENTE ACORDADO...` ou `PACIENTE ACORDADA...`. A seleção isolada do sexo não gera achado clínico. Concordância aplica-se aos adjetivos do paciente, e não aos substantivos de sistemas (ABD: PLANO continua masculino; BULHAS NORMOFONÉTICAS continuam femininas). O padrão masculino quando sexo vazio foi provisório nos protótipos: adotar como fallback inicial documentado, com aviso discreto de perfil não definido se houver texto flexionado; não inventar sexo no prontuário. Exame normal não modifica sexo/idoso. Limpar desmarca ambos.

### 4.2 Estado geral — opções exatas e ordem

| Grupo | Opções | Saída/observação |
|---|---|---|
| Estado geral | Bom estado geral; Regular estado geral; Mau estado geral | `EM BOM ESTADO GERAL`, `EM REGULAR ESTADO GERAL`, `EM MAU ESTADO GERAL` |
| Vigília | Acordado; Sonolento; Dormindo | Acordado(a), sonolento(a); dormindo invariável |
| Consciência/orientação | Lúcido e orientado; Algo orientado; Algo desorientado; Desorientado; Torporoso | Manter literalmente ALGO, não trocar por PARCIALMENTE |
| Interação | Interagindo bem; Interagindo dentro de seus limites devido à doença de base; Sem interação; Sem interação devido à doença de base | Frases por extenso, invariáveis |
| Padrão respiratório | Eupneico; Taquipneico; Dispneico | Regras da seção 4.3 |
| Suporte respiratório | Ar ambiente; Cateter nasal (CN); Macronebulização (MacroNBZ); Máscara com reservatório; Traqueostomia (TQT) | Regras da seção 4.3 |
| Coloração | Corado; Hipocorado | Hipocorado abre graduação 1/4+, 2/4+, 3/4+, 4/4+ |
| Hidratação | Hidratado; Desidratado | Desidratado abre mesma graduação |
| Cianose | Acianótico; Cianótico | Sem graduação |
| Icterícia | Anictérico; Ictérico | Ictérico abre graduação 1/4+ a 4/4+ |
| Temperatura | Afebril; Febril | Invariáveis; sem valor numérico |
| Hemodinâmica | Estável hemodinamicamente; Instável hemodinamicamente | Imprimir no final do bloco de estado geral, antes da PA |
| Pressão arterial | Normotenso; Hipertenso; Hipotenso; Tendendo à hipertensão; Tendendo à hipotensão | Último achado do estado geral; flexionar os três primeiros, manter os dois últimos invariáveis |

Todos os grupos acima são de escolha única, exceto padrão respiratório e perfil. Vigília, consciência e interação são independentes. Não criar correções clínicas automáticas entre eles. Usar ordem **corado, hidratado, acianótico, anictérico**, seguida por temperatura, hemodinâmica e PA. Ex.: `HIPOCORADA 2/4+, DESIDRATADA 1/4+, ACIANÓTICA, ICTÉRICA 2/4+`. Não usar abreviações no texto quando há nomenclatura por extenso definida.

### 4.3 Padrão e suporte respiratório

- Eupneico é incompatível com Taquipneico e Dispneico. Taquipneico e Dispneico podem coexistir. Ordem fixa: `TAQUIPNEICO E DISPNEICO`, independentemente da ordem dos cliques. Flexão feminina.
- Não incluir checkbox “Sem esforço respiratório”. Quando Eupneico estiver selecionado, acrescentar automaticamente `, SEM SINAIS DE ESFORÇO RESPIRATÓRIO` após o padrão e o suporte. Ao desmarcar Eupneico ou selecionar outro padrão, remover a frase. Essa é regra explícita de documentação do usuário, não inferência médica universal; revisão do médico é necessária.
- Não incluir bradipneico, Venturi, VNI, VMI, CNAF ou máscara simples. Suporte é grupo de escolha única e independente do padrão. Sem seleção de suporte, não supor ar ambiente. Sem seleção de padrão, pode imprimir suporte isolado, sem inventar eupneia.
- Todos os fluxos são observações registradas, não prescrição. Menu de fluxo é obrigatório para oxigenoterapia e abre no clique inicial.

| Dispositivo | Menu imediato | Texto exato (exemplos) |
|---|---|---|
| Em ar ambiente | Nenhum | `EM AR AMBIENTE` |
| Cateter nasal | Inteiros 1–6 L/min | `EM OXIGENOTERAPIA POR CATETER NASAL A 2 L/MIN` |
| Macronebulização | Inteiros 5–15 L/min | `EM OXIGENOTERAPIA POR MACRONEBULIZAÇÃO A 8 L/MIN` |
| Máscara com reservatório | Inteiros 1–15 L/min (solicitado) | `EM OXIGENOTERAPIA POR MÁSCARA COM RESERVATÓRIO A 12 L/MIN` |
| Traqueostomia | Em ar ambiente ou inteiros 1–15 L/min (intervalo provisório) | `TRAQUEOSTOMIZADO, EM AR AMBIENTE` ou `TRAQUEOSTOMIZADO, EM OXIGENOTERAPIA POR TRAQUEOSTOMIA A 3 L/MIN` |

- Preservar intervalo 1–15 da máscara com reservatório mesmo em valores baixos, pois serve para registro. Protótipos sugeriram aviso não bloqueante abaixo de 10 L/min para conferir o valor; não alterar automaticamente o fluxo.
- Com TQT, flexionar TRAQUEOSTOMIZADA para Mulher e usar vírgula entre padrão e TQT. Para demais dispositivos, unir padrão e suporte por espaço. Ex.: `EUPNEICA EM AR AMBIENTE, SEM SINAIS DE ESFORÇO RESPIRATÓRIO`; `TAQUIPNEICA E DISPNEICA EM OXIGENOTERAPIA POR CATETER NASAL A 3 L/MIN`.
- Não gerar texto com fluxo indefinido, `undefined`, unidades duplicadas ou texto clínico inventado. Confirmação de menu somente com parâmetros válidos. Se seleção incompleta existir, sinalizar e impedir cópia até concluir ou cancelar.

### 4.4 ACV — aparelho cardiovascular

| Grupo | Opções | Saída |
|---|---|---|
| Ritmo cardíaco | Regular; Irregular | `RITMO CARDÍACO REGULAR/IRREGULAR` |
| Fonese | Normofonéticas; Hipofonéticas; Hiperfonéticas | `BULHAS NORMOFONÉTICAS` etc. |
| Tempos | 2 tempos; 3 tempos; 4 tempos | Acrescentar `EM 2 TEMPOS` etc. às bulhas |
| Sopros | Sem sopros; Com sopros | Literal, sem grau/foco |

Ordem: ritmo, bulhas/tempos agrupados, sopros. Não incluir FC, perfusão, pulsos, hemodinâmica ou PA no texto ACV. Hemodinâmica e PA pertencem exclusivamente ao final do estado geral. Se só fonese ou só tempos selecionados, gerar somente a parte conhecida (`BULHAS EM 2 TEMPOS`, por exemplo). Normal: `ACV: RITMO CARDÍACO REGULAR, BULHAS NORMOFONÉTICAS EM 2 TEMPOS, SEM SOPROS.`

### 4.5 AR — ausculta pulmonar

**Murmúrio vesicular:** escolha única.

- Presente → seleção direta, sem menu, imprime `MURMÚRIO VESICULAR UNIVERSALMENTE AUDÍVEL`.
- Diminuído → abre menu imediato: Bilateralmente, À direita, À esquerda, Em bases.
- Abolido → mesmo menu.
- Exemplos: `MURMÚRIO VESICULAR DIMINUÍDO EM BASES`, `MURMÚRIO VESICULAR ABOLIDO À ESQUERDA`.
- Não incluir localização para Presente; não preencher automaticamente o hemitórax contralateral. A opção de MV é exclusiva (a versão anterior de seleção independente por hemitórax foi substituída).

**Ruídos adventícios:** Sem ruídos adventícios (exclusivo com todos os demais), Roncos, Sibilos, Estertores. Os três ruídos podem coexistir, cada um com seus parâmetros independentes:

- Intensidade: Discretos, Moderados, Intensos.
- Localização: Bilateralmente, À direita, À esquerda. Em bases foi solicitado para MV diminuído/abolido, não para ruídos; manter as três localizações aprovadas para ruídos.
- Abrir menu imediato com intensidade e localização, ambos necessários, confirmar. Ordem de emissão: roncos, sibilos, estertores. Ex.: `RONCOS MODERADOS BILATERALMENTE, ESTERTORES DISCRETOS À DIREITA`.
- Sem ruídos adventícios limpa os ruídos e parâmetros. Selecionar um ruído limpa a ausência de ruídos.
- Não incluir expansibilidade, tosse ou secreções no AR. Tosse e secreção são queixas.
- Normal: `AR: MURMÚRIO VESICULAR UNIVERSALMENTE AUDÍVEL, SEM RUÍDOS ADVENTÍCIOS.`

### 4.6 ABD — exame abdominal

| Grupo | Opções |
|---|---|
| Formato | Plano; Globoso; Escavado; Distendido |
| Consistência | Flácido; Tenso |
| Peristalse | Peristáltico; Peristalse débil |
| Palpação | Superficial e profunda conjunta ou separada; Indolor/Doloroso em cada uma |
| Percussão | Timpânico; Hipertimpânico; Maciço |
| Massas e visceromegalias | Sem massas ou visceromegalias; Com massas e/ou visceromegalias (menu) |
| Irritação peritoneal | Sem sinais de irritação peritoneal; Com sinais de irritação peritoneal |

- Nunca colocar `ABDOME` após `ABD:`. Percussão é somente `TIMPÂNICO`, `HIPERTIMPÂNICO` ou `MACIÇO`, sem `À PERCUSSÃO`.
- Não incluir descompressão brusca, RHA/ruídos hidroaéreos, ascite, Murphy, Giordano, Rovsing, Blumberg ou eliminações fisiológicas neste cartão. Peristalse tem **somente** as duas opções listadas.
- Ordem de saída: formato, consistência, peristalse, palpação, percussão, massas/visceromegalias, irritação peritoneal.

**Palpação:** estado separado para superficial e profunda, interface alternável Conjunta/Separada.

- Conjunta aplica achado às duas; Separada permite indolor em uma e doloroso na outra. Trocar a visualização não apaga os achados. Se houver divergência e usuário voltar a Conjunta, não mascarar os registros; indicar a divergência e permitir substituição explícita.
- Indolor não abre menu. Doloroso abre imediatamente menu com intensidade (Discreta, Moderada, Intensa) e localização (multisseleção, pelo menos uma).
- Regiões: Quadrante superior direito, Quadrante superior esquerdo, Quadrante inferior direito, Quadrante inferior esquerdo, Epigástrio, Mesogástrio, Hipogástrio. Não incluir outras regiões não solicitadas. Nomes por extenso.
- Se ambas iguais (comparar tipo, intensidade e conjunto de regiões, sem depender da ordem de clique), fundir em `INDOLOR À PALPAÇÃO SUPERFICIAL E PROFUNDA` ou `DOLOROSO À PALPAÇÃO SUPERFICIAL E PROFUNDA, COM DOR MODERADA EM EPIGÁSTRIO E MESOGÁSTRIO`.
- Se diferentes: `INDOLOR À PALPAÇÃO SUPERFICIAL, DOLOROSO À PALPAÇÃO PROFUNDA, COM DOR MODERADA EM EPIGÁSTRIO E MESOGÁSTRIO`. Se apenas uma selecionada, descrever apenas aquela.

**Massas e visceromegalias:** ao clicar Com massas e/ou visceromegalias, abrir menu com multisseleção de Hepatomegalia, Esplenomegalia e Descrever. Exigir pelo menos uma opção. Hepato/Espleno geram `COM HEPATOMEGALIA`, `COM ESPLENOMEGALIA` ou `COM HEPATOMEGALIA E ESPLENOMEGALIA`. Descrever gera marcador específico em negrito no editor (seção 6), podendo coexistir com hepato/espleno. Não exigir digitação dentro do menu para confirmar: o preenchimento manual será no texto final. Sem massas limpa os achados e marcador.

Normal: `ABD: PLANO, FLÁCIDO, PERISTÁLTICO, INDOLOR À PALPAÇÃO SUPERFICIAL E PROFUNDA, TIMPÂNICO, SEM MASSAS OU VISCEROMEGALIAS, SEM SINAIS DE IRRITAÇÃO PERITONEAL.`

### 4.7 MMII — membros inferiores

| Grupo | Opções | Regra de saída |
|---|---|---|
| Edema | Sem edema; Com edema | Sem → `SEM EDEMAS`; Com abre graduação 1/4+ a 4/4+ e localização Bilateral, À direita, À esquerda; ambos obrigatórios |
| Perfusão periférica | Preservada; Diminuída | Preservada não imprime; Diminuída → `PERFUSÃO PERIFÉRICA DIMINUÍDA` |
| Pulsos periféricos | Palpáveis; Diminuídos; Ausentes | `PULSOS PERIFÉRICOS ...` |
| Panturrilhas | Livres; Empastadas | `PANTURRILHAS ...` |
| Temperatura das extremidades | Quentes; Frias | Quentes não imprime; Frias → `EXTREMIDADES FRIAS` |
| Sinais de TVP | Sem sinais sugestivos de TVP; Com sinais sugestivos de TVP | Literal; ausência não equivale a excluir TVP |
| Alterações cutâneas | Hiperemia; Lesões; Úlceras; Alterações tróficas | Multisseleção, `PRESENÇA DE ...` |
| Descrever | Seleção independente | Insere marcador específico em negrito no texto final |

- Edema: `EDEMA 2/4+ BILATERAL`, `EDEMA 3/4+ À DIREITA`. Não adicionar simetria, TEC, classificação depressível/não depressível, localização anatômica detalhada ou pulsos individualizados.
- Ordem de saída: edema, perfusão (se alterada), pulsos, panturrilhas, extremidades (se alterada), TVP, alterações cutâneas, descrição personalizada.
- Alterações cutâneas: localização/descrição livre por meio de Descrever, não por menus extras obrigatórios. Não gerar “pele íntegra” se não selecionado. Possível aviso não bloqueante de coerência quando Panturrilhas Empastadas + Sem sinais sugestivos de TVP (sugestão anterior); não mudar o achado automaticamente.
- Normal: `MMII: SEM EDEMAS, PULSOS PERIFÉRICOS PALPÁVEIS, PANTURRILHAS LIVRES, SEM SINAIS SUGESTIVOS DE TVP.`

### 4.8 Queixas e informações complementares

O conteúdo deste módulo entra **no mesmo parágrafo do estado geral**, imediatamente após o ponto final do último achado geral (normalmente a PA). A decisão anterior de colocar após MMII foi explicitamente substituída. Não imprimir cabeçalho QUEIXAS: nem criar parágrafo separado.

**Queixas:** multisseleção, com ordem estável conforme abaixo.

| Grupo | Opções |
|---|---|
| Sem queixas | Nega queixas no momento |
| Gerais | Dor; Cefaleia; Tontura; Astenia; Mal-estar; Febre |
| Respiratórias | Dispneia; Tosse seca; Tosse produtiva; Secreção respiratória |
| Gastrointestinais | Náuseas; Vômitos; Dor abdominal; Distensão abdominal; Pirose |
| Urinárias | Disúria; Hematúria |
| Outras | Descrever outras queixas |

- Sem queixas → `NEGA QUEIXAS NO MOMENTO.` (não escrever PACIENTE SEM QUEIXAS). Limpa as queixas selecionadas e a descrição adicional; não limpa dieta ou eliminações, que são informações independentes.
- Ao selecionar uma queixa positiva ou Descrever outras queixas, desmarcar Nega queixas no momento. Queixas podem coexistir; não acrescentar sintomas negados. Não incluir opção de paciente impossibilitado de relatar queixas nem sono/insônia.
- Queixas positivas: uma única frase `PACIENTE REFERE ` + lista separada por vírgulas, com E antes do último item + ponto. Ex.: `PACIENTE REFERE CEFALEIA, TOSSE SECA E NÁUSEAS.`
- Descrever outras queixas insere **[DESCREVA OUTRAS QUEIXAS AQUI]** após a frase de queixas, ou isoladamente caso não haja outras selecionadas. Não exigir que o usuário digite em campo extra no formulário; editar no próprio texto final. Não deduzir se uma descrição foi referida pelo paciente ou por acompanhante.
- Dieta, diurese e evacuações são informações complementares, não presumir que são queixas subjetivas. Os protótipos desmarcavam Nega queixas quando determinadas alterações dessas informações eram selecionadas (aceitação parcial/baixa/recusa, diurese diminuída/ausente, diarreia, constipação ou evacuações ausentes). Essa regra não foi explicitamente aprovada: recomenda-se manter Nega queixas independente das informações complementares, exceto queixas positivas/descrição, permitindo documentar ausência de queixas subjetivas e alterações objetivas simultaneamente. Registrar esta decisão no README.

**Dieta:**

| Grupo | Opções |
|---|---|
| Aceitação da dieta | Boa aceitação; Aceitação parcial; Baixa aceitação; Recusa alimentar; Em jejum |
| Via de alimentação | Via oral; SNE; SNG; Gastrostomia |

- Dois grupos independentes de escolha única. Em jejum limpa e desabilita via de alimentação enquanto ativo; gera `EM JEJUM.`
- Exemplos de composição: `BOA ACEITAÇÃO DA DIETA POR VIA ORAL.`, `ACEITAÇÃO PARCIAL DA DIETA POR VIA ORAL.`, `BAIXA ACEITAÇÃO DA DIETA POR SNE.`, `RECUSA ALIMENTAR.` Se via selecionada isoladamente, gerar `DIETA POR SNE.` ou equivalente, sem presumir aceitação. Se aceitação selecionada isoladamente, omitir via. Manter SNE e SNG como siglas (expressamente solicitadas); gastrostomia por extenso.

**Diurese e evacuações:**

| Grupo | Opções |
|---|---|
| Diurese | Preservada; Diminuída; Ausente |
| Via de eliminação urinária | Espontânea; Em fraldas; Por SVD |
| Evacuações | Preservadas; Diarreia; Constipação; Ausentes |

- Diurese e via são grupos independentes de escolha única. Na ausência de diurese, o protótipo limpava/desabilitava a via; manter essa regra provisoriamente. Via isolada imprime `DIURESE ESPONTÂNEA.`, `DIURESE EM FRALDAS.` ou `DIURESE POR SVD.` sem presumir preservação. Se apenas volume/estado selecionado, não inventar via.
- Evacuações Ausentes abre automaticamente o menu de dias, com 1 a 14 dias e 15 ou mais (intervalo provisório). Gerar `SEM EVACUAR HÁ 1 DIA.`, `SEM EVACUAR HÁ 3 DIAS.`, `SEM EVACUAR HÁ 15 DIAS OU MAIS.`. Não gerar “15 ou mais dias” se preferir esta forma mais natural; ambos representam a mesma opção. Dias obrigatórios, fechar menu após escolha.
- Diarreia → `APRESENTANDO DIARREIA.`; Constipação → `APRESENTANDO CONSTIPAÇÃO.`; Preservadas → `EVACUAÇÕES PRESERVADAS.` quando isolada.
- **REGRA OBRIGATÓRIA DE FUSÃO:** quando diurese e evacuações estiverem ambas explicitamente selecionadas como preservadas, gerar uma única frase, conforme texto aprovado. Não repetir PRESERVADA/PRESERVADAS. Via selecionada entra antes de E EVACUAÇÕES. Caso apenas um estado esteja selecionado, não presumir o outro.

| Seleções | Saída exata |
|---|---|
| Diurese preservada, espontânea + evacuações preservadas | `DIURESE ESPONTÂNEA E EVACUAÇÕES PRESERVADAS.` |
| Diurese preservada, em fraldas + evacuações preservadas | `DIURESE EM FRALDAS E EVACUAÇÕES PRESERVADAS.` |
| Diurese preservada, por SVD + evacuações preservadas | `DIURESE POR SVD E EVACUAÇÕES PRESERVADAS.` |
| Ambas preservadas, via não selecionada | `DIURESE E EVACUAÇÕES PRESERVADAS.` |
| Diurese diminuída, sem via + evacuações preservadas | `DIURESE DIMINUÍDA. EVACUAÇÕES PRESERVADAS.` |
| Diurese diminuída por SVD + evacuações ausentes 3 dias | `DIURESE DIMINUÍDA POR SVD. SEM EVACUAR HÁ 3 DIAS.` |
| Diurese espontânea preservada + evacuações ausentes 3 dias | `DIURESE ESPONTÂNEA PRESERVADA. SEM EVACUAR HÁ 3 DIAS.` |
| Diurese preservada por SVD isolada | `DIURESE PRESERVADA POR SVD.` |

**Ordem de emissão:** queixas (ou nega), outras queixas, dieta, diurese e evacuações (fundir se aplicável). Tudo no mesmo parágrafo do estado geral, com um espaço após os pontos e sem quebras de linha internas automáticas.

## 5. Formatação definitiva e textos de referência (golden tests)

A geração deve retornar texto em CAPS LOCK com acentos do pt-BR preservados (`toLocaleUpperCase('pt-BR')` ou equivalente). Não adicionar vírgulas duplicadas, espaços extras, ponto duplo, títulos vazios, `undefined`, `null`, listas HTML ou Markdown ao texto copiado.

Estrutura final exata:

```text
PACIENTE ... ESTADO GERAL ... HEMODINÂMICA, PRESSÃO ARTERIAL. QUEIXAS. DIETA. DIURESE E EVACUAÇÕES.

ACV: ...
AR: ...
ABD: ...
MMII: ...
```

- Estado geral e informações complementares são **um único parágrafo corrido**, não dois. O navegador pode quebrar linhas visualmente por largura, mas o conteúdo copiado não deve ter quebras manuais nesse parágrafo.
- Uma linha em branco (`\n\n`) entre primeiro parágrafo e primeiro sistema selecionado. Sistemas consecutivos separados por apenas `\n`, não por `\n\n`.
- Ordem dos sistemas é sempre ACV, AR, ABD, MMII. Omitir sistemas sem fragmentos emitidos. Se não houver primeiro parágrafo, começar direto pelo primeiro sistema. Se só houver queixas/dieta, não inventar cabeçalho PACIENTE de estado geral. Se nada selecionado, texto vazio. Não adicionar linha em branco ao início ou ao fim.
- Usar apenas `ABD: PLANO...`, nunca `ABD: ABDOME PLANO...`. Não usar `À PERCUSSÃO`. Não colocar hemodinâmica/PA no ACV. Não imprimir perfusão preservada nem extremidades quentes. Não inserir queixas após MMII.
- O texto da função de geração é normalizado; edições manuais permanecem livres (não impor correção clínica nem obrigar maiúsculas no conteúdo digitado manualmente, salvo eventual opção explícita). O editor apresenta marcadores de descrição com estilo visual, que não é parte do texto simples copiado.

### 5.1 Exemplo normal — aprovado pelo usuário (comparação literal)

O cenário pressupõe que o médico selecionou Homem + Idoso, todos os achados físicos normais, negou queixas, boa aceitação via oral, diurese espontânea preservada e evacuações preservadas. **Não implica que o botão Exame Normal selecione automaticamente as informações subjetivas.**

```text
PACIENTE IDOSO, EM BOM ESTADO GERAL, ACORDADO, LÚCIDO E ORIENTADO, INTERAGINDO BEM, EUPNEICO EM AR AMBIENTE, SEM SINAIS DE ESFORÇO RESPIRATÓRIO, CORADO, HIDRATADO, ACIANÓTICO, ANICTÉRICO, AFEBRIL, ESTÁVEL HEMODINAMICAMENTE, NORMOTENSO. NEGA QUEIXAS NO MOMENTO. BOA ACEITAÇÃO DA DIETA POR VIA ORAL. DIURESE ESPONTÂNEA E EVACUAÇÕES PRESERVADAS.

ACV: RITMO CARDÍACO REGULAR, BULHAS NORMOFONÉTICAS EM 2 TEMPOS, SEM SOPROS.
AR: MURMÚRIO VESICULAR UNIVERSALMENTE AUDÍVEL, SEM RUÍDOS ADVENTÍCIOS.
ABD: PLANO, FLÁCIDO, PERISTÁLTICO, INDOLOR À PALPAÇÃO SUPERFICIAL E PROFUNDA, TIMPÂNICO, SEM MASSAS OU VISCEROMEGALIAS, SEM SINAIS DE IRRITAÇÃO PERITONEAL.
MMII: SEM EDEMAS, PULSOS PERIFÉRICOS PALPÁVEIS, PANTURRILHAS LIVRES, SEM SINAIS SUGESTIVOS DE TVP.
```

### 5.2 Exemplo com alterações — aprovado como modelo de formatação

Exemplo fictício. Os dois marcadores devem ser exibidos em negrito (e com realce amarelo, conforme proposta aceita) dentro do editor; o texto bruto abaixo não contém marcação de Markdown.

```text
PACIENTE IDOSA, EM REGULAR ESTADO GERAL, SONOLENTA, ALGO DESORIENTADA, INTERAGINDO DENTRO DE SEUS LIMITES DEVIDO À DOENÇA DE BASE, TAQUIPNEICA E DISPNEICA EM OXIGENOTERAPIA POR CATETER NASAL A 3 L/MIN, HIPOCORADA 2/4+, DESIDRATADA 1/4+, ACIANÓTICA, ICTÉRICA 2/4+, FEBRIL, ESTÁVEL HEMODINAMICAMENTE, TENDENDO À HIPOTENSÃO. PACIENTE REFERE TOSSE PRODUTIVA, DISPNEIA E NÁUSEAS. [DESCREVA OUTRAS QUEIXAS AQUI]. BAIXA ACEITAÇÃO DA DIETA POR VIA ORAL. DIURESE DIMINUÍDA POR SVD. SEM EVACUAR HÁ 3 DIAS.

ACV: RITMO CARDÍACO IRREGULAR, BULHAS HIPOFONÉTICAS EM 2 TEMPOS, COM SOPROS.
AR: MURMÚRIO VESICULAR DIMINUÍDO EM BASES, RONCOS MODERADOS BILATERALMENTE, ESTERTORES DISCRETOS À DIREITA.
ABD: GLOBOSO, FLÁCIDO, PERISTALSE DÉBIL, INDOLOR À PALPAÇÃO SUPERFICIAL, DOLOROSO À PALPAÇÃO PROFUNDA, COM DOR MODERADA EM EPIGÁSTRIO E MESOGÁSTRIO, HIPERTIMPÂNICO, COM HEPATOMEGALIA, SEM SINAIS DE IRRITAÇÃO PERITONEAL.
MMII: EDEMA 3/4+ BILATERAL, PERFUSÃO PERIFÉRICA DIMINUÍDA, PULSOS PERIFÉRICOS DIMINUÍDOS, PANTURRILHAS LIVRES, EXTREMIDADES FRIAS, SEM SINAIS SUGESTIVOS DE TVP, PRESENÇA DE ÚLCERAS. [DESCREVA ALTERAÇÕES DOS MMII AQUI].
```

O segundo exemplo é o modelo de saída esperado, inclusive ordem das queixas e ponto antes do marcador MMII. É um estado de revisão; copiar deve ficar bloqueado até que os dois marcadores sejam preenchidos ou desmarcados.

## 6. Editor de texto, descrições contextuais e preservação das edições

### 6.1 Requisito global Descrever

Em qualquer local do formulário com opção Descrever, inserir imediatamente no texto final um marcador específico do contexto, **em negrito**, preferencialmente com fundo amarelo. O usuário corrigiu explicitamente o marcador genérico porque poderia causar confusão. Não utilizar apenas `[DESCREVA AQUI]`.

| Campo | Marcador literal |
|---|---|
| Massas/visceromegalias | `[DESCREVA MASSAS OU VISCEROMEGALIAS AQUI]` |
| MMII — achados adicionais | `[DESCREVA ALTERAÇÕES DOS MMII AQUI]` |
| Outras queixas | `[DESCREVA OUTRAS QUEIXAS AQUI]` |

- Cada marcador possui um identificador interno estável (ex.: `desc.abd.mass`, `desc.mmii`, `desc.complaints`). O usuário pode ter os três simultaneamente; destacar cada um e informar o número de pendências.
- Inserir na posição semântica correta: ABD junto aos achados de massas; MMII ao final da linha, como frase separada; queixas depois dos sintomas e antes da dieta. Não agrupar marcadores em rodapé.
- O editor deve aceitar edição direta no texto inteiro. Ao clicar/selecionar o marcador, facilitar a substituição integral. O texto digitado substitui o marcador sem deixar colchetes, realce ou negrito herdados inadvertidamente. Ao apagar marcador sem preenchimento, não inventar descrição; permitir confirmar remoção ou desmarcar Descrever. Não considerar marcador parcialmente editado como descrição concluída sem texto significativo ou remoção explícita.
- Ao desmarcar Descrever, retirar o marcador pendente correspondente; caso já preenchido, retirar o fragmento associado, com proteção contra perda de edição manual (se necessário, confirmação breve).
- **Bloqueio de cópia:** enquanto existir qualquer marcador de descrição pendente no editor, desabilitar Copiar e exibir aviso/contador contextual. Não usar apenas regex literal para detectar marcadores parcialmente alterados; manter estado de pendência por ID quando possível. Não copiar HTML nem asteriscos de Markdown.
- Um `<textarea>` puro não permite negrito seletivo: implementar editor de texto rico leve, acessível, com sanitização e colagem como texto simples. Aparência deve continuar a de uma caixa de texto normal, sem barra de formatação pesada. Não injetar texto livre via HTML não sanitizado. Usar `textContent`/nós de texto e serialização controlada. Testar colagem multiline e acentos.

### 6.2 Geração automática e edição manual

- Ao alterar seleções, atualizar imediatamente o texto gerado, sem exigir botão Gerar.
- Usuário pode editar livremente o texto, inclusive as frases geradas, e continuar alterando seleções. **Preservar as alterações manuais sempre que possível**. Não sobrescrever silenciosamente o texto completo. Não congelar permanentemente o texto após a primeira edição (protótipo anterior congelava, mas não é a experiência final desejada).
- Implementação recomendada: gerador retorna fragmentos estruturados com IDs estáveis, pontuação e ordem; editor registra valores manuais/descrições por fragmento e alterações livres; recalcular apenas os fragmentos cujas seleções mudaram, preservando edições de outros fragmentos e texto adicional. Para edições em fronteiras ou múltiplos fragmentos, usar merge de três vias (texto gerado anterior, editado atual e novo gerado) ou mecanismo equivalente.
- Em conflito não resolvível (ex.: texto manual altera o mesmo trecho que nova seleção), apresentar escolha explícita “Manter edição” / “Aplicar nova seleção” para o trecho ou oferecer versão regenerada sem perder a anterior. Indicar que texto e seleções divergem até resolução. Não permitir que uma frase manual antiga pareça atualizada quando contradiz uma nova seleção clínica. Prevenir perda de conteúdo. Preservar foco/posição do cursor quando a atualização ocorrer fora do trecho editado.
- Botão opcional Regenerar texto a partir das seleções: se houver edições, confirmar substituição. Não fazer regeneração destrutiva automática.
- A cópia sempre usa o conteúdo efetivamente visível no editor, inclusive alterações manuais, não apenas o texto base do gerador. Normalizar quebras para `\n` no clipboard e não duplicar linhas entre sistemas. Usar Clipboard API sob ação do usuário e indicar sucesso apenas após confirmação da API; oferecer fallback de seleção manual se indisponível.

## 7. Ações globais e modelos

### 7.1 Exame normal

Botão único para preencher o **exame físico completo**. Não é a configuração inicial. Preservar sexo e idoso já escolhidos. Não preencher ou limpar automaticamente queixas, dieta, diurese ou evacuações: são informações independentes. Usuário seleciona essas informações separadamente para obter o exemplo normal completo da seção 5.1.

Preset físico normal:

| Grupo | Seleções |
|---|---|
| Estado geral | Bom estado geral; Acordado; Lúcido e orientado; Interagindo bem |
| Respiração | Eupneico; Em ar ambiente (frase de ausência de esforço é automática) |
| Outros achados gerais | Corado; Hidratado; Acianótico; Anictérico; Afebril; Estável hemodinamicamente; Normotenso |
| ACV | Regular; Normofonéticas; 2 tempos; Sem sopros |
| AR | Presente; Sem ruídos adventícios |
| ABD | Plano; Flácido; Peristáltico; Indolor superficial e profunda; Timpânico; Sem massas ou visceromegalias; Sem sinais de irritação peritoneal |
| MMII | Sem edema; Perfusão preservada; Pulsos palpáveis; Panturrilhas livres; Extremidades quentes; Sem sinais sugestivos de TVP; sem alterações cutâneas selecionadas |

Remover parâmetros e marcadores de achados físicos alterados que forem substituídos, respeitando a proteção de edições manuais. Manter descrições de queixas independentes. Se já houver alterações manuais ou descrição preenchida que seriam perdidas, pedir confirmação ou preservar via merge conforme seção 6. Não gerar normalidade automática simplesmente ao carregar a página. Não selecionar achados normais só porque campos estão vazios.

### 7.2 Copiar

Copiar texto simples completo, com feedback discreto (`Texto copiado`). Manter todas as seleções e texto após copiar. Não limpar, navegar ou recarregar. Bloquear se vazio, houver marcadores pendentes ou seleção obrigatória incompleta/conflito clínico de edição não resolvido. Permitir copiar exame parcial intencionalmente quando campos simplesmente não foram selecionados.

### 7.3 Limpar

Botão global Limpar reinicia perfil, todos os achados, parâmetros, queixas, descrições, editor e conflitos/pendências. Fecha menus. Mantém somente tema/densidade e modelos genéricos salvos. Como ação destrutiva, confirmação discreta se houver conteúdo relevante, sem criar cliques adicionais quando vazio. Não armazenar rascunho do paciente anterior. Não confundir Limpar com Exame Normal.

### 7.4 Preferências e modelos genéricos

- Tema claro/escuro e, se implementada, densidade ficam no navegador. Não sincronizar em servidor.
- Permitir salvar modelos genéricos de seleções predefinidas, nomeá-los, carregá-los e excluí-los. A interface de modelos deve ficar compacta, por exemplo menu no cabeçalho; não ocupar espaço de campos clínicos.
- Salvar somente valores estruturados permitidos e parâmetros genéricos, nunca o texto editado nem descrições livres; evitar incluir identificadores no nome (aviso de modelo genérico). Não salvar por padrão o último exame. Não salvar queixas/dados atuais como modelo sem ação explícita; preferir editor de modelo genérico separado ou confirmação clara de que nenhuma informação identificável será armazenada.
- Especificação da UI de modelos não foi detalhada pelo usuário; esta é uma implementação mínima recomendada. Carregar modelo não altera silenciosamente texto manual; aplicar proteção da seção 6.

## 8. Testes obrigatórios e critérios de aceite

Crie testes determinísticos para as regras abaixo. Fixtures devem ser fictícias. A aprovação de build não substitui testes de saída literal.

| ID | Cenário | Resultado esperado |
|---|---|---|
| T01 | Abrir ou recarregar app | Todos os campos clínicos desmarcados, editor vazio, preferências persistidas somente |
| T02 | Homem/Mulher sem outros campos | Não imprime HOMEM/MULHER nem achado clínico; seleção exclusiva |
| T03 | Mulher + Idoso + achados flexionáveis | PACIENTE IDOSA, ACORDADA, LÚCIDA E ORIENTADA, CORADA etc.; ABD continua PLANO e bulhas femininas |
| T04 | Alternar ALGO ORIENTADO / ALGO DESORIENTADO | Expressões literais com flexão, sem PARCIALMENTE |
| T05 | Eupneico + ar ambiente | EUPNEICO EM AR AMBIENTE, SEM SINAIS DE ESFORÇO RESPIRATÓRIO |
| T06 | Trocar Eupneico por Taquipneico e Dispneico | Ambos coexistem, ordem fixa, sem frase de esforço; Eupneico desmarca ambos |
| T07 | CN, MacroNBZ, reservatório, TQT | Menu abre no clique; intervalos corretos, TQT tem ar ambiente; fluxo obrigatório; trocar dispositivo limpa parâmetro anterior |
| T08 | Hipocorado/Desidratado/Ictérico | Menu abre no clique, graus 1/4+ a 4/4+, saída com intensidade; cianose não tem graduação |
| T09 | Hemodinâmica e PA | Saem só no final do estado geral; sem duplicar no ACV |
| T10 | ACV normal e alterações | Bulhas e tempos agrupados, sopros presentes/ausentes, sem frequência cardíaca |
| T11 | MV Presente | Clique direto, sem localização, texto universalmente audível |
| T12 | MV Diminuído/Abolido | Menu inclui em bases; não presume lado contralateral |
| T13 | Roncos + sibilos + estertores | Parâmetros independentes, ausentes limpa todos; escolher ruído elimina ausência |
| T14 | Palpação conjunta indolor | INDOLOR À PALPAÇÃO SUPERFICIAL E PROFUNDA |
| T15 | Palpação separada com achados distintos | Cada uma descrita, dor e regiões corretas, troca de visualização não perde dados |
| T16 | Ambas palp dolorosas idênticas com regiões em ordem de clique diferente | Funde em uma única descrição, comparação de conjuntos |
| T17 | Massas hepato + espleno + Descrever | Menu multisseleção; nomes unidos por E; marcador contextual em negrito |
| T18 | ABD normal | Sem repetição ABDOME, sem À PERCUSSÃO, sem RHA, sem descompressão brusca |
| T19 | Edema bilateral/direito/esquerdo | Graduação e lateralidade obrigatórias, menu imediato, saída literal |
| T20 | Perfusão preservada + extremidades quentes | Ambos selecionados visualmente, ambos omitidos do texto |
| T21 | Perfusão diminuída + extremidades frias | Ambas alterações emitidas; MMII respeita ordem |
| T22 | Nega queixas vs queixa positiva | Exclusão recíproca; não escrever paciente sem queixas; nenhuma queixa presumida |
| T23 | Queixas múltiplas | PACIENTE REFERE lista com vírgulas e E final; ordem estável |
| T24 | Dieta via oral/SNE/SNG/gastrostomia, jejum | Composição natural; jejum desabilita via e limpa valor |
| T25 | Diurese preservada + evacuações preservadas, todas as vias | Frases fundidas exatamente como seção 4.8 |
| T26 | Uma ou ambas eliminações alteradas | Frases separadas, via preservada quando aplicável, dias corretos e singular/plural |
| T27 | Três Descrever simultâneos | Três marcadores contextuais em negrito, contador correto, cópia bloqueada |
| T28 | Preencher marcadores no próprio editor | Realce removido apenas do marcador preenchido; pendências independentes; texto copiado sem formatação |
| T29 | Editar manualmente ACV e mudar seleção de ABD | Edição ACV preservada e ABD atualizado; nenhuma perda silenciosa |
| T30 | Editar e mudar seleção no mesmo fragmento | Conflito tratado explicitamente, sem sobrescrever nem copiar contradição silenciosa |
| T31 | Exame Normal com perfil e queixas existentes | Preenche somente exame físico, mantém perfil e queixas; não inventa relato |
| T32 | Copiar | Texto exatamente igual ao editor, seleções mantidas; sem HTML/asteriscos |
| T33 | Limpar | Reinicia tudo clínico inclusive descrições, preserva apenas preferências/modelos |
| T34 | Somente um sistema ou somente queixas | Sem prefixos vazios, sem linha inicial/final indevida; sem achados inventados |
| T35 | Golden test normal 5.1 | Igualdade literal de todo texto, incluindo acentos, pontuação e quebras |
| T36 | Golden test alterado 5.2 | Igualdade literal de todo texto, marcadores renderizados em negrito |
| T37 | Menus por teclado e mouse | Abrem automaticamente, não deslocam layout, Escape e cancelamento funcionam |
| T38 | Desktop 1920×1080, 1600×900, 1366×768 (área útil) | Todas opções principais acessíveis sem scroll da página nas dimensões de referência; editor visível; menus não cortados; medir viewport efetivo |
| T39 | Temas claro e escuro | Contraste legível, estados selecionados e pendências distinguíveis, preferência local |
| T40 | Privacidade e persistência | Nenhuma seleção/texto clínico enviado em rede ou persistido automaticamente; modelos não contêm texto livre do paciente |
| T41 | Texto longo, colagem e caracteres especiais | Editor permite scroll interno, conteúdo intacto, sem XSS, cópia preserva quebras corretas |
| T42 | Build e deploy | Typecheck, testes e build sem erros; configuração Vercel documentada e preview funcional |

## 9. Decisões provisórias a manter explícitas (não confundir com requisitos aprovados)

1. Nome ExameFácil é provisório; não criar marca/identidade elaborada.
2. Stack React/TS/Vite é recomendação para implementação, não tecnologia exigida pelo usuário.
3. Intervalo TQT 1–15 L/min e menu de ausência de evacuação 1–14/15 ou mais foram propostos nos protótipos; não houve validação explícita dos limites.
4. Máscara com reservatório 1–15 L/min foi solicitada expressamente; aviso discreto de conferência abaixo de 10 é sugestão de segurança, não regra de prescrição nem bloqueio.
5. Fallback masculino quando sexo vazio foi utilizado provisoriamente; não adicionar identificação de sexo ao texto. Exibir aviso de perfil não definido se necessário.
6. Layout em quatro colunas, cores exatas, níveis de densidade, controles de modelo e mecanismos de merge são decisões propostas/delegadas. Requisito firme: desktop compacto em página única, opções principais visíveis, menus condicionais sem deslocamento, temas claro/escuro, editor sempre disponível e sem scroll de página nas resoluções desktop de referência. Comprovar antes de afirmar.
7. Ausência de diurese desabilitando via, e jejum desabilitando via de alimentação, são regras adotadas nos protótipos. Não extrapolar para bloquear outras combinações clínicas sem pedido.
8. As queixas subjetivas devem ser independentes de dieta/diurese/evacuações; exclusão automática de Nega queixas por alteração objetiva existia em protótipo, mas não foi ratificada. Aplicar a decisão recomendada na seção 4.8 e documentar.
9. Bloquear cópia com marcadores pendentes, realce amarelo e contador foram propostas apresentadas e mantidas após o usuário aprovar a regra contextualizada. Não transformar isso em alertas excessivos.
10. Os protótipos anteriores eram demonstrações no chat; não existe evidência de um site já implementado, testado ou publicado. Esta especificação é o ponto de partida para o código definitivo.

## 10. Sequência de trabalho para o OpenCode

1. Inspecionar repositório atual e iniciar projeto se vazio. Registrar plano curto e estrutura dos arquivos.
2. Criar catálogo tipado e estado inicial vazio; implementar regras exclusivas/múltiplas, validação de parâmetros e preset físico normal.
3. Implementar serializador puro por fragmentos e golden tests das duas saídas da seção 5. Não começar pelo estilo visual sem ter as regras de texto testáveis.
4. Construir componentes compactos: grupo de opções, menu imediato, formulário de parâmetros múltiplos, editor e ações globais. Garantir acessibilidade e foco.
5. Integrar os seis módulos, temas, layout desktop adaptativo e preferências/modelos genéricos. Implementar marcadores contextuais e preservação de edição com testes.
6. Rodar testes em navegador nas resoluções alvo, medir overflow e ajustar layout. Não esconder campos para passar no teste. Testar tanto normal completo quanto combinações alteradas com menus abertos.
7. Rodar testes unitários, interação, checagem de tipos e build. Corrigir falhas. Documentar limitações reais e decisões provisórias.
8. Entregar resumo com arquivos alterados, comandos executados, resultados dos testes, instruções para rodar localmente e publicar na Vercel. Se houver acesso autorizado ao deploy, seguir fluxo indicado pelo usuário; caso contrário, deixar pronto para ele subir.

**Instrução final:** implemente o aplicativo de ponta a ponta. Priorize fidelidade ao texto médico aprovado, rapidez de uso e privacidade. Não solicite novamente as definições clínicas já descritas. Quando um detalhe técnico não foi especificado, escolha a alternativa mais simples, segura e testável e documente-a. Não declare concluído o que não foi implementado ou verificado.
