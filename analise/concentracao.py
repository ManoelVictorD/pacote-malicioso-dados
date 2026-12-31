"""Concentracao de pacotes maliciosos com DuckDB e Polars.

Le data/ecossistemas.csv, recalcula participacao e medias do recorte
publicado e imprime a conclusao em pt-BR. Quebra nao publicada fica
nula no CSV e fora do calculo, nunca vira zero.
"""
from pathlib import Path
import duckdb
import polars as pl

RAIZ = Path(__file__).resolve().parents[1]

def main() -> None:
    df = pl.read_csv(RAIZ / "data" / "ecossistemas.csv", separator=";")
    con = duckdb.connect()
    con.register("eco", df.to_arrow())
    total, npm = con.execute(
        "SELECT sum(registros), max(CASE WHEN ecossistema='npm' THEN registros END) "
        "FROM eco WHERE natureza IN ('publicado','derivado')"
    ).fetchone()
    pct = npm / total * 100
    print(f"Total do recorte: {total} registros em 60 dias ({total/60:.1f} por dia)")
    print(f"npm: {npm} registros, {pct:.1f}% do total")
    print("Conclusao: a campanha se concentra no npm; defesa de dependencia "
          "comeca por lockfile, idade do pacote e script de instalacao.")

if __name__ == "__main__":
    main()
