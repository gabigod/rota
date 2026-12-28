#!/usr/bin/env python3
"""Correções da auditoria de 28/12/2026 + apoios ao longo da rota.

1. Levanta só as cidades do OpenStreetMap (place=city/town com nome; vilas e
   povoados ficam fora, a pedido de Gabriel em 28/12/2026) a até 5 km da
   linha, em blocos via Overpass com cache em apoios-osm-cache.json, e grava
   `apoios` em
   dados/rota.json (nome, km na rota, distância da linha, tipo, lat/lon).
2. Recalcula cidades/gap/água/pernoite de cada etapa a partir dos apoios.
3. Corrige Cerro Sombrero -> Punta Delgada (40,7 km reais, não 0).
4. Alinha a dica de El Calafate -> Cerro Castillo (RP 7 / RN 40).
5. Com --gpx, regenera os GPX (inteiro e regionais) com as paradas atuais,
   laterais, barcos e trechos aproximados como track separado nomeado.
   Sem a flag, os GPX não são tocados.
Não muda a rota principal, o cronograma nem os desvios.
"""
import json
import math
import pathlib
import time
import unicodedata
import urllib.parse
import urllib.request
from xml.sax.saxutils import escape as xesc

RAIZ = pathlib.Path(__file__).resolve().parent.parent
CACHE = RAIZ / "planejamento" / "apoios-osm-cache.json"
ENDPOINTS = ["https://overpass-api.de/api/interpreter",
             "https://overpass.kumi.systems/api/interpreter",
             "https://overpass.private.coffee/api/interpreter"]
PRIO = {"city": 0, "town": 1}
TIPO_PT = {"city": "cidade", "town": "cidade"}


def hav(lat1, lon1, lat2, lon2):
    p = math.radians
    h = (math.sin(p(lat2 - lat1) / 2) ** 2
         + math.cos(p(lat1)) * math.cos(p(lat2)) * math.sin(p(lon2 - lon1) / 2) ** 2)
    return 12742 * math.asin(math.sqrt(h))


def norm(s):
    return unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower().strip()


def baixar_osm(perfil):
    """Overpass em blocos de ~500 km ao longo do perfil, com cache local."""
    centros = [(k, perfil[k][2], perfil[k][1]) for k in range(0, len(perfil), 20)]
    if centros[-1][0] != len(perfil) - 1:
        centros.append((len(perfil) - 1, perfil[-1][2], perfil[-1][1]))
    cache = json.loads(CACHE.read_text(encoding="utf-8")) if CACHE.exists() else {"blocks": {}, "elements": {}}
    blocos = [centros[i:i + 25] for i in range(0, len(centros), 25)]
    faltando = []
    for bi, bloco in enumerate(blocos):
        chave = f"{bloco[0][0]}-{bloco[-1][0]}"
        if chave in cache["blocks"]:
            continue
        coords = ",".join(f"{lat:.5f},{lon:.5f}" for _, lat, lon in bloco)
        q = (f'[out:json][timeout:180];nwr["place"~"^(city|town|village|hamlet)$"]'
             f'["name"](around:5000,{coords});out center tags;')
        ok = False
        for tentativa in range(6):
            ep = ENDPOINTS[(bi + tentativa) % len(ENDPOINTS)]
            try:
                req = urllib.request.Request(
                    ep, data=urllib.parse.urlencode({"data": q}).encode(),
                    headers={"User-Agent": "RotasDeBike/1.0 (planejamento; github gabigod/rota)"})
                with urllib.request.urlopen(req, timeout=200) as r:
                    dados = json.load(r)
                for e in dados.get("elements", []):
                    lat = e.get("lat", e.get("center", {}).get("lat"))
                    lon = e.get("lon", e.get("center", {}).get("lon"))
                    if lat is None:
                        continue
                    cache["elements"][f"{e['type']}/{e['id']}"] = {
                        "osm": f"{e['type']}/{e['id']}", "nome": e["tags"]["name"],
                        "tipo": e["tags"]["place"], "lat": lat, "lon": lon}
                cache["blocks"][chave] = len(dados.get("elements", []))
                ok = True
                print(f"bloco {bi + 1}/{len(blocos)} km {chave}: ok", flush=True)
                break
            except Exception as ex:  # rate limit / timeout: espera e troca de servidor
                print(f"retry bloco {chave} tentativa {tentativa}: {ex!r}"[:160], flush=True)
                time.sleep(10 + tentativa * 10)
        CACHE.write_text(json.dumps(cache, ensure_ascii=False), encoding="utf-8")
        if not ok:
            faltando.append(chave)
        time.sleep(2)
    return list(cache["elements"].values()), faltando


def montar_apoios(dados, elementos):
    perfil = dados["perfil"]
    # grade espacial dos pontos do perfil (1 ponto por km) para achar o km mais perto
    grade = {}
    for k, (_, lon, lat, _uf) in enumerate(perfil):
        grade.setdefault((int(lat * 5), int(lon * 5)), []).append(k)

    def mais_perto(lat, lon):
        melhor, md = None, 1e9
        ci, cj = int(lat * 5), int(lon * 5)
        for di in (-1, 0, 1):
            for dj in (-1, 0, 1):
                for k in grade.get((ci + di, cj + dj), []):
                    d = hav(lat, lon, perfil[k][2], perfil[k][1])
                    if d < md:
                        melhor, md = k, d
        return melhor, md

    paradas = [s for s in dados["stops"] if not s.get("lateral")]
    apoios = []
    for e in elementos:
        if e["tipo"] not in TIPO_PT:
            continue  # só cidades: vila/povoado não entra como apoio
        km, dist = mais_perto(e["lat"], e["lon"])
        if km is None:
            continue
        if dist > 5.0:
            continue
        # parada principal já marcada no mapa: não duplica como apoio
        if any(hav(e["lat"], e["lon"], s["lat"], s["lon"]) < 1.5 for s in paradas
               if abs(s["km"] - km) < 30):
            continue
        apoios.append({"nome": e["nome"], "km": km, "dist": round(dist, 1),
                       "tipo": TIPO_PT[e["tipo"]], "lat": round(e["lat"], 5),
                       "lon": round(e["lon"], 5), "_prio": PRIO[e["tipo"]]})
    # dedupe: mesmo nome a menos de 5 km de rota, ou lugares a menos de 2 km
    # um do outro (nó + polígono da mesma cidade, bairro vizinho): fica o maior
    apoios.sort(key=lambda a: (a["km"], a["_prio"], a["dist"]))
    limpos = []
    for a in apoios:
        dup = None
        for b in reversed(limpos[-40:]):
            if a["km"] - b["km"] > 6:
                break
            if norm(a["nome"]) == norm(b["nome"]) or hav(a["lat"], a["lon"], b["lat"], b["lon"]) < 2:
                dup = b
                break
        if dup is None:
            limpos.append(a)
        elif (a["_prio"], a["dist"]) < (dup["_prio"], dup["dist"]):
            limpos[limpos.index(dup)] = a
    limpos.sort(key=lambda a: a["km"])
    for a in limpos:
        del a["_prio"]
    return limpos


def recalcular_etapas(dados, apoios):
    byid = {s["id"]: s for s in dados["stops"]}
    perfil = dados["perfil"]
    for e in dados["etapas"]:
        a, b = byid[e["de"]], byid[e["para"]]
        if e["de"] == "cerro-sombrero" and e["para"] == "punta-delgada":
            # 40,7 km reais: pedal até a balsa da Primera Angostura + travessia
            e["km"] = round(b["km"] - a["km"], 1)
            trecho = perfil[int(a["km"]):int(b["km"]) + 1]
            e["subida"] = sum(max(0, y[0] - x[0]) for x, y in zip(trecho, trecho[1:]))
            e["max"] = max(x[0] for x in trecho)
        if e.get("barco") and e["km"] == 0:
            continue  # barco puro: sem cidades/gap/água de pedal
        # apoios estritamente entre as duas paradas (sem endpoint duplicado
        # nem cidade do outro lado da água, que cai fora do intervalo de km)
        dentro = [x for x in apoios if a["km"] + 2 < x["km"] < b["km"] - 2]
        e["cidades"] = [[x["nome"], round(x["km"] - a["km"]), x["tipo"]] for x in dentro]
        pos = [0] + [x["km"] - a["km"] for x in dentro] + [e["km"]]
        gap = max(y - x for x, y in zip(pos, pos[1:])) if e["km"] else 0
        quente = e["max"] < 1100 and b["lat"] > -38
        agua = max(1.5, gap / (15 if quente else 20) + 0.5)
        pernoite = gap > 90
        if pernoite:
            agua += 3
        agua = math.ceil(agua * 2) / 2
        if b.get("uf") in ("PR", "SP", "RJ", "MG"):
            agua = min(agua, 5)  # apoio frequente: água limitada, pernoite não
        if b.get("uf") == "CL2" or (-42.2 < b["lat"] < -39.5 and b["lon"] < -71.2) or b["lat"] < -54.4:
            agua = min(agua, 3)
            e["rios"] = True  # riachos no caminho; dormir no meio continua valendo
        e["gap"] = round(gap)
        e["agua"] = agua
        e["pernoite"] = pernoite
        if gap > 120:
            e["multidia"] = True
        else:
            e.pop("multidia", None)


def corrigir_dicas(dados):
    for s in dados["stops"]:
        if s["id"] == "cerro-castillo-cl":
            s["dica"] = ("De El Calafate até aqui o traçado do app vai pelo atalho da RP 7: uns 215 km de "
                         "estepe, com cerca de 79 km de rípio e apoio só em estâncias de beira de estrada. "
                         "A alternativa quase toda asfaltada pela RN 40 é bem mais longa, uns 280 km. "
                         "Vento fortíssimo nos dois caminhos.")
        if s["id"] == "punta-delgada":
            s["dica"] = ("De Cerro Sombrero são uns 33 km de pedal até a balsa da Primera Angostura e mais "
                         "8 km de travessia. A balsa sai várias vezes por dia, mas para quando o vento fica "
                         "forte demais.")


# ---------------- GPX ----------------
APROX = [("rio-gallegos", "san-julian", "Aproximado: Río Gallegos → San Julián (confirmar a estrada)"),
         ("salto", "concordia", "Aproximado: Salto → Concordia (confirmar a travessia)")]


def slug(t):
    t = unicodedata.normalize("NFKD", t).encode("ascii", "ignore").decode().lower()
    return re_sub(t)


def re_sub(t):
    import re
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")


def regenerar_gpx(dados):
    perfil = dados["perfil"]
    byid = {s["id"]: s for s in dados["stops"]}
    aprox_ranges = [(int(byid[a]["km"]), int(byid[b]["km"]), nome) for a, b, nome in APROX]

    def segmentos(km_a, km_b):
        """Perfil entre km_a e km_b, cortado nos saltos de barco e nos trechos
        aproximados (que viram track separado)."""
        segs, atual = [], []
        for k in range(max(0, km_a), min(len(perfil), km_b + 1)):
            if any(x <= k <= y for x, y, _ in aprox_ranges):
                if len(atual) > 1:
                    segs.append(atual)
                atual = []
                continue
            if atual:
                ant = perfil[k - 1]
                if hav(perfil[k][2], perfil[k][1], ant[2], ant[1]) > 15:
                    if len(atual) > 1:
                        segs.append(atual)
                    atual = []
            atual.append(perfil[k])
        if len(atual) > 1:
            segs.append(atual)
        return segs

    def gpx_texto(titulo, km_a, km_b, paradas, laterais):
        o = ['<?xml version="1.0" encoding="UTF-8"?>',
             '<gpx version="1.1" creator="Rotas de Bike" xmlns="http://www.topografix.com/GPX/1/1">',
             f"<metadata><name>{xesc(titulo)}</name></metadata>"]
        for w in paradas:
            o.append(f'<wpt lat="{w["lat"]:.5f}" lon="{w["lon"]:.5f}"><name>{xesc(w["nome"])}</name>'
                     f'<desc>{xesc(w["tipo"] + " · " + w["resumo"])}</desc></wpt>')
        pontos = 0
        o.append(f"<trk><name>{xesc(titulo)}</name>")
        for sg in segmentos(km_a, km_b):
            pontos += len(sg)
            o.append("<trkseg>" + "".join(
                f'<trkpt lat="{p[2]:.5f}" lon="{p[1]:.5f}"><ele>{p[0]}</ele></trkpt>' for p in sg) + "</trkseg>")
        o.append("</trk>")
        for x, y, nome in aprox_ranges:
            if y < km_a or x > km_b:
                continue
            pts = perfil[max(x, km_a):min(y, km_b) + 1]
            pontos += len(pts)
            o.append(f"<trk><name>{xesc(nome)}</name><trkseg>" + "".join(
                f'<trkpt lat="{p[2]:.5f}" lon="{p[1]:.5f}"><ele>{p[0]}</ele></trkpt>' for p in pts)
                + "</trkseg></trk>")
        for nome, coords in laterais:
            pontos += len(coords)
            o.append(f"<trk><name>{xesc(nome)}</name><trkseg>" + "".join(
                f'<trkpt lat="{c[1]:.5f}" lon="{c[0]:.5f}"></trkpt>' for c in coords) + "</trkseg></trk>")
        o.append("</gpx>")
        return "\n".join(o), pontos

    indice = {}
    destino = RAIZ / "public" / "gpx"
    for u in dados["ufs"]:
        paradas = [s for s in dados["stops"] if s["uf"] == u["sigla"]]
        laterais = [(("Opcional: " if s.get("opcional") else "Bate-volta: ") + s["nome"],
                     dados["laterais"][s["id"]])
                    for s in paradas if s.get("lateral") and s["id"] in dados["laterais"]]
        txt, pontos = gpx_texto(u["nome"], u["de"], u["ate"], paradas, laterais)
        arq = destino / (u["sigla"].lower() + ".xml")
        arq.write_text(txt, encoding="utf-8")
        indice[u["sigla"]] = {"arquivo": "gpx/" + arq.name,
                              "nome": "volta-america-do-sul-" + slug(u["nome"]) + ".gpx",
                              "pontos": pontos, "kb": round(arq.stat().st_size / 1024)}
    laterais = [(("Opcional: " if s.get("opcional") else "Bate-volta: ") + s["nome"],
                 dados["laterais"][s["id"]])
                for s in dados["stops"] if s.get("lateral") and s["id"] in dados["laterais"]]
    laterais += [("Barco", c) for c in dados["barcos"]]
    txt, pontos = gpx_texto("Rota inteira", 0, len(perfil) - 1, dados["stops"], laterais)
    arq = destino / "ne.xml"
    arq.write_text(txt, encoding="utf-8")
    indice["NE"] = {"arquivo": "gpx/ne.xml", "nome": "volta-america-do-sul-rota-inteira.gpx",
                    "pontos": pontos, "kb": round(arq.stat().st_size / 1024)}
    dados["gpx"] = indice


def main():
    arq = RAIZ / "dados" / "rota.json"
    dados = json.loads(arq.read_text(encoding="utf-8"))
    elementos, faltando = baixar_osm(dados["perfil"])
    apoios = montar_apoios(dados, elementos)
    dados["apoios"] = apoios
    dados["cidades"] = [[a["nome"], a["lon"], a["lat"]] for a in apoios]
    recalcular_etapas(dados, apoios)
    corrigir_dicas(dados)
    import sys
    if "--gpx" in sys.argv:
        regenerar_gpx(dados)
    arq.write_text(json.dumps(dados, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    from collections import Counter
    print("apoios", len(apoios), Counter(a["tipo"] for a in apoios))
    print("blocos sem cobertura OSM:", faltando or "nenhum")
    print("soma etapas", round(sum(e["km"] for e in dados["etapas"]), 1),
          "total", dados["regiao"]["km"])
    piores = sorted((e for e in dados["etapas"] if e.get("gap")), key=lambda e: -e["gap"])[:10]
    for e in piores:
        print("gap", e["gap"], "km", e["de"], "->", e["para"], "agua", e["agua"],
              "cidades", [c[0] for c in e["cidades"]][:6])


if __name__ == "__main__":
    main()
