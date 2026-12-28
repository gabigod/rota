# Rotas de Bike — rota + diário da volta pela América do Sul

Um app só para a cicloviagem: o **Rotas de Bike** (mapa, paradas, cronograma,
GPX) com o **Diário da Viagem** dentro dele (dias pedalados, gastos, gráficos,
peças, checklist). Saída de Tanque Novo (BA) em **20 de janeiro de 2027**, a
**60 km/dia**, pela rota de **26.545 km** e 243 paradas originais — mais
desvios opcionais fora dos totais. Funciona **offline**; só os mapas de fundo
online e os links do Google Maps precisam de internet — e dá para baixar
os mapas das fases para usar offline (Mais › Mapas offline).

## As telas

Navegação em cinco seções — barra inferior no celular, pílulas no topo no
computador:

- **Rota** — mapa com a linha colorida por fase da viagem (Nordeste, Interior
  e Pantanal, Andes do norte, Atacama e Andes centrais, Patagônia, Volta
  atlântica, Sul e Sudeste), paradas com busca, cronograma vivo (abaixo),
  números da viagem, GPX por trecho. No celular, tocar numa parada abre um cartão
  deslizante (bottom sheet) com resumo, água, data estimada e "marcar
  visitado". Cada parada tem uma ilustração gerada no próprio aparelho
  (sem baixar nada) e um bloco "Apoio conhecido" só com o que os dados
  realmente dizem — nada inventado.
- **Hoje** — o GPS do aparelho (com permissão; sem ela, dá para informar o km
  na mão) mostra seu km aproximado na rota, a parada anterior e a próxima,
  quanto falta, a subida e a água estimada até lá, as cidades no caminho e a
  parada prevista para hoje pelo cronograma. Botão para registrar o dia já
  preenchido e para seguir a posição no mapa.
- **Diário** — painel de progresso sobre a rota (km, % da volta, plano x
  real, folga até Ushuaia), registro de dias manual ou importando GPX/FIT do
  ciclocomputador (BSC200), gráficos de ritmo, altitude, pernoites e clima, e
  a aba **Fronteiras** (permanência, reservas e cartões por fronteira). O
  país é sugerido pela posição na rota.
- **Gastos** — gastos em várias moedas com cotação guardada, totais por
  categoria, mês, país e forma de pagamento.
- **Mais** — peças e manutenção da bike, checklist/documentos com sugestões,
  **mapas offline** por fase, tema Preto AMOLED (padrão), claro ou automático
  em Mais › Tema, configurações da viagem e o **backup único**.

## Cronograma vivo e folga até Ushuaia

Os **dias parados de cada parada são editáveis** no cartão da parada (aba
Paradas): −/+ dias, com o padrão mostrado e botão para voltar a ele. Sem
edição, vale o comportamento de sempre (no máximo 1 dia nas paradas
principais). Editar recalcula datas e épocas na hora, e as edições vão no
backup.

O cartão **Folga até Ushuaia** (Painel, Hoje e aba Cronograma) cruza o plano
com o progresso real — km acumulado do Diário, km manual/GPS da tela Hoje ou
última parada visitada, sempre dizendo a fonte. Mostra a chegada a Ushuaia
pelo plano (14/03/2028 sem edições), no seu ritmo real e voltando ao ritmo do
plano, os dias adiantado/atrasado vs plano e a folga até o **limite seguro**
(05/04/2028: Paine é época boa até março, Ushuaia até abril), com semáforo
verde (14+ dias de folga), amarelo (menos de 14) ou vermelho (projeção
depois do limite). Sem progresso registrado, mostra só o plano de
referência — nada inventado.

A aba **Cronograma** também mostra **Dias por estado e país**: quantos dias
do plano você passa em cada país (somando todas as passagens, com o detalhe
de cada entrada e o aviso quando uma passagem se aproxima dos 90 dias de
permanência) e, no Brasil, em cada estado — agrupando as variantes da rota
(BA/BA2/BA3 = Bahia, PI/PI2 = Piauí, GO/GO2 = Goiás). Cada dia conta onde
ele acontece (pedalando, parado ou de barco), então a soma fecha com a
duração total do cronograma e recalcula com ritmo, saída e dias editados.

## Fronteiras, permanência e reservas

Em **Diário › Fronteiras**: registre a **entrada em cada país** (data e dias
concedidos, padrão 90 editável) e o app conta a permanência, avisa com
**15 e 5 dias restantes** (também no Painel/Hoje) e guarda o histórico de
entradas/saídas. Os **cartões por fronteira**, na ordem do trajeto, trazem a
orientação geral: RG/CIN físico com menos de 10 anos ou passaporte (CNH não
serve), guardar comprovante de entrada (Bolívia/Chile/Peru), febre
amarela/CIVP (Bolívia e Paraguai podem pedir), seguro saúde na Argentina
(declaração prevista em lei; hospital público pode cobrar sem seguro) e
permanência geral de 90 dias prorrogável. É orientação para planejar —
confira as regras perto de cada fronteira.

As **reservas** que os dados da rota indicam — ingresso de Machu Picchu,
campings/refúgios de Torres del Paine, barco do Lago O'Higgins (temporada
1º/nov–30/abr, com alerta se a data estimada cair fora), guia da Serra da
Capivara e da Serra das Confusões (opcional), tour da Death Road (opcional)
e pinguins-rei — mostram a chegada estimada pelo cronograma, quando reservar
(antecedência orientativa) e o estado feito/pendente, tudo no backup.

## Mapa offline de verdade

Em **Mais › Mapas offline**, baixe o mapa de cada **fase** da rota: só o
**corredor ao longo da linha**, zooms 8–14 no detalhe completo (ruas) ou
8–12 no essencial (estradas). Tamanhos medidos em dez/2026: de ~19 MB
(Patagônia) a ~71 MB (Sul e Sudeste) no completo; ~275 MB a volta inteira.
O botão **Calcular tamanho** mostra o valor exato do dia antes de baixar; o
download tem progresso e cancelamento, e dá para apagar o pacote. Com
pacotes baixados, o mapa usa os tiles guardados **automaticamente ao ficar
sem internet** (e volta ao online quando a conexão retorna), ou escolhendo
**Offline (baixado)** no tipo de mapa. No Preto AMOLED o mapa offline é
preto de verdade.

A fonte é o **Protomaps** (dados OpenStreetMap em PMTiles): o app extrai o
corredor do build diário deles com requisições Range — o fluxo documentado
para isso — e guarda um arquivo PMTiles por fase no aparelho. No APK os
Range vão pela rede nativa (CapacitorHttp), porque o servidor do Protomaps
não manda CORS e o fetch do WebView seria bloqueado; na web, fetch normal. Nada de baixar
tiles em massa dos servidores do OpenStreetMap/CARTO: a política de uso
deles proíbe prefetch/offline, então os mapas online continuam só para
visualização. Limites honestos: fora do corredor (uns ±3–7 km da linha no
zoom de rua, mais largo nos zooms baixos) e abaixo do zoom 8 volta o desenho
vetorial da rota; acima do zoom baixado a imagem é ampliada; o pacote é uma
foto do OpenStreetMap no dia do download e fica só no aparelho (não vai no
backup — se limpar os dados do app, baixe de novo).

## Backup único (v2)

Em **Mais → Backup** você exporta um arquivo só com tudo: paradas visitadas,
cronograma da rota (incluindo dias parados editados) **e** o diário inteiro
(dias, gastos, peças, checklist, entradas de fronteira, reservas e trilhas
importadas). Os campos novos são opcionais: backup antigo sem eles importa
igual, e o app antigo ignora o que não conhece num backup novo. Os pacotes
de mapa offline não vão no backup (são grandes e dá para baixar de novo). Ao importar, o app mostra um resumo e pergunta se quer
**juntar** com o que já tem ou **substituir** tudo; o arquivo é validado
antes de gravar qualquer coisa. O backup antigo do Diário da Viagem
standalone (v1) também importa — ele traz só o diário. Se o último backup
tiver mais de 30 dias (ou nunca tiver sido feito), o painel avisa.

## Compatibilidade

- Quem já tinha o Rotas de Bike instalado **não perde nada**: as paradas
  visitadas continuam na mesma chave (`visitados-ba`) e o cronograma na
  mesma (`cfg-viagem-v1`). Os padrões novos (20/01/2027, 60 km/dia) valem
  para instalação nova; quem já usa pode adotá-los em **Mais → Adotar o
  padrão novo da viagem**, quando quiser.
- O diário usa o mesmo banco do app standalone (IndexedDB `diario-viagem`),
  então o backup dele importa direto.
- A rota principal não mudou: 26.545 km, mesmas paradas, mesmos GPX. Os 16
  desvios novos (Serra das Confusões, Cânions do Viana, Vinicunca, Saltos del Monday, El
  Shincal, Death Road, Sillustani, Ponta do Mel, Costa do Conde, Pali Aike,
  Lago Puelo, Grutas del Palacio, Prudentópolis, Cananéia/Cardoso e Ilha do
  Mel como variantes com barco, Laguna Blanca) são opcionais: ficam fora dos
  totais e do cronograma, com linha tracejada aproximada até o atrativo.
- **Apoios**: toda cidade, vila e povoado do OpenStreetMap a até 5 km da
  rota (povoado: 3 km) está marcado no mapa (camada "Apoios" na legenda,
  liga/desliga) e entra na conta de maior trecho sem apoio e de água de cada
  etapa. Aparecer no mapa não garante mercado/água aberta. Trecho acima de
  120 km sem apoio confirmado aparece como alerta multidia, não como litros
  literais. Correções de 28/12/2026 em `planejamento/apoios-e-correcoes.py`
  (cache OSM em `planejamento/apoios-osm-cache.json`): Cerro Sombrero →
  Punta Delgada com os 40,7 km reais, GPX regenerados com as 259 paradas e
  trechos aproximados como track separado nomeado.

## Instalar no celular

1. Abra a página **Releases** deste repositório no celular.
2. Baixe o `RotasDeBike.apk` e instale. O Android vai pedir para permitir a
   instalação de "fontes desconhecidas".

O APK é sempre assinado com a mesma chave (`android/app/rotas-debug.keystore`),
então as versões novas instalam por cima sem apagar o que você marcou. Na
primeira vez que tocar em "Usar meu GPS" na tela Hoje, o Android pede a
permissão de localização — é só para mostrar onde você está na rota; sem ela,
o app funciona igual com o km informado à mão.

## Como o APK é gerado

A cada envio para o branch `main`, o GitHub Actions compila o app em uns 3 a
5 minutos e o APK novo aparece em **Releases**. Para testar numa branch sem
publicar: envie a branch, rode o workflow manualmente (Actions → workflow do
APK → Run workflow, escolhendo a branch) ou compile localmente:

```bash
npm ci
npm run build
npx cap sync android
cd android && ./gradlew assembleDebug   # precisa do Android SDK/JDK 21
```

## Desenvolvimento

```bash
npm ci
npm run dev      # servidor local
npm test         # testes (backup, GPS, água, cronograma/folga, dias por estado/país, fronteiras, mapa offline)
npm run build    # gera dist/
node scripts/capturas.mjs        # capturas desktop/celular em capturas/ (precisa do build)
node scripts/capturas-v2.mjs     # capturas celular das telas novas (-v2; mapas pede internet)
node scripts/teste-mapa-offline.mjs  # baixa a Patagônia, corta a rede e confere os tiles
```

| Pasta ou arquivo | O que é |
|---|---|
| `src/app.html` | A rota: mapa, paradas, cronograma, números e a ponte `window.__rota` |
| `src/main.js` | Entrada do app unificado: navegação Rota/Hoje/Diário/Gastos/Mais |
| `src/diario/` | O diário isolado (classes `dj-*`): painel, dias, gráficos, gastos, peças, checklist |
| `src/backup.js` | Backup único v2 + leitura do v1, com validação (funções puras, testadas) |
| `src/estrada.js` | GPS na rota, próxima parada, subida e água (funções puras, testadas) |
| `src/cronograma.js` | Dias editáveis, espelho testável do cronograma e folga até Ushuaia |
| `src/fronteiras.js` | Cartões de fronteira, permanência e reservas (dados + contas puras) |
| `src/mapa-offline.js` | Corredor, PMTiles (ler/escrever), planejamento e download por fase |
| `src/mapa-camada.js` | Pacotes no IndexedDB e camada Leaflet dos tiles baixados |
| `src/native.js` | Ponte com o Android: GPX/backup, botão voltar, fontes |
| `dados/rota.json` | A rota: trajeto, paradas, perfil, água, épocas e desvios opcionais |
| `public/gpx/` | Um GPX para cada trecho e um para a rota inteira |
| `planejamento/` | Scripts que geram `dados/rota.json` e os GPX; `adicionar-opcionais.py` inclui os 16 desvios |
| `tests/` | Testes com o runner do Node (`npm test`) |
| `capturas/` | Capturas das telas (desktop e celular; `celular-*-amoled.png` no Preto AMOLED) |

## E o Gráficos FX?

O app de gráficos que ficava aqui foi guardado inteiro no branch
[`graficos-fx`](../../tree/graficos-fx). O Rotas de Bike é um app separado,
com outro ID (`com.tem.rotasbike`), então o Gráficos FX instalado continua
funcionando. O Diário da Viagem standalone continua no branch `diario`; este
app unificado o substitui, importando o backup dele.
