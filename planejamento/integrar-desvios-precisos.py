#!/usr/bin/env python3
"""Integra no app os traçados roteados dos 49 desvios/bate-voltas.

Fonte: GPX roteados sobre o OpenStreetMap (BRouter/trekking) gerados para o
pacote BSC200, em ~/workspace/your_files/rotas-bsc200/02-desvios-e-bate-volta/,
com estado/distância em planejamento/desvios-medidos.json (cópia do
resultados.json do roteamento).

Para cada parada lateral: linha do mapa = geometria roteada simplificada
(~30 m, igual aos Cânions do Viana), GPX simplificado (~12 m) em
public/gpx/desvio-<id>.xml, distancia_desvio/subida_desvio medidos,
tracado_preciso (35) ou acesso_desvio (14, só até porto/portaria/embarque)
e km_extra corrigido quando o medido é o extra de pedal de verdade.
"""
import json
import math
import pathlib
import re
import sys

RAIZ = pathlib.Path(__file__).resolve().parent.parent
FONTE = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else \
    pathlib.Path.home() / "workspace/your_files/rotas-bsc200/02-desvios-e-bate-volta"

# km_extra NÃO vira o medido nestes: passeio sem bike/tour (extra 0 continua),
# variante que reentra a rota (extra é sobre o trecho substituído) ou acesso
# em que o extra antigo já contava o passeio inteiro (Salar, Talampaya).
MANTER_EXTRA = {
    "morro-sp", "lencois-ma", "capivara", "salar", "lagunas", "death-road",
    "machu-picchu", "ilha-grande", "costa-do-conde", "sillustani",
    "ilha-do-mel", "cananeia-cardoso", "talampaya",
}
# Cadeia da Chapada: km_extra acumulado desde Tanhaçu = soma dos trechos
# medidos até cada parada (Buracão e Pratinha são bate-voltas da cadeia).
CADEIA = ["ibicoara", "mucuge", "andarai", "lencois", "capao", "pai-inacio"]


def ler_gpx(arq):
    txt = arq.read_text(encoding="utf-8")
    pts = [(float(lon), float(lat), float(ele) if ele else None)
           for lat, lon, ele in re.findall(
               r'<trkpt lat="([-\d.]+)" lon="([-\d.]+)"(?:\s*/>|>(?:<ele>([-\d.]+)</ele>)?)',
               txt)]
    return pts


def simplificar(coords, tol_m):
    tol = tol_m / 111320
    def dist(p, a, b):
        den = (b[0]-a[0])**2 + (b[1]-a[1])**2
        if den == 0:  # ida e volta: início = fim
            return math.hypot(p[0] - a[0], p[1] - a[1])
        t = max(0, min(1, ((p[0]-a[0])*(b[0]-a[0]) + (p[1]-a[1])*(b[1]-a[1])) / den))
        return math.hypot(p[0] - (a[0] + t*(b[0]-a[0])), p[1] - (a[1] + t*(b[1]-a[1])))
    manter = [False] * len(coords)
    manter[0] = manter[-1] = True
    pilha = [(0, len(coords) - 1)]
    while pilha:
        i, j = pilha.pop()
        if j <= i + 1:
            continue
        k = max(range(i + 1, j), key=lambda x: dist(coords[x], coords[i], coords[j]))
        if dist(coords[k], coords[i], coords[j]) > tol:
            manter[k] = True
            pilha += [(i, k), (k, j)]
    return [c for c, m in zip(coords, manter) if m]


def subida(coords):
    eles = [c[2] for c in coords if c[2] is not None]
    if len(eles) < 20:
        return None
    return round(sum(max(0, eles[i] - eles[i - 10]) for i in range(10, len(eles), 10)))


def main():
    medidos = {r["id"]: r for r in json.loads(
        (RAIZ / "planejamento/desvios-medidos.json").read_text(encoding="utf-8"))}
    arq = RAIZ / "dados/rota.json"
    dados = json.loads(arq.read_text(encoding="utf-8"))
    laterais = [s for s in dados["stops"] if s.get("lateral")]
    assert len(laterais) == 49, len(laterais)

    # acumulado da cadeia da Chapada a partir dos trechos medidos
    acum, cadeia_extra = 0.0, {}
    for id_ in CADEIA:
        acum += medidos[id_]["km"]
        cadeia_extra[id_] = round(acum)
    cadeia_extra["buracao"] = round(medidos["ibicoara"]["km"] + medidos["buracao"]["km"])
    cadeia_extra["pratinha"] = round(acum + medidos["pratinha"]["km"])

    for s in laterais:
        r = medidos[s["id"]]
        pts = ler_gpx(FONTE / r["arquivo"])
        assert len(pts) >= 2, (s["id"], len(pts))
        # GPX do desvio simplificado (~12 m) para não inchar o APK
        gpx_pts = simplificar(pts, 12)
        nome_gpx = f"desvio-{s['id']}.gpx"
        destino = RAIZ / "public/gpx" / f"desvio-{s['id']}.xml"
        linhas = ['<?xml version="1.0" encoding="UTF-8"?>',
                  '<gpx version="1.1" creator="Rotas de Bike" xmlns="http://www.topografix.com/GPX/1/1">',
                  f'<metadata><name>Desvio: {s["nome"]}</name></metadata>',
                  f'<wpt lat="{s["lat"]:.5f}" lon="{s["lon"]:.5f}"><name>{s["nome"]}</name></wpt>',
                  f'<trk><name>{s["nome"]}</name><trkseg>']
        linhas += [f'<trkpt lat="{lat:.6f}" lon="{lon:.6f}">' +
                   (f'<ele>{ele:.1f}</ele>' if ele is not None else '') + '</trkpt>'
                   for lon, lat, ele in gpx_pts]
        linhas += ['</trkseg></trk>', '</gpx>']
        destino.write_text("\n".join(linhas), encoding="utf-8")

        dados["laterais"][s["id"]] = [[round(lon, 5), round(lat, 5)]
                                      for lon, lat, _ in simplificar(pts, 30)]
        s["distancia_desvio"] = round(r["km"], 1) if r["km"] < 20 else round(r["km"])
        sobe = subida(pts)
        if sobe is not None:
            s["subida_desvio"] = sobe
        s["nota_desvio"] = r["nota"]
        s["gpx"] = {"arquivo": f"gpx/desvio-{s['id']}.xml", "nome": nome_gpx}
        if r["estado"] == "preciso":
            s["tracado_preciso"] = True
            s.pop("acesso_desvio", None)
        else:
            s.pop("tracado_preciso", None)
            s["acesso_desvio"] = True
        if s["id"] in cadeia_extra:
            s["km_extra"] = cadeia_extra[s["id"]]
        elif s["id"] not in MANTER_EXTRA and s["id"] != "canions-viana":
            s["km_extra"] = round(r["km"])

    dados["regiao"]["km_opcionais"] = sum(
        s.get("km_extra", 0) for s in dados["stops"] if s.get("opcional"))
    dados["regiao"]["km_laterais"] = sum(
        s.get("km_extra", 0) for s in dados["stops"]
        if s.get("lateral") and not s.get("opcional"))
    arq.write_text(json.dumps(dados, ensure_ascii=False, separators=(",", ":")),
                   encoding="utf-8")
    prec = sum(1 for s in laterais if s.get("tracado_preciso"))
    print(f"{prec} precisos, {len(laterais) - prec} de acesso; "
          f"km_opcionais={dados['regiao']['km_opcionais']}, "
          f"km_laterais={dados['regiao']['km_laterais']}; "
          f"pontos nas linhas={sum(len(v) for v in dados['laterais'].values())}")


if __name__ == "__main__":
    main()
