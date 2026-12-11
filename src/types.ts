export type StatusPedido = 'pendente' | 'despachado' | 'entregue' | 'insucesso';

export interface Coordenada {
  lat: number;
  lng: number;
}

export interface Municipio {
  nome: string;
  uf: string;
}

export interface Cidade extends Municipio {
  centro: Coordenada;
}

export interface Filial {
  id: string;
  cidade: string;
  endereco: string;
  lat: number;
  lng: number;
}

export interface Motorista {
  id: string;
  nome: string;
  placa: string | null;
  ativo: boolean;
}

export interface Pedido {
  id: string;
  cidade: string;
  cliente: string;
  endereco: string;
  cnpj: string | null;
  nota_fiscal: string | null;
  lat: number;
  lng: number;
  localizacao_confirmada: boolean;
  status: StatusPedido;
  motorista_id: string | null;
  ordem: number | null;
  observacoes: string | null;
  lat_baixa: number | null;
  lng_baixa: number | null;
  baixa_em: string | null;
  recebedor: string | null;
  motivo_insucesso: string | null;
  created_at: string;
}

export interface Viagem {
  codigo: string;
  cidade: string;
  motorista: string | null;
  paradas: Pedido[];
}

export interface SugestaoEndereco {
  texto: string;
  chave: number;
}

export interface Comprovante {
  foto: string | null;
  assinatura: string | null;
}
