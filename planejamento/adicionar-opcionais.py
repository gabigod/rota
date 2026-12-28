#!/usr/bin/env python3
"""Adiciona os 16 desvios opcionais ao dados/rota.json (só acréscimos).

Mecanismo existente: paradas com lateral+opcional ficam fora dos totais e do
cronograma; km_extra é o extra estimado se fizer o desvio (ida e volta desde
a parada âncora `de`, salvo onde a dica diz outra coisa). Coordenadas
conferidas na web em dez/2026 (Wikipedia/OSM/órgãos oficiais); onde o ponto
é entrada/portaria e não o atrativo em si, vai `coord_aprox: true`.
Rodar de novo não duplica: ids já presentes são pulados.
"""
import json
import pathlib

RAIZ = pathlib.Path(__file__).resolve().parent.parent
ARQ = RAIZ / "dados" / "rota.json"

# id, nome, lat, lon, uf, ancora(de), km_extra, dias, resumo, fazer, dica, epoca(meses, texto)|None, extras
OPCIONAIS = [
    ("serra-confusoes", "Serra das Confusões", -9.2302, -43.4492, "PI2", "sao-raimundo", 100, 2,
     "Maior parque nacional do Nordeste: cânions, pinturas rupestres e caatinga preservada, com entrada por Caracol.",
     ["Cânions e mirantes da serra", "Sítios de pinturas rupestres com guia", "Pôr do sol no alto da chapada"],
     "Desvio opcional a partir da rota perto de Caracol (a rota passa pela cidade): são uns 40–55 km até a área de visitação, ida e volta uns 100 km. Guia local é obrigatório e a visita precisa ser combinada antes na sede do parque em Caracol. Melhor de maio a setembro, na seca. Coordenada da entrada por Caracol (aproximada).",
     ([5, 6, 7, 8, 9], "Serra das Confusões na seca: maio a setembro"), {"coord_aprox": True}),
    ("canions-viana", "Cânions do Viana", -9.3429, -44.1865, "PI2", "sao-raimundo", 160, 3,
     "Sistema de vales e paredões avermelhados em Bom Jesus (PI), na transição entre cerrado e caatinga, com mirantes, fendas e a Gruta do Viana.",
     ["Travessia dos cânions entre Bom Jesus e Morro Cabeça no Tempo", "Mirantes e corredores estreitos de pedra", "Gruta do Viana, se o acesso estiver liberado"],
     "Desvio opcional de expedição, fora dos totais e do cronograma: a rota principal passa ao sul, por Caracol, Guaribas e Morro Cabeça no Tempo. Para encaixar pedalando, o caminho é Caracol → Bom Jesus → Cânions do Viana → Morro Cabeça no Tempo, com cerca de 160 km extras e 3 dias a mais. A travessia Bom Jesus–Morro tem uns 109 km de terra e areia fofa, sem água corrente pelo caminho; conte com empurrar a bike em trechos de areião e calor forte. O acesso é por fazendas particulares e o guia local é recomendado: combine antes em Bom Jesus ou Caracol e confirme as condições da estrada. Melhor na seca, de maio a setembro. A linha tracejada no mapa é só uma aproximação, não é o traçado da estrada.",
     ([5, 6, 7, 8, 9], "Cânions do Viana na seca: maio a setembro"), {"coord_aprox": True}),
    ("vinicunca", "Vinicunca (Montanha Colorida)", -13.8702, -71.3030, "PEX", "sicuani", 50, 1,
     "A montanha de faixas coloridas a mais de 5.000 m, perto do Ausangate, entre Cusipata e Pitumarca.",
     ["Mirante da montanha colorida", "Vale Vermelho, se o tempo deixar", "Comunidades de Chillihuani no caminho"],
     "Desvio opcional: do vale (Cusipata, entre Sicuani e Cusco) são uns 30–50 km com transporte local até a trilha e caminhada final em altitude. Não suba carregado de bike até 5.000 m: deixe a bike no vale e vá de transporte local/tour. Melhor de maio a setembro, na seca andina.",
     ([5, 6, 7, 8, 9], "Vinicunca na seca: maio a setembro"), {}),
    ("saltos-monday", "Saltos del Monday", -25.5619, -54.6314, "PY", "ciudad-este", 20, 1,
     "Cachoeira de uns 45 m de altura e 120 m de largura no rio Monday, em Presidente Franco, bem mais tranquila que as Cataratas.",
     ["Mirantes do Parque Municipal Monday", "Passarelas sobre o rio", "Banho só onde for permitido"],
     "Desvio opcional: uns 20 km ida e volta de Ciudad del Este. Dá para ir de bike sem bagagem ou de ônibus local até Presidente Franco. Depois de chuva o rio vem cheio e o espetáculo é maior.",
     None, {}),
    ("el-shincal", "El Shincal de Quimivil", -27.6883, -67.1802, "AR", "belen", 10, 1,
     "Capital inca do sul do império, perto de Londres (Catamarca): praça cerimonial, ushnu e cerros sagrados.",
     ["Praça central e plataforma cerimonial", "Subir nos cerros gêmeos para ver o desenho da cidade", "Museu do sítio"],
     "Desvio opcional curtinho: uns 5 km da Ruta 40 perto de Londres, 10 km ida e volta a partir da rota (perto de Belén). Estrada de terra boa no final. Vá de manhã, que o calor do vale aperta.",
     None, {}),
    ("death-road", "Death Road e Coroico", -16.2903, -67.8271, "BO", "la-paz", 0, 1,
     "A estrada antiga dos Yungas: descida de bike de uns 64 km do altiplano (4.600 m) até a selva de Coroico, com penhascos o caminho todo.",
     ["Descida guiada pela estrada antiga", "Coroico, café e piscina depois da descida", "Cachoeiras no caminho"],
     "Desvio opcional de tour de 1 dia saindo de La Paz (a bike de viagem fica na cidade): as agências levam até La Cumbre e descem com bike própria e carro de apoio. Melhor de maio a outubro, na seca; na chuva a estrada fica escorregadia e perigosa de verdade.",
     ([5, 6, 7, 8, 9, 10], "Death Road na seca: maio a outubro"), {}),
    ("sillustani", "Sillustani", -15.7211, -70.1583, "PEX", "puno", 30, 1,
     "Torres funerárias (chullpas) pré-incas e incas numa península sobre o lago Umayo, perto de Puno.",
     ["Chullpas de pedra de até 12 m", "Vista do lago Umayo", "Comunidade de Atuncolla no caminho"],
     "Desvio opcional: uns 30 km extras no caminho de Puno para Sicuani (desvio por Atuncolla e volta à estrada). Altiplano plano e ventoso; vá cedo e leve agasalho.",
     None, {}),
    ("ponta-do-mel", "Ponta do Mel e Dunas do Rosado", -4.9538, -36.8835, "RN", "macau", 60, 1,
     "Onde o sertão encontra o mar: falésias, farol e as dunas avermelhadas do Rosado, segunda maior área de dunas do Brasil.",
     ["Mirante das Cruzes e falésias", "Dunas do Rosado (APA)", "Praia da Ponta do Mel"],
     "Desvio opcional contando ida e volta desde Areia Branca (uns 60 km); a rota passa perto pela RN-404, então confira no mapa offline — o extra real pode cair bastante. Vento forte quase sempre: protetor, água e óculos ajudam.",
     None, {}),
    ("costa-do-conde", "Costa do Conde (Coqueirinho, Tabatinga e Tambaba)", -7.3253, -34.7981, "PB", "joao-pessoa", 30, 1,
     "Falésias coloridas e piscinas naturais no litoral sul da Paraíba: Tabatinga, Coqueirinho e Tambaba em sequência.",
     ["Mirante Dedo de Deus, em Coqueirinho", "Piscinas naturais na maré baixa", "Tambaba e seu coqueiro sobre a pedra"],
     "Desvio opcional a partir de João Pessoa: uns 20–40 km extras pela PB-008, dependendo de até onde descer (Tabatinga, Coqueirinho ou Tambaba). As piscinas e a caminhada entre praias só funcionam na maré baixa — confira a tábua de marés.",
     None, {}),
    ("pali-aike", "Parque Nacional Pali Aike", -52.1000, -69.7333, "CL4", "punta-delgada", 54, 1,
     "Campo vulcânico na estepe patagônica: cratera, tubos de lava e a caverna onde viveram os primeiros habitantes da região.",
     ["Cratera do vulcão Pali Aike", "Cueva de Pali Aike", "Laguna Ana e a estepe sem fim"],
     "Desvio opcional: uns 52–56 km ida e volta de Punta Delgada, por estrada de rípio e vento patagônico. O parque fecha no inverno — confirme a abertura com a CONAF antes de desviar. Leve toda a água: não há apoio no caminho.",
     ([10, 11, 12, 1, 2, 3, 4], "Pali Aike aberto fora do inverno (confirmar com a CONAF)"), {}),
    ("lago-puelo", "Parque Nacional Lago Puelo", -42.0891, -71.6179, "AR", "el-bolson", 34, 1,
     "Lago glacial turquesa cercado de floresta valdiviana, a poucos km de El Bolsón, na Comarca Andina.",
     ["Mirante do lago e praia de pedras", "Trilhas curtas na floresta", "Passeio de barco, se estiver saindo"],
     "Desvio opcional: uns 30–38 km ida e volta de El Bolsón, asfalto e trecho final de terra. Dá para fazer sem bagagem e voltar para dormir em El Bolsón.",
     None, {}),
    ("grutas-del-palacio", "Grutas del Palacio", -33.2761, -57.1333, "UY", "trinidad-uy", 90, 1,
     "Gruta de arenito sustentada por centenas de colunas de pedra, coração do Geoparque Mundial UNESCO de Flores.",
     ["A gruta das colunas", "Trilha curta no entorno", "Geoparque e museu em Trinidad"],
     "Desvio opcional: até uns 90 km ida e volta de Trinidad (a gruta fica a uns 45 km da cidade, perto da Ruta 14). Se a rota passar pela Ruta 3, o extra cai — confira no mapa. Estrada de terra no final; confira dias e horários de abertura.",
     None, {}),
    ("prudentopolis", "Prudentópolis (Salto São João)", -25.0748, -50.9999, "PR", "guarapuava", 44, 1,
     "Terra das cachoeiras gigantes e da cultura ucraniana: o Salto São João cai 84 m numa fenda da escarpa da Esperança.",
     ["Mirantes do Salto São João (84 m)", "Centro de Prudentópolis e igrejas ucranianas", "Se sobrar perna: Salto São Francisco (196 m)"],
     "Desvio opcional: o Salto São João fica a uns 22 km do centro de Prudentópolis (44 km ida e volta), parte em estrada de terra. O Salto São Francisco, o maior do Sul, é outro passeio: uns 100 km ida e volta, boa parte de terra — só com tempo e tempo seco. Confira dias de abertura dos parques.",
     None, {}),
    ("cananeia-cardoso", "Cananéia e Ilha do Cardoso", -25.1845, -47.9763, "SP", "registro", 100, 2,
     "Cidade histórica do litoral sul paulista e ilha-parque de Mata Atlântica, praias vazias e comunidades caiçaras.",
     ["Centro histórico de Cananéia", "Barco até a Ilha do Cardoso (Marujá)", "Trilhas e praias da ilha"],
     "Variante opcional com barco: uns 90–110 km extras a partir de Registro até Cananéia e a travessia de barco para a Ilha do Cardoso (sem ponte; combine a embarcação antes e confirme se levam a bike). Coordenada aproximada da ilha. É variante: não entra nos totais nem no cronograma.",
     None, {"variante": True, "barco": True, "coord_aprox": True}),
    ("ilha-do-mel", "Ilha do Mel", -25.5117, -48.3389, "PR", "curitiba", 80, 2,
     "Ilha sem carros na boca da baía de Paranaguá: Farol das Conchas, Fortaleza e Gruta das Encantadas, tudo a pé ou de bike.",
     ["Farol das Conchas e Nova Brasília", "Gruta das Encantadas na maré baixa", "Fortaleza Nossa Senhora dos Prazeres"],
     "Variante opcional com barco: uns 70–90 km extras a partir de Curitiba/Morretes até Pontal do Sul ou Paranaguá e a barca para a ilha (confirme horários e se levam a bike). É variante: não entra nos totais nem no cronograma.",
     None, {"variante": True, "barco": True}),
    ("laguna-blanca", "Parque Nacional Laguna Blanca", -39.0333, -70.4000, "AR", "zapala", 50, 1,
     "Lagoa de estepe com cisnes-de-pescoço-preto, flamingos e cones vulcânicos, entre Zapala e Junín de los Andes.",
     ["Mirante da laguna e aves aquáticas", "Cones vulcânicos Mellizos", "Estepe patagônica sem fim"],
     "Desvio opcional: uns 50 km extras no trecho Zapala → Junín de los Andes (o parque fica a uns 30 km de Zapala). Vento e sol forte na estepe: leve água e proteção. Confira a abertura do parque antes de desviar.",
     None, {}),
]


def main():
    dados = json.loads(ARQ.read_text(encoding="utf-8"))
    stops = dados["stops"]
    por_id = {s["id"]: s for s in stops}
    adicionados = []
    for (sid, nome, lat, lon, uf, ancora, km_extra, dias, resumo, fazer, dica, epoca, extras) in OPCIONAIS:
        if sid in por_id:
            continue
        base = por_id[ancora]
        stop = {
            "id": sid, "nome": nome, "lat": lat, "lon": lon, "tipo": "Atração",
            "dias": dias, "lateral": True, "opcional": True, "km_extra": km_extra,
            "resumo": resumo, "fazer": fazer, "dica": dica,
            "uf": uf, "km": base["km"], "de": ancora,
            **extras,
        }
        # entra logo depois da âncora e dos laterais que já saem dela
        pos = stops.index(base) + 1
        while pos < len(stops) and stops[pos].get("lateral") and stops[pos].get("de") == ancora:
            pos += 1
        stops.insert(pos, stop)
        por_id[sid] = stop
        # linha tracejada aproximada âncora -> atrativo (não é traçado de estrada)
        dados.setdefault("laterais", {})[sid] = [[base["lon"], base["lat"]], [lon, lat]]
        if epoca:
            dados.setdefault("epocas", {})[sid] = {"m": epoca[0], "t": epoca[1]}
        adicionados.append(sid)
    if adicionados:
        dados["regiao"]["km_opcionais"] = dados["regiao"].get("km_opcionais", 0) + sum(
            o[6] for o in OPCIONAIS if o[0] in adicionados)
        ARQ.write_text(json.dumps(dados, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print("adicionados:", adicionados or "nenhum (já estavam)")
    print("paradas:", len(stops), "| km rota:", dados["regiao"]["km"],
          "| km opcionais:", dados["regiao"].get("km_opcionais"))


if __name__ == "__main__":
    main()
