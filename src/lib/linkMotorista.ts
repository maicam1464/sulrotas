import type { Cidade, Coordenada, Pedido } from '@/types';

const DOMINIO_OFICIAL = 'https://www.sulrotas.com.br';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface ParadaLink {
  id: string;
  cliente: string;
  endereco: string;
  lat: number;
  lng: number;
}

export interface LinkMotorista {
  cidade: string;
  origem: Coordenada | null;
  paradas: ParadaLink[];
}

function codificarBase64(texto: string): string {
  const bytes = new TextEncoder().encode(texto);
  let binario = '';
  bytes.forEach((byte) => {
    binario += String.fromCharCode(byte);
  });
  return btoa(binario);
}

function decodificarBase64(base64: string): string {
  const bytes = Uint8Array.from(atob(base64), (caractere) => caractere.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function nomeParaLink(nome: string): string {
  return nome
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .map((palavra) => palavra[0].toUpperCase() + palavra.slice(1))
    .join('');
}

function ehNumero(valor: unknown): valor is number {
  return typeof valor === 'number' && Number.isFinite(valor);
}

function lerCoordenada(valor: unknown): Coordenada | null {
  if (typeof valor !== 'object' || valor === null) return null;
  const { lat, lng } = valor as Record<string, unknown>;
  return ehNumero(lat) && ehNumero(lng) ? { lat, lng } : null;
}

function lerParada(valor: unknown): ParadaLink | null {
  if (typeof valor !== 'object' || valor === null) return null;
  const { id, cliente, endereco, lat, lng } = valor as Record<string, unknown>;
  if (typeof id !== 'string' || !UUID.test(id)) return null;
  if (typeof cliente !== 'string' || typeof endereco !== 'string') return null;
  if (!ehNumero(lat) || !ehNumero(lng)) return null;
  return { id, cliente, endereco, lat, lng };
}

export function urlMotoristaRota(cidade: Cidade, origem: Coordenada, paradas: Pedido[]): string {
  const dados = {
    origem: { lat: origem.lat, lng: origem.lng },
    paradas: paradas.map(({ id, cliente, endereco, lat, lng }) => ({ id, cliente, endereco, lat, lng })),
  };
  const params = new URLSearchParams({
    motorista: '1',
    cidade: nomeParaLink(cidade.nome),
    rota: codificarBase64(JSON.stringify(dados)),
  });
  return `${DOMINIO_OFICIAL}/?${params.toString()}`;
}

export function lerLinkMotorista(busca: string): LinkMotorista | null {
  const params = new URLSearchParams(busca);
  if (params.get('motorista') !== '1') return null;

  const cidade = params.get('cidade')?.trim() || 'Viagem';
  const rota = params.get('rota');
  const vazio: LinkMotorista = { cidade, origem: null, paradas: [] };
  if (!rota) return vazio;

  try {
    const dados: unknown = JSON.parse(decodificarBase64(rota));
    if (typeof dados !== 'object' || dados === null) return vazio;
    const { origem, paradas } = dados as Record<string, unknown>;
    const brutas: unknown[] = Array.isArray(paradas) ? paradas : [];
    return {
      cidade,
      origem: lerCoordenada(origem),
      paradas: brutas.map(lerParada).filter((parada): parada is ParadaLink => parada !== null),
    };
  } catch {
    return vazio;
  }
}
