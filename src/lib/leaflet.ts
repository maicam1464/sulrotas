import type { Coordenada } from '@/types';

export interface LeafletEvento {
  latlng?: Coordenada;
}

export interface LeafletObjeto {
  addTo(alvo: LeafletMapa | LeafletGrupo): this;
  remove(): this;
}

export interface LeafletGrupo extends LeafletObjeto {
  clearLayers(): this;
}

export interface LeafletMarcador extends LeafletObjeto {
  setLatLng(posicao: Coordenada): this;
  setIcon(icone: unknown): this;
  getLatLng(): Coordenada;
  bindPopup(conteudo: HTMLElement): this;
  on(evento: 'click' | 'dragend', callback: (evento: LeafletEvento) => void): this;
}

export interface LeafletMapa {
  on(evento: 'click', callback: (evento: LeafletEvento) => void): this;
  flyTo(posicao: Coordenada, zoom?: number): this;
  fitBounds(pontos: Coordenada[], opcoes?: Record<string, unknown>): this;
  remove(): this;
}

export interface LeafletNamespace {
  map(elemento: HTMLElement, opcoes: Record<string, unknown>): LeafletMapa;
  tileLayer(url: string, opcoes: Record<string, unknown>): LeafletObjeto;
  layerGroup(camadas?: LeafletObjeto[]): LeafletGrupo;
  marker(
    posicao: Coordenada,
    opcoes: { draggable?: boolean; icon?: unknown; title?: string; bubblingMouseEvents?: boolean },
  ): LeafletMarcador;
  polyline(pontos: Coordenada[], opcoes: Record<string, unknown>): LeafletObjeto;
  divIcon(opcoes: Record<string, unknown>): unknown;
  control: {
    layers(
      base: Record<string, LeafletObjeto>,
      sobreposicoes?: Record<string, LeafletObjeto>,
      opcoes?: Record<string, unknown>,
    ): LeafletObjeto;
  };
}

export function getLeaflet(): LeafletNamespace {
  return (window as unknown as { L: LeafletNamespace }).L;
}
