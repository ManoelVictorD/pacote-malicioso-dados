import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FRESCOR, RECORTE } from "../src/data.mjs";
test("frescor vigente e fonte do recorte", () => {
  const hoje = new Date().toISOString().slice(0, 10);
  assert.ok(hoje <= FRESCOR.validoAte, `recorte vencido em ${FRESCOR.validoAte}`);
  assert.equal(RECORTE.total, 4030); assert.equal(RECORTE.npm, 3601);
  const csv = readFileSync("data/ecossistemas.csv", "utf8");
  assert.match(csv, /^ecossistema;/); assert.ok(csv.includes("npm;3601"));
});
