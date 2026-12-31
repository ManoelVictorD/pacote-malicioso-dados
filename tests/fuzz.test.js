import { test } from "node:test";
import assert from "node:assert/strict";
import { filtrarEcossistemas, concentracao } from "../src/analytics.mjs";
import { ECOSSISTEMAS } from "../src/data.mjs";
test("fuzz: filtro hostil nao quebra", () => {
  let seed = 7;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let i = 0; i < 2000; i += 1) {
    assert.ok(Array.isArray(filtrarEcossistemas(ECOSSISTEMAS, { natureza: "x", busca: "<script>" + rnd() })));
    assert.ok(Number.isFinite(concentracao({ total: 4030, npm: 3601, dias: 60 }).pctNpm));
  }
});
