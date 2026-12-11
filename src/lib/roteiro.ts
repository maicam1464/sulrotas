import { distanciaMetros } from '@/lib/geo';
import type { Coordenada, Pedido } from '@/types';

export function ordenarParadas(partida: Coordenada, pedidos: Pedido[]): string[] {
  const restantes = [...pedidos];
  const ids: string[] = [];
  let atual = partida;

  while (restantes.length > 0) {
    let indiceMaisProximo = 0;
    let menorDistancia = Infinity;
    restantes.forEach((pedido, indice) => {
      const distancia = distanciaMetros(atual, pedido);
      if (distancia < menorDistancia) {
        menorDistancia = distancia;
        indiceMaisProximo = indice;
      }
    });
    const [proximo] = restantes.splice(indiceMaisProximo, 1);
    ids.push(proximo.id);
    atual = proximo;
  }

  return ids;
}
