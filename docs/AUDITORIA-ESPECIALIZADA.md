# Auditoria especializada: AUD-01 a AUD-09 (baseline A98 a A106)

Nascimento em 22/12/2026 (lote GitHub 22/12, BI & Dashboards, aprovado
em 19/12/2026). Auditor que reprova corrige e re-verifica na mesma
passada; evidência abaixo é do nascimento, antes da declaração de
publicado (CI do HEAD final conferido ao vivo).

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | PASSA | Identidade painel de partidas noturno, painel split-flap com selo de pista, KPI como placas de terminal, linha do tempo de oito marcos e contagens com valor fora da barra. Diferenciação estrutural dos dashboards anteriores; tokens em `docs/DESIGN.md` |
| AUD-02 Layout visual | PASSA | Screenshots desktop 1440×900, tablet 768×1024 e celular 390×844 olhados (baselines versionadas e tela de explorar): zero sobreposição, zero corte, zero overflow horizontal |
| AUD-03 UX/navegação | PASSA | Percurso KPI, linha do tempo, filtros e busca, detalhe com período, métrica, pico e média diária, contagens, CSV local e checklist exercitado no console-check; estados carregando, vazio com próxima ação e erro testados |
| AUD-04 Acessibilidade/performance | PASSA | Axe-core real no Chromium 0 violações critical/serious nos 3 viewports; cor nunca é o único sinal; orçamento de performance medido e ratchet; foco visível, alvos de pelo menos 44px, movimento reduzido |
| AUD-05 Front-end | PASSA | Console zero no carregamento e na interação, zero innerHTML travado em teste, suíte verde com coverage threshold, maior arquivo de UI abaixo de 500 linhas, dados extremos validados |
| AUD-06 Back-end/dados | PASSA | Recorte do Ato nº 12/2026 com fonte e data e validade de 30 dias, recorte declarado sem prazo inventado, pipeline CSV com rejeição nomeada e teto de 1 MB, nenhum dado sai do navegador (CSP connect-src 'none'), fuzz verde |
| AUD-07 Full-stack e contratos | PASSA | Integração ponta a ponta exercitada em teste: `analise/concentracao.py` recalcula o recorte de `data/ecossistemas.csv` (4.030 registros, 3.601 no npm), `src/pipeline.mjs` deriva o resumo e importa CSV estilo OSV com contrato de cabeçalho, teto de linhas e rejeição nomeada, e o painel consome o mesmo resumo nas cinco visões; fluxo de erro com CSV hostil, cabeçalho ausente e linha inválida coberto em `tests/pipeline.test.js`, servidor local de demonstração com Host e Origin conferidos em `tests/serve.test.js`, estados vazio e erro em `tests/ui-estados.test.js`; E2E de console e axe no CI sobre o HEAD publicado |
| AUD-08 Arsenal/referências | PASSA | Referência, decisão e evidência em `docs/ARSENAL-2026-12-22.md`: BI como código, tokens como fonte única, gráfico leve próprio, linha do tempo sem biblioteca, arquétipo nomeado |
| AUD-09 Cético independente | PASSA | Refutação tentada: 16 registros conferidos contra Banco Central, CNJ, MP-GO, Tesouro e MPPR, CNJ 46.893.242 chaves e MPPR 530 pessoas com 110 dias até o aviso, contagens por métrica (11 chaves, 3 pessoas, 2 cadastros), soma incompatível e aproximado recusados por código, busca sem acento, CSV hostil rejeitado por linha, recorte vencido dito em texto, canário A49 plantado em 22/12/2026 com URL nunca acessada |

## Correções herdadas do modelo do mesmo tipo (2026-12-19, AUD-04)

O nascimento já nasce com as correções da auditoria especializada do
modelo de BI & Dashboards: botão de filtro sem `aria-label` divergente
do texto visível (nome acessível vem do conteúdo, com a ação em texto
só para leitor de tela) e KPIs, aviso de frescor e fonte do hero
pré-renderizados no HTML com os mesmos valores dos dados, conferidos
pela regressão nomeada `regressao-auditoria-2026-12-19.test.js`.

## AUD-07 em detalhe: contratos entre análise, pipeline e painel

Reverificação em 31/12/2026, na correção da auditoria das 22:40. A
superfície de integração deste repo não é um servidor de produção: é a
cadeia dado versionado, análise reproduzível, pipeline no navegador e
dashboard. Os contratos conferidos são três. Primeiro, o CSV de
`data/ecossistemas.csv` alimenta `analise/concentracao.py` e o resumo
derivado de `src/pipeline.mjs` com os mesmos totais, e quebra não
publicada fica nula, nunca zero. Segundo, a importação CSV estilo OSV
exige cabeçalho com ecossistema e registros, limita linhas e tamanho,
descarta linha inválida sem misturar com o recorte publicado e devolve
erro legível quando nada é válido. Terceiro, o painel consome esse
resumo nos filtros cruzados, no drill-down e na tabela exportável sem
nenhuma chamada de rede, com CSP `connect-src 'none'`. Idempotência:
importar o mesmo CSV duas vezes produz o mesmo conjunto importado e não
altera o recorte; recarregar a página volta ao recorte publicado.
Evidência executável: `tests/pipeline.test.js`, `tests/serve.test.js`,
`tests/ui-estados.test.js` e os gates de console e axe do CI.
