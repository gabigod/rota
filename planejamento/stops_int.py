INTERIOR = True
SEGS = [
 ('gpx', 'n8.gpx', None, (-2.7536, -42.8247)),
 ('gpx', 'i1.gpx', None, None),
 ('gpx', 'i2.gpx', None, None),
 ('gpx', 'i3.gpx', None, None),
 ('gpx', 'i4.gpx', None, None),
 ('gpx', 'i5.gpx', None, None),
 ('gpx', 'i6.gpx', None, None),
]
NORTE = []; VE_KEEP = set(); AND = []; VOLTA = []
REMOVE = {'sao-luis'}
UF_NAMES = {'PI2': 'Piauí (sertão)', 'BA2': 'Bahia (oeste)', 'GO2': 'Goiás (oeste)', 'BO': 'Bolívia', 'TO': 'Tocantins', 'GO': 'Goiás', 'DF': 'Distrito Federal', 'MT': 'Mato Grosso'}

INT = [
 dict(id='chapadinha', nome='Chapadinha', lat=-3.7417, lon=-43.36, tipo='Apoio', dias=0,
      resumo='Saindo dos Lençóis, a rota deixa o litoral e entra no interior.',
      fazer=['Reabastecer'],
      dica='Daqui em diante o calor aumenta e as cidades ficam mais espaçadas.'),
 dict(id='piripiri', nome='Piripiri', lat=-4.2733, lon=-41.7769, tipo='Apoio', dias=1,
      resumo='Cidade base para o Parque Nacional de Sete Cidades.',
      fazer=['Bate-volta de bike até Sete Cidades'],
      dica='Deixe a bagagem na pousada e vá leve até o parque.'),
 dict(id='sete-cidades', nome='Sete Cidades', lat=-4.10, lon=-41.71, tipo='Imperdível', dias=1, lateral=True, km_extra=50,
      resumo='Formações de pedra que parecem ruínas de cidades, com pinturas rupestres.',
      fazer=['Circuito das sete "cidades" de pedra', 'Pedra do Elefante e Arco do Triunfo', 'Cachoeira do Riachão'],
      dica='Dentro do parque dá para pedalar boa parte do circuito.'),
 dict(id='teresina', nome='Teresina', lat=-5.0919, lon=-42.8034, tipo='Base', dias=1,
      resumo='Capital do Piauí, entre os rios Parnaíba e Poti. Uma das capitais mais quentes do Brasil.',
      fazer=['Encontro dos Rios', 'Revisão da bike antes do sertão'],
      dica='Pedale de madrugada e pare nas horas mais quentes.'),
 dict(id='floriano', nome='Floriano', lat=-6.7669, lon=-43.0225, tipo='Apoio', dias=0,
      resumo='Cidade à beira do Rio Parnaíba, no caminho para o sul do Piauí.',
      fazer=['Orla do Parnaíba'],
      dica='Trecho longo de BR. Leve muita água.'),
 dict(id='canto-buriti', nome='Canto do Buriti', lat=-8.11, lon=-42.94, tipo='Apoio', dias=0,
      resumo='Apoio no sertão a caminho da Serra da Capivara.',
      fazer=['Reabastecer'],
      dica='Poucas cidades e muito sol. Saia cedo.'),
 dict(id='sao-raimundo', nome='São Raimundo Nonato', lat=-9.0156, lon=-42.6994, tipo='Base', dias=3,
      resumo='Cidade base da Serra da Capivara.',
      fazer=['Museu do Homem Americano', 'Visitas ao parque com guia'],
      dica='Fique pelo menos 2 dias de parque. Vale cada minuto.'),
 dict(id='capivara', nome='Serra da Capivara', lat=-8.84, lon=-42.55, tipo='Imperdível', dias=0, lateral=True, km_extra=0, de='sao-raimundo',
      resumo='Maior concentração de pinturas rupestres das Américas, entre paredões e cânions. Patrimônio da Humanidade.',
      fazer=['Boqueirão da Pedra Furada', 'Baixão das Andorinhas ao pôr do sol', 'Toca do Boqueirão do Sítio da Pedra Furada'],
      dica='Guia obrigatório. Os circuitos são feitos de carro com o guia ou a pé.'),
 dict(id='corrente', nome='Corrente', lat=-10.4436, lon=-45.1622, tipo='Apoio', dias=1,
      resumo='Última cidade do Piauí, perto das divisas com a Bahia e o Tocantins.',
      fazer=['Descansar depois do trecho longo desde São Raimundo'],
      dica='São uns 390 km de sertão desde São Raimundo Nonato, com poucos apoios. Planeje água e comida.'),
 dict(id='formosa-rio-preto', nome='Formosa do Rio Preto', lat=-11.0483, lon=-45.1931, tipo='Atenção', dias=1,
      resumo='Cidade do oeste da Bahia, na porta do Jalapão.',
      fazer=['Reabastecer tudo: água, comida e peças'],
      dica='Daqui até Mateiros são uns 185 km de estrada de terra e areia, quase sem nada no caminho. Leve comida para 3 dias e uns 8 litros de água.'),
 dict(id='mateiros', nome='Mateiros e o Jalapão', lat=-10.5469, lon=-46.4189, tipo='Imperdível', dias=4,
      resumo='Coração do Jalapão: dunas douradas, fervedouros de água que não deixa afundar e cachoeiras no cerrado.',
      fazer=['Fervedouros do Ceiça e Bela Vista', 'Dunas do Jalapão ao pôr do sol', 'Cachoeira da Formiga', 'Serra do Espírito Santo'],
      dica='Muita areia: pneus largos e pouca pressão ajudam. Melhor época: maio a setembro, na seca.'),
 dict(id='ponte-alta', nome='Ponte Alta do Tocantins', lat=-10.7481, lon=-47.5353, tipo='Atração', dias=1,
      resumo='Saída oeste do Jalapão.',
      fazer=['Cânion Sussuapara', 'Pedra Furada'],
      dica='O trecho Mateiros–Ponte Alta também tem muita terra e areia.'),
 dict(id='natividade', nome='Natividade', lat=-11.7097, lon=-47.7228, tipo='Atração', dias=1,
      resumo='Cidade histórica do ciclo do ouro, a mais antiga do Tocantins.',
      fazer=['Centro histórico e ruínas da Igreja de São João', 'Joias de filigrana dos ourives locais'],
      dica='Asfalto de volta. Bom lugar para lavar a bike depois do Jalapão.'),
 dict(id='arraias', nome='Arraias', lat=-12.93, lon=-46.94, tipo='Apoio', dias=0,
      resumo='Cidade serrana no sul do Tocantins.',
      fazer=['Reabastecer'],
      dica='Começam as subidas rumo ao planalto de Goiás.'),
 dict(id='campos-belos', nome='Campos Belos', lat=-13.0367, lon=-46.7711, tipo='Apoio', dias=0,
      resumo='Primeira cidade de Goiás.',
      fazer=['Reabastecer'],
      dica='A estrada até Cavalcante passa pelo território quilombola Kalunga.'),
 dict(id='cavalcante', nome='Cavalcante', lat=-13.7975, lon=-47.4583, tipo='Atração', dias=2,
      resumo='Cidade das cachoeiras do norte da Chapada dos Veadeiros e do povo Kalunga.',
      fazer=['Cachoeira Santa Bárbara (água azul turquesa)', 'Cachoeira do Prata'],
      dica='Santa Bárbara exige guia kalunga e tem limite de visitantes por dia. Reserve antes.'),
 dict(id='alto-paraiso', nome='Alto Paraíso e Veadeiros', lat=-14.1325, lon=-47.5097, tipo='Imperdível', dias=4,
      resumo='Chapada dos Veadeiros: cânions, cristais e cachoeiras no cerrado mais alto do Brasil Central.',
      fazer=['Parque Nacional (Saltos do Rio Preto e Cânions)', 'Vale da Lua', 'Vila de São Jorge'],
      dica='Melhor época: maio a setembro, quando as trilhas e estradas estão secas.'),
 dict(id='brasilia', nome='Brasília', lat=-15.7939, lon=-47.8828, tipo='Base', dias=2,
      resumo='Capital do Brasil, com a arquitetura de Niemeyer e ciclovias largas.',
      fazer=['Eixo Monumental e Esplanada', 'Catedral e Congresso', 'Pôr do sol no Lago Paranoá'],
      dica='Bom lugar para revisão completa e compra de peças antes do Mato Grosso.'),
 dict(id='pirenopolis', nome='Pirenópolis', lat=-15.8508, lon=-48.9592, tipo='Atração', dias=2,
      resumo='Cidade colonial do ouro, cercada de cachoeiras.',
      fazer=['Centro histórico', 'Cachoeiras do Abade e do Rosário'],
      dica='Muito movimentada no fim de semana. Chegue durante a semana.'),
 dict(id='barra-garcas', nome='Barra do Garças', lat=-15.89, lon=-52.2567, tipo='Base', dias=1,
      resumo='Divisa Goiás–Mato Grosso, no encontro dos rios Araguaia e Garças.',
      fazer=['Parque da Serra Azul', 'Praias do Araguaia na seca'],
      dica='Trecho longo de soja e retas a partir daqui. Vento contra é comum.'),
 dict(id='primavera', nome='Primavera do Leste', lat=-15.56, lon=-54.29, tipo='Apoio', dias=0,
      resumo='Cidade agrícola no meio do cerrado mato-grossense.',
      fazer=['Reabastecer'],
      dica='Muitos caminhões de grãos. Acostamento costuma ser bom.'),
 dict(id='chapada-guimaraes', nome='Chapada dos Guimarães', lat=-15.4606, lon=-55.7494, tipo='Imperdível', dias=2,
      resumo='Paredões vermelhos e cachoeiras na borda do planalto, com vista para a planície até Cuiabá.',
      fazer=['Cachoeira Véu de Noiva', 'Mirante do Centro Geodésico', 'Cidade de Pedra'],
      dica='Da Chapada até Cuiabá é uma descida longa e gostosa.'),
 dict(id='cuiaba', nome='Cuiabá', lat=-15.6010, lon=-56.0974, tipo='Base', dias=2,
      resumo='Capital do Mato Grosso e porta do Pantanal.',
      fazer=['Peixaria e comida pantaneira', 'Comprar o que faltar antes do Pantanal'],
      dica='Muito quente. Durma no ar-condicionado e pedale cedo.'),
 dict(id='pocone', nome='Poconé', lat=-16.2567, lon=-56.6231, tipo='Base', dias=1,
      resumo='Início da Transpantaneira.',
      fazer=['Ida e volta pela Transpantaneira até Porto Jofre'],
      dica='Deixe a bagagem em Poconé e vá leve pela Transpantaneira.'),
 dict(id='transpantaneira', nome='Transpantaneira', lat=-17.36, lon=-56.77, tipo='Imperdível', dias=4, lateral=True, km_extra=293,
      resumo='Estrada de terra de uns 145 km no meio do Pantanal, com mais de 100 pontes de madeira e bichos o tempo todo.',
      fazer=['Jacarés, capivaras, tuiuiús e araras na beira da estrada', 'Passeio de barco em Porto Jofre para ver onças'],
      dica='Melhor época: julho a outubro, na seca. Pousadas pelo caminho aceitam ciclistas.'),
 dict(id='caceres', nome='Cáceres', lat=-16.0703, lon=-57.6814, tipo='Base', dias=1,
      resumo='Cidade histórica à beira do Rio Paraguai, última parada no Brasil.',
      fazer=['Orla do Rio Paraguai', 'Carimbo de saída na Polícia Federal'],
      dica='Troque reais por bolivianos aqui ou na fronteira. No interior da Bolívia o dinheiro vivo ainda manda.'),
 dict(id='san-matias', nome='San Matías', lat=-16.36, lon=-58.40, tipo='Divisa', dias=0,
      resumo='Entrada na Bolívia, numa fronteira pequena e tranquila.',
      fazer=['Carimbo de entrada na Bolívia'],
      dica='Para brasileiro basta o RG, mas leve o passaporte também. Confira se ainda pedem certificado de febre amarela.'),
 dict(id='san-ignacio-v', nome='San Ignacio de Velasco', lat=-16.3667, lon=-60.95, tipo='Atração', dias=2,
      resumo='Missões jesuíticas da Chiquitania, com igrejas de madeira pintada, Patrimônio da Humanidade.',
      fazer=['Igreja missionária de San Ignacio', 'Opcional: San Miguel e Santa Ana, missões vizinhas'],
      dica='Parte da estrada desde San Matías é de terra. Confira as condições antes, principalmente na chuva.'),
 dict(id='concepcion', nome='Concepción', lat=-16.13, lon=-62.02, tipo='Atração', dias=1,
      resumo='A missão jesuítica mais bem restaurada da Chiquitania.',
      fazer=['Catedral e museu missional'],
      dica='Daqui até Santa Cruz a estrada é asfaltada.'),
 dict(id='santa-cruz', nome='Santa Cruz de la Sierra', lat=-17.7833, lon=-63.1822, tipo='Pausa', dias=3,
      resumo='Maior cidade da Bolívia, quente e moderna. Ponto de pausa no planejamento.',
      fazer=['Praça 24 de Setembro', 'Revisão completa da bike', 'Chip de celular e bolivianos'],
      dica='Daqui a rota sobe os Andes: Samaipata, Sucre, Potosí e o Salar de Uyuni.'),
]

SEGS += [('gpx', 'b1.gpx', None, None), ('gpx', 'b2.gpx', None, None), ('gpx', 'b3.gpx', None, None)]
UF_NAMES.update({'CL': 'Chile', 'AR': 'Argentina'})
for x in INT:
    if x['id'] == 'santa-cruz':
        x['tipo'] = 'Base'
        x['resumo'] = 'Maior cidade da Bolívia, quente e moderna. Último descanso antes de subir os Andes.'
INT += [
 dict(id='samaipata', nome='Samaipata', lat=-18.1797, lon=-63.8758, tipo='Atração', dias=2,
      resumo='Vila tranquila nos primeiros morros dos Andes, cheia de viajantes.',
      fazer=['El Fuerte, sítio arqueológico pré-inca, Patrimônio da Humanidade', 'Parque Nacional Amboró e suas samambaias gigantes'],
      dica='Começa aqui a subida para o altiplano. Daqui até Potosí você sai de uns 400 m para mais de 4.000 m.'),
 dict(id='aiquile', nome='Aiquile', lat=-18.2025, lon=-65.1817, tipo='Apoio', dias=0,
      resumo='Cidade de apoio nos vales secos entre Samaipata e Sucre.',
      fazer=['Reabastecer'],
      dica='Estrada sobe e desce o tempo todo pelos vales. Pedale devagar e aclimate aos poucos.'),
 dict(id='sucre', nome='Sucre', lat=-19.0333, lon=-65.2627, tipo='Base', dias=3,
      resumo='A cidade branca, capital constitucional da Bolívia, Patrimônio da Humanidade, a 2.800 m.',
      fazer=['Centro histórico e Casa da Liberdade', 'Parque Cretácico com pegadas de dinossauros', 'Mercado Central'],
      dica='Ótima para descansar e aclimatar antes de Potosí. Aqui cartão funciona bem.'),
 dict(id='potosi', nome='Potosí', lat=-19.5836, lon=-65.7531, tipo='Base', dias=2,
      resumo='Uma das cidades mais altas do mundo, a uns 4.000 m, ao pé do Cerro Rico.',
      fazer=['Casa da Moeda', 'Visita às minas do Cerro Rico com guia'],
      dica='Altitude séria: durma bem e beba muita água. Não pegue água de rio perto das minas.'),
 dict(id='uyuni', nome='Uyuni', lat=-20.4597, lon=-66.8250, tipo='Base', dias=2,
      resumo='Porta do Salar de Uyuni, o maior deserto de sal do mundo.',
      fazer=['Cemitério de trens', 'Comprar comida e água para a Rota das Lagunas'],
      dica='Último lugar para estocar comida antes de uns 400 km quase sem nada. Dinheiro vivo: o parque cobra entrada.'),
 dict(id='salar', nome='Salar de Uyuni', lat=-20.2425, lon=-67.6253, tipo='Imperdível', dias=2, lateral=True, km_extra=150, de='uyuni',
      resumo='Planície branca de sal até o horizonte, com a Ilha Incahuasi coberta de cactos no meio.',
      fazer=['Pedalar no sal de Colchani até a Ilha Incahuasi', 'Acampar no salar e ver o céu à noite'],
      dica='Só dá para pedalar no sal seco, mais ou menos de abril a novembro. Na época de chuva o salar alaga e o sal estraga a bike. Leve óculos escuros e protetor: o reflexo queima.'),
 dict(id='san-juan', nome='San Juan', lat=-20.98, lon=-67.77, tipo='Apoio', dias=0,
      resumo='Vila no sul do salar, último povoado com alguma estrutura antes das lagunas.',
      fazer=['Hostal de sal', 'Reabastecer água'],
      dica='Daqui para frente é areia, costela de vaca e vento contra à tarde.'),
 dict(id='laguna-colorada', nome='Laguna Colorada', lat=-22.2, lon=-67.78, tipo='Imperdível', dias=1,
      resumo='Lagoa vermelha cheia de flamingos, a uns 4.300 m, na Reserva Eduardo Avaroa.',
      fazer=['Ver os flamingos', 'Dormir no refúgio'],
      dica='Noites abaixo de -10 °C. Saco de dormir bom e o filtro de água dentro dele.'),
 dict(id='laguna-verde', nome='Laguna Verde', lat=-22.79, lon=-67.82, tipo='Imperdível', dias=1,
      resumo='Lagoa verde ao pé do vulcão Licancabur, logo antes da fronteira com o Chile.',
      fazer=['Gêiseres Sol de Mañana no caminho, a quase 5.000 m', 'Termas de Polques'],
      dica='O trecho das lagunas é o mais duro da viagem: areia, altitude e frio. Plano B: fazer de jipe em 3 dias com a bike no teto.'),
 dict(id='san-pedro', nome='San Pedro de Atacama', lat=-22.9087, lon=-68.1997, tipo='Base', dias=3,
      resumo='Vila no deserto do Atacama, o deserto não polar mais seco do mundo.',
      fazer=['Vale da Lua ao pôr do sol (dá para ir de bike)', 'Lagunas Altiplânicas', 'Observação de estrelas'],
      dica='Da fronteira até aqui é uma descida de uns 2.000 m em 40 km. Freios em dia.'),
 dict(id='jama', nome='Paso de Jama', lat=-23.24, lon=-67.03, tipo='Divisa', dias=0,
      resumo='Fronteira Chile–Argentina a uns 4.200 m, num asfalto bom e quase sem tráfego.',
      fazer=['Carimbos de saída do Chile e entrada na Argentina'],
      dica='De San Pedro até aqui são uns 160 km quase sempre subindo, sem nada no meio. Leve água para 2 dias.'),
 dict(id='susques', nome='Susques', lat=-23.4031, lon=-66.3667, tipo='Apoio', dias=1,
      resumo='Primeira vila na Argentina, com uma igreja de adobe muito antiga.',
      fazer=['Igreja de Susques'],
      dica='Vento forte à tarde no altiplano. Pedale de manhã.'),
 dict(id='salinas-grandes', nome='Salinas Grandes', lat=-23.63, lon=-65.85, tipo='Atração', dias=0,
      resumo='Salar branco cortado pela estrada, a uns 3.400 m.',
      fazer=['Fotos no sal ao lado da estrada'],
      dica='Logo depois começa a subida da Cuesta de Lipán até uns 4.170 m.'),
 dict(id='purmamarca', nome='Purmamarca', lat=-23.7447, lon=-65.4986, tipo='Imperdível', dias=2,
      resumo='Vila ao pé do Cerro de los Siete Colores, na entrada da Quebrada de Humahuaca.',
      fazer=['Paseo de los Colorados', 'Opcional: subir a Quebrada até Tilcara e Humahuaca'],
      dica='A descida da Cuesta de Lipán até aqui tem mais de 1.800 m. Uma das melhores descidas da viagem.'),
 dict(id='jujuy', nome='San Salvador de Jujuy', lat=-24.1858, lon=-65.2995, tipo='Apoio', dias=0,
      resumo='Capital de Jujuy, já fora do altiplano.',
      fazer=['Lojas de bike e peças'],
      dica='Aqui volta o calor e o verde.'),
 dict(id='salta', nome='Salta', lat=-24.7829, lon=-65.4232, tipo='Pausa', dias=4,
      resumo='Salta la Linda: cidade colonial, empanadas e vinho. Ponto de pausa no planejamento.',
      fazer=['Centro e Catedral', 'Teleférico do San Bernardo', 'Revisão completa da bike'],
      dica='Daqui a rota segue para o sul pela Ruta 40: Cafayate, os vinhedos e depois Mendoza.'),
]

SEGS += [('gpx', 'c1.gpx', None, None), ('gpx', 'c2.gpx', None, None)]
for x in INT:
    if x['id'] == 'salta':
        x['tipo'] = 'Base'
        x['resumo'] = 'Salta la Linda: cidade colonial, empanadas e vinho. Início da Ruta 40 rumo ao sul.'
        x['dica'] = 'Boa cidade para revisão completa antes da Ruta 40.'
INT += [
 dict(id='conchas', nome='Quebrada de las Conchas', lat=-25.86, lon=-65.68, tipo='Imperdível', dias=0,
      resumo='Cânion de rochas vermelhas e esculpidas pelo vento ao longo da Ruta 68.',
      fazer=['Garganta del Diablo', 'Anfiteatro, com acústica natural'],
      dica='Pedale de manhã: à tarde o vento costuma soprar forte de frente.'),
 dict(id='cafayate', nome='Cafayate', lat=-26.0733, lon=-65.9761, tipo='Base', dias=2,
      resumo='Vila dos vinhedos de altitude e do vinho torrontés.',
      fazer=['Vinícolas com visita de bike', 'Sorvete de vinho na praça'],
      dica='A partir daqui você está na Ruta 40, a estrada mais famosa da Argentina.'),
 dict(id='quilmes', nome='Ruínas de Quilmes', lat=-26.4686, lon=-66.0353, tipo='Atração', dias=0, lateral=True, km_extra=10, de='cafayate',
      resumo='Ruínas da maior cidade pré-hispânica da Argentina, na encosta da serra.',
      fazer=['Subir até o mirante das ruínas'],
      dica='Fica a uns 5 km da Ruta 40, por estrada de terra.'),
 dict(id='santa-maria', nome='Santa María', lat=-26.6966, lon=-66.0461, tipo='Apoio', dias=0,
      resumo='Cidade de apoio no vale de Santa María, em Catamarca.',
      fazer=['Reabastecer'],
      dica='Trecho seco e com vento.'),
 dict(id='belen', nome='Belén', lat=-27.6497, lon=-67.0328, tipo='Apoio', dias=1,
      resumo='Capital do poncho, com tecelagens tradicionais.',
      fazer=['Tecelagens de ponchos', 'Virgem de Belén no morro'],
      dica='Trecho longo e árido até Chilecito. Água extra.'),
 dict(id='chilecito', nome='Chilecito', lat=-29.1625, lon=-67.4975, tipo='Base', dias=1,
      resumo='Cidade ao pé do Famatina, com o antigo cabo aéreo das minas de ouro.',
      fazer=['Estação do Cablecarril do Famatina'],
      dica='Daqui sobe a Cuesta de Miranda, estrada de curvas em rocha vermelha.'),
 dict(id='villa-union', nome='Villa Unión', lat=-29.3136, lon=-68.2244, tipo='Base', dias=2,
      resumo='Base para Talampaya.',
      fazer=['Bate-volta até o Parque Nacional Talampaya'],
      dica='Depois da Cuesta de Miranda, descida até o vale.'),
 dict(id='talampaya', nome='Talampaya e Ischigualasto', lat=-29.80, lon=-67.83, tipo='Imperdível', dias=2, lateral=True, km_extra=110, de='villa-union',
      resumo='Paredões vermelhos de Talampaya e o Vale da Lua de Ischigualasto, cheio de fósseis de dinossauros. Patrimônio da Humanidade.',
      fazer=['Cânion de Talampaya', 'Circuito de Ischigualasto (Bocha, Submarino)'],
      dica='Os circuitos dentro dos parques são guiados, geralmente de carro. A bike vai até a entrada.'),
 dict(id='jachal', nome='San José de Jáchal', lat=-30.2414, lon=-68.7464, tipo='Apoio', dias=1,
      resumo='Cidade de oásis no norte de San Juan.',
      fazer=['Moinhos antigos e casas de adobe'],
      dica='Entre Villa Unión e Jáchal a Ruta 40 passa por Guandacol e trechos sem nada.'),
 dict(id='san-juan-ar', nome='San Juan', lat=-31.5375, lon=-68.5364, tipo='Base', dias=1,
      resumo='Capital da província, plana e ensolarada.',
      fazer=['Vinícolas e azeite', 'Ciclovias da cidade'],
      dica='Calor forte no verão. Pedale cedo.'),
 dict(id='mendoza', nome='Mendoza', lat=-32.8895, lon=-68.8458, tipo='Pausa', dias=4,
      resumo='Capital do vinho argentino, com os Andes mais altos ao fundo. Ponto de pausa no planejamento.',
      fazer=['Vinícolas de Maipú de bike', 'Parque San Martín', 'Opcional: mirante do Aconcágua'],
      dica='Daqui a rota segue para o sul pela Ruta 40 até a Patagônia: Malargüe, Neuquén e Bariloche.'),
]

SEGS += [('gpx', 'd1.gpx', None, None), ('gpx', 'd2.gpx', None, None)]
for x in INT:
    if x['id'] == 'mendoza':
        x['tipo'] = 'Base'
        x['resumo'] = 'Capital do vinho argentino, com os Andes mais altos ao fundo.'
        x['dica'] = 'Boa cidade para revisão completa antes de descer para a Patagônia.'
INT += [
 dict(id='san-rafael', nome='San Rafael', lat=-34.6177, lon=-68.3301, tipo='Base', dias=1,
      resumo='Cidade de vinícolas e porta do Cânion do Atuel.',
      fazer=['Cânion do Atuel (bate-volta de bike, estrada de terra)', 'Vinícolas'],
      dica='O Cânion do Atuel fica a uns 35 km e vale a ida.'),
 dict(id='malargue', nome='Malargüe', lat=-35.4752, lon=-69.5843, tipo='Base', dias=2,
      resumo='Base para as paisagens vulcânicas do sul de Mendoza.',
      fazer=['Caverna de las Brujas', 'Opcional: La Payunia, campo de vulcões (passeio de jipe)'],
      dica='Daqui até Chos Malal a Ruta 40 tem trechos de rípio, o cascalho argentino, e muito vento.'),
 dict(id='chos-malal', nome='Chos Malal', lat=-37.3781, lon=-70.2706, tipo='Apoio', dias=1,
      resumo='Primeira cidade de Neuquén, entrada da Patagônia argentina.',
      fazer=['Descansar depois do trecho de rípio'],
      dica='Trecho Malargüe–Chos Malal: uns 330 km com poucos apoios. Leve comida para 3 dias.'),
 dict(id='zapala', nome='Zapala', lat=-38.8992, lon=-70.0544, tipo='Apoio', dias=0,
      resumo='Cidade de estepe no centro de Neuquén.',
      fazer=['Reabastecer'],
      dica='Vento oeste forte na estepe patagônica. Pedale cedo, quando o vento é mais fraco.'),
 dict(id='junin-andes', nome='Junín de los Andes', lat=-39.95, lon=-71.0694, tipo='Atração', dias=1,
      resumo='Vila de pesca de truta com vista para o vulcão Lanín.',
      fazer=['Via Christi, trilha com esculturas', 'Mirante do vulcão Lanín'],
      dica='Aqui a estepe vira floresta e lagos. Começa a parte mais bonita da Patagônia norte.'),
 dict(id='san-martin', nome='San Martín de los Andes', lat=-40.1572, lon=-71.3525, tipo='Base', dias=2,
      resumo='Vila no Lago Lácar, início da Rota dos Sete Lagos.',
      fazer=['Mirante Bandurrias', 'Praia do Lago Lácar'],
      dica='A Rota dos Sete Lagos até Villa La Angostura é asfaltada e uma das mais bonitas da Argentina.'),
 dict(id='sete-lagos', nome='Rota dos Sete Lagos', lat=-40.45, lon=-71.53, tipo='Imperdível', dias=1,
      resumo='Uns 110 km de estrada entre florestas e sete lagos glaciais.',
      fazer=['Lagos Machónico, Falkner, Villarino e Espejo', 'Acampar nas margens'],
      dica='No verão tem bastante carro. Pedale cedo e aproveite os campings à beira dos lagos.'),
 dict(id='villa-angostura', nome='Villa La Angostura', lat=-40.7625, lon=-71.6464, tipo='Atração', dias=1,
      resumo='Vila charmosa no Lago Nahuel Huapi.',
      fazer=['Bosque de Arrayanes, árvores de casca cor de canela'],
      dica='Daqui até Bariloche são uns 80 km beirando o lago.'),
 dict(id='bariloche', nome='Bariloche', lat=-41.1335, lon=-71.3103, tipo='Pausa', dias=4,
      resumo='Capital da Patagônia norte, entre lagos e montanhas. Ponto de pausa no planejamento.',
      fazer=['Circuito Chico de bike', 'Cerro Campanario', 'Chocolate artesanal'],
      dica='Daqui a rota segue para o sul: El Bolsón, Esquel e depois a Carretera Austral, no Chile, até El Chaltén e Ushuaia.'),
]

SEGS += [('gpx', 'e1.gpx', None, None), ('gpx', 'e2.gpx', None, None), ('gap',), ('gpx', 'e3.gpx', None, None)]
RIVER['lago-desierto'] = [[-72.5617, -48.4675], [-72.55, -48.62], [-72.46, -48.86], [-72.62, -48.90], [-72.80, -48.94], [-72.86, -49.02], [-72.9174, -49.0868]]
BARCO_DIAS['lago-desierto'] = 2
BARCO_TEXTO = {'lago-desierto': '⛴ barco + 🚶 trilha empurrando a bike (aprox.)'}
GAP_PATHS = [None, ['lago-desierto']]
UF_NAMES.update({'AR2': 'Argentina (Chaltén e Calafate)', 'CL2': 'Chile (Carretera Austral)', 'AR3': 'Argentina (El Chaltén e Calafate)'})
for x in INT:
    if x['id'] == 'bariloche':
        x['tipo'] = 'Base'
        x['resumo'] = 'Capital da Patagônia norte, entre lagos e montanhas.'
        x['dica'] = 'Faça a revisão completa aqui: a Carretera Austral tem muito rípio e poucas lojas de bike.'
INT += [
 dict(id='el-bolson', nome='El Bolsón', lat=-41.9644, lon=-71.5333, tipo='Atração', dias=1,
      resumo='Vila alternativa num vale verde, com feira de artesanato e cerveja artesanal.',
      fazer=['Feira regional', 'Cerro Piltriquitrón'],
      dica='Muitos campings e hostels baratos.'),
 dict(id='esquel', nome='Esquel', lat=-42.9113, lon=-71.3195, tipo='Base', dias=1,
      resumo='Porta do Parque Nacional Los Alerces.',
      fazer=['La Trochita, o trem a vapor', 'Opcional: Parque Los Alerces'],
      dica='Últimas compras grandes antes do Chile.'),
 dict(id='trevelin', nome='Trevelin', lat=-43.0856, lon=-71.4642, tipo='Apoio', dias=0,
      resumo='Vila de origem galesa, com casas de chá.',
      fazer=['Chá galês com bolos'],
      dica='Daqui são uns 40 km até a fronteira com o Chile.'),
 dict(id='futaleufu', nome='Futaleufú', lat=-43.1858, lon=-71.8675, tipo='Divisa', dias=1,
      resumo='Entrada no Chile por um rio verde-turquesa famoso pelo rafting.',
      fazer=['Rafting no Rio Futaleufú', 'Carimbo de entrada no Chile'],
      dica='O Chile não deixa entrar com fruta, carne ou laticínio fresco. Coma tudo antes da fronteira.'),
 dict(id='santa-lucia', nome='Villa Santa Lucía', lat=-43.4136, lon=-72.3647, tipo='Apoio', dias=0,
      resumo='Entroncamento com a Carretera Austral.',
      fazer=['Reabastecer'],
      dica='A Carretera Austral alterna asfalto e rípio. Pneus largos ajudam muito.'),
 dict(id='la-junta', nome='La Junta', lat=-43.9694, lon=-72.4019, tipo='Apoio', dias=0,
      resumo='Vila na metade norte da Carretera Austral.',
      fazer=['Termas próximas'],
      dica='Chuva frequente na parte norte. Roupa impermeável sempre à mão.'),
 dict(id='puyuhuapi', nome='Puyuhuapi', lat=-44.3253, lon=-72.5594, tipo='Atração', dias=1,
      resumo='Vila no fiorde, perto do Parque Queulat e do Ventisquero Colgante.',
      fazer=['Ventisquero Colgante, uma geleira pendurada no penhasco', 'Termas'],
      dica='Depois de Puyuhuapi vem a subida em rípio do Portezuelo de Queulat.'),
 dict(id='coyhaique', nome='Coyhaique', lat=-45.5712, lon=-72.0685, tipo='Base', dias=2,
      resumo='A maior cidade da Carretera Austral. Último lugar com tudo antes do sul.',
      fazer=['Revisão da bike', 'Estocar comida e gás'],
      dica='Daqui para o sul as vilas são pequenas e caras. Compre tudo aqui.'),
 dict(id='cerro-castillo', nome='Villa Cerro Castillo', lat=-46.1222, lon=-72.1564, tipo='Imperdível', dias=2,
      resumo='Vila ao pé do Cerro Castillo, uma montanha em forma de castelo com geleiras.',
      fazer=['Trilha até a Laguna Cerro Castillo (dia inteiro)'],
      dica='A descida em zigue-zague até a vila é um dos cartões-postais da Carretera.'),
 dict(id='rio-tranquilo', nome='Puerto Río Tranquilo', lat=-46.6247, lon=-72.6758, tipo='Imperdível', dias=1,
      resumo='Vila no Lago General Carrera, o lago mais azul que você vai ver.',
      fazer=['Capillas de Mármol de barco ou caiaque'],
      dica='O vento no lago costuma piorar à tarde. Os passeios de barco saem cedo.'),
 dict(id='cochrane', nome='Cochrane', lat=-47.2539, lon=-72.5733, tipo='Base', dias=1,
      resumo='Última cidade com estrutura antes de Villa O\'Higgins.',
      fazer=['Parque Patagonia, Vale do Chacabuco (bate-volta)', 'Estocar comida para uma semana'],
      dica='Opcional: Caleta Tortel, a vila de passarelas de madeira, a uns 23 km fora da rota.'),
 dict(id='villa-ohiggins', nome='Villa O\'Higgins', lat=-48.4675, lon=-72.5617, tipo='Atenção', dias=1,
      resumo='Fim da Carretera Austral. Daqui o único caminho para o sul é barco e trilha.',
      fazer=['Marco do fim da Carretera Austral'],
      dica='O barco pelo Lago O\'Higgins só sai em alguns dias da semana, entre novembro e março. Reserve antes.'),
 dict(id='lago-desierto', nome='Lago del Desierto', lat=-49.0868, lon=-72.9174, tipo='Divisa', dias=1,
      resumo='A travessia mais famosa do cicloturismo: barco no Lago O\'Higgins, trilha empurrando a bike até a Argentina e outro barco no Lago del Desierto.',
      fazer=['Carimbo de saída do Chile em Candelario Mancilla', 'Trilha de uns 22 km com a bike, com trechos estreitos e lama', 'Vista do Fitz Roy'],
      dica='Leve a bagagem bem presa: em alguns trechos você carrega a bike. Dá para pagar cavalo para levar as bolsas.'),
 dict(id='chalten', nome='El Chaltén', lat=-49.3315, lon=-72.8864, tipo='Imperdível', dias=4,
      resumo='Capital nacional do trekking, ao pé do Fitz Roy.',
      fazer=['Trilha até a Laguna de los Tres, com o Fitz Roy em frente', 'Laguna Torre', 'Mirante dos Cóndores'],
      dica='As trilhas são de graça e saem da vila. Reserve dias de folga para esperar o tempo abrir.'),
 dict(id='calafate', nome='El Calafate', lat=-50.3379, lon=-72.2648, tipo='Pausa', dias=3,
      resumo='Cidade base para o Glaciar Perito Moreno. Ponto de pausa no planejamento.',
      fazer=['Bate-volta de bike até o Perito Moreno'],
      dica='Entre El Chaltén e Calafate o vento da estepe pode ser brutal. Muita gente espera um dia de vento fraco.'),
 dict(id='perito-moreno', nome='Glaciar Perito Moreno', lat=-50.4690, lon=-73.0299, tipo='Imperdível', dias=1, lateral=True, km_extra=153,
      resumo='Geleira gigante que avança sobre o lago e solta blocos de gelo com estrondo.',
      fazer=['Passarelas em frente à geleira', 'Opcional: minitrekking sobre o gelo'],
      dica='São uns 77 km de Calafate até as passarelas, com entrada paga no parque.'),
]

SEGS += [('gpx', 'f1.gpx', None, None), ('gap',), ('gpx', 'f2.gpx', None, None)]
RIVER['porvenir'] = [[-70.9171, -53.1638], [-70.70, -53.20], [-70.50, -53.27], [-70.37, -53.295]]
BARCO_DIAS['porvenir'] = 1
BARCO_TEXTO['porvenir'] = '⛴ balsa pelo Estreito de Magalhães (umas 2 h)'
GAP_PATHS.append(['porvenir'])
UF_NAMES.update({'CL3': 'Chile (Magalhães e Fogo)', 'AR3': 'Argentina (Terra do Fogo)', 'CL4': 'Chile (Terra do Fogo)', 'AR4': 'Argentina (Terra do Fogo)'})
for x in INT:
    if x['id'] == 'calafate':
        x['tipo'] = 'Base'
        x['resumo'] = 'Cidade base para o Glaciar Perito Moreno.'
INT += [
 dict(id='cerro-castillo-cl', nome='Cerro Castillo (Chile)', lat=-51.2645, lon=-72.3463, tipo='Divisa', dias=0,
      resumo='Fronteira pequena na entrada de Torres del Paine.',
      fazer=['Carimbos Argentina–Chile'],
      dica='De El Calafate até aqui são uns 300 km de estepe, com uma das estâncias de beira de estrada como único apoio. Vento fortíssimo.'),
 dict(id='natales', nome='Puerto Natales', lat=-51.7236, lon=-72.5064, tipo='Base', dias=2,
      resumo='Cidade base para Torres del Paine, à beira do fiorde Última Esperanza.',
      fazer=['Comprar comida e alugar equipamento para o trekking', 'Cueva del Milodón'],
      dica='Reserve com antecedência os campings do circuito W, que lotam no verão.'),
 dict(id='paine', nome='Torres del Paine', lat=-50.9754, lon=-72.7467, tipo='Imperdível', dias=5, lateral=True, km_extra=218, de='natales',
      resumo='Um dos parques mais bonitos do mundo: torres de granito, geleiras e lagos azuis.',
      fazer=['Trekking W, de 4 a 5 dias', 'Mirante Base das Torres ao nascer do sol', 'Lago Pehoé e os Cuernos'],
      dica='Dá para ir de bike até a portaria de Laguna Amarga, uns 109 km de Natales, e deixar a bike lá durante o trekking. Os campings precisam de reserva.'),
 dict(id='punta-arenas', nome='Punta Arenas', lat=-53.1638, lon=-70.9171, tipo='Base', dias=2,
      resumo='Cidade no Estreito de Magalhães, a mais austral do continente.',
      fazer=['Cemitério municipal', 'Opcional: pinguins da Ilha Magdalena (barco)', 'Balsa para Porvenir'],
      dica='A balsa para a Terra do Fogo leva a bike. Confira os horários, que mudam com o vento.'),
 dict(id='porvenir', nome='Porvenir', lat=-53.2950, lon=-70.3700, tipo='Apoio', dias=1,
      resumo='Primeira vila na Terra do Fogo, do lado chileno.',
      fazer=['Opcional: pinguins-rei em Bahía Inútil, uns 110 km ao sul'],
      dica='Daqui até a fronteira de San Sebastián é rípio quase sem nada. Leve comida para 2 dias.'),
 dict(id='rio-grande', nome='Río Grande', lat=-53.7877, lon=-67.7095, tipo='Base', dias=1,
      resumo='Cidade da pesca de truta na costa atlântica da Terra do Fogo argentina.',
      fazer=['Descansar e reabastecer'],
      dica='Vento oeste muito forte. Pedale cedo.'),
 dict(id='tolhuin', nome='Tolhuin', lat=-54.5097, lon=-67.1956, tipo='Atração', dias=1,
      resumo='Vila no Lago Fagnano, famosa pela padaria La Unión, que acolhe ciclistas.',
      fazer=['Padaria La Unión', 'Lago Fagnano'],
      dica='Depois daqui a estrada cruza a cordilheira pelo Paso Garibaldi antes de descer a Ushuaia.'),
 dict(id='ushuaia', nome='Ushuaia', lat=-54.8019, lon=-68.3030, tipo='Pausa', dias=5,
      resumo='O fim do mundo: a cidade mais austral do planeta. Fim da descida pela América do Sul.',
      fazer=['Foto no cartaz do Fin del Mundo', 'Parque Nacional Terra do Fogo e o fim da Ruta 3', 'Navegação no Canal Beagle'],
      dica='Ponto de pausa no planejamento. Daqui começa a volta para casa, passando pelas Cataratas do Iguaçu.'),
]

SEGS += [
 ('gpx', 'g1.gpx', None, None), ('gap',),
 ('gpx', 'g2.gpx', None, (-51.623, -69.2168)),
 ('aprox', [(-51.623, -69.2168, 20), (-51.0, -69.3, 150), (-50.4, -69.1, 200), (-49.98, -68.91, 30), (-49.6, -68.3, 200), (-49.3065, -67.7275, 10)], 360),
 ('gpx', 'g2.gpx', (-49.3065, -67.7275), None),
 ('gpx', 'g3.gpx', None, None), ('gpx', 'g4.gpx', None, None), ('gpx', 'g5.gpx', None, None), ('gap',),
 ('gpx', 'g6.gpx', (-27.3306, -55.8667), None),
 ('gpx', 'g7.gpx', None, None), ('gpx', 'g8.gpx', None, None), ('gpx', 'g9.gpx', None, None),
]
RIVER['punta-delgada'] = [[-69.56, -52.52], [-69.545, -52.485], [-69.53, -52.45]]
RIVER['encarnacion'] = [[-55.8961, -27.3671], [-55.88, -27.35], [-55.8667, -27.3306]]
BARCO_DIAS['punta-delgada'] = 0; BARCO_DIAS['encarnacion'] = 0
BARCO_TEXTO['punta-delgada'] = '⛴ balsa da Primera Angostura (uns 20 min)'
BARCO_TEXTO['encarnacion'] = '🚆 ponte Posadas–Encarnación de trem ou ônibus'
GAP_PATHS += [['punta-delgada'], ['encarnacion']]
for x in INT:
    if x['id'] == 'ushuaia':
        x['tipo'] = 'Base'
        x['resumo'] = 'O fim do mundo: a cidade mais austral do planeta. Daqui começa a volta para casa.'
        x['dica'] = 'A saída repete a estrada até Río Grande, a única da ilha. Depois a volta segue por outro caminho.'
INT += [
 dict(id='cerro-sombrero', nome='Cerro Sombrero', lat=-52.77, lon=-69.29, tipo='Apoio', dias=0,
      resumo='Vila petroleira chilena no norte da Terra do Fogo.',
      fazer=['Reabastecer'],
      dica='Volta ao continente pela balsa curta da Primera Angostura, sem repetir Porvenir.'),
 dict(id='punta-delgada', nome='Punta Delgada', lat=-52.45, lon=-69.53, tipo='Apoio', dias=0,
      resumo='Chegada da balsa no continente, perto da fronteira de Monte Aymond.',
      fazer=['Carimbos Chile–Argentina em Monte Aymond'],
      dica='A balsa sai várias vezes por dia, mas para quando o vento fica forte demais.'),
 dict(id='rio-gallegos', nome='Río Gallegos', lat=-51.623, lon=-69.2168, tipo='Base', dias=1,
      resumo='Capital de Santa Cruz, início da Ruta 3 rumo ao norte.',
      fazer=['Revisão da bike e compras'],
      dica='Daqui até San Julián o traçado é aproximado: o komoot desviou da Ruta 3.'),
 dict(id='piedra-buena', nome='Comandante Luis Piedra Buena', lat=-49.98, lon=-68.91, tipo='Apoio', dias=0,
      resumo='Vila no Rio Santa Cruz, perto do Parque Nacional Monte León.',
      fazer=['Opcional: Monte León, com pinguins e falésias'],
      dica='Ruta 3: retas longas e vento lateral do oeste. O traço do komoot desvia da cidade e volta para a Ruta 3 depois dela: no mapa, a linha tracejada é o caminho aproximado por aqui.'),
 dict(id='san-julian', nome='Puerto San Julián', lat=-49.3065, lon=-67.7275, tipo='Atração', dias=1,
      resumo='Baía onde Fernão de Magalhães passou o inverno em 1520.',
      fazer=['Réplica da nau Victoria', 'Circuito costeiro com pinguins'],
      dica='Trecho longo e vazio até Caleta Olivia. O traçado aproximado (o que o komoot não tem) vai de Río Gallegos até aqui: o km desses 360 km é estimado e o GPX mostra o trecho como uma polilinha de poucos pontos.'),
 dict(id='caleta-olivia', nome='Caleta Olivia', lat=-46.4393, lon=-67.5281, tipo='Apoio', dias=0,
      resumo='Cidade petroleira na costa do Golfo San Jorge.',
      fazer=['Reabastecer'],
      dica='Daqui a Comodoro é perto.'),
 dict(id='comodoro', nome='Comodoro Rivadavia', lat=-45.8641, lon=-67.4966, tipo='Base', dias=1,
      resumo='Maior cidade da Patagônia argentina central.',
      fazer=['Descansar e revisar a bike'],
      dica='Trecho até Trelew tem uns 300 km com pouquíssimo apoio. Leve comida para 3 dias.'),
 dict(id='trelew', nome='Trelew', lat=-43.2489, lon=-65.3051, tipo='Atração', dias=1,
      resumo='Cidade galesa com um dos melhores museus de dinossauros do mundo.',
      fazer=['Museu Paleontológico Egidio Feruglio', 'Opcional: pinguinera de Punta Tombo, uns 110 km ao sul'],
      dica='Gaiman, a vila galesa do chá, fica a uns 17 km.'),
 dict(id='madryn', nome='Puerto Madryn', lat=-42.7692, lon=-65.0385, tipo='Base', dias=2,
      resumo='Cidade base para a Península Valdés.',
      fazer=['Bate-volta de bike até Puerto Pirámides', 'Mergulho com leões-marinhos'],
      dica='Baleias francas de junho a dezembro; orcas caçando na praia por volta de março e abril.'),
 dict(id='valdes', nome='Península Valdés', lat=-42.5733, lon=-64.2833, tipo='Imperdível', dias=2, lateral=True, km_extra=195,
      resumo='Reserva com baleias, orcas, elefantes-marinhos, leões-marinhos e pinguins. Patrimônio da Humanidade.',
      fazer=['Puerto Pirámides e os passeios de barco', 'Elefantes-marinhos em Punta Delgada (Valdés)', 'Pinguins em Caleta Valdés'],
      dica='Dentro da península as estradas são de rípio e as distâncias grandes. Dá para pedalar até Pirámides e fazer o resto em passeio.'),
 dict(id='sierra-grande', nome='Sierra Grande', lat=-41.6058, lon=-65.3553, tipo='Apoio', dias=0,
      resumo='Antiga cidade de mina de ferro.',
      fazer=['Reabastecer'],
      dica='Último apoio antes de Las Grutas.'),
 dict(id='las-grutas', nome='Las Grutas', lat=-40.8053, lon=-65.0889, tipo='Atração', dias=1,
      resumo='Praia de água morna para a Patagônia, com grutas nas falésias.',
      fazer=['Praia e grutas na maré baixa'],
      dica='Bom lugar para um dia de descanso.'),
 dict(id='viedma', nome='Viedma', lat=-40.8135, lon=-62.9967, tipo='Apoio', dias=0,
      resumo='Capital de Río Negro, à beira do rio.',
      fazer=['Costanera do Río Negro'],
      dica='Começa o pampa: plano e com vento de qualquer lado.'),
 dict(id='bahia-blanca', nome='Bahía Blanca', lat=-38.7183, lon=-62.2663, tipo='Base', dias=1,
      resumo='Cidade grande no sul da província de Buenos Aires.',
      fazer=['Revisão da bike'],
      dica='Opcional: Serra de la Ventana fica a uns 120 km ao norte.'),
 dict(id='tres-arroyos', nome='Tres Arroyos', lat=-38.3739, lon=-60.2798, tipo='Apoio', dias=0,
      resumo='Cidade agrícola do pampa.',
      fazer=['Reabastecer'],
      dica='Estradas de pampa com bom acostamento.'),
 dict(id='necochea', nome='Necochea', lat=-38.5545, lon=-58.7396, tipo='Apoio', dias=0,
      resumo='Praia longa no litoral atlântico de Buenos Aires.',
      fazer=['Praia'],
      dica='Daqui a rota segue pela costa até Mar del Plata.'),
 dict(id='mar-del-plata', nome='Mar del Plata', lat=-38.0055, lon=-57.5426, tipo='Base', dias=2,
      resumo='A maior praia argentina, com lobos-marinhos no porto.',
      fazer=['Lobos-marinhos no porto', 'Orla de bike'],
      dica='Fora do verão fica tranquila e barata.'),
 dict(id='buenos-aires', nome='Buenos Aires', lat=-34.6037, lon=-58.3816, tipo='Base', dias=4,
      resumo='Capital da Argentina: tango, parrilla e uma das maiores redes de ciclovias da América do Sul.',
      fazer=['San Telmo e Caminito', 'Recoleta e Palermo de bike', 'Show de tango'],
      dica='Entre e saia pelas ciclovias. As autopistas são proibidas para bike.'),
 dict(id='zarate', nome='Zárate', lat=-34.0981, lon=-59.0286, tipo='Apoio', dias=0,
      resumo='Saída de Buenos Aires pelo complexo de pontes do Paraná.',
      fazer=['Reabastecer'],
      dica='As pontes Zárate–Brazo Largo têm trânsito pesado. Confira se bike é permitida ou atravesse de ônibus.'),
 dict(id='gualeguaychu', nome='Gualeguaychú', lat=-33.0094, lon=-58.5172, tipo='Apoio', dias=1,
      resumo='Cidade do carnaval mais famoso da Argentina.',
      fazer=['Costanera do rio'],
      dica='Região plana e verde de Entre Ríos.'),
 dict(id='colon', nome='Colón', lat=-32.2236, lon=-58.1428, tipo='Atração', dias=1,
      resumo='Cidade termal no Rio Uruguai, perto do Parque Nacional El Palmar.',
      fazer=['Parque Nacional El Palmar, com palmeiras yatay', 'Termas'],
      dica='O El Palmar fica a uns 50 km ao norte, na própria rota.'),
 dict(id='concordia', nome='Concordia', lat=-31.3929, lon=-58.0209, tipo='Apoio', dias=0,
      resumo='Cidade de laranjais à beira do Rio Uruguai.',
      fazer=['Termas'],
      dica='Calor e umidade aumentam rumo ao norte.'),
 dict(id='paso-libres', nome='Paso de los Libres', lat=-29.7125, lon=-57.0878, tipo='Apoio', dias=0,
      resumo='Fronteira com Uruguaiana, no Brasil.',
      fazer=['Reabastecer'],
      dica='Trecho longo de Corrientes, com poucos apoios até Posadas.'),
 dict(id='posadas', nome='Posadas', lat=-27.3671, lon=-55.8961, tipo='Base', dias=1,
      resumo='Capital de Misiones, à beira do Rio Paraná.',
      fazer=['Costanera de Posadas', 'Opcional: ruínas de San Ignacio Miní, uns 60 km a leste'],
      dica='Na ponte para Encarnación a bike normalmente não pode ir pedalando. Atravesse de trem ou ônibus, e confirme na hora.'),
 dict(id='encarnacion', nome='Encarnación', lat=-27.3306, lon=-55.8667, tipo='Divisa', dias=1,
      resumo='Entrada no Paraguai, a "pérola do sul", com praias no Rio Paraná.',
      fazer=['Costanera e praia San José', 'Carimbo de entrada no Paraguai'],
      dica='No Paraguai o cartão funciona nas cidades; no interior leve guaranis.'),
 dict(id='trinidad', nome='Trinidad', lat=-27.13, lon=-55.7044, tipo='Imperdível', dias=1,
      resumo='Ruínas das missões jesuíticas de Trinidad e Jesús, Patrimônio da Humanidade.',
      fazer=['Ruínas de Trinidad', 'Ruínas de Jesús de Tavarangüé, a uns 12 km', 'Show de luzes à noite'],
      dica='Durma por perto para ver o show de luz nas ruínas.'),
 dict(id='ciudad-este', nome='Ciudad del Este', lat=-25.5097, lon=-54.6111, tipo='Atenção', dias=0,
      resumo='Cidade das compras na fronteira com o Brasil.',
      fazer=['Atravessar a Ponte da Amizade'],
      dica='Trânsito caótico na ponte. Atravesse cedo e com atenção.'),
 dict(id='foz', nome='Foz do Iguaçu', lat=-25.5163, lon=-54.5854, tipo='Base', dias=4,
      resumo='Volta ao Brasil, na tríplice fronteira, e base para as Cataratas.',
      fazer=['Marco das Três Fronteiras', 'Usina de Itaipu'],
      dica='Faça os dois lados das Cataratas: o brasileiro dá a vista geral, o argentino dá as passarelas por cima das quedas.'),
 dict(id='cataratas', nome='Cataratas do Iguaçu', lat=-25.6953, lon=-54.4367, tipo='Imperdível', dias=2, lateral=True, km_extra=60, de='foz',
      resumo='Uma das maiores e mais bonitas quedas d\'água do mundo, com mais de 250 saltos. Patrimônio da Humanidade.',
      fazer=['Lado brasileiro: trilha das Cataratas e o mirante da Garganta', 'Lado argentino: Garganta del Diablo e circuitos superior e inferior', 'Macuco Safari, o barco que entra embaixo das quedas'],
      dica='O lado brasileiro fica a uns 25 km de Foz. Vá de bike até a portaria; dentro do parque a circulação é de ônibus.'),
 dict(id='cascavel', nome='Cascavel', lat=-24.9555, lon=-53.4552, tipo='Apoio', dias=0,
      resumo='Cidade grande do oeste do Paraná.',
      fazer=['Reabastecer'],
      dica='Região de soja e milho, com subidas e descidas longas.'),
 dict(id='campo-mourao', nome='Campo Mourão', lat=-24.0464, lon=-52.3833, tipo='Apoio', dias=0,
      resumo='Cidade de apoio no centro-oeste do Paraná.',
      fazer=['Reabastecer'],
      dica='Muitos caminhões. Use luz traseira de dia.'),
 dict(id='maringa', nome='Maringá', lat=-23.4205, lon=-51.9333, tipo='Base', dias=1,
      resumo='Cidade planejada e arborizada do norte do Paraná.',
      fazer=['Catedral de Maringá', 'Parque do Ingá'],
      dica='Bom lugar para revisão da bike.'),
 dict(id='londrina', nome='Londrina', lat=-23.3045, lon=-51.1696, tipo='Apoio', dias=0,
      resumo='Cidade grande do norte do Paraná.',
      fazer=['Lago Igapó'],
      dica='Daqui a rota entra em São Paulo.'),
 dict(id='ourinhos', nome='Ourinhos', lat=-22.9786, lon=-49.8708, tipo='Apoio', dias=0,
      resumo='Entrada em São Paulo.',
      fazer=['Reabastecer'],
      dica='Rodovias paulistas com bom acostamento.'),
 dict(id='bauru', nome='Bauru', lat=-22.3147, lon=-49.0606, tipo='Apoio', dias=1,
      resumo='Cidade do sanduíche bauru, no centro de São Paulo.',
      fazer=['Comer um bauru original'],
      dica='Região de cana. Calor e retas.'),
 dict(id='ribeirao-preto', nome='Ribeirão Preto', lat=-21.1775, lon=-47.8103, tipo='Base', dias=1,
      resumo='Capital do agronegócio paulista.',
      fazer=['Choperia Pinguim', 'Revisão da bike'],
      dica='Daqui a rota segue para Minas pela Canastra.'),
 dict(id='franca', nome='Franca', lat=-20.5386, lon=-47.4008, tipo='Apoio', dias=0,
      resumo='Capital do calçado, na divisa com Minas.',
      fazer=['Reabastecer'],
      dica='Começa a serra rumo a Capitólio.'),
 dict(id='capitolio', nome='Capitólio', lat=-20.6142, lon=-46.0503, tipo='Imperdível', dias=2,
      resumo='Cânions e cachoeiras no Lago de Furnas, o "mar de Minas".',
      fazer=['Cânions de Furnas de lancha', 'Mirante dos Cânions', 'Cachoeiras da Trilha do Sol'],
      dica='Muito movimentado no fim de semana. Vá durante a semana.'),
 dict(id='canastra', nome='Serra da Canastra', lat=-20.2483, lon=-46.3667, tipo='Imperdível', dias=3,
      resumo='Onde nasce o Rio São Francisco, o mesmo que você cruzou em Penedo no começo da viagem.',
      fazer=['Nascente do São Francisco', 'Cachoeira Casca d\'Anta', 'Queijo canastra'],
      dica='As estradas do parque são de terra e muito íngremes. Melhor época: seca, de maio a setembro.'),
 dict(id='divinopolis', nome='Divinópolis', lat=-20.1446, lon=-44.8912, tipo='Apoio', dias=0,
      resumo='Cidade grande do centro-oeste mineiro.',
      fazer=['Reabastecer'],
      dica='Subidas e descidas típicas de Minas.'),
 dict(id='inhotim', nome='Brumadinho e Inhotim', lat=-20.1433, lon=-44.2003, tipo='Imperdível', dias=2,
      resumo='Inhotim: o maior museu de arte contemporânea a céu aberto da América Latina, dentro de um jardim botânico.',
      fazer=['Um dia inteiro em Inhotim (de preferência dois)'],
      dica='Fechado às segundas. Dentro do parque se anda a pé ou de carrinho.'),
 dict(id='bh', nome='Belo Horizonte', lat=-19.9167, lon=-43.9345, tipo='Base', dias=2,
      resumo='Capital de Minas, dos botecos e da Pampulha.',
      fazer=['Conjunto da Pampulha, de Niemeyer', 'Mercado Central', 'Praça da Liberdade'],
      dica='Cidade muito montanhosa. Use as ciclovias da Pampulha.'),
 dict(id='sete-lagoas', nome='Sete Lagoas', lat=-19.4658, lon=-44.2467, tipo='Apoio', dias=0,
      resumo='Cidade das lagoas, perto da Gruta Rei do Mato.',
      fazer=['Gruta Rei do Mato'],
      dica='Daqui para o norte o cerrado volta a dominar.'),
 dict(id='curvelo', nome='Curvelo', lat=-18.7564, lon=-44.4308, tipo='Apoio', dias=0,
      resumo='Cidade de apoio no centro de Minas.',
      fazer=['Reabastecer'],
      dica='Trecho longo até Montes Claros pela BR-135.'),
 dict(id='montes-claros', nome='Montes Claros', lat=-16.735, lon=-43.8617, tipo='Base', dias=1,
      resumo='Capital do norte de Minas.',
      fazer=['Descansar perto de casa'],
      dica='Calor do sertão de volta.'),
 dict(id='janauba', nome='Janaúba', lat=-15.8025, lon=-43.3089, tipo='Apoio', dias=0,
      resumo='Cidade do norte de Minas, na região da Serra Geral.',
      fazer=['Reabastecer'],
      dica='Faltam uns 320 km.'),
 dict(id='urandi', nome='Urandi', lat=-14.7672, lon=-42.6553, tipo='Apoio', dias=0,
      resumo='De volta à Bahia.',
      fazer=['Reabastecer'],
      dica='Último dia de pedal da viagem.'),
 dict(id='chegada', nome='Tanque Novo', lat=-13.5484, lon=-42.4897, tipo='Chegada', dias=0,
      resumo='Fim da volta pela América do Sul, de volta em casa.',
      fazer=['Comemorar'],
      dica='Volta completa.'),
]

UF_NAMES.update({'CL3': 'Chile (Patagônia sul)', 'AR3': 'Argentina (Terra do Fogo)', 'CL4': 'Chile (volta pela Terra do Fogo)', 'AR4': 'Argentina (costa e Mesopotâmia)', 'PY': 'Paraguai', 'PR': 'Paraná', 'SP': 'São Paulo', 'MG': 'Minas Gerais', 'BA3': 'Bahia (chegada)', 'MS': 'Mato Grosso do Sul'})

# ---- volta pelo litoral SP/RJ e cidades históricas de Minas ----
_i = SEGS.index(('gpx', 'g7.gpx', None, None))
SEGS[_i:_i + 2] = [('gpx', 'h1.gpx', None, None), ('gpx', 'h2.gpx', None, None), ('gpx', 'h3.gpx', None, None), ('gpx', 'h4.gpx', None, None)]
_drop = {'campo-mourao', 'maringa', 'londrina', 'ourinhos', 'bauru', 'ribeirao-preto', 'franca', 'capitolio', 'canastra', 'divinopolis'}
INT = [x for x in INT if x['id'] not in _drop]
UF_NAMES.update({'RJ': 'Rio de Janeiro', 'SP': 'São Paulo', 'PR': 'Paraná'})
for x in INT:
    if x['id'] == 'cascavel':
        x['dica'] = 'Daqui a rota vai para o leste, rumo a Curitiba e à Serra do Mar.'
    if x['id'] == 'inhotim':
        x['dica'] = 'Fechado às segundas. Fica no caminho entre Ouro Preto e BH.'
INT += [
 dict(id='guarapuava', nome='Guarapuava', lat=-25.3935, lon=-51.4562, tipo='Apoio', dias=0,
      resumo='Cidade alta e fria no centro do Paraná.',
      fazer=['Reabastecer'],
      dica='Inverno frio nos campos gerais. Leve agasalho.'),
 dict(id='ponta-grossa', nome='Ponta Grossa', lat=-25.095, lon=-50.1619, tipo='Atração', dias=1,
      resumo='Porta do Parque Estadual de Vila Velha.',
      fazer=['Arenitos de Vila Velha', 'Furnas e Lagoa Dourada'],
      dica='O parque fica uns 20 km antes da cidade, na própria rodovia.'),
 dict(id='curitiba', nome='Curitiba', lat=-25.4284, lon=-49.2733, tipo='Base', dias=3,
      resumo='Capital do Paraná, com parques e ciclovias.',
      fazer=['Jardim Botânico', 'Ópera de Arame', 'Bate-volta descendo a Estrada da Graciosa até Morretes'],
      dica='Cidade boa para revisão completa da bike antes da Serra do Mar.'),
 dict(id='morretes', nome='Morretes e Graciosa', lat=-25.4769, lon=-48.8344, tipo='Imperdível', dias=1, lateral=True, km_extra=177, de='curitiba',
      resumo='A Estrada da Graciosa desce a Serra do Mar por dentro da Mata Atlântica até a vila colonial de Morretes.',
      fazer=['Descida calçada da Graciosa', 'Barreado em Morretes', 'Voltar de trem pela Serra do Mar (opcional, com a bike)'],
      dica='A descida é linda; a subida de volta é dura. Muita gente volta no trem turístico.'),
 dict(id='registro', nome='Registro', lat=-24.4875, lon=-47.8436, tipo='Apoio', dias=0,
      resumo='Cidade do Vale do Ribeira, região de Mata Atlântica preservada.',
      fazer=['Reabastecer'],
      dica='Opcional: cavernas do PETAR ficam a uns 150 km, no interior do vale.'),
 dict(id='peruibe', nome='Peruíbe', lat=-24.3203, lon=-46.9978, tipo='Apoio', dias=0,
      resumo='Começo do litoral paulista.',
      fazer=['Praia'],
      dica='Daqui até Santos a estrada passa por várias cidades de praia.'),
 dict(id='santos', nome='Santos', lat=-23.9608, lon=-46.3336, tipo='Base', dias=1,
      resumo='Cidade do porto e do maior jardim de praia do mundo.',
      fazer=['Orla com ciclovia', 'Museu do Pelé e centro histórico'],
      dica='Atravesse para o Guarujá de balsa, com a bike.'),
 dict(id='bertioga', nome='Bertioga', lat=-23.8547, lon=-46.1386, tipo='Apoio', dias=0,
      resumo='Início da Rio–Santos no litoral norte paulista.',
      fazer=['Forte São João'],
      dica='A Rio–Santos tem muitas subidas curtas e fortes entre as praias.'),
 dict(id='sao-sebastiao', nome='São Sebastião e Ilhabela', lat=-23.76, lon=-45.4097, tipo='Atração', dias=2,
      resumo='Centro histórico à beira do canal e Ilhabela do outro lado.',
      fazer=['Balsa para Ilhabela', 'Cachoeiras e praias de Ilhabela'],
      dica='Ilhabela tem borrachudos. Repelente sempre.'),
 dict(id='ubatuba', nome='Ubatuba', lat=-23.4336, lon=-45.0711, tipo='Atração', dias=1,
      resumo='Praias de Mata Atlântica e trilhas no litoral norte.',
      fazer=['Projeto Tamar', 'Praia do Félix e Prumirim'],
      dica='Muita subida entre as praias. Pedale cedo.'),
 dict(id='paraty', nome='Paraty', lat=-23.2178, lon=-44.7131, tipo='Imperdível', dias=3,
      resumo='Cidade colonial com ruas de pedra que alagam na maré cheia, entre o mar e a serra.',
      fazer=['Centro histórico', 'Passeio de barco pelas ilhas', 'Trindade e a piscina natural do Cachadaço'],
      dica='Deixe a bike na pousada: as pedras do centro histórico são irregulares demais.'),
 dict(id='angra', nome='Angra dos Reis', lat=-23.0067, lon=-44.3181, tipo='Apoio', dias=1,
      resumo='Porta de entrada para a Ilha Grande.',
      fazer=['Barco para a Ilha Grande'],
      dica='Na Ilha Grande não circulam carros. Deixe a bike guardada no continente.'),
 dict(id='ilha-grande', nome='Ilha Grande', lat=-23.14, lon=-44.23, tipo='Imperdível', dias=3, lateral=True, km_extra=0, de='angra',
      resumo='Ilha sem carros, coberta de Mata Atlântica, com algumas das praias mais bonitas do Brasil.',
      fazer=['Praia de Lopes Mendes', 'Trilha do Pico do Papagaio', 'Lagoa Azul de barco'],
      dica='Passeio a pé e de barco, sem a bike.'),
 dict(id='rio', nome='Rio de Janeiro', lat=-22.9068, lon=-43.1729, tipo='Base', dias=4,
      resumo='Cristo Redentor, Pão de Açúcar e a orla de Copacabana a Ipanema.',
      fazer=['Cristo Redentor e Pão de Açúcar', 'Ciclovia da orla, do Leme ao Leblon', 'Escadaria Selarón e Santa Teresa'],
      dica='A entrada pela Avenida Brasil é perigosa de bike. Entre pela orla da Zona Oeste.'),
 dict(id='petropolis', nome='Petrópolis', lat=-22.505, lon=-43.1789, tipo='Atração', dias=1,
      resumo='Cidade imperial na serra, a uns 800 m.',
      fazer=['Museu Imperial', 'Catedral'],
      dica='A subida da serra é longa e com caminhões. Pedale cedo.'),
 dict(id='juiz-de-fora', nome='Juiz de Fora', lat=-21.7642, lon=-43.3503, tipo='Apoio', dias=0,
      resumo='Primeira cidade grande de Minas.',
      fazer=['Reabastecer'],
      dica='Começa a Estrada Real rumo às cidades históricas.'),
 dict(id='tiradentes', nome='Tiradentes', lat=-21.1103, lon=-44.1781, tipo='Imperdível', dias=2,
      resumo='Cidade colonial de Minas, ao pé da Serra de São José.',
      fazer=['Centro histórico e Igreja Matriz de Santo Antônio', 'Maria-fumaça até São João del-Rei'],
      dica='Comida mineira boa e cara. Fim de semana é lotado.'),
 dict(id='congonhas', nome='Congonhas', lat=-20.4997, lon=-43.8586, tipo='Atração', dias=0,
      resumo='Os doze profetas do Aleijadinho, Patrimônio da Humanidade.',
      fazer=['Santuário de Bom Jesus de Matosinhos'],
      dica='Parada de algumas horas no caminho.'),
 dict(id='ouro-preto', nome='Ouro Preto', lat=-20.3856, lon=-43.5035, tipo='Imperdível', dias=3,
      resumo='A joia do barroco mineiro, Patrimônio da Humanidade.',
      fazer=['Igreja de São Francisco de Assis', 'Mina da Passagem', 'Mariana, a 12 km'],
      dica='As ladeiras são muito íngremes. Explore a pé.'),
]

# reordenar: novas paradas logo depois de Cascavel
_new_ids = ['guarapuava', 'ponta-grossa', 'curitiba', 'morretes', 'registro', 'peruibe', 'santos', 'bertioga', 'sao-sebastiao', 'ubatuba', 'paraty', 'angra', 'ilha-grande', 'rio', 'petropolis', 'juiz-de-fora', 'tiradentes', 'congonhas', 'ouro-preto']
_new = [x for x in INT if x['id'] in _new_ids]
INT = [x for x in INT if x['id'] not in _new_ids]
_k = next(i for i, x in enumerate(INT) if x['id'] == 'cascavel') + 1
INT[_k:_k] = _new

# ---- Peru (La Paz, Titicaca, Cusco, Arequipa) e costa do Atacama ----
_i = SEGS.index(('gpx', 'b2.gpx', None, None))
SEGS[_i:_i + 1] = [('gpx', 'q1.gpx', None, None), ('gpx', 'q2.gpx', None, None), ('gpx', 'q3.gpx', None, None), ('gpx', 'q4.gpx', None, None)]
# ---- Uruguai ----
_i = SEGS.index(('gpx', 'g5.gpx', None, None))
SEGS[_i:_i + 1] = [('gap',), ('gpx', 'u1.gpx', None, (-31.3833, -57.9667)),
                   ('aprox', [(-31.3833, -57.9667, 40), (-31.27, -57.94, 45), (-31.3929, -58.0209, 40)], 25),
                   ('gpx', 'g5.gpx', (-31.3929, -58.0209), None)]
RIVER['colonia'] = [[-58.3816, -34.6037], [-58.1, -34.55], [-57.84, -34.4626]]
BARCO_DIAS['colonia'] = 0
BARCO_TEXTO['colonia'] = '⛴ barco Buenos Aires–Colonia (1 a 3 h, leva a bike)'
GAP_PATHS.insert(GAP_PATHS.index(['encarnacion']), ['colonia'])
UF_NAMES.update({'PEX': 'Peru', 'UY': 'Uruguai', 'CL': 'Chile (Atacama)'})
_drop2 = {'san-juan', 'laguna-colorada', 'laguna-verde', 'zarate', 'gualeguaychu', 'colon'}
INT = [x for x in INT if x['id'] not in _drop2]
for x in INT:
    if x['id'] == 'uyuni':
        x['dica'] = 'Depois do salar a rota sobe para o norte, rumo a Oruro e La Paz.'
    if x['id'] == 'san-pedro':
        x['dica'] = 'Chega pelo deserto desde Calama. Daqui sobe o Paso de Jama rumo à Argentina.'
PERU = [
 dict(id='oruro', nome='Oruro', lat=-17.9833, lon=-67.15, tipo='Apoio', dias=1,
      resumo='Cidade mineira do altiplano, famosa pelo carnaval.',
      fazer=['Santuário do Socavón'],
      dica='Altiplano plano a uns 3.700 m, com vento frio à tarde.'),
 dict(id='sajama', nome='Parque Nacional Sajama', lat=-18.1333, lon=-68.9667, tipo='Imperdível', dias=4, lateral=True, km_extra=395, de='oruro',
      resumo='Altiplano a uns 4.200 m aos pés do vulcão Sajama (6.542 m, o mais alto da Bolívia), com lhamas, vicunhas, bofedales e a floresta de queñua mais alta do mundo.',
      fazer=['Ver o Sajama de perto e a floresta de queñua', 'Termas de Manasaya e gêiseres de Sajama', 'Vicunhas e flamingos nos bofedales'],
      dica='Sai da estrada La Paz–Oruro em Patacamaya (no mapa) e são uns 200 km só de ida pela Ruta 4, com subida. Vá depois de se aclimatar em La Paz e no Titicaca. As noites passam bem de zero, leve saco de dormir de frio forte e água para dois dias.'),
 dict(id='la-paz', nome='La Paz', lat=-16.4897, lon=-68.1193, tipo='Base', dias=3,
      resumo='A sede de governo mais alta do mundo, num cânion a uns 3.600 m, com teleféricos como transporte público.',
      fazer=['Teleféricos de La Paz', 'Mercado das Bruxas', 'Vale da Lua'],
      dica='Entre e saia por El Alto com cuidado: trânsito intenso. A Estrada da Morte é um passeio clássico de mountain bike.'),
 dict(id='copacabana-bo', nome='Copacabana e o Titicaca', lat=-16.1661, lon=-69.0864, tipo='Imperdível', dias=2,
      resumo='Vila à beira do Lago Titicaca, o lago navegável mais alto do mundo.',
      fazer=['Barco até a Isla del Sol', 'Cerro Calvario ao pôr do sol'],
      dica='No caminho você atravessa o Estreito de Tiquina numa balsa pequena, com a bike.'),
 dict(id='puno', nome='Puno', lat=-15.8402, lon=-70.0219, tipo='Base', dias=2,
      resumo='Entrada no Peru, às margens do Titicaca.',
      fazer=['Ilhas flutuantes dos Uros', 'Ilha Taquile'],
      dica='Faça a imigração na fronteira de Kasani, entre Copacabana e Puno.'),
 dict(id='sicuani', nome='Sicuani', lat=-14.2694, lon=-71.2261, tipo='Apoio', dias=0,
      resumo='Cidade no caminho para Cusco, depois do passo de La Raya, a uns 4.300 m.',
      fazer=['Templo de Raqchi, perto da estrada'],
      dica='Depois de La Raya, uma descida longa até o vale do Vilcanota.'),
 dict(id='cusco', nome='Cusco', lat=-13.532, lon=-71.9675, tipo='Base', dias=5,
      resumo='Antiga capital inca, Patrimônio da Humanidade, porta do Vale Sagrado e de Machu Picchu.',
      fazer=['Centro histórico e Qorikancha', 'Sacsayhuamán', 'Vale Sagrado de bike: Pisac, Moray, Maras e Ollantaytambo'],
      dica='Compre o ingresso de Machu Picchu com antecedência: há limite diário de visitantes.'),
 dict(id='machu-picchu', nome='Machu Picchu', lat=-13.1631, lon=-72.5450, tipo='Imperdível', dias=3, lateral=True, km_extra=0, de='cusco',
      resumo='A cidade inca nas montanhas, uma das sete maravilhas do mundo moderno.',
      fazer=['Visita guiada à cidadela', 'Subida a Huayna Picchu ou Montaña Machu Picchu'],
      dica='Não há estrada até lá. Vá de trem desde Ollantaytambo, ou pela rota barata via Hidroelétrica e a pé pelos trilhos. A bike fica em Cusco.'),
 dict(id='espinar', nome='Espinar', lat=-14.79, lon=-71.41, tipo='Apoio', dias=0,
      resumo='Cidade mineira no altiplano entre Cusco e Arequipa.',
      fazer=['Reabastecer'],
      dica='Trecho alto, frio e isolado. Leve comida e água para 2 dias.'),
 dict(id='arequipa', nome='Arequipa', lat=-16.409, lon=-71.5375, tipo='Base', dias=3,
      resumo='A cidade branca do Peru, ao pé do vulcão Misti.',
      fazer=['Mosteiro de Santa Catalina', 'Opcional: Cânion do Colca e os condores (passeio)'],
      dica='Dali para o sul a rota desce dos Andes até o deserto costeiro.'),
 dict(id='moquegua', nome='Moquegua', lat=-17.195, lon=-70.9353, tipo='Apoio', dias=0,
      resumo='Oásis de vinhedos no deserto do sul do Peru.',
      fazer=['Reabastecer'],
      dica='Deserto puro. Água para o dia todo.'),
 dict(id='tacna', nome='Tacna', lat=-18.0066, lon=-70.2463, tipo='Divisa', dias=1,
      resumo='Última cidade do Peru antes do Chile.',
      fazer=['Carimbos de saída do Peru e entrada no Chile'],
      dica='O Chile não deixa entrar com fruta nem comida fresca.'),
 dict(id='arica', nome='Arica', lat=-18.4783, lon=-70.3126, tipo='Base', dias=1,
      resumo='Cidade de praia no extremo norte do Chile, ao pé do Morro de Arica.',
      fazer=['Morro de Arica', 'Múmias Chinchorro no museu de Azapa'],
      dica='Começa a costa do Atacama: deserto, mar e muito pouco no meio.'),
 dict(id='iquique', nome='Iquique', lat=-20.2141, lon=-70.1524, tipo='Base', dias=1,
      resumo='Cidade de praia entre o deserto e o Pacífico.',
      fazer=['Duna Cerro Dragón', 'Opcional: cidade-fantasma de Humberstone'],
      dica='A estrada costeira até Tocopilla é bonita e sem nada no meio. Água para 2 dias.'),
 dict(id='tocopilla', nome='Tocopilla', lat=-22.0919, lon=-70.1979, tipo='Apoio', dias=0,
      resumo='Porto pequeno na costa do Atacama.',
      fazer=['Reabastecer'],
      dica='Daqui a estrada sobe do mar até Calama, uns 2.300 m.'),
 dict(id='calama', nome='Calama', lat=-22.4544, lon=-68.9294, tipo='Apoio', dias=1,
      resumo='Cidade mineira, perto de Chuquicamata, uma das maiores minas de cobre a céu aberto do mundo.',
      fazer=['Reabastecer'],
      dica='São uns 100 km até San Pedro de Atacama.'),
]
URUGUAI = [
 dict(id='colonia', nome='Colonia del Sacramento', lat=-34.4626, lon=-57.84, tipo='Imperdível', dias=1,
      resumo='Cidade portuguesa do século XVII, Patrimônio da Humanidade, do outro lado do Rio da Prata.',
      fazer=['Bairro Histórico e a Calle de los Suspiros', 'Farol e pôr do sol no rio'],
      dica='O barco de Buenos Aires leva a bike. No Uruguai o cartão funciona em quase tudo.'),
 dict(id='montevideo', nome='Montevidéu', lat=-34.9011, lon=-56.1645, tipo='Base', dias=2,
      resumo='Capital do Uruguai, tranquila, com uma rambla de mais de 20 km à beira do rio.',
      fazer=['Rambla de bike', 'Ciudad Vieja e Mercado del Puerto'],
      dica='Uma das capitais mais fáceis de pedalar da América do Sul.'),
 dict(id='trinidad-uy', nome='Trinidad', lat=-33.5167, lon=-56.9, tipo='Apoio', dias=0,
      resumo='Cidade do interior uruguaio, entre campos de gado.',
      fazer=['Reabastecer'],
      dica='Coxilhas: subidas e descidas suaves o dia todo.'),
 dict(id='paysandu', nome='Paysandú', lat=-32.3214, lon=-58.0756, tipo='Apoio', dias=1,
      resumo='Cidade histórica à beira do Rio Uruguai.',
      fazer=['Costanera'],
      dica='Daqui segue pelo litoral do Rio Uruguai até Salto.'),
 dict(id='salto', nome='Salto', lat=-31.3833, lon=-57.9667, tipo='Atração', dias=1,
      resumo='Cidade das termas, na fronteira com a Argentina.',
      fazer=['Termas do Daymán'],
      dica='Volta à Argentina pela ponte da represa de Salto Grande. Confira se pode passar pedalando; o traçado aqui é aproximado.'),
]
def _insert_after(lst, after_id, items):
    k = next(i for i, x in enumerate(lst) if x['id'] == after_id) + 1
    lst[k:k] = items
_insert_after(INT, 'salar', PERU)
_insert_after(INT, 'buenos-aires', URUGUAI)

UF_NAMES.update({'AR4': 'Argentina (costa atlântica)', 'AR5': 'Argentina (Mesopotâmia)'})

for x in INT:
    if x['id'] == 'colonia': x['uf_fix'] = 'UY'

# épocas boas (meses) dos lugares que dependem de estação
EPOCAS = {
 'lencois-ma': {'m': [5, 6, 7, 8, 9], 't': 'Lagoas cheias de maio a setembro'},
 'mateiros': {'m': [5, 6, 7, 8, 9], 't': 'Jalapão na seca: maio a setembro'},
 'alto-paraiso': {'m': [5, 6, 7, 8, 9], 't': 'Veadeiros na seca: maio a setembro'},
 'transpantaneira': {'m': [7, 8, 9, 10], 't': 'Bichos e estrada seca: julho a outubro'},
 'salar': {'m': [4, 5, 6, 7, 8, 9, 10, 11], 't': 'Sal seco para pedalar: abril a novembro'},
 'la-paz': {'m': [4, 5, 6, 7, 8, 9, 10], 't': 'Altiplano seco: abril a outubro'},
 'sajama': {'m': [4, 5, 6, 7, 8, 9, 10], 't': 'Seca no altiplano: abril a outubro (noites muito frias)'},
 'cusco': {'m': [4, 5, 6, 7, 8, 9, 10], 't': 'Seca nos Andes: abril a outubro'},
 'machu-picchu': {'m': [4, 5, 6, 7, 8, 9, 10], 't': 'Menos chuva: abril a outubro'},
 'jama': {'m': [10, 11, 12, 1, 2, 3, 4, 5], 't': 'Passo sem neve: outubro a maio'},
 'sete-lagos': {'m': [10, 11, 12, 1, 2, 3, 4], 't': 'Lagos sem frio: outubro a abril'},
 'coyhaique': {'m': [11, 12, 1, 2, 3], 't': 'Carretera Austral: novembro a março'},
 'villa-ohiggins': {'m': [11, 12, 1, 2, 3], 't': "Barco do Lago O'Higgins: novembro a março"},
 'chalten': {'m': [11, 12, 1, 2, 3], 't': 'Trilhas abertas: novembro a março'},
 'paine': {'m': [11, 12, 1, 2, 3], 't': 'Torres del Paine: novembro a março'},
 'ushuaia': {'m': [11, 12, 1, 2, 3], 't': 'Terra do Fogo: novembro a março'},
 'valdes': {'m': [6, 7, 8, 9, 10, 11, 12], 't': 'Baleias-francas de junho a dezembro (orcas em março e abril)'},
}

# ---- revisão final (27/11/2026): saída em 7/1, Colca, Humahuaca, Cejar, Goiás, Cipó e Diamantina, desvios opcionais ----
# Colca: de Espinar a rota passa por Sibayo e Chivay em vez de Imata (só uns 10 km a mais)
_i = SEGS.index(('gpx', 'q3.gpx', None, None))
SEGS[_i:_i + 1] = [('gpx', 'q3.gpx', None, (-14.789983, -71.409909)), ('gpx', 'q5.gpx', None, None)]
# Minas: de BH para o norte pela Serra do Cipó, Conceição do Mato Dentro, Serro e Diamantina, voltando à rota em Montes Claros
_i = SEGS.index(('gpx', 'g9.gpx', None, None))
SEGS[_i:_i + 1] = [('gpx', 'g10.gpx', None, None), ('gpx', 'g9.gpx', (-16.735115, -43.861506), None)]

# desvios com traçado (linha tracejada); os com opcional=True ficam fora do cronograma
LAT_FILES = {'cruz-condor': 's12.gpx', 'cejar': 's13.gpx', 'humahuaca': 's14.gpx', 'tortel': 's15.gpx',
             'tiwanaku': 's16.gpx', 'nobres': 's17.gpx', 'pinguino-rei': 's18.gpx', 'lagunas': 's19.gpx',
             # Bahia: desvios opcionais da Chapada Diamantina, cada traço vai do ponto anterior até o ponto
             'rio-de-contas': 's20.gpx', 'ibicoara': 's21.gpx', 'mucuge': 's22.gpx', 'andarai': 's23.gpx',
             'lencois': 's24.gpx', 'capao': 's25.gpx', 'pai-inacio': 's26.gpx'}

_byid = {x['id']: x for x in INT}
def _set(id_, **kw):
    _byid[id_].update(kw)

INT = [x for x in INT if x['id'] not in {'sete-lagoas', 'curvelo'}]
_insert_after(INT, 'pirenopolis', [
 dict(id='goias', nome='Cidade de Goiás', lat=-15.934, lon=-50.140, tipo='Atração', dias=1,
      resumo='Antiga capital de Goiás: cidade colonial do ouro, Patrimônio da Humanidade, à beira do Rio Vermelho.',
      fazer=['Casa de Cora Coralina, a poeta doceira', 'Centro histórico, igrejas e o Museu das Bandeiras', 'Doces cristalizados das doceiras da cidade'],
      dica='Fica bem na rota, no meio do trecho longo entre Pirenópolis e Barra do Garças. Bom lugar para descansar antes do Mato Grosso.'),
])
_insert_after(INT, 'cuiaba', [
 dict(id='nobres', nome='Bom Jardim (Nobres)', lat=-14.5527, lon=-55.8726, tipo='Atração', dias=2, lateral=True, opcional=True, km_extra=288,
      resumo='Rios de água cristalina para flutuar de máscara entre os peixes e uma dolina cheia de araras. Lembra Bonito, com menos gente.',
      fazer=['Flutuação no Aquário Encantado e no Rio Salobra', 'Lagoa das Araras ao amanhecer', 'Cachoeira Serra Azul'],
      dica='Desvio opcional: uns 144 km de Cuiabá, ida e volta em uns 4 dias. A flutuação é de colete, então não precisa saber nadar. Os passeios têm limite de gente: agende antes.'),
])
_insert_after(INT, 'concepcion', [
 dict(id='san-javier', nome='San Javier', lat=-16.2742, lon=-62.5072, tipo='Atração', dias=0,
      resumo='A primeira das missões jesuíticas da Chiquitania, fundada em 1691, com a igreja de madeira restaurada.',
      fazer=['Igreja missionária e a praça'],
      dica='Fica na própria estrada de Concepción para Santa Cruz. Vale uma parada de algumas horas.'),
])
_insert_after(INT, 'salar', [
 dict(id='lagunas', nome='Lagunas Colorada e Verde', lat=-22.2, lon=-67.78, tipo='Atração', dias=3, lateral=True, opcional=True, km_extra=0,
      resumo='A Rota das Joias do sul da Bolívia: lagoa vermelha cheia de flamingos, gêiseres a quase 5.000 m, o Deserto de Dalí e a Laguna Verde ao pé do Licancabur.',
      fazer=['Laguna Colorada e os flamingos', 'Gêiseres Sol de Mañana e Termas de Polques', 'Árvore de Pedra e Laguna Verde'],
      dica='Desvio opcional, de jipe: o passeio clássico de 3 dias sai de Uyuni e volta para lá, e a bike fica no hostel. De bike é o trecho mais duro do continente (areia, 5.000 m e frio), por isso a rota sobe para La Paz. A linha no mapa só mostra por onde o jipe passa.'),
])
_insert_after(INT, 'la-paz', [
 dict(id='tiwanaku', nome='Tiwanaku', lat=-16.5545, lon=-68.6737, tipo='Atração', dias=1, lateral=True, opcional=True, km_extra=115,
      resumo='Ruínas da capital de uma civilização mais antiga que os incas, Patrimônio da Humanidade, com a Porta do Sol e o templo de Kalasasaya.',
      fazer=['Porta do Sol e Kalasasaya', 'Pirâmide de Akapana e os museus do sítio'],
      dica='Desvio opcional: uns 57 km de El Alto pelo altiplano, quase plano. Se preferir, vá de van ou ônibus saindo de La Paz e volte no mesmo dia.'),
])
_insert_after(INT, 'espinar', [
 dict(id='chivay', nome='Chivay e o Cânion do Colca', lat=-15.6375, lon=-71.6011, tipo='Imperdível', dias=2,
      resumo='Vila na cabeceira do Cânion do Colca, um dos mais fundos do mundo, com terraços incas, vilas coloniais e termas.',
      fazer=['Termas de La Calera', 'Vilas de Yanque e Coporaque, com os terraços de cultivo', 'No caminho: o vale de Sibayo e os "castillos" de pedra de Callalli'],
      dica='Para Arequipa, a estrada sobe ao Mirador de los Andes, em Patapampa, a quase 4.900 m, o ponto mais alto da rota, e depois desce mais de 100 km. O vale cobra um bilhete turístico na entrada.'),
 dict(id='cruz-condor', nome='Cruz del Cóndor', lat=-15.6112, lon=-71.9059, tipo='Imperdível', dias=1, lateral=True, km_extra=84,
      resumo='Mirante na beira do Cânion do Colca, onde os condores sobem com o ar quente da manhã.',
      fazer=['Condores passando perto, mais ou menos das 8h às 10h', 'Vilas de Maca e Pinchollo no caminho', 'Opcional: descer a pé de Cabanaconde até o Oásis de Sangalle, no fundo do cânion'],
      dica='São uns 42 km de Chivay, subindo uns 900 m. Para chegar cedo, durma em Cabanaconde, logo depois do mirante, ou pegue o ônibus da madrugada com a bike.'),
])
_insert_after(INT, 'san-pedro', [
 dict(id='cejar', nome='Laguna Cejar e Laguna Piedra', lat=-23.0536, lon=-68.2093, tipo='Bate-volta', dias=1, lateral=True, km_extra=36,
      resumo='Lagoas de sal no meio do Salar do Atacama. Na Laguna Piedra a água é tão salgada que você boia sem esforço, como no Mar Morto.',
      fazer=['Boiar na Laguna Piedra (na Cejar o banho é proibido)', 'Ojos del Salar, dois poços de água doce ali perto', 'Pôr do sol no salar'],
      dica='Uns 18 km de San Pedro por estrada de terra e sal, quase plana. Vá à tarde, com água, protetor e toalha, e pague a entrada na portaria. Não precisa saber nadar, a água te segura, mas entre devagar e não mergulhe a cabeça: o sal arde nos olhos e em qualquer machucado.'),
])
_insert_after(INT, 'purmamarca', [
 dict(id='humahuaca', nome='Quebrada de Humahuaca', lat=-23.2053, lon=-65.3506, tipo='Imperdível', dias=3, lateral=True, km_extra=140,
      resumo='Vale de montanhas coloridas e vilas de adobe, Patrimônio da Humanidade, de Purmamarca até Humahuaca.',
      fazer=['Pucará de Tilcara, a fortaleza pré-inca', 'Humahuaca e o Monumento à Independência', 'Serranía de Hornocal, a montanha de 14 cores'],
      dica='Uns 70 km de subida suave pela Ruta 9 até Humahuaca, e a volta é quase toda descida. O Hornocal fica a uns 25 km de Humahuaca, por terra, subindo até uns 4.300 m: vá de bike sem bagagem ou de 4x4, à tarde, quando o sol bate nas cores.'),
])
_insert_after(INT, 'cochrane', [
 dict(id='tortel', nome='Caleta Tortel', lat=-47.795, lon=-73.53, tipo='Atração', dias=1, lateral=True, opcional=True, km_extra=46,
      resumo='Vila de pescadores sem ruas: as casas são ligadas por quilômetros de passarelas de cipreste, perto da foz do Rio Baker.',
      fazer=['Andar pelas passarelas e escadas de madeira', 'Mirante sobre a foz do Rio Baker', 'Opcional: barco até a Isla de los Muertos'],
      dica='Desvio opcional de uns 23 km de rípio desde a Carretera, entre Cochrane e Villa O\'Higgins. A bike fica no estacionamento da entrada: na vila só se anda a pé.'),
])
_insert_after(INT, 'porvenir', [
 dict(id='pinguino-rei', nome='Pinguins-rei (Bahía Inútil)', lat=-53.4608, lon=-69.3052, tipo='Bate-volta', dias=1, lateral=True, km_extra=35,
      resumo='A única colônia de pinguins-rei da América do Sul, numa reserva à beira da Bahía Inútil.',
      fazer=['Ver os pinguins-rei do mirante da reserva (leve binóculo)', 'Centro de visitantes'],
      dica='Fica a uns 17 km da estrada para San Sebastián, saindo no cruzamento de Onaisín. A visita tem limite de pessoas por dia e entrada paga: reserve antes de sair de Porvenir.'),
])
_insert_after(INT, 'bh', [
 dict(id='serra-cipo', nome='Serra do Cipó', lat=-19.3436, lon=-43.626, tipo='Imperdível', dias=2,
      resumo='Parque nacional de campos de pedra, cânions e cachoeiras, perto de BH.',
      fazer=['Cachoeira da Farofa e Cânion das Bandeirinhas, no parque nacional', 'Cachoeira Véu da Noiva', 'Pedalar nas estradas de terra da serra'],
      dica='Daqui até Diamantina você segue o Caminho dos Diamantes da Estrada Real, com muita subida. Passando em maio, começo da seca, as cachoeiras ainda estão fortes e chove pouco.'),
 dict(id='conceicao-md', nome='Conceição do Mato Dentro', lat=-19.0378, lon=-43.425, tipo='Atração', dias=1,
      resumo='Cidade histórica da Estrada Real e base para a Cachoeira do Tabuleiro.',
      fazer=['Cachoeira do Tabuleiro, a mais alta de Minas, com uns 273 m de queda', 'Centro histórico'],
      dica='O Tabuleiro fica a uns 20 km da cidade, com trilha até o poço. Deixe a bagagem na pousada.'),
 dict(id='serro', nome='Serro', lat=-18.6047, lon=-43.3797, tipo='Atração', dias=0,
      resumo='Vila colonial do século XVIII, terra do queijo do Serro.',
      fazer=['Centro histórico e Igreja do Carmo', 'Queijo do Serro direto do produtor'],
      dica='Daqui a Diamantina são uns 60 km de serra, com mais de 1.500 m de subida.'),
 dict(id='diamantina', nome='Diamantina', lat=-18.2413, lon=-43.6006, tipo='Imperdível', dias=2,
      resumo='Cidade do ciclo do diamante, Patrimônio da Humanidade, terra de Chica da Silva e de JK.',
      fazer=['Centro histórico, Casa de Chica da Silva e Casa de JK', 'Vesperata, a serenata das sacadas, em alguns sábados de março a outubro', 'Caminho dos Escravos'],
      dica='Daqui para o norte a serra vai ficando para trás, rumo a Bocaiúva e Montes Claros.'),
 dict(id='bocaiuva', nome='Bocaiúva', lat=-17.1078, lon=-43.815, tipo='Apoio', dias=0,
      resumo='Cidade de apoio no caminho de Diamantina para Montes Claros.',
      fazer=['Reabastecer'],
      dica='O trecho desde Diamantina tem uns 170 km e quase nenhuma cidade. Calor do sertão de volta: pedale cedo.'),
])

# ajustes nas paradas que já existiam
_byid = {x['id']: x for x in INT}
_set('arequipa', fazer=['Mosteiro de Santa Catalina', 'Mirante de Yanahuara com o vulcão Misti ao fundo'])
_set('espinar', dica='Trecho alto, frio e isolado até Sibayo e Chivay. Leve comida e água para 2 dias.')
_set('san-pedro', fazer=['Vale da Lua ao pôr do sol (dá para ir de bike)', 'Gêiseres del Tatio ao amanhecer (passeio de van, sai de madrugada)', 'Lagunas Altiplânicas', 'Observação de estrelas'])
_set('purmamarca', fazer=['Paseo de los Colorados', 'Cerro de los Siete Colores com a luz da manhã'])
_set('uyuni', dica='Depois do salar a rota sobe para o norte, rumo a Oruro e La Paz. As lagunas do sul (Colorada e Verde) ficam como passeio opcional de jipe.')
_set('cochrane', dica='Daqui a Villa O\'Higgins são uns 230 km de rípio com pouquíssimo apoio. No meio fica a entrada para Caleta Tortel.')
_set('villa-ohiggins', dica='O barco para Candelario Mancilla sai de 1º de novembro a 30 de abril, em poucos dias da semana (em março e abril, só às segundas e quintas). Confirme as datas e reserve antes.')
_set('trelew', fazer=['Museu Paleontológico Egidio Feruglio', 'Gaiman, a vila galesa do chá, a uns 17 km'],
     dica='A pinguinera de Punta Tombo, uns 110 km ao sul, tem pinguins de setembro a abril: no cronograma deste app (saída em 7 de janeiro), você passa aqui em meados de janeiro e ainda pega a temporada. Confirme o horário das visitas antes de ir.')
_set('madryn', fazer=['Lobos-marinhos de Punta Loma, a uns 15 km', 'Mergulho com leões-marinhos'],
     dica='Baleias-francas de junho a dezembro e orcas caçando na praia por volta de março e abril. Em janeiro, quando você passa pelo cronograma deste app, não tem nem uma coisa nem outra: ficam os lobos-marinhos de Punta Loma e o mergulho.')
_set('valdes', tipo='Atração', opcional=True,
     dica='Desvio opcional: em janeiro não tem baleias nem orcas. Ficam elefantes e lobos-marinhos, guanacos e a paisagem. Pode valer pelo rípio e pelas praias, mas não conte com os bichos grandes: confirme com quem está em Madryn.')
_set('bh', dica='Saia pela MG-010 rumo à Serra do Cipó. Dentro de BH, use as ciclovias da Pampulha: a cidade é muito montanhosa.')
_set('posadas', uf_fix='AR5')
_set('futaleufu', uf_fix='CL2')

# paradas do começo da rota (Bahia e Maranhão), que o build.py monta antes de juntar o INT
def POST(stops):
    by = {x['id']: x for x in stops}
    by['salvador']['dica'] = ('Guarde a bike na hospedagem para andar no Pelourinho e no centro histórico. A terça de Carnaval de 2027 é 9 de fevereiro e, '
                              'em Salvador, a festa começa na quinta antes, dia 4. Pelo cronograma você chega em meados de janeiro, mais de duas semanas antes: '
                              'não vale esperar o Carnaval, siga para o norte. Quem passar na semana da festa precisa reservar cedo, '
                              'porque a hospedagem fica cara e lotada até na Linha Verde.')
    by['lencois-ma']['dica'] = ('Pelo cronograma você chega no começo de março: as lagoas ainda estão enchendo com as chuvas, e março e abril são os meses que mais chove. '
                                'Bike não entra no parque (carro só com autorização do ICMBio): vá de 4x4 credenciado até as lagoas e ande nas dunas. '
                                'A travessia a pé de 3 dias exige guia.')
    by['barreirinhas']['dica'] = 'Deixe a bike na pousada: os passeios para as lagoas são de 4x4. Para Atins não tem asfalto; vá de barco pelo Rio Preguiças ou de 4x4.'
    k = next(i for i, x in enumerate(stops) if x['id'] == 'salvador') + 1
    stops[k:k] = [dict(id='morro-sp', uf='BA', nome='Morro de São Paulo e Boipeba', lat=-13.378, lon=-38.913, tipo='Atração', dias=3, lateral=True, opcional=True, km_extra=0,
                       resumo='Ilhas sem carros ao sul de Salvador, com praias de água morna e piscinas naturais.',
                       fazer=['Praias de Morro de São Paulo', 'Boipeba e a Praia de Moreré', 'Piscinas naturais na maré baixa'],
                       dica='Desvio opcional, sem a bike: catamarã de Salvador até Morro (umas 2 h) e barco até Boipeba. Na semana do Carnaval fica lotado e caro.')]
    return stops

EPOCAS['lencois-ma'] = {'m': [5, 6, 7, 8, 9], 't': 'Lagoas cheias de maio a setembro (em abril ficam pela metade e chove muito)'}
EPOCAS['villa-ohiggins'] = {'m': [11, 12, 1, 2, 3, 4], 't': "Barco do Lago O'Higgins: 1º de novembro a 30 de abril"}
EPOCAS['ushuaia'] = {'m': [11, 12, 1, 2, 3, 4], 't': 'Terra do Fogo: novembro a abril (em abril já é outono: frio de 2 a 7 °C e as florestas avermelhadas)'}
EPOCAS['humahuaca'] = {'m': [4, 5, 6, 7, 8, 9, 10, 11], 't': 'Seco de abril a novembro; no verão a chuva às vezes fecha a Ruta 9'}
