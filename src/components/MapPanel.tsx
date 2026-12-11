import { useEffect, useRef } from 'react';
import { CENTRO_MAPA_INICIAL, STATUS_PEDIDO } from '@/constants';
import { getLeaflet, type LeafletGrupo, type LeafletMapa, type LeafletMarcador, type LeafletNamespace, type LeafletObjeto } from '@/lib/leaflet';
import { urlGoogleMaps, urlStreetView } from '@/lib/links';
import type { Cidade, Coordenada, Pedido } from '@/types';

interface MapPanelProps {
  cidade: Cidade | null;
  pedidos: Pedido[];
  rota: string[];
  partida: Coordenada | null;
  trajeto: Coordenada[];
  rascunho: Coordenada | null;
  foco: Coordenada | null;
  onMarcadorClick: (pedidoId: string) => void;
  onMoverPedido: (pedidoId: string, posicao: Coordenada) => void;
  onMoverRascunho: (posicao: Coordenada) => void;
  onMoverPartida: (posicao: Coordenada) => void;
  pontoCd: Coordenada | null;
  onMoverPontoCd: (posicao: Coordenada) => void;
  onClique: (posicao: Coordenada) => void;
  onExcluirPedido: (pedidoId: string) => void;
}

interface Handlers {
  onMarcadorClick: MapPanelProps['onMarcadorClick'];
  onMoverPedido: MapPanelProps['onMoverPedido'];
  onMoverRascunho: MapPanelProps['onMoverRascunho'];
  onMoverPartida: MapPanelProps['onMoverPartida'];
  onMoverPontoCd: MapPanelProps['onMoverPontoCd'];
  onClique: MapPanelProps['onClique'];
  onExcluirPedido: MapPanelProps['onExcluirPedido'];
}

const CAMADA_ZOOM_MAXIMO = 20;
const CAMADA_ZOOM_NATIVO = 19;

function criarLink(texto: string, href: string): HTMLAnchorElement {
  const link = document.createElement('a');
  link.href = href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = texto;
  link.className = 'rounded-md bg-sky-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-sky-700';
  return link;
}

function criarBotaoExcluir(aoExcluir: () => void): HTMLButtonElement {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'inline-flex items-center gap-1 rounded-md bg-rose-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-rose-700';
  botao.textContent = 'Excluir Parada';
  botao.addEventListener('click', aoExcluir);
  return botao;
}

function criarPopup(pedido: Pedido, aoExcluir: () => void): HTMLElement {
  const corpo = document.createElement('div');
  corpo.className = 'space-y-2 font-sans text-slate-800';

  const titulo = document.createElement('p');
  titulo.className = 'font-semibold';
  titulo.textContent = pedido.cliente;

  const endereco = document.createElement('p');
  endereco.className = 'text-xs text-slate-600';
  endereco.textContent = pedido.endereco;

  const acoes = document.createElement('div');
  acoes.className = 'flex gap-2 pt-1';
  acoes.append(
    criarLink('Google Maps', urlGoogleMaps(pedido)),
    criarLink('Street View', urlStreetView(pedido)),
    criarBotaoExcluir(aoExcluir),
  );

  corpo.append(titulo, endereco, acoes);
  return corpo;
}

function criarIconePedido(L: LeafletNamespace, pedido: Pedido, numeroParada: number | null) {
  const estilo = numeroParada !== null ? 'bg-sky-600 text-white' : STATUS_PEDIDO[pedido.status].pin;
  const conteudo = numeroParada !== null ? String(numeroParada) : '';
  return L.divIcon({
    className: 'bg-transparent',
    html: `<div class="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white text-xs font-bold shadow-lg ${estilo}">${conteudo}</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
}

function criarIconeRascunho(L: LeafletNamespace) {
  return L.divIcon({
    className: 'bg-transparent',
    html: '<div class="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-teal-400 text-slate-900 shadow-xl ring-4 ring-teal-400/40"><span class="text-lg font-bold leading-none">+</span></div>',
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  });
}

function criarIconePartida(L: LeafletNamespace) {
  return L.divIcon({
    className: 'bg-transparent',
    html: '<div class="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-white bg-sky-700 text-[10px] font-bold tracking-wide text-white shadow-lg">CD</div>',
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  });
}

export default function MapPanel({
  cidade,
  pedidos,
  rota,
  partida,
  trajeto,
  rascunho,
  foco,
  onMarcadorClick,
  onMoverPedido,
  onMoverRascunho,
  onMoverPartida,
  pontoCd,
  onMoverPontoCd,
  onClique,
  onExcluirPedido,
}: MapPanelProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapaRef = useRef<LeafletMapa | null>(null);
  const grupoRef = useRef<LeafletGrupo | null>(null);
  const rascunhoMarcadorRef = useRef<LeafletMarcador | null>(null);
  const centroInicialRef = useRef(cidade?.centro ?? CENTRO_MAPA_INICIAL);
  const handlersRef = useRef<Handlers>({ onMarcadorClick, onMoverPedido, onMoverRascunho, onMoverPartida, onMoverPontoCd, onClique, onExcluirPedido });
  useEffect(() => {
    handlersRef.current = { onMarcadorClick, onMoverPedido, onMoverRascunho, onMoverPartida, onMoverPontoCd, onClique, onExcluirPedido };
  });

  useEffect(() => {
    const L = getLeaflet();
    if (!containerRef.current) return;

    const satelliteGoogle: LeafletObjeto = L.tileLayer('https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}', {
      maxZoom: CAMADA_ZOOM_MAXIMO,
      attribution: '&copy; Google',
    });
    const satelliteEsri = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      { maxZoom: CAMADA_ZOOM_MAXIMO, maxNativeZoom: CAMADA_ZOOM_NATIVO, attribution: 'Esri, Maxar, Earthstar' },
    );
    const rotulosEsri = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
      { maxZoom: CAMADA_ZOOM_MAXIMO, maxNativeZoom: CAMADA_ZOOM_NATIVO },
    );
    const ruasCarto = L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      maxZoom: CAMADA_ZOOM_MAXIMO,
      subdomains: 'abcd',
      attribution: '&copy; OpenStreetMap, &copy; CARTO',
    });
    const ruasOsm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap',
    });

    const mapa = L.map(containerRef.current, {
      center: centroInicialRef.current,
      zoom: 13,
      maxZoom: CAMADA_ZOOM_MAXIMO,
    });
    L.control
      .layers(
        {
          'Satélite híbrido (Google)': satelliteGoogle,
          'Satélite com ruas (Esri)': L.layerGroup([satelliteEsri, rotulosEsri]),
          'Mapa de ruas (CARTO)': ruasCarto,
          'Mapa de ruas (OpenStreetMap)': ruasOsm,
        },
        undefined,
        { position: 'topright' },
      )
      .addTo(mapa);
    satelliteGoogle.addTo(mapa);

    mapa.on('click', (evento) => {
      if (evento.latlng) handlersRef.current.onClique(evento.latlng);
    });

    mapaRef.current = mapa;
    grupoRef.current = L.layerGroup();
    grupoRef.current.addTo(mapa);

    return () => {
      mapa.remove();
      mapaRef.current = null;
      grupoRef.current = null;
      rascunhoMarcadorRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (cidade) mapaRef.current?.flyTo(cidade.centro, 13);
  }, [cidade]);

  useEffect(() => {
    const L = getLeaflet();
    const grupo = grupoRef.current;
    if (!grupo) return;

    grupo.clearLayers();
    if (trajeto.length >= 2) {
      L.polyline(trajeto, { color: '#2563eb', weight: 5, opacity: 0.9, lineCap: 'round', lineJoin: 'round' }).addTo(grupo);
    }
    if (partida) {
      const marcadorPartida = L.marker(partida, {
        draggable: true,
        icon: criarIconePartida(L),
        title: 'Partida (CD)',
        bubblingMouseEvents: false,
      });
      marcadorPartida.on('dragend', () => handlersRef.current.onMoverPartida(marcadorPartida.getLatLng()));
      marcadorPartida.addTo(grupo);
    }
    if (pontoCd) {
      const marcadorCd = L.marker(pontoCd, {
        draggable: true,
        icon: criarIconePartida(L),
        title: 'Ponto do CD (arraste até o galpão)',
        bubblingMouseEvents: false,
      });
      marcadorCd.on('dragend', () => handlersRef.current.onMoverPontoCd(marcadorCd.getLatLng()));
      marcadorCd.addTo(grupo);
    }
    pedidos.forEach((pedido) => {
      const posicaoRota = rota.indexOf(pedido.id);
      const numeroParada = posicaoRota >= 0 ? posicaoRota + 1 : null;
      const marcador = L.marker(
        { lat: pedido.lat, lng: pedido.lng },
        {
          draggable: true,
          icon: criarIconePedido(L, pedido, numeroParada),
          title: pedido.cliente,
          bubblingMouseEvents: false,
        },
      );
      marcador.bindPopup(criarPopup(pedido, () => handlersRef.current.onExcluirPedido(pedido.id)));
      marcador.on('click', () => handlersRef.current.onMarcadorClick(pedido.id));
      marcador.on('dragend', () => handlersRef.current.onMoverPedido(pedido.id, marcador.getLatLng()));
      marcador.addTo(grupo);
    });
  }, [pedidos, rota, partida, trajeto, pontoCd]);

  useEffect(() => {
    const L = getLeaflet();
    const mapa = mapaRef.current;
    if (!mapa) return;

    if (!rascunho) {
      rascunhoMarcadorRef.current?.remove();
      rascunhoMarcadorRef.current = null;
      return;
    }

    if (rascunhoMarcadorRef.current) {
      rascunhoMarcadorRef.current.setLatLng(rascunho);
      return;
    }

    const marcador = L.marker(rascunho, {
      draggable: true,
      icon: criarIconeRascunho(L),
      title: 'Novo pedido',
      bubblingMouseEvents: false,
    });
    marcador.on('dragend', () => handlersRef.current.onMoverRascunho(marcador.getLatLng()));
    marcador.addTo(mapa);
    rascunhoMarcadorRef.current = marcador;
  }, [rascunho]);

  useEffect(() => {
    if (foco) mapaRef.current?.flyTo(foco, CAMADA_ZOOM_NATIVO);
  }, [foco]);

  return <div ref={containerRef} className="h-full w-full" />;
}
