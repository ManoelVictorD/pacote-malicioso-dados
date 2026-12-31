import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const ler = (p) => readFileSync(p, "utf8");
test("nascimento: identidade sala de triagem, sem residuo do modelo", () => {
  const css = ler("styles.css"); const html = ler("index.html");
  assert.ok(css.includes("--fundo: #101820")); assert.ok(css.includes(".lateral")); assert.ok(css.includes(".histograma"));
  for (const cor of ["#0a1628", "#00d4b8", "#ffb020"]) assert.ok(!css.toLowerCase().includes(cor));
  for (const arq of ["index.html", "README.md", "src/app.mjs", "styles.css"]) {
    assert.ok(!ler(arq).includes("pix-exposto-vivo"), arq);
    assert.ok(!ler(arq).includes("\u2014"), arq);
  }
  assert.ok(html.includes("4.030 registros")); assert.ok(html.includes("3.601 só no npm"));
  const padrao = /(?:^|\s)https:\/\/[a-z0-9]+\.canarytokens\.com\/(?:\s|$)/m;
  assert.match(ler("README.md"), padrao); assert.match(ler("THREAT-MODEL.md"), padrao);
});
test("dashboard completo nivel hard: abas, filtros, drill, simulador, tabela", () => {
  const html = ler("index.html"); const app = ler("src/app.mjs");
  for (const aba of ["geral", "adocao", "participacao", "simulador", "dados"]) assert.ok(html.includes(`data-aba="${aba}"`), aba);
  for (const id of ["filtro-natureza", "filtro-escala", "filtro-busca", "exportar-csv", "sim-pacotes"]) assert.ok(html.includes(`id="${id}"`), id);
  assert.ok(app.includes("rankingCenarios")); assert.ok(app.includes("distribuicaoCenarios")); assert.ok(app.includes("renderDetalhe"));
});
