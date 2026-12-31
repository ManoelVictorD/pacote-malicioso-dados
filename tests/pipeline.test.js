import { test } from "node:test";
import assert from "node:assert/strict";
import { RECORTE, ECOSSISTEMAS } from "../src/data.mjs";
import { derivarResumo, parseCsvConsultas } from "../src/pipeline.mjs";
test("resumo derivado e importacao validada", () => {
  const r = derivarResumo(RECORTE, ECOSSISTEMAS);
  assert.equal(r.outros, 429);
  assert.ok(parseCsvConsultas("ecossistema,registros\nnpm,10").itens);
  assert.ok(parseCsvConsultas("lixo").erro);
});
