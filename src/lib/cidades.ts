import { centroDosPontos } from '@/lib/geo';
import type { Cidade, Coordenada, Municipio, Pedido } from '@/types';

export function chaveCidade(municipio: Municipio): string {
  return `${municipio.nome} - ${municipio.uf}`;
}

export function cidadeDeChave(chave: string, centro: Coordenada): Cidade {
  const separador = chave.lastIndexOf(' - ');
  return { nome: chave.slice(0, separador), uf: chave.slice(separador + 3), centro };
}

export function pracasComPedidos(pedidos: Pedido[]): (Cidade & { quantidade: number })[] {
  const grupos = new Map<string, Pedido[]>();
  for (const pedido of pedidos) grupos.set(pedido.cidade, [...(grupos.get(pedido.cidade) ?? []), pedido]);
  return [...grupos]
    .map(([chave, lista]) => ({
      ...cidadeDeChave(chave, centroDosPontos(lista)),
      quantidade: lista.length,
    }))
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}
