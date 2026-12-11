import type { Cidade, Coordenada, StatusPedido } from '@/types';

export const CENTRO_MAPA_INICIAL: Coordenada = { lat: -30.03, lng: -53.2 };

export const CHAVES_ACESSO = ['maicam1464', 'maicam1978'];

export const OBSERVACAO_PARADA_EXEMPLO = 'Exemplo inicial. Confirmar endereço real.';

export const CIDADE_PADRAO: Cidade = {
  nome: 'São Gabriel',
  uf: 'RS',
  centro: { lat: -30.336, lng: -54.3415 },
};

export const STATUS_PEDIDO: Record<StatusPedido, { label: string; badge: string; pin: string }> = {
  pendente: {
    label: 'Pendente',
    badge: 'bg-slate-100 text-slate-700 ring-slate-300',
    pin: 'bg-slate-700 text-white',
  },
  despachado: {
    label: 'Despachado',
    badge: 'bg-amber-50 text-amber-800 ring-amber-300',
    pin: 'bg-amber-400 text-slate-900',
  },
  entregue: {
    label: 'Entregue',
    badge: 'bg-emerald-50 text-emerald-800 ring-emerald-300',
    pin: 'bg-emerald-600 text-white',
  },
  insucesso: {
    label: 'Insucesso',
    badge: 'bg-rose-50 text-rose-800 ring-rose-300',
    pin: 'bg-rose-600 text-white',
  },
};

export const MOTIVOS_INSUCESSO = [
  'Cliente ausente',
  'Endereço não localizado',
  'Recusado pelo cliente',
  'Local fechado',
  'Mercadoria avariada',
];
