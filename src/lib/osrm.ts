import type { Coordenada, Pedido } from '@/types';

const BASE_OSRM = 'https://router.project-osrm.org';

interface RespostaOsrm {
  code: string;
  routes?: { geometry: { coordinates: [number, number][] } }[];
  waypoints?: { waypoint_index: number }[];
}

function coordenadasParaUrl(pontos: Coordenada[]): string {
  return pontos.map((ponto) => `${ponto.lng},${ponto.lat}`).join(';');
}

async function requisitarOsrm(caminho: string, signal?: AbortSignal): Promise<RespostaOsrm> {
  const resposta = await fetch(`${BASE_OSRM}/${caminho}`, { signal });
  const dados = (await resposta.json().catch(() => null)) as RespostaOsrm | null;
  if (!resposta.ok || !dados || dados.code !== 'Ok') {
    throw new Error('O serviço de rotas pelas ruas está indisponível no momento.');
  }
  return dados;
}

export async function trajetoPelasRuas(pontos: Coordenada[], signal?: AbortSignal): Promise<Coordenada[]> {
  const dados = await requisitarOsrm(
    `route/v1/driving/${coordenadasParaUrl(pontos)}?overview=full&geometries=geojson`,
    signal,
  );
  const coordenadas = dados.routes?.[0]?.geometry.coordinates;
  if (!coordenadas?.length) throw new Error('Não foi possível traçar um caminho pelas ruas entre os pontos.');
  return coordenadas.map(([lng, lat]) => ({ lat, lng }));
}

export async function ordenarParadasPorRua(partida: Coordenada, paradas: Pedido[]): Promise<string[]> {
  if (paradas.length === 0) return [];
  const pontos = [partida, ...paradas];
  const dados = await requisitarOsrm(
    `trip/v1/driving/${coordenadasParaUrl(pontos)}?source=first&destination=any&roundtrip=false&overview=false`,
  );
  if (dados.waypoints?.length !== pontos.length) {
    throw new Error('A resposta do serviço de rotas não corresponde às paradas enviadas.');
  }
  return paradas
    .map((parada, indice) => ({ id: parada.id, ordem: dados.waypoints?.[indice + 1]?.waypoint_index ?? indice }))
    .sort((a, b) => a.ordem - b.ordem)
    .map((item) => item.id);
}
