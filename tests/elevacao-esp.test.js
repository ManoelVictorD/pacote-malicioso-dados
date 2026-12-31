import { test } from "node:test";
import assert from "node:assert/strict";
import * as analytics from "../src/analytics.mjs";
test("superficie exportada do nucleo analitico", () => {
  for (const nome of ["concentracao", "filtrarEcossistemas", "ordenarEcossistemas", "simularTriagem", "rankingCenarios", "distribuicaoCenarios", "formatarNumero", "formatarPct", "fracaoBarra", "gerarCsvEcossistemas", "gerarResumoTexto", "estadoFrescor"]) {
    assert.equal(typeof analytics[nome], "function", nome);
  }
});
