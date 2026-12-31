import assert from "node:assert/strict";
import test from "node:test";
import {
  concentracao, distribuicaoCenarios, estadoFrescor, filtrarEcossistemas,
  formatarNumero, formatarPct, fracaoBarra, gerarCsvEcossistemas,
  gerarResumoTexto, ordenarEcossistemas, rankingCenarios, simularTriagem,
} from "../src/analytics.mjs";
import { CENARIOS_PADRAO, ECOSSISTEMAS, FRESCOR, RECORTE } from "../src/data.mjs";

test("concentracao e formatacao do recorte", () => {
  const c = concentracao(RECORTE);
  assert.ok(c.pctNpm > 89 && c.pctNpm < 90);
  assert.equal(c.outros, RECORTE.total - RECORTE.npm);
  assert.equal(formatarNumero(4030), "4.030");
  assert.equal(formatarPct(c.pctNpm), "89,4%");
  assert.match(gerarResumoTexto(RECORTE, FRESCOR), /4\.030 registros/);
});
test("filtro, ordenacao e csv de ecossistemas", () => {
  assert.equal(filtrarEcossistemas(ECOSSISTEMAS).length, ECOSSISTEMAS.length);
  assert.equal(filtrarEcossistemas(ECOSSISTEMAS, { natureza: "publicado" }).length, 1);
  assert.equal(filtrarEcossistemas(ECOSSISTEMAS, { busca: "npm" }).length, 1);
  assert.equal(ordenarEcossistemas(ECOSSISTEMAS)[0].id, "npm");
  assert.equal(ordenarEcossistemas(ECOSSISTEMAS, "rotulo", "asc")[0].rotulo, "Maven");
  assert.match(gerarCsvEcossistemas(ECOSSISTEMAS), /"npm";3601;publicado/);
  assert.match(gerarCsvEcossistemas(ECOSSISTEMAS), /nao publicado/);
});
test("simulador, ranking, distribuicao e barra", () => {
  const base = { pacotesPorDia: 67, pctMalicioso: 1, minutosPorPacote: 20, analistas: 2 };
  const r = simularTriagem(base);
  assert.ok(r.maliciososDia > 0 && r.horasPorAnalista > 0);
  assert.equal(simularTriagem({ ...base, analistas: 0 }).horasPorAnalista, null);
  const rank = rankingCenarios(CENARIOS_PADRAO, base);
  assert.ok(rank[0].maliciososMes >= rank[rank.length - 1].maliciososMes);
  const dist = distribuicaoCenarios(CENARIOS_PADRAO, base);
  assert.equal(dist.faixas.length, 8);
  assert.ok(dist.p10 <= dist.mediana && dist.mediana <= dist.p90);
  assert.equal(fracaoBarra(null, 100), 0);
  assert.equal(fracaoBarra(50, 0), 0);
  assert.ok(fracaoBarra(10, 100, "log") > fracaoBarra(10, 100));
  assert.equal(estadoFrescor(FRESCOR, new Date("2026-12-31T12:00:00")), "vigente");
  assert.equal(estadoFrescor(FRESCOR, new Date("2028-01-01T12:00:00")), "vencido");
});
