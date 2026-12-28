#!/usr/bin/env python3
"""Regenera os GPX a partir do track denso original do Komoot.

O GPX gerado do perfil (1 ponto/km) cortava curvas. Aqui o track principal
volta a ser montado dos GPX originais em entradas.tar.xz, com a mesma lógica
de montagem de build.py (ordem dos trechos, barcos e trechos aproximados),
simplificado com RDP de ~5 m (eps 0,00005°): espaçamento mediano ~105 m
no track principal (o GPX do perfil tinha ~917 m; o original, ~46 m).
Preserva: waypoints das paradas atuais, tracks laterais/opcionais, barcos e
trechos aproximados como track separado nomeado. Atualiza só public/gpx/*
e o índice `gpx` em dados/rota.json.
"""
import bisect
import json
import math
import pathlib
import statistics
import sys
import tarfile
import tempfile
from xml.sax.saxutils import escape as xesc

RAIZ = pathlib.Path(__file__).resolve().parent.parent
APROX_NOMES = [("rio-gallegos", "san-julian", "Aproximado: Río Gallegos → San Julián (confirmar a estrada)"),
               ("salto", "concordia", "Aproximado: Salto → Concordia (confirmar a travessia)")]


def montar_track():
    """Executa a montagem do track de build.py (até o cálculo de cum/barcos)."""
    with tempfile.TemporaryDirectory() as td:
        with tarfile.open(RAIZ / "planejamento" / "entradas.tar.xz") as tar:
            tar.extractall(td)
        # trechos refeitos depois (ba1, q5, s11...) moram soltos em planejamento/
        import shutil
        for solto in (RAIZ / "planejamento").glob("*.gpx"):
            shutil.copy(solto, pathlib.Path(td) / "geo" / solto.name)
        fonte = (RAIZ / "planejamento" / "build.py").read_text(encoding="utf-8")
        corte = fonte.index("# stops: id, name, lat, lon, kind, onroute")
        # build.py lê sys.argv[1]=pasta geo, sys.argv[2]=saída; e executa os
        # stops_*.py pelo caminho de sys.argv[0]
        argv = sys.argv
        sys.argv = [str(RAIZ / "planejamento" / "build.py"), str(pathlib.Path(td) / "geo"), "/dev/null"]
        g = {"__name__": "build_track"}
        try:
            exec(compile(fonte[:corte], "build.py", "exec"), g)
        finally:
            sys.argv = argv
    return g["track"], g["cum"], g["boat_at"], g["aprox"], g["hav"]


def rdp_iter(pts, eps):
    n = len(pts)
    if n < 3:
        return list(pts)
    keep = [False] * n
    keep[0] = keep[-1] = True
    stack = [(0, n - 1)]
    while stack:
        a, b = stack.pop()
        if b - a < 2:
            continue
        A, B = pts[a], pts[b]
        dx, dy = B[1] - A[1], B[0] - A[0]
        L = math.hypot(dx, dy)
        dmax, idx = -1, a
        for i in range(a + 1, b):
            P = pts[i]
            d = abs(dy * (P[1] - A[1]) - dx * (P[0] - A[0])) / L if L > 0 else math.hypot(P[1] - A[1], P[0] - A[0])
            if d > dmax:
                dmax, idx = d, i
        if dmax > eps:
            keep[idx] = True
            stack.append((a, idx))
            stack.append((idx, b))
    return [p for p, k in zip(pts, keep) if k]


def main():
    dados = json.loads((RAIZ / "dados" / "rota.json").read_text(encoding="utf-8"))
    track, cum, boat_at, aprox, hav = montar_track()
    byid = {s["id"]: s for s in dados["stops"]}
    # grade do perfil: km do perfil = cum + SHIFT (ver build.py); GRID0 é o
    # deslocamento fracionário da primeira amostra
    salv = byid["salvador"]
    idx_salv = min(range(40000), key=lambda i: hav(track[i], (salv["lat"], salv["lon"])))
    shift = 838.7772960356052 - cum[idx_salv]
    grid0 = math.ceil(shift) - shift

    # trechos aproximados nomeados, em índices do track
    aprox_nomeados = []
    for a_id, b_id, nome in APROX_NOMES:
        ka, kb = byid[a_id]["km"], byid[b_id]["km"]
        for x, y in aprox:
            if cum[x] < kb and cum[y] > ka:
                aprox_nomeados.append((x, y, nome))
    cortes_aprox = [(x, y) for x, y, _ in aprox_nomeados]

    def segmentos(km_a, km_b, eps=0.00005):
        ia = bisect.bisect_left(cum, km_a)
        ib = bisect.bisect_right(cum, km_b)
        cortes = sorted({ia, ib} | {x for x in boat_at if ia < x < ib}
                        | {p for x, y in cortes_aprox for p in (x, y) if ia < p < ib})
        out = []
        for a, b in zip(cortes, cortes[1:]):
            if any(x <= a and b <= y for x, y in cortes_aprox):
                continue  # aproximado: vai como track separado
            if b - a >= 2:
                out.append(rdp_iter(track[a:b], eps))
        return out

    def gpx_texto(titulo, km_a, km_b, paradas, laterais, barcos, eps=0.00005):
        o = ['<?xml version="1.0" encoding="UTF-8"?>',
             '<gpx version="1.1" creator="Rotas de Bike" xmlns="http://www.topografix.com/GPX/1/1">',
             f"<metadata><name>{xesc(titulo)}</name></metadata>"]
        for w in paradas:
            o.append(f'<wpt lat="{w["lat"]:.5f}" lon="{w["lon"]:.5f}"><name>{xesc(w["nome"])}</name>'
                     f'<desc>{xesc(w["tipo"] + " · " + w["resumo"])}</desc></wpt>')
        pontos = 0
        o.append(f"<trk><name>{xesc(titulo)}</name>")
        for sg in segmentos(km_a, km_b, eps):
            pontos += len(sg)
            o.append("<trkseg>" + "".join(
                f'<trkpt lat="{p[0]:.5f}" lon="{p[1]:.5f}"><ele>{round(p[2])}</ele></trkpt>' for p in sg) + "</trkseg>")
        o.append("</trk>")
        for x, y, nome in aprox_nomeados:
            if cum[y] < km_a or cum[x] > km_b:
                continue
            pts = track[x:y + 1]
            pontos += len(pts)
            o.append(f"<trk><name>{xesc(nome)}</name><trkseg>" + "".join(
                f'<trkpt lat="{p[0]:.5f}" lon="{p[1]:.5f}"><ele>{round(p[2])}</ele></trkpt>' for p in pts)
                + "</trkseg></trk>")
        for nome, coords in laterais:
            pontos += len(coords)
            o.append(f"<trk><name>{xesc(nome)}</name><trkseg>" + "".join(
                f'<trkpt lat="{c[1]:.5f}" lon="{c[0]:.5f}"></trkpt>' for c in coords) + "</trkseg></trk>")
        for coords in barcos:
            pontos += len(coords)
            o.append("<trk><name>Barco</name><trkseg>" + "".join(
                f'<trkpt lat="{c[1]:.5f}" lon="{c[0]:.5f}"></trkpt>' for c in coords) + "</trkseg></trk>")
        o.append("</gpx>")
        return "\n".join(o), pontos

    def laterais_de(paradas):
        return [(("Opcional: " if s.get("opcional") else "Bate-volta: ") + s["nome"],
                 dados["laterais"][s["id"]])
                for s in paradas if s.get("lateral") and s["id"] in dados["laterais"]]

    indice = {}
    destino = RAIZ / "public" / "gpx"
    for u in dados["ufs"]:
        paradas = [s for s in dados["stops"] if s["uf"] == u["sigla"]]
        txt, pontos = gpx_texto(u["nome"], 0 if u["de"] == 0 else u["de"] + grid0,
                                u["ate"] + 1 + grid0, paradas, laterais_de(paradas), [])
        arq = destino / (u["sigla"].lower() + ".xml")
        arq.write_text(txt, encoding="utf-8")
        indice[u["sigla"]] = {"arquivo": "gpx/" + arq.name,
                              "nome": dados["gpx"][u["sigla"]]["nome"],
                              "pontos": pontos, "kb": round(arq.stat().st_size / 1024)}
    # inteiro mais leve (~55 m de tolerância) para caber em ciclocomputador;
    # os regionais, que são os de navegar, vão densos (~5 m)
    txt, pontos = gpx_texto("Rota inteira", 0, cum[-1] + 1, dados["stops"],
                            laterais_de(dados["stops"]), dados["barcos"], eps=0.0005)
    arq = destino / "ne.xml"
    arq.write_text(txt, encoding="utf-8")
    indice["NE"] = {"arquivo": "gpx/ne.xml", "nome": dados["gpx"]["NE"]["nome"],
                    "pontos": pontos, "kb": round(arq.stat().st_size / 1024)}
    dados["gpx"] = indice
    (RAIZ / "dados" / "rota.json").write_text(
        json.dumps(dados, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    # densidade: regionais densos e inteiro simplificado
    segs = segmentos(0, cum[-1] + 1)
    segs_ne = segmentos(0, cum[-1] + 1, eps=0.0005)
    dists = [hav(a, b) * 1000 for sg in segs for a, b in zip(sg, sg[1:])]
    print(f"track denso: {len(track)} pontos originais, cum {cum[-1]:.1f} km")
    dists_ne = [hav(a, b) * 1000 for sg in segs_ne for a, b in zip(sg, sg[1:])]
    print(f"GPX inteiro: {pontos} pontos, {indice['NE']['kb']} KB, "
          f"espaçamento mediano {statistics.median(dists_ne):.0f} m; "
          f"regionais densos: track principal {sum(len(s) for s in segs)} pontos, "
          f"espaçamento mediano {statistics.median(dists):.0f} m")
    print("aproximados nomeados:", [(n, round(cum[x]), round(cum[y])) for x, y, n in aprox_nomeados])


if __name__ == "__main__":
    main()
