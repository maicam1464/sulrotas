import { ArrowDown, ArrowUp, CircleCheck, Link2, Plus, Route, Send, Trash2, Truck, X } from 'lucide-react';
import PedidoLinks from '@/components/PedidoLinks';
import StatusBadge from '@/components/StatusBadge';
import type { Motorista, Pedido } from '@/types';

interface RotaPanelProps {
  pedidos: Pedido[];
  motoristas: Motorista[];
  motoristaId: string | null;
  rota: string[];
  selecionadoId: string | null;
  despachando: boolean;
  onMotoristaChange: (id: string) => void;
  onGerenciarMotoristas: () => void;
  onSelecionar: (pedidoId: string) => void;
  onAlternarRota: (pedidoId: string) => void;
  onMoverRota: (pedidoId: string, direcao: -1 | 1) => void;
  onOtimizar: () => void;
  podeOtimizar: boolean;
  otimizando: boolean;
  onDespachar: () => void;
  onCopiarLink: () => void;
  onExcluir: (pedidoId: string) => void;
  onLimparRota: () => void;
}

const BOTAO_ICONE =
  'rounded-md p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-30';

const BOTAO_ICONE_PERIGO =
  'rounded-md p-1 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-30';

export default function RotaPanel({
  pedidos,
  motoristas,
  motoristaId,
  rota,
  selecionadoId,
  despachando,
  onMotoristaChange,
  onGerenciarMotoristas,
  onSelecionar,
  onAlternarRota,
  onMoverRota,
  onOtimizar,
  podeOtimizar,
  otimizando,
  onDespachar,
  onCopiarLink,
  onExcluir,
  onLimparRota,
}: RotaPanelProps) {
  const motoristasAtivos = motoristas.filter((motorista) => motorista.ativo);
  const pedidosPorId = new Map(pedidos.map((pedido) => [pedido.id, pedido]));
  const paradas = rota.map((id) => pedidosPorId.get(id)).filter((pedido): pedido is Pedido => Boolean(pedido));
  const pendentes = pedidos.filter((pedido) => pedido.status === 'pendente' && !rota.includes(pedido.id));
  const despachados = pedidos.filter((pedido) => pedido.status === 'despachado');
  const nomeMotorista = (id: string | null) => motoristas.find((motorista) => motorista.id === id)?.nome ?? 'Sem motorista';
  const podeDespachar = paradas.length > 0 && motoristaId !== null && !despachando;
  const cidadesDaRota = [...new Set(paradas.map((parada) => parada.cidade))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const pendentesPorCidade = new Map<string, Pedido[]>();
  for (const pedido of pendentes) {
    const lista = pendentesPorCidade.get(pedido.cidade) ?? [];
    lista.push(pedido);
    pendentesPorCidade.set(pedido.cidade, lista);
  }
  const cidadesPendentes = [...pendentesPorCidade.keys()].sort((a, b) => a.localeCompare(b, 'pt-BR'));

  return (
    <div className="space-y-6">
      {cidadesDaRota.length > 0 && (
        <div className="rounded-2xl border border-teal-200 bg-teal-50 px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">Viagem Integrada</p>
          <p className="mt-0.5 text-sm font-medium text-teal-900">{cidadesDaRota.join(', ')}</p>
        </div>
      )}
      <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <label htmlFor="motorista" className="text-sm font-semibold text-slate-800">
            Motorista da rota
          </label>
          <button
            type="button"
            onClick={onGerenciarMotoristas}
            className="text-xs font-medium text-sky-700 transition hover:text-sky-900"
          >
            Gerenciar motoristas
          </button>
        </div>
        <select
          id="motorista"
          value={motoristaId ?? ''}
          onChange={(evento) => onMotoristaChange(evento.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
        >
          <option value="" disabled>
            {motoristasAtivos.length ? 'Selecione um motorista' : 'Cadastre um motorista primeiro'}
          </option>
          {motoristasAtivos.map((motorista) => (
            <option key={motorista.id} value={motorista.id}>
              {motorista.nome}
              {motorista.placa ? ` (${motorista.placa})` : ''}
            </option>
          ))}
        </select>
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <h3 className="text-sm font-semibold text-slate-800">Sequência da rota ({paradas.length})</h3>
            {cidadesDaRota.length > 0 && (
              <p className="text-xs text-slate-500">{cidadesDaRota.join(' · ')}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onLimparRota}
              disabled={paradas.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Limpar Rota Inteira
            </button>
            <button
              type="button"
              onClick={onOtimizar}
              disabled={!podeOtimizar || otimizando}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-sky-800 transition hover:bg-sky-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-400"
            >
              <Route className="h-3.5 w-3.5" />
              {otimizando ? 'Otimizando...' : 'Otimizar rota'}
            </button>
          </div>
        </div>

        {paradas.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 bg-white/60 p-4 text-center text-sm text-slate-500">
            Adicione pedidos pendentes abaixo para montar a rota.
          </p>
        ) : (
          <ol className="space-y-2">
            {paradas.map((pedido, indice) => (
              <li
                key={pedido.id}
                className={`rounded-xl border bg-white p-3 shadow-sm transition ${
                  selecionadoId === pedido.id ? 'border-sky-500 ring-2 ring-sky-500/20' : 'border-slate-200'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky-600 text-xs font-bold text-white">
                    {indice + 1}
                  </span>
                  <button type="button" onClick={() => onSelecionar(pedido.id)} className="min-w-0 flex-1 text-left">
                    <p className="truncate text-sm font-semibold text-slate-900">{pedido.cliente}</p>
                    <p className="truncate text-xs text-slate-500">
                      {cidadesDaRota.length > 1 ? `${pedido.cidade} · ` : ''}{pedido.endereco}
                    </p>
                  </button>
                  <div className="flex shrink-0 items-center">
                    <button type="button" aria-label="Subir parada" disabled={indice === 0} onClick={() => onMoverRota(pedido.id, -1)} className={BOTAO_ICONE}>
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button type="button" aria-label="Descer parada" disabled={indice === paradas.length - 1} onClick={() => onMoverRota(pedido.id, 1)} className={BOTAO_ICONE}>
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button type="button" aria-label="Remover da rota" onClick={() => onAlternarRota(pedido.id)} className={BOTAO_ICONE}>
                      <X className="h-4 w-4" />
                    </button>
                    <button type="button" aria-label="Excluir parada" title="Excluir Parada" onClick={() => onExcluir(pedido.id)} className={BOTAO_ICONE_PERIGO}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pl-10">
                  <PedidoLinks posicao={pedido} />
                  {pedido.localizacao_confirmada && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                      <CircleCheck className="h-3.5 w-3.5" /> Local confirmado
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}

        <button
          type="button"
          onClick={onDespachar}
          disabled={!podeDespachar}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
        >
          <Send className="h-4 w-4" />
          {despachando ? 'Despachando...' : `Despachar ${paradas.length} ${paradas.length === 1 ? 'parada' : 'paradas'}`}
        </button>
        <button
          type="button"
          onClick={onCopiarLink}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
        >
          <Link2 className="h-4 w-4" />
          Copiar Link do Motorista
        </button>
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-slate-800">Fila de pendentes ({pendentes.length})</h3>
        {pendentes.length === 0 ? (
          <p className="text-sm text-slate-500">Nenhum pedido pendente.</p>
        ) : (
          <div className="space-y-4">
            {cidadesPendentes.map((cidadePendente) => (
              <div key={cidadePendente} className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{cidadePendente}</p>
                <ul className="space-y-2">
                  {(pendentesPorCidade.get(cidadePendente) ?? []).map((pedido) => (
                    <li key={pedido.id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
                      <button type="button" onClick={() => onSelecionar(pedido.id)} className="min-w-0 flex-1 text-left">
                        <p className="truncate text-sm font-medium text-slate-900">{pedido.cliente}</p>
                        <p className="truncate text-xs text-slate-500">{pedido.endereco}</p>
                      </button>
                      <button
                        type="button"
                        onClick={() => onAlternarRota(pedido.id)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-slate-700"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Na rota
                      </button>
                      <button type="button" aria-label="Excluir parada" title="Excluir Parada" onClick={() => onExcluir(pedido.id)} className={BOTAO_ICONE_PERIGO}>
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>

      {despachados.length > 0 && (
        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-slate-800">Já despachados ({despachados.length})</h3>
          <ul className="space-y-2">
            {despachados.map((pedido) => (
              <li key={pedido.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-900">{pedido.cliente}</p>
                  <p className="flex items-center gap-1 text-xs text-slate-500">
                    <Truck className="h-3.5 w-3.5" />
                    {nomeMotorista(pedido.motorista_id)} · parada {pedido.ordem}
                  </p>
                </div>
                <StatusBadge status={pedido.status} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
