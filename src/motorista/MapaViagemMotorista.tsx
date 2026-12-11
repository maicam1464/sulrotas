import { useEffect, useRef } from 'react';
import { getLeaflet, type LeafletGrupo, type LeafletMapa, type LeafletNamespace } from '@/lib/leaflet';
import { trajetoPelasRuas } from '@/lib/osrm';
import type { Coordenada, Pedido } from '@/types';

interface MapaViagemMotoristaProps {
  origem: Coordenada;
  paradas: Pedido[];
}

const TILES_RUAS = 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
const COR_TRAJETO = '#2563eb';

function criarIconeParada(L: LeafletNamespace, numero: number) {
  return L.divIcon({
    className: 'bg-transparent',
    html: `<div class="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-sky-600 text-xs font-bold text-white shadow-lg">${numero}</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
}

function criarIconeOrigem(L: LeafletNamespace) {
  return L.divIcon({
    className: 'bg-transparent',
    html: '<div class="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-white bg-slate-900 text-[10px] font-bold tracking-wide text-white shadow-lg">CD</div>',
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  });
}

export default function MapaViagemMotorista({ origem, paradas }: MapaViagemMotoristaProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapaRef = useRef<LeafletMapa | null>(null);
  const grupoRef = useRef<LeafletGrupo | null>(null);

  useEffect(() => {
    const L = getLeaflet();
    if (!containerRef.current) return;

    const mapa = L.map(containerRef.current, { maxZoom: 20 });
    L.tileLayer(TILES_RUAS, { maxZoom: 20, subdomains: 'abcd', attribution: '&copy; OpenStreetMap, &copy; CARTO' }).addTo(mapa);
    const grupo = L.layerGroup();
    grupo.addTo(mapa);
    mapaRef.current = mapa;
    grupoRef.current = grupo;

    return () => {
      mapa.remove();
      mapaRef.current = null;
      grupoRef.current = null;
    };
  }, []);

  useEffect(() => {
    const L = getLeaflet();
    const mapa = mapaRef.current;
    const grupo = grupoRef.current;
    if (!mapa || !grupo) return;

    const controlador = new AbortController();
    const pontos: Coordenada[] = [origem, ...paradas.map((parada) => ({ lat: parada.lat, lng: parada.lng }))];

    grupo.clearLayers();
    L.marker(origem, { icon: criarIconeOrigem(L), title: 'Ponto de partida (CD)' }).addTo(grupo);
    paradas.forEach((parada, indice) => {
      L.marker({ lat: parada.lat, lng: parada.lng }, { icon: criarIconeParada(L, indice + 1), title: parada.cliente }).addTo(grupo);
    });
    mapa.fitBounds(pontos, { padding: [40, 40] });

    if (pontos.length < 2) return () => controlador.abort();

    const desenharTrajeto = (tracado: Coordenada[]) => {
      if (controlador.signal.aborted) return;
      L.polyline(tracado, { color: COR_TRAJETO, weight: 5, opacity: 0.9, lineCap: 'round', lineJoin: 'round' }).addTo(grupo);
    };
    trajetoPelasRuas(pontos, controlador.signal)
      .then(desenharTrajeto)
      .catch(() => desenharTrajeto(pontos));

    return () => controlador.abort();
  }, [origem, paradas]);

  return <div ref={containerRef} className="h-72 w-full overflow-hidden rounded-2xl ring-1 ring-slate-200" aria-label="Mapa da viagem" />;
}
