// Funções puras da tela "Hoje": onde estou na rota, próxima parada, subida e água.
// perfil: [[altitude, lon, lat, uf], ...] — um ponto por km da rota (índice = km).
// paradas: paradas na rota (sem laterais), em ordem, cada uma com {id, nome, km, uf}.
// etapas: [{de, para, km, subida, gap, agua, rios, cidades:[[nome, kmNaEtapa]], barco}]

const rad = x => x * Math.PI / 180;
export function haversineKm(lat1, lon1, lat2, lon2) {
  const dLat = rad(lat2 - lat1), dLon = rad(lon2 - lon1);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371.0088 * Math.asin(Math.sqrt(h));
}

// Ponto da rota mais perto de uma coordenada. Devolve o km aproximado na rota,
// a distância até a linha da rota e a altitude/UF daquele ponto do perfil.
export function pontoNaRota(perfil, lat, lon) {
  if (!perfil?.length || !Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  // busca grossa a cada 5 km e refina ao redor: rápido mesmo com 26 mil pontos
  let melhor = 0, melhorD = Infinity;
  for (let i = 0; i < perfil.length; i += 5) {
    const d = haversineKm(lat, lon, perfil[i][2], perfil[i][1]);
    if (d < melhorD) { melhorD = d; melhor = i; }
  }
  const ini = Math.max(0, melhor - 6), fim = Math.min(perfil.length - 1, melhor + 6);
  for (let i = ini; i <= fim; i++) {
    const d = haversineKm(lat, lon, perfil[i][2], perfil[i][1]);
    if (d < melhorD) { melhorD = d; melhor = i; }
  }
  const p = perfil[melhor];
  return { km: melhor, distanciaKm: melhorD, altitude: p[0], lat: p[2], lon: p[1], uf: p[3] || null };
}

// Parada anterior e próxima para um km da rota.
export function paradasAoRedor(paradas, km) {
  let anterior = null, proxima = null;
  for (const s of paradas) {
    if (s.km <= km) anterior = s;
    else { proxima = s; break; }
  }
  return { anterior, proxima };
}

// Subida acumulada do perfil entre dois km da rota (soma só o que sobe).
export function subidaEntre(perfil, kmA, kmB) {
  const a = Math.max(0, Math.floor(Math.min(kmA, kmB)));
  const b = Math.min(perfil.length - 1, Math.ceil(Math.max(kmA, kmB)));
  let subida = 0;
  for (let i = a + 1; i <= b; i++) {
    const d = perfil[i][0] - perfil[i - 1][0];
    if (d > 0) subida += d;
  }
  return Math.round(subida);
}

// Água estimada para um trecho sem cidade, na mesma conta dos dados da rota:
// 1 L a cada 15 km no calor (20 km na serra/frio), + 0,5 L de reserva,
// + 3 L se o trecho passa de 90 km (acampar no meio). Sem teto: trecho
// enorme pede muita água mesmo — quem decide é quem pedala.
export function aguaParaGap(gapKm, serraOuFrio = false) {
  if (!(gapKm > 0)) return 0;
  const v = gapKm / (serraOuFrio ? 20 : 15) + 0.5 + (gapKm > 90 ? 3 : 0);
  return Math.ceil(v * 2) / 2;
}

// Texto da água de uma etapa, com o valor real dos dados (sem teto de 10 L).
export function aguaTexto(etapa) {
  if (!etapa || etapa.agua == null) return null;
  if (etapa.rios) return '2–3 L + filtro (riachos no caminho)';
  if (etapa.multidia) return `⚠ ${etapa.gap} km sem apoio confirmado (trecho multidia)`;
  const v = etapa.agua;
  return (Number.isInteger(v) ? String(v) : v.toFixed(1).replace('.', ',')) + ' L';
}

// O que falta até a próxima parada a partir de um km da rota:
// km, subida, cidades no caminho que ainda vêm, maior trecho sem cidade
// daqui até lá e a água estimada para esse trecho.
export function ateProximaParada({ perfil, paradas, etapas }, km) {
  const { anterior, proxima } = paradasAoRedor(paradas, km);
  if (!proxima) return { anterior, proxima: null, kmFaltam: 0, subida: 0, cidades: [], maiorGap: 0, agua: 0, etapa: null };
  const etapa = etapas.find(e => e.para === proxima.id) || null;
  const kmFaltam = Math.max(0, proxima.km - km);
  const subida = subidaEntre(perfil, km, proxima.km);
  // cidades da etapa que ainda estão à frente (km da cidade é relativo ao início da etapa)
  let cidades = [];
  if (etapa?.cidades?.length && anterior) {
    cidades = etapa.cidades
      .map(([nome, kmNaEtapa]) => ({ nome, km: anterior.km + kmNaEtapa }))
      .filter(c => c.km > km + 0.5 && c.km < proxima.km - 0.5);
  }
  // maior trecho sem cidade daqui até a próxima parada
  const pontos = [km, ...cidades.map(c => c.km), proxima.km];
  let maiorGap = 0;
  for (let i = 1; i < pontos.length; i++) maiorGap = Math.max(maiorGap, pontos[i] - pontos[i - 1]);
  const serraOuFrio = (perfil[Math.min(perfil.length - 1, Math.round(km))]?.[0] || 0) > 1800;
  const agua = etapa?.rios ? null : aguaParaGap(maiorGap, serraOuFrio);
  return { anterior, proxima, kmFaltam, subida, cidades, maiorGap, agua, etapa, rios: !!etapa?.rios };
}

// País sugerido para um km da rota (pela UF do perfil), para pré-preencher o diário.
const PAIS_POR_UF = uf => !uf ? null
  : uf.startsWith('AR') ? 'Argentina'
  : uf.startsWith('CL') ? 'Chile'
  : uf === 'PEX' ? 'Peru'
  : uf === 'BO' ? 'Bolívia'
  : uf === 'UY' ? 'Uruguai'
  : uf === 'PY' ? 'Paraguai'
  : 'Brasil';
export function paisNoKm(perfil, km) {
  const i = Math.max(0, Math.min(perfil.length - 1, Math.round(km)));
  return PAIS_POR_UF(perfil[i]?.[3]);
}
export { PAIS_POR_UF };
