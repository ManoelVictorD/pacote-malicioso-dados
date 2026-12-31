// Analytics puro do dashboard de pacotes maliciosos.
export function concentracao(recorte) {
  const pctNpm = (recorte.npm / recorte.total) * 100;
  return { pctNpm, pctOutros: 100 - pctNpm, porDia: recorte.total / recorte.dias,
    npmPorDia: recorte.npm / recorte.dias, outros: recorte.total - recorte.npm };
}
export function filtrarEcossistemas(lista, filtros = {}) {
  return lista.filter((e) => {
    if (filtros.natureza && filtros.natureza !== "todos" && e.natureza !== filtros.natureza) return false;
    if (filtros.busca && !e.rotulo.toLowerCase().includes(String(filtros.busca).toLowerCase())) return false;
    return true;
  });
}
export function ordenarEcossistemas(lista, campo = "registros", direcao = "desc") {
  const sinal = direcao === "asc" ? 1 : -1;
  return [...lista].sort((a, b) => {
    const va = a[campo] ?? -1; const vb = b[campo] ?? -1;
    return (typeof va === "string" ? va.localeCompare(vb) : va - vb) * sinal;
  });
}
export function simularTriagem({ pacotesPorDia, pctMalicioso, minutosPorPacote, analistas }) {
  const maliciososDia = pacotesPorDia * (pctMalicioso / 100);
  const horasDia = (maliciososDia * minutosPorPacote) / 60;
  return { maliciososDia, horasDia, horasPorAnalista: analistas > 0 ? horasDia / analistas : null,
    maliciososMes: maliciososDia * 30 };
}
export function rankingCenarios(cenarios, base) {
  return cenarios.map((c) => ({ ...c, ...simularTriagem({ ...base, ...c }) }))
    .sort((a, b) => b.maliciososMes - a.maliciososMes);
}
export function distribuicaoCenarios(cenarios, base, amostras = 240) {
  // Faixa de planejamento deterministica, nao previsao.
  let seed = 20261231;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const valores = [];
  for (let i = 0; i < amostras; i += 1) {
    const c = cenarios[Math.floor(rnd() * cenarios.length)];
    const fator = 0.6 + rnd() * 0.9;
    valores.push(simularTriagem({ ...base, pacotesPorDia: c.pacotesPorDia * fator, pctMalicioso: c.pctMalicioso }).maliciososMes);
  }
  valores.sort((a, b) => a - b);
  const q = (p) => valores[Math.min(valores.length - 1, Math.floor(p * valores.length))];
  const faixas = Array.from({ length: 8 }, (_, i) => {
    const inicio = valores[0] + ((valores[valores.length - 1] - valores[0]) / 8) * i;
    const fim = valores[0] + ((valores[valores.length - 1] - valores[0]) / 8) * (i + 1);
    return { inicio, fim, total: valores.filter((v) => v >= inicio && (i === 7 ? v <= fim : v < fim)).length };
  });
  return { p10: q(0.1), mediana: q(0.5), p90: q(0.9), faixas, amostras };
}
export function formatarNumero(n) { return Number(n).toLocaleString("pt-BR", { maximumFractionDigits: 0 }); }
export function formatarPct(n, casas = 1) { return `${Number(n).toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas })}%`; }
export function fracaoBarra(valor, maximo, escala = "linear") {
  if (!maximo || valor == null) return 0;
  if (escala === "log") return Math.log10(valor + 1) / Math.log10(maximo + 1);
  return valor / maximo;
}
export function gerarCsvEcossistemas(lista) {
  const escapar = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
  const linhas = ["ecossistema;registros;natureza"];
  for (const e of lista) linhas.push([escapar(e.rotulo), e.registros ?? "nao publicado", e.natureza].join(";"));
  return linhas.join("\n") + "\n";
}
export function gerarResumoTexto(recorte, frescor) {
  const c = concentracao(recorte);
  return `Pacotes maliciosos: ${formatarNumero(recorte.total)} registros em ${recorte.dias} dias até ${recorte.ate}, ${formatarNumero(recorte.npm)} no npm (${formatarPct(c.pctNpm)}). Fonte: ${frescor.fonte}.`;
}
export function estadoFrescor(frescor, hoje = new Date()) {
  return hoje <= new Date(`${frescor.validoAte}T23:59:59`) ? "vigente" : "vencido";
}
