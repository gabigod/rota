#!/usr/bin/env python3
"""Gera o traçado preciso do desvio Cânions do Viana sobre o OpenStreetMap.

Roteia com o BRouter (perfil trekking) em três trechos que se encontram:
Caracol -> Bom Jesus -> Cânions do Viana -> Morro Cabeça no Tempo.
Escreve o GPX completo em public/gpx/canions-viana.xml e atualiza
dados/rota.json: linha lateral simplificada, distância/subida medidas e
km_extra = distância do desvio menos o trecho da rota principal que ele
substitui (Caracol -> Morro Cabeça no Tempo, 114 km nos dados atuais).
"""
import json
import math
import pathlib
import urllib.parse
import urllib.request

RAIZ = pathlib.Path(__file__).resolve().parent.parent
PONTOS = {
    "caracol": (-43.329, -9.27933),
    "bom-jesus": (-44.359, -9.07124),
    "canions": (-44.1865, -9.3429),
    "morro": (-43.903221, -9.724971),
}
TRECHOS = [("caracol", "bom-jesus"), ("bom-jesus", "canions"), ("canions", "morro")]
TRECHO_SUBSTITUIDO_KM = 114.0  # Caracol -> Morro Cabeça no Tempo na rota principal


def rotear(a, b):
    lonlats = "|".join(f"{PONTOS[x][0]},{PONTOS[x][1]}" for x in (a, b))
    q = urllib.parse.urlencode({"lonlats": lonlats, "profile": "trekking",
                                "alternativeidx": 0, "format": "geojson"})
    req = urllib.request.Request("https://brouter.de/brouter?" + q,
                                 headers={"User-Agent": "RotasDeBike/1.0 (planejamento da rota)"})
    with urllib.request.urlopen(req, timeout=120) as r:
        dados = json.load(r)
    f = dados["features"][0]
    return f["geometry"]["coordinates"], int(f["properties"]["track-length"]) / 1000


def subida(coords):
    # soma das subidas amostrando a cada 10 pontos, para não contar ruído do DEM
    return round(sum(max(0, coords[i][2] - coords[i - 10][2])
                     for i in range(10, len(coords), 10)))


def simplificar(coords, tol_m=30):
    """Douglas-Peucker simples em graus (tol convertido na latitude média)."""
    tol = tol_m / 111320
    def dist(p, a, b):
        if a == b:
            return math.hypot(p[0] - a[0], p[1] - a[1])
        t = max(0, min(1, ((p[0]-a[0])*(b[0]-a[0]) + (p[1]-a[1])*(b[1]-a[1])) /
                       ((b[0]-a[0])**2 + (b[1]-a[1])**2)))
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


def main():
    coords, km_total, trechos_km = [], 0.0, []
    for a, b in TRECHOS:
        c, km = rotear(a, b)
        coords += c[1:] if coords else c
        km_total += km
        trechos_km.append(round(km, 1))
    km_extra = round(km_total - TRECHO_SUBSTITUIDO_KM)
    sobe = subida(coords)

    gpx = ['<?xml version="1.0" encoding="UTF-8"?>',
           '<gpx version="1.1" creator="Rotas de Bike" xmlns="http://www.topografix.com/GPX/1/1">',
           '<metadata><name>Desvio opcional: Cânions do Viana (Caracol - Bom Jesus - Morro Cabeça no Tempo)</name></metadata>',
           '<trk><name>Cânions do Viana</name><trkseg>']
    gpx += [f'<trkpt lat="{lat:.6f}" lon="{lon:.6f}"><ele>{ele:.1f}</ele></trkpt>'
            for lon, lat, ele in coords]
    gpx += ['</trkseg></trk>', '</gpx>']
    destino = RAIZ / "public" / "gpx" / "canions-viana.xml"
    destino.write_text("\n".join(gpx), encoding="utf-8")

    arq = RAIZ / "dados" / "rota.json"
    dados = json.loads(arq.read_text(encoding="utf-8"))
    stop = next(s for s in dados["stops"] if s["id"] == "canions-viana")
    dados["regiao"]["km_opcionais"] += km_extra - stop["km_extra"]
    stop.update({
        "km_extra": km_extra,
        "distancia_desvio": round(km_total),
        "subida_desvio": sobe,
        "tracado_preciso": True,
        "gpx": {"arquivo": "gpx/canions-viana.xml", "nome": "desvio-canions-do-viana.gpx"},
        "dica": (
            "Desvio opcional de expedição, fora dos totais e do cronograma, com traçado medido sobre o "
            f"OpenStreetMap: Caracol → Bom Jesus ({trechos_km[0]:.0f} km) → Cânions do Viana "
            f"({trechos_km[1]:.0f} km) → Morro Cabeça no Tempo ({trechos_km[2]:.0f} km), "
            f"{km_total:.0f} km no total e uns {sobe} m de subida, substituindo os "
            f"{TRECHO_SUBSTITUIDO_KM:.0f} km da rota principal entre Caracol e Morro — são {km_extra} km extras. "
            "Quase tudo é terra: uns 55 km de areia (principalmente Bom Jesus → Morro, sem água corrente pelo "
            "caminho) e o resto terra batida e trechos da BR-235 ainda sem asfalto entre Guaribas e Bom Jesus. "
            "Conte com empurrar a bike em areião e calor forte, e com acampar no meio: Santa Luz e Bom Jesus são "
            "os apoios do caminho. O acesso aos cânions é por fazendas particulares e o guia local é recomendado: "
            "combine antes em Bom Jesus e confirme as condições da estrada. Melhor na seca, de maio a setembro. "
            "A linha tracejada no mapa é o traçado das estradas; baixe o GPX do desvio no cartão para navegar. "
            "Existe um atalho direto Caracol → cânions → Morro, mais curto no mapa, mas com ainda mais areia e "
            "sem cidade de apoio: não foi o traçado escolhido."
        ),
    })
    linha = simplificar(coords)
    dados["laterais"]["canions-viana"] = [[round(lon, 5), round(lat, 5)] for lon, lat, _ in linha]
    arq.write_text(json.dumps(dados, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"trechos {trechos_km} | total {km_total:.1f} km | extra {km_extra} km | "
          f"subida ~{sobe} m | pontos GPX {len(coords)} | linha no mapa {len(linha)}")


if __name__ == "__main__":
    main()
