import { supabase } from '@/lib/supabase';
import type { Comprovante, Coordenada, Motorista, Pedido, Viagem } from '@/types';

const PEDIDO_COLUMNS =
  'id,cidade,cliente,endereco,cnpj,nota_fiscal,lat,lng,localizacao_confirmada,status,motorista_id,ordem,observacoes,lat_baixa,lng_baixa,baixa_em,recebedor,motivo_insucesso,created_at';

function verificar(error: { message: string } | null): void {
  if (error) throw new Error(error.message);
}

export async function listarPedidos(): Promise<Pedido[]> {
  const { data, error } = await supabase
    .from('pedidos')
    .select(PEDIDO_COLUMNS)
    .order('created_at', { ascending: true });
  verificar(error);
  return (data ?? []) as Pedido[];
}

export interface NovoPedido {
  cidade: string;
  cliente: string;
  endereco: string;
  cnpj: string | null;
  nota_fiscal: string | null;
  observacoes: string | null;
  lat: number;
  lng: number;
}

export async function criarPedidos(pedidos: NovoPedido[]): Promise<void> {
  const { error } = await supabase.from('pedidos').insert(pedidos);
  verificar(error);
}

export async function buscarPedidosNaOrdem(ids: string[]): Promise<Pedido[]> {
  if (ids.length === 0) return [];
  const { data, error } = await supabase.from('pedidos').select(PEDIDO_COLUMNS).in('id', ids);
  verificar(error);
  const porId = new Map(((data ?? []) as Pedido[]).map((pedido) => [pedido.id, pedido]));
  return ids.flatMap((id) => porId.get(id) ?? []);
}

export async function excluirPedido(id: string): Promise<void> {
  const { error } = await supabase.from('pedidos').delete().eq('id', id);
  verificar(error);
}

export async function moverPedido(id: string, posicao: Coordenada): Promise<void> {
  const { error } = await supabase
    .from('pedidos')
    .update({ lat: posicao.lat, lng: posicao.lng, localizacao_confirmada: true })
    .eq('id', id);
  verificar(error);
}

const TENTATIVAS_CODIGO = 5;

function gerarCodigoViagem(): string {
  const numero = 1000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 9000);
  return `ROTA-${numero}`;
}

interface RotaCriada {
  id: string;
  codigo_viagem: string;
}

async function criarRota(motoristaId: string, cidade: string): Promise<RotaCriada> {
  for (let tentativa = 0; tentativa < TENTATIVAS_CODIGO; tentativa++) {
    const { data, error } = await supabase
      .from('rotas')
      .insert({ codigo_viagem: gerarCodigoViagem(), motorista_id: motoristaId, cidade })
      .select('id,codigo_viagem')
      .single();
    if (!error) return data as RotaCriada;
    if (error.code !== '23505') throw new Error(error.message);
  }
  throw new Error('Não foi possível gerar um código de viagem livre. Tente novamente.');
}

export async function despacharRota(motoristaId: string, cidade: string, pedidoIds: string[]): Promise<string> {
  const rota = await criarRota(motoristaId, cidade);
  const resultados = await Promise.all(
    pedidoIds.map((id, indice) =>
      supabase
        .from('pedidos')
        .update({ status: 'despachado', motorista_id: motoristaId, ordem: indice + 1, rota_id: rota.id })
        .eq('id', id),
    ),
  );
  resultados.forEach((resultado) => verificar(resultado.error));
  return rota.codigo_viagem;
}

interface RotaComMotorista {
  id: string;
  codigo_viagem: string;
  cidade: string;
  motoristas: { nome: string } | null;
}

export async function buscarViagem(codigo: string): Promise<Viagem | null> {
  const { data, error } = await supabase
    .from('rotas')
    .select('id,codigo_viagem,cidade,motoristas(nome)')
    .eq('codigo_viagem', codigo)
    .maybeSingle();
  verificar(error);
  const rota = data as RotaComMotorista | null;
  if (!rota) return null;

  const { data: pedidos, error: erroPedidos } = await supabase
    .from('pedidos')
    .select(PEDIDO_COLUMNS)
    .eq('rota_id', rota.id)
    .order('ordem', { ascending: true });
  verificar(erroPedidos);

  return {
    codigo: rota.codigo_viagem,
    cidade: rota.cidade,
    motorista: rota.motoristas?.nome ?? null,
    paradas: (pedidos ?? []) as Pedido[],
  };
}

export interface DadosBaixa {
  status: 'entregue' | 'insucesso';
  coordenadaBaixa: Coordenada | null;
  recebedor: string | null;
  motivoInsucesso: string | null;
  observacoes: string | null;
  foto: string | null;
  assinatura: string | null;
  atualizarCadastro: boolean;
}

export async function confirmarEntrega(id: string): Promise<void> {
  const { error } = await supabase
    .from('pedidos')
    .update({
      status: 'entregue',
      baixa_em: new Date().toISOString(),
    })
    .eq('id', id);
  verificar(error);
}

export async function registrarBaixa(id: string, dados: DadosBaixa): Promise<void> {
  const correcao =
    dados.atualizarCadastro && dados.coordenadaBaixa
      ? {
          lat: dados.coordenadaBaixa.lat,
          lng: dados.coordenadaBaixa.lng,
          localizacao_confirmada: true,
        }
      : {};

  const { error } = await supabase
    .from('pedidos')
    .update({
      status: dados.status,
      baixa_em: new Date().toISOString(),
      lat_baixa: dados.coordenadaBaixa?.lat ?? null,
      lng_baixa: dados.coordenadaBaixa?.lng ?? null,
      recebedor: dados.recebedor,
      motivo_insucesso: dados.motivoInsucesso,
      observacoes: dados.observacoes,
      foto: dados.foto,
      assinatura: dados.assinatura,
      ...correcao,
    })
    .eq('id', id);
  verificar(error);
}

export async function buscarComprovante(id: string): Promise<Comprovante> {
  const { data, error } = await supabase
    .from('pedidos')
    .select('foto,assinatura')
    .eq('id', id)
    .maybeSingle();
  verificar(error);
  if (!data) throw new Error('Pedido não encontrado');
  return data as Comprovante;
}

export async function listarMotoristas(): Promise<Motorista[]> {
  const { data, error } = await supabase
    .from('motoristas')
    .select('id,nome,placa,ativo')
    .order('nome', { ascending: true });
  verificar(error);
  return (data ?? []) as Motorista[];
}

export async function criarMotorista(nome: string, placa: string | null): Promise<void> {
  const { error } = await supabase.from('motoristas').insert({ nome, placa });
  verificar(error);
}

export async function definirMotoristaAtivo(id: string, ativo: boolean): Promise<void> {
  const { error } = await supabase.from('motoristas').update({ ativo }).eq('id', id);
  verificar(error);
}
