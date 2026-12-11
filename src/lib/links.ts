import type { Coordenada } from '@/types';

export function urlGoogleMaps({ lat, lng }: Coordenada): string {
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}

export function urlNavegacao({ lat, lng }: Coordenada): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}

export function urlStreetView({ lat, lng }: Coordenada): string {
  return `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${lat},${lng}`;
}
