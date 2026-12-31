import assert from "node:assert/strict";
import test from "node:test";
import { concentracao, filtrarEcossistemas, simularTriagem, rankingCenarios, distribuicaoCenarios } from "../src/analytics.mjs";
import { RECORTE, ECOSSISTEMAS, CENARIOS_PADRAO } from "../src/data.mjs";
import { parseCsvConsultas, derivarResumo } from "../src/pipeline.mjs";

test("concentracao do npm no recorte", () => {
  const c = concentracao(RECORTE);
  assert.equal(c.outros, 429);
  assert.ok(c.pctNpm > 89 && c.pctNpm < 90);
});
test("filtro nao transforma nao publicado em zero", () => {
  const lista = filtrarEcossistemas(ECOSSISTEMAS, { natureza: "nao-publicado" });
  assert.ok(lista.length >= 4 && lista.every((e) => e.registros === null));
});
test("simulador e ranking de triagem", () => {
  const base = { pacotesPorDia: 67, pctMalicioso: 1, minutosPorPacote: 20, analistas: 2 };
  assert.ok(simularTriagem(base).maliciososMes > 0);
  assert.equal(rankingCenarios(CENARIOS_PADRAO, base)[0].nome, "Campanha ativa");
  const dist = distribuicaoCenarios(CENARIOS_PADRAO, base);
  assert.ok(dist.p10 <= dist.mediana && dist.mediana <= dist.p90);
  assert.equal(dist.faixas.length, 8);
});
test("importacao csv estilo osv validada", () => {
  const ok = parseCsvConsultas("ecossistema,registros\nnpm,3601");
  assert.equal(ok.itens[0].registros, 3601);
  assert.ok(parseCsvConsultas("lixo").erro);
  assert.ok(derivarResumo(RECORTE, ECOSSISTEMAS).naoPublicados >= 4);
});
