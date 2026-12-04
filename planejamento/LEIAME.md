# Planejamento da rota

Estes scripts montam `dados/rota.json` e os GPX de `public/gpx/` a partir das rotas planejadas no komoot.

## O que tem aqui

| Arquivo | O que é |
|---|---|
| `build.py` | Lê os trechos, calcula km, subidas, água, cidades no caminho, divisas e épocas, e grava os dados e os GPX |
| `stops_int.py` | **A rota atual:** a ordem dos trechos, as 220 paradas com descrição, as travessias de barco e as épocas |
| `stops_ne.py`, `stops_n.py`, `stops_ve.py`, `stops_and.py`, `stops_volta.py` | Versões anteriores da rota. O `build.py` ainda lê esses arquivos, e o `stops_int.py` substitui o que mudou |
| `entradas.tar.xz` | Os trechos do komoot em GPX, os mapas do Brasil e do mundo, e as listas de cidades |

## Gerar de novo depois de mudar a rota

```sh
cd planejamento
tar -xJf entradas.tar.xz
mkdir -p towns/cj && tar -xzf towns/cities.json-1.1.50.tgz -C towns/cj
cp *.gpx geo/      # trechos e desvios que ficam fora do tar (ba1, s11 em diante, q5, g10)
python3 build.py geo data.json
cp data.json ../dados/rota.json
cp gpx/*.xml ../public/gpx/
```

Depois é só enviar para o `main`: o GitHub Actions gera um APK novo sozinho.

As pastas `geo/`, `towns/` e `gpx/` e o arquivo `data.json` que esses comandos criam ficam fora do git.

## Primeiro trecho da Bahia (Tanque Novo até Salvador)

Só por terra, sem ferry, pelo caminho de menos subida: Paramirim, Livramento, Brumado, Tanhaçu, Contendas do Sincorá, Maracás, Nova Itarana, Amargosa, Santo Antônio de Jesus, Cachoeira, Santo Amaro e Simões Filho. São uns 761 km e a rampa mais forte chega a 7,6%. A rota antiga, pela Chapada Diamantina e Itaberaba, tinha 839 km e rampas de até 13%; ela continua no git (e os `a.gpx` e `b.gpx` seguem dentro do `entradas.tar.xz`), mas o `build.py` não lê mais esses dois.

- `ba1.gpx` é o traçado do komoot de Tanque Novo até o centro de Salvador, onde começa o `c.gpx`.
- A Chapada Diamantina e Rio de Contas ficaram como desvios opcionais, com traçado: `s20` (Livramento a Rio de Contas), `s21` (Tanhaçu a Ibicoara), `s1` e `s22` a `s26` (Chapada). O `km_extra` de cada ponto da Chapada é a ida e volta contando desde Tanhaçu, então não se soma um com o outro.
- `OLD_SALVADOR_KM` no `build.py` é só uma âncora: alinha a grade de 1 km do perfil à da rota antiga, que chegava a Salvador no km 838,78. Com isso nada depois de Salvador muda quando o primeiro trecho muda (cidades no caminho, água e GPX por estado saem idênticos). O deslocamento é calculado a cada geração, então o valor não precisa ser trocado se o primeiro trecho mudar de novo.
