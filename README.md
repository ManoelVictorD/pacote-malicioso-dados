# Pacote Malicioso em Dados

Dashboard BI completo e análise reproduzível dos 4.030 registros de pacotes maliciosos em 60 dias até 15/12/2026, com 3.601 só no npm.

## A dor

OpenSSF/OSV registrou 4.030 pacotes maliciosos em 60 dias até 15/12/2026, 3.601 só no npm, sem análise reproduzível de concentração (Vulnpocalypse, 15/12/2026).

## Dashboard nível hard

Cinco visões com narrativa, KPIs com contexto, filtros cruzados de natureza, escala e busca, drill-down por ecossistema, concentração, ranking de cenários, distribuição com P10, mediana e P90, tabela ordenável e exportável, importação CSV estilo OSV sem misturar com o recorte, qualidade, frescor, metodologia e fontes, estados vazio, carregando e erro, responsivo e acessível. Mapa é N/A declarado: o recorte não publica quebra geográfica.

Quebra por campanha e por pacote existente que virou malicioso não consta do recorte: aparece como não publicado, nunca como zero inventado.

## Análise reproduzível

```bash
python analise/concentracao.py
npm test
```

Notebook versionado em `notebooks/`, dados em `data/` com fonte e data.

Demo: https://manoelvictord.github.io/pacote-malicioso-dados/

- **Canary token (A49) plantado em 31/12/2026:** https://vpwn03gbsnhpc3gml7o0h1u93.canarytokens.com/

Matriz de testes em `docs/MATRIZ-TESTES.md`.

Licença MIT. Autor: Manoel Victor Duarte.
