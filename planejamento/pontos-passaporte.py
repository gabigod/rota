#!/usr/bin/env python3
"""Marca os pontos de passaporte (posto PF) nas paradas da rota.

Foto da agenda em 01/01/2027 (espera em dias até a primeira vaga).
Não muda rota, km, cronograma nem desvios: só acrescenta o campo
`passaporte` (na rota) ou `passaporte_perto` (desvio curto, na parada âncora).
"""
import json

# id da parada -> (posto, espera foto 01/01/2027, classe prática)
NA_ROTA = {
    "salvador": ("Shopping Paralela / Shopping da Bahia", "42–59 dias", "ruim"),
    "aracaju": ("Shopping RioMar", "42 dias", "ruim"),
    "maceio": ("Maceió Shopping", "12 dias", "boa agenda"),
    "recife": ("Shopping RioMar Recife", "32 dias", "ruim"),
    "joao-pessoa": ("Manaíra Shopping", "25 dias", "ruim"),
    "natal": ("Delegacia de Polícia de Migração (DELEMIG)", "27 dias", "ruim"),
    "fortaleza": ("Shopping Iguatemi", "4 dias", "boa agenda"),
    "parnaiba": ("Delegacia da PF, Av. São Sebastião, 2055", "6 dias", "boa agenda"),
    "teresina": ("Shopping Rio Poty", "20 dias", "reserva"),
    "brasilia": ("3 postos (aeroporto, Riacho Mall e Venâncio)", "3–4 dias", "reserva forte"),
    "barra-garcas": ("Delegacia da PF", "conferir na época", "reserva"),
    "cuiaba": ("Shopping Goiabeiras", "instável (4–46 dias nas consultas)", "reserva"),
    "caceres": ("Delegacia da PF", "conferir na época", "última chance"),
}
# parada âncora -> lista de (cidade, desvio, posto, espera, classe)
PERTO = {
    "joao-pessoa": [("Campina Grande", "desvio de ~130 km de João Pessoa",
                     "Partage Shopping", "13 dias", "boa agenda")],
    "tibau": [("Mossoró", "desvio curto perto de Tibau/Macau",
               "Delegacia da PF", "conferir na época", "reserva")],
    "mateiros": [("Palmas", "desvio a partir do Jalapão",
                  "Capim Dourado Shopping", "11–18 dias", "boa agenda")],
}

d = json.load(open("dados/rota.json"))
by = {s["id"]: s for s in d["stops"]}
for sid, (posto, espera, classe) in NA_ROTA.items():
    by[sid]["passaporte"] = {"posto": posto, "espera": espera, "classe": classe}
for sid, lst in PERTO.items():
    by[sid]["passaporte_perto"] = [
        {"cidade": c, "desvio": dv, "posto": p, "espera": e, "classe": cl}
        for c, dv, p, e, cl in lst
    ]
json.dump(d, open("dados/rota.json", "w"), ensure_ascii=False, separators=(",", ":"))
print("passaporte na rota:", len(NA_ROTA), "| perto:", sum(len(v) for v in PERTO.values()))
