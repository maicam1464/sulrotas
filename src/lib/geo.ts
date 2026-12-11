import type { Coordenada } from '@/types';

const RAIO_TERRA_METROS = 6371000;

export function centroDosPontos(pontos: Coordenada[]): Coordenada {
  return {
    lat: pontos.reduce((soma, ponto) => soma + ponto.lat, 0) / pontos.length,
    lng: pontos.reduce((soma, ponto) => soma + ponto.lng, 0) / pontos.length,
  };
}

export function distanciaMetros(a: Coordenada, b: Coordenada): number {
  const radianos = (graus: number) => (graus * Math.PI) / 180;
  const dLat = radianos(b.lat - a.lat);
  const dLng = radianos(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(radianos(a.lat)) * Math.cos(radianos(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * RAIO_TERRA_METROS * Math.asin(Math.min(1, Math.sqrt(h)));
}
