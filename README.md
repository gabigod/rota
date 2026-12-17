# Rotas de Bike — rota + diário da volta pela América do Sul

Um app só para a cicloviagem: o **Rotas de Bike** (mapa, paradas, cronograma,
GPX) com o **Diário da Viagem** dentro dele (dias pedalados, gastos, gráficos,
peças, checklist). Saída de Tanque Novo (BA) em **20 de janeiro de 2027**, a
**60 km/dia**, pela rota de **26.545 km** e 243 paradas originais — mais
desvios opcionais fora dos totais. Funciona **offline**; só os mapas de fundo
online e os links do Google Maps precisam de internet.

## As telas

Navegação em cinco seções — barra inferior no celular, pílulas no topo no
computador:

- **Rota** — mapa com a linha colorida por fase da viagem (Nordeste, Interior
  e Pantanal, Andes do norte, Atacama e Andes centrais, Patagônia, Volta
  atlântica, Sul e Sudeste), paradas com busca, cronograma editável, números
  da viagem, GPX por trecho. No celular, tocar numa parada abre um cartão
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
  real), registro de dias manual ou importando GPX/FIT do ciclocomputador
  (BSC200), gráficos de ritmo, altitude, pernoites e clima. O país é
  sugerido pela posição na rota.
- **Gastos** — gastos em várias moedas com cotação guardada, totais por
  categoria, mês, país e forma de pagamento.
- **Mais** — peças e manutenção da bike, checklist/documentos com sugestões,
  tema Preto AMOLED (padrão), claro ou automático em Mais › Tema, configurações da viagem e o **backup único**.

## Backup único (v2)

Em **Mais → Backup** você exporta um arquivo só com tudo: paradas visitadas e
cronograma da rota **e** o diário inteiro (dias, gastos, peças, checklist e
trilhas importadas). Ao importar, o app mostra um resumo e pergunta se quer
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
- A rota principal não mudou: 26.545 km, mesmas paradas, mesmos GPX. Os 15
  desvios novos (Serra das Confusões, Vinicunca, Saltos del Monday, El
  Shincal, Death Road, Sillustani, Ponta do Mel, Costa do Conde, Pali Aike,
  Lago Puelo, Grutas del Palacio, Prudentópolis, Cananéia/Cardoso e Ilha do
  Mel como variantes com barco, Laguna Blanca) são opcionais: ficam fora dos
  totais e do cronograma, com linha tracejada aproximada até o atrativo.
- A água agora mostra o **valor real** de cada etapa, sem o teto visual de
  10 L (no trecho mais seco são ~24 L). Trechos aproximados e estimativas
  continuam marcados como tal.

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
npm test         # testes (backup v1/v2, GPS/próxima parada, água, dias por data)
npm run build    # gera dist/
node scripts/capturas.mjs   # capturas desktop/celular em capturas/ (precisa do build)
```

| Pasta ou arquivo | O que é |
|---|---|
| `src/app.html` | A rota: mapa, paradas, cronograma, números e a ponte `window.__rota` |
| `src/main.js` | Entrada do app unificado: navegação Rota/Hoje/Diário/Gastos/Mais |
| `src/diario/` | O diário isolado (classes `dj-*`): painel, dias, gráficos, gastos, peças, checklist |
| `src/backup.js` | Backup único v2 + leitura do v1, com validação (funções puras, testadas) |
| `src/estrada.js` | GPS na rota, próxima parada, subida e água (funções puras, testadas) |
| `src/native.js` | Ponte com o Android: GPX/backup, botão voltar, fontes |
| `dados/rota.json` | A rota: trajeto, paradas, perfil, água, épocas e desvios opcionais |
| `public/gpx/` | Um GPX para cada trecho e um para a rota inteira |
| `planejamento/` | Scripts que geram `dados/rota.json` e os GPX; `adicionar-opcionais.py` inclui os 15 desvios |
| `tests/` | Testes com o runner do Node (`npm test`) |
| `capturas/` | Capturas das telas (desktop e celular; `celular-*-amoled.png` no Preto AMOLED) |

## E o Gráficos FX?

O app de gráficos que ficava aqui foi guardado inteiro no branch
[`graficos-fx`](../../tree/graficos-fx). O Rotas de Bike é um app separado,
com outro ID (`com.tem.rotasbike`), então o Gráficos FX instalado continua
funcionando. O Diário da Viagem standalone continua no branch `diario`; este
app unificado o substitui, importando o backup dele.
