// app.mjs - dashboard BI: abas, filtros cruzados, KPIs, graficos,
// drill-down, simulador de triagem, distribuicao, tabela e exportacao.
import { RECORTE, ECOSSISTEMAS, CENARIOS_PADRAO, FRESCOR, MARCOS } from "./data.mjs";
import { concentracao, filtrarEcossistemas, ordenarEcossistemas, simularTriagem, rankingCenarios, distribuicaoCenarios, formatarNumero, formatarPct, fracaoBarra, gerarCsvEcossistemas, gerarResumoTexto, estadoFrescor } from "./analytics.mjs";
import { derivarResumo, parseCsvConsultas } from "./pipeline.mjs";
import { montarVazio, montarCarregando, montarErro } from "./estados.mjs";
/** @param {string} id @returns {any} */ const $ = (id) => document.getElementById(id);
const estado = { aba: "geral", natureza: "todos", escala: "linear", busca: "", ordenar: "registros", direcao: "desc", detalhe: "npm" };
function el(tag, classe, texto) { const n = document.createElement(tag); if (classe) n.className = classe; if (texto != null) n.textContent = texto; return n; }
function toast(m) { const t = $("toast"); t.textContent = m; t.classList.add("visivel"); setTimeout(() => t.classList.remove("visivel"), 3000); }
function filtrados() { return filtrarEcossistemas(ECOSSISTEMAS, estado); }
function renderKpis() {
  const c = concentracao(RECORTE); const resumo = derivarResumo(RECORTE, ECOSSISTEMAS);
  const caixa = $("kpis"); caixa.replaceChildren(); caixa.setAttribute("aria-busy", "false");
  const kpis = [
    ["Registros em 60 dias", formatarNumero(RECORTE.total), `até 15/12/2026, média de ${c.porDia.toLocaleString("pt-BR", { maximumFractionDigits: 0 })} por dia`],
    ["Só no npm", formatarNumero(RECORTE.npm), `${formatarPct(c.pctNpm)} do total, cerca de ${c.npmPorDia.toLocaleString("pt-BR", { maximumFractionDigits: 0 })} por dia`],
    ["Outros somados (derivado)", formatarNumero(c.outros), `${formatarPct(c.pctOutros)} do total, sem quebra publicada por ecossistema`],
    ["Cobertura do recorte", formatarPct(resumo.coberturaPct, 0), `${resumo.naoPublicados} ecossistemas sem quebra publicada no recorte`],
  ];
  for (const [rotulo, valor, contexto] of kpis) {
    const k = el("article", "kpi");
    k.append(el("p", "kpi-rotulo", rotulo), el("p", "kpi-valor", valor), el("p", "kpi-contexto", contexto));
    caixa.append(k);
  }
}
function barras(lista, titulo) {
  const caixa = el("div"); caixa.append(el("h3", "", titulo));
  const comValor = lista.filter((e) => e.registros != null);
  if (!comValor.length) { caixa.append(montarVazio(document, "Nenhum valor publicado neste filtro. O recorte não publica a quebra; limpe o filtro para voltar.")); return caixa; }
  const maximo = Math.max(...comValor.map((e) => e.registros));
  const ul = el("ul", "barras");
  for (const e of lista) {
    const li = el("li", "barra-linha");
    const botao = el("button", "barra-botao", e.rotulo); botao.type = "button";
    botao.addEventListener("click", () => { estado.detalhe = e.id; renderDetalhe(); });
    const trilho = el("span", "barra-trilho");
    const preenchida = el("span", "barra-preenchida");
    preenchida.style.width = `${Math.round(fracaoBarra(e.registros, maximo, estado.escala) * 100)}%`;
    trilho.append(preenchida);
    li.append(botao, trilho, el("span", "barra-valor", e.registros == null ? "não publicado" : formatarNumero(e.registros)));
    ul.append(li);
  }
  caixa.append(ul);
  return caixa;
}
function renderDetalhe() {
  const e = ECOSSISTEMAS.find((x) => x.id === estado.detalhe) ?? ECOSSISTEMAS[0];
  const caixa = $("detalhe"); caixa.replaceChildren();
  caixa.append(el("h3", "", `Detalhe: ${e.rotulo}`));
  caixa.append(el("p", "", e.registros == null
    ? "Quebra não publicada no recorte de 15/12/2026. Não é zero: é ausência de publicação, e o dashboard não inventa o número."
    : `${formatarNumero(e.registros)} registros (${e.natureza}). Fonte: ${FRESCOR.fonte}.`));
}
function renderParticipacao() {
  const c = concentracao(RECORTE);
  const caixa = $("grafico-participacao"); caixa.replaceChildren();
  caixa.append(el("h3", "", "Concentração em um ecossistema"));
  const trilho = el("div", "participacao-trilho");
  const parte = el("div", "participacao-parte");
  parte.style.width = `${c.pctNpm}%`;
  trilho.append(parte); caixa.append(trilho);
  caixa.append(el("p", "", `npm com ${formatarPct(c.pctNpm)} dos registros contra ${formatarPct(c.pctOutros)} de todos os outros somados. Quem defende dependências olha primeiro para o npm: lockfile, idade do pacote, mantenedor novo e script de instalação.`));
}
function baseSimulador() {
  return { pacotesPorDia: Number($("sim-pacotes").value) || 0, pctMalicioso: Number($("sim-pct").value) || 0,
    minutosPorPacote: Number($("sim-minutos").value) || 0, analistas: Number($("sim-analistas").value) || 1 };
}
function renderSimulador() {
  const base = baseSimulador();
  const r = simularTriagem(base);
  const caixa = $("sim-resultado"); caixa.replaceChildren();
  caixa.append(el("p", "", `${r.maliciososDia.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} pacotes maliciosos por dia, ${r.horasDia.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} horas de triagem por dia, ${r.horasPorAnalista?.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} horas por analista.`));
  const ranking = rankingCenarios(CENARIOS_PADRAO, base);
  const rk = $("sim-ranking"); rk.replaceChildren(el("h3", "", "Ranking de cenários"));
  const ul = el("ul", "ranking");
  for (const c of ranking) ul.append(el("li", "", `${c.nome}: ${formatarNumero(Math.round(c.maliciososMes))} maliciosos por mês`));
  rk.append(ul);
  const dist = distribuicaoCenarios(CENARIOS_PADRAO, base);
  const dc = $("sim-distribuicao"); dc.replaceChildren(el("h3", "", "Distribuição de planejamento (240 amostras)"));
  dc.append(el("p", "", `P10 ${formatarNumero(Math.round(dist.p10))}, mediana ${formatarNumero(Math.round(dist.mediana))}, P90 ${formatarNumero(Math.round(dist.p90))} maliciosos por mês. Faixa de planejamento, não previsão.`));
  const hist = el("ul", "histograma");
  const maximo = Math.max(...dist.faixas.map((f) => f.total));
  for (const f of dist.faixas) {
    const li = el("li", "barra-linha");
    const trilho = el("span", "barra-trilho"); const p = el("span", "barra-preenchida");
    p.style.width = `${Math.round((f.total / maximo) * 100)}%`; trilho.append(p);
    li.append(el("span", "", `${formatarNumero(Math.round(f.inicio))} a ${formatarNumero(Math.round(f.fim))}`), trilho, el("span", "", String(f.total)));
    hist.append(li);
  }
  dc.append(hist);
}
function renderTabela() {
  const lista = ordenarEcossistemas(filtrados(), estado.ordenar, estado.direcao);
  const caixa = $("tabela-meses"); caixa.replaceChildren();
  const tabela = el("table", "tabela");
  const thead = el("thead"); const tr = el("tr");
  for (const [campo, rotulo] of [["rotulo", "Ecossistema"], ["registros", "Registros"], ["natureza", "Natureza"]]) {
    const th = el("th"); const b = el("button", "", rotulo); b.type = "button";
    b.addEventListener("click", () => { estado.direcao = estado.ordenar === campo && estado.direcao === "desc" ? "asc" : "desc"; estado.ordenar = campo; renderTabela(); });
    th.append(b); tr.append(th);
  }
  thead.append(tr); tabela.append(thead);
  const tbody = el("tbody");
  for (const e of lista) {
    const linha = el("tr");
    linha.append(el("td", "", e.rotulo), el("td", "", e.registros == null ? "não publicado" : formatarNumero(e.registros)), el("td", "", e.natureza));
    tbody.append(linha);
  }
  tabela.append(tbody); caixa.append(tabela);
}
function renderQualidade() {
  const caixa = $("qualidade"); caixa.replaceChildren();
  caixa.append(el("h3", "", "Qualidade, frescor e método"));
  caixa.append(el("p", "", `Fonte: ${FRESCOR.fonte}. Atualizado em ${FRESCOR.atualizadoEm}, válido para revisão até ${FRESCOR.validoAte} (${estadoFrescor(FRESCOR)}).`));
  caixa.append(el("p", "", "Método reproduzível: scripts em Python com DuckDB e Polars e notebook versionado recalculam concentração e médias a partir dos agregados publicados. Quebra por campanha e por pacote existente que virou malicioso não consta do recorte e aparece como não publicado. Mapa é N/A: o recorte não publica quebra geográfica."));
}
function renderMarcos() {
  const caixa = $("marcos"); caixa.replaceChildren(el("h3", "", "Linha do tempo do recorte"));
  const ul = el("ul", "marcos");
  for (const m of MARCOS) ul.append(el("li", "", `${m.data}: ${m.titulo}. ${m.detalhe}`));
  caixa.append(ul);
}
function render() {
  renderKpis();
  $("grafico-geral").replaceChildren(barras(filtrados(), "Registros por ecossistema"));
  $("grafico-adocao").replaceChildren(barras(filtrados(), `Ecossistemas em escala ${estado.escala === "log" ? "logarítmica" : "linear"}`));
  renderDetalhe(); renderParticipacao(); renderSimulador(); renderTabela(); renderQualidade(); renderMarcos();
}
function ativarAba(nome) {
  estado.aba = nome;
  for (const b of document.querySelectorAll("[data-aba]")) b.setAttribute("aria-selected", String(/** @type {any} */ (b).dataset.aba === nome));
  for (const v of document.querySelectorAll("[data-visao]")) /** @type {any} */ (v).hidden = /** @type {any} */ (v).dataset.visao !== nome;
}
function baixar(nome, conteudo, tipo) {
  const blob = new Blob([conteudo], { type: tipo }); const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = nome; a.click(); URL.revokeObjectURL(url);
}
function iniciar() {
  $("frescor-aviso").textContent = `Fonte: ${FRESCOR.fonte}. Frescor ${estadoFrescor(FRESCOR)} até ${FRESCOR.validoAte}.`;
  $("kpis").replaceChildren(montarCarregando(document, "Carregando indicadores…"));
  for (const b of document.querySelectorAll("[data-aba]")) b.addEventListener("click", () => ativarAba(/** @type {any} */ (b).dataset.aba));
  $("filtro-natureza").addEventListener("change", (e) => { estado.natureza = /** @type {any} */ (e.target).value; render(); });
  $("filtro-escala").addEventListener("change", (e) => { estado.escala = /** @type {any} */ (e.target).value; render(); });
  $("filtro-busca").addEventListener("input", (e) => { estado.busca = /** @type {any} */ (e.target).value; render(); });
  for (const id of ["sim-pacotes", "sim-pct", "sim-minutos", "sim-analistas"]) $(id).addEventListener("input", renderSimulador);
  $("exportar-csv").addEventListener("click", () => baixar("pacote-malicioso-dados.csv", gerarCsvEcossistemas(ordenarEcossistemas(filtrados(), estado.ordenar, estado.direcao)), "text/csv"));
  $("copiar-resumo").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(gerarResumoTexto(RECORTE, FRESCOR)); toast("Resumo copiado."); }
    catch { toast("Não consegui copiar automaticamente."); }
  });
  $("importar").addEventListener("change", async (e) => {
    const arquivo = /** @type {any} */ (e.target).files?.[0]; if (!arquivo) return;
    const erro = $("importar-erro");
    if (arquivo.size > 200000) { erro.textContent = "Arquivo grande demais (limite de 200 mil caracteres)."; return; }
    $("importado").replaceChildren(montarCarregando(document, "Carregando CSV importado…"));
    const r = parseCsvConsultas(await arquivo.text());
    if (r.erro) { erro.textContent = r.erro; $("importado").replaceChildren(montarErro(document, r.erro)); return; }
    erro.textContent = "";
    const caixa = $("importado"); caixa.replaceChildren(el("h3", "", "Importado, sem misturar com o recorte oficial"));
    const ul = el("ul");
    for (const item of r.itens) ul.append(el("li", "", `${item.rotulo}: ${formatarNumero(item.registros)} registros (importado)`));
    caixa.append(ul);
  });
  render();
}
iniciar();
