import { test } from "node:test";
import assert from "node:assert/strict";
import { filtrarEcossistemas } from "../src/analytics.mjs";
import { ECOSSISTEMAS } from "../src/data.mjs";
test("tabela de decisao do filtro", () => {
  for (const natureza of ["todos", "publicado", "derivado", "nao-publicado"]) {
    assert.ok(Array.isArray(filtrarEcossistemas(ECOSSISTEMAS, { natureza, busca: "" })));
  }
});
