// Pipeline: resumo derivado e importacao CSV estilo OSV.
import { concentracao } from "./analytics.mjs";
export function derivarResumo(recorte, ecossistemas) {
  const c = concentracao(recorte);
  return { ...c, publicados: ecossistemas.filter((e) => e.natureza === "publicado").length,
    naoPublicados: ecossistemas.filter((e) => e.natureza === "nao-publicado").length,
    coberturaPct: (ecossistemas.filter((e) => e.registros != null).length / ecossistemas.length) * 100 };
}
export function parseCsvConsultas(bruto) {
  const linhas = String(bruto ?? "").slice(0, 200000).split(/\r?\n/).filter((l) => l.trim());
  if (linhas.length < 2) return { erro: "CSV precisa de cabecalho e pelo menos uma linha." };
  const cabecalho = linhas[0].split(/[;,]/).map((c) => c.trim().toLowerCase());
  const idxEco = cabecalho.findIndex((c) => c.includes("ecossistema") || c.includes("ecosystem"));
  const idxReg = cabecalho.findIndex((c) => c.includes("registro") || c.includes("count") || c.includes("total"));
  if (idxEco < 0 || idxReg < 0) return { erro: "Cabecalho precisa de ecossistema e registros." };
  const itens = [];
  for (const linha of linhas.slice(1, 501)) {
    const partes = linha.split(/[;,]/).map((p) => p.trim());
    const registros = Number(String(partes[idxReg]).replace(/\./g, ""));
    if (!partes[idxEco] || !Number.isFinite(registros) || registros < 0) continue;
    itens.push({ rotulo: partes[idxEco].slice(0, 60), registros, natureza: "importado" });
  }
  if (!itens.length) return { erro: "Nenhuma linha valida no CSV importado." };
  return { itens };
}
