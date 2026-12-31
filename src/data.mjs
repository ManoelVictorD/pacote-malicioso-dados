// Dados do recorte publicado. OpenSSF/OSV: 4.030 registros de pacotes
// maliciosos em 60 dias ate 15/12/2026, 3.601 so no npm, sem analise
// reproduzivel de concentracao (Vulnpocalypse, 15/12/2026). Quebra por
// outro ecossistema, campanha e pacote que virou malicioso nao consta
// do recorte: aparece como nao publicado, nunca como zero inventado.
export const FRESCOR = Object.freeze({
  atualizadoEm: "2026-12-31", validoAte: "2027-02-28",
  fonte: "OpenSSF/OSV via Vulnpocalypse, 15/12/2026",
});
export const RECORTE = Object.freeze({
  total: 4030, npm: 3601, dias: 60, ate: "2026-12-15",
  outrosDerivado: 4030 - 3601,
});
export const ECOSSISTEMAS = Object.freeze([
  { id: "npm", rotulo: "npm", registros: 3601, natureza: "publicado" },
  { id: "outros", rotulo: "Outros ecossistemas somados (derivado)", registros: 429, natureza: "derivado" },
  { id: "pypi", rotulo: "PyPI", registros: null, natureza: "nao-publicado" },
  { id: "maven", rotulo: "Maven", registros: null, natureza: "nao-publicado" },
  { id: "nuget", rotulo: "NuGet", registros: null, natureza: "nao-publicado" },
  { id: "rubygems", rotulo: "RubyGems", registros: null, natureza: "nao-publicado" },
]);
export const MARCOS = Object.freeze([
  { data: "2026-10-17", titulo: "Início da janela de 60 dias", detalhe: "Janela aproximada do recorte até 15/12/2026." },
  { data: "2026-12-15", titulo: "4.030 registros no OSV", detalhe: "3.601 só no npm: concentração de cerca de 89% em um ecossistema." },
  { data: "2026-12-31", titulo: "Análise reproduzível publicada", detalhe: "Notebook, scripts DuckDB/Polars e dashboard com o recorte declarado." },
]);
export const CENARIOS_PADRAO = Object.freeze([
  { nome: "Conservador", pacotesPorDia: 40, pctMalicioso: 0.5 },
  { nome: "Base do recorte", pacotesPorDia: 67, pctMalicioso: 1 },
  { nome: "Campanha ativa", pacotesPorDia: 150, pctMalicioso: 2 },
]);
