#!/usr/bin/env python3
"""
Calcola dal CSV esportato dal worker (export=csv) le statistiche della pagina
statistiche.html: utenti unici per giorno, paesi, sistemi, desktop/mobile, fasce orarie.

Uso:
    python3 statistiche_da_csv.py eventi.csv
    python3 statistiche_da_csv.py eventi.csv --da 2026-12-06 --a 2026-12-19
    python3 statistiche_da_csv.py eventi.csv --verdetto ""      # include anche i "dubbio"

Regole (le stesse del worker):
  - si usano solo le righe fonte=bottone, verdetto=umano, sito=hub.sansovini.it
  - una visita = un IP al giorno (si tiene la prima del giorno)
"""
import argparse
import csv
from collections import Counter, defaultdict
from datetime import date, timedelta


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("csv")
    ap.add_argument("--fonte", default="bottone")
    ap.add_argument("--verdetto", default="umano")
    ap.add_argument("--sito", default="hub.sansovini.it")
    ap.add_argument("--da")
    ap.add_argument("--a")
    a = ap.parse_args()

    with open(a.csv, encoding="utf-8", newline="") as f:
        righe = list(csv.DictReader(f))

    # 1) filtro: vuoto = nessun filtro
    for col, val in (("fonte", a.fonte), ("verdetto", a.verdetto), ("sito", a.sito)):
        if val:
            righe = [r for r in righe if r[col] == val]
    if a.da:
        righe = [r for r in righe if r["giorno"] >= a.da]
    if a.a:
        righe = [r for r in righe if r["giorno"] <= a.a]
    if not righe:
        raise SystemExit("nessuna riga dopo i filtri")

    # 2) una visita = un IP al giorno: tengo la prima (ordine per data e ora)
    righe.sort(key=lambda r: r["quando"])
    prime = {}
    for r in righe:
        prime.setdefault((r["giorno"], r["ip"]), r)
    visite = list(prime.values())

    # 3) elenco continuo dei giorni
    d0 = date.fromisoformat(a.da or min(r["giorno"] for r in visite))
    d1 = date.fromisoformat(a.a or max(r["giorno"] for r in visite))
    giorni = [(d0 + timedelta(n)).isoformat() for n in range((d1 - d0).days + 1)]

    T, I, N = defaultdict(int), defaultdict(int), defaultdict(int)
    paesi, sistemi, dispositivi, fasce = Counter(), Counter(), Counter(), Counter()
    for r in visite:
        g = r["giorno"]
        T[g] += 1
        (I if r["paese"] == "IT" else N)[g] += 1
        paesi["Italia" if r["paese"] == "IT" else
              "Stati Uniti" if r["paese"] == "US" else
              "Paesi UE (Italia esclusa)" if r["ue"] == "1" else
              "Paesi extra UE (US esclusi)"] += 1
        sistemi[r["os"]] += 1
        dispositivi[r["dispositivo"]] += 1
        h = int(r["ora"])
        fasce["Notte (00:00-05:59)" if h < 6 else "Mattina (06:00-11:59)" if h < 12
              else "Pomeriggio (12:00-17:59)" if h < 18 else "Sera (18:00-23:59)"] += 1

    D = [f'"{g[8:10]}/{g[5:7]}"' for g in giorni]
    arr = lambda m: "[" + ", ".join(str(m[g]) for g in giorni) + "]"
    print(f'var D=[{", ".join(D)}],T={arr(T)},I={arr(I)},N={arr(N)};')

    tot = len(visite)
    print(f"\nvisite uniche (IP al giorno): {tot}")
    for titolo, c in (("Paesi", paesi), ("Sistemi operativi", sistemi),
                      ("Desktop / mobile", dispositivi), ("Fasce orarie", fasce)):
        print(f"\n{titolo}")
        for k, n in c.most_common():
            print(f"  {100 * n / tot:5.1f}%  {k}  ({n})")


if __name__ == "__main__":
    main()
