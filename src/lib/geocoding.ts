import type { Cidade, Coordenada, Municipio } from '@/types';

export interface EnderecoEncontrado extends Coordenada {
  nome: string;
}

const MENSAGEM_INDISPONIVEL = 'Serviço de endereços indisponível no momento';

async function primeiroResultado(parametros: Record<string, string>): Promise<EnderecoEncontrado | null> {
  const params = new URLSearchParams({ format: 'jsonv2', limit: '1', ...parametros });
  const resposta = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
    headers: { 'Accept-Language': 'pt-BR' },
  });
  if (!resposta.ok) throw new Error(MENSAGEM_INDISPONIVEL);

  const dados: unknown = await resposta.json();
  if (!Array.isArray(dados)) throw new Error('Resposta inválida do serviço de endereços');
  if (dados.length === 0) return null;

  const primeiro = dados[0] as { lat?: unknown; lon?: unknown; display_name?: unknown };
  const latitude = Number(primeiro.lat);
  const longitude = Number(primeiro.lon);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    throw new Error('Resposta inválida do serviço de endereços');
  }

  return {
    lat: latitude,
    lng: longitude,
    nome: typeof primeiro.display_name === 'string' ? primeiro.display_name : '',
  };
}

export async function buscarCentroCidade(municipio: Municipio): Promise<Coordenada | null> {
  const encontrado = await primeiroResultado({
    q: `${municipio.nome}, ${municipio.uf}, Brasil`,
    countrycodes: 'br',
  });
  return encontrado ? { lat: encontrado.lat, lng: encontrado.lng } : null;
}

export async function buscarEndereco(endereco: string, cidade: Cidade): Promise<EnderecoEncontrado | null> {
  const { lat, lng } = cidade.centro;
  return primeiroResultado({
    q: `${endereco}, ${cidade.nome} - ${cidade.uf}, Brasil`,
    countrycodes: 'br',
    viewbox: `${lng - 0.3},${lat + 0.3},${lng + 0.3},${lat - 0.3}`,
  });
}

export async function buscarEnderecoReverso(posicao: Coordenada): Promise<string | null> {
  const params = new URLSearchParams({
    format: 'jsonv2',
    lat: String(posicao.lat),
    lon: String(posicao.lng),
    zoom: '18',
    addressdetails: '1',
  });

  const resposta = await fetch(`https://nominatim.openstreetmap.org/reverse?${params}`, {
    headers: { 'Accept-Language': 'pt-BR' },
  });
  if (!resposta.ok) throw new Error(MENSAGEM_INDISPONIVEL);

  const dados = (await resposta.json()) as {
    display_name?: unknown;
    address?: Record<string, unknown>;
  };
  const endereco = dados.address ?? {};
  const rua = [endereco.road, endereco.pedestrian, endereco.footway, endereco.street].find(
    (valor): valor is string => typeof valor === 'string',
  );
  if (!rua) return typeof dados.display_name === 'string' ? dados.display_name : null;

  const numero = typeof endereco.house_number === 'string' ? endereco.house_number : null;
  const bairro = [endereco.suburb, endereco.neighbourhood, endereco.quarter].find(
    (valor): valor is string => typeof valor === 'string',
  );
  return [numero ? `${rua}, ${numero}` : rua, bairro].filter(Boolean).join(' - ');
}
