import { CircleCheck, CircleX, ClipboardList, PackageCheck, Truck } from 'lucide-react';
import StatusBadge from '@/components/StatusBadge';
import type { Motorista, Pedido } from '@/types';

export type FiltroBaixa = 'abertas' | 'entregues' | 'insucessos';

interface BaixasPanelProps {
  pedidos: Pedido[];
  motoristas: Motorista[];
  filtro: FiltroBaixa;
  onFiltroChange: (filtro: FiltroBaixa) => void;
  onRegistrarBaixa: (pedido: Pedido) => void;
  onVerComprovante: (pedido: Pedido) => void;
}

const FILTROS: { valor: FiltroBaixa; rotulo: string; status: Pedido['status'] }[] = [
  { valor: 'abertas', rotulo: 'Em rota', status: 'despachado' },
  { valor: 'entregues', rotulo: 'Entregues', status: 'entregue' },
  { valor: 'insucessos', rotulo: 'Insucessos', status: 'insucesso' },
];

function formatarHora(iso: string): string {
  return new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
}

export default function BaixasPanel({
  pedidos,
  motoristas,
  filtro,
  onFiltroChange,
  onRegistrarBaixa,
  onVerComprovante,
}: BaixasPanelProps) {
  const statusFiltro = FILTROS.find((item) => item.valor === filtro)?.status ?? 'despachado';
  const lista = pedidos
    .filter((pedido) => pedido.status === statusFiltro)
    .sort((a, b) => (a.ordem ?? 0) - (b.ordem ?? 0));
  const nomeMotorista = (id: string | null) => motoristas.find((motorista) => motorista.id === id)?.nome ?? 'Sem motorista';
  const contagem = (status: Pedido['status']) => pedidos.filter((pedido) => pedido.status === status).length;

  return (
    <div className="space-y-4">
      <div role="tablist" className="grid grid-cols-3 gap-1 rounded-xl bg-slate-200/70 p-1">
        {FILTROS.map((item) => (
          <button
            key={item.valor}
            type="button"
            role="tab"
            aria-selected={filtro === item.valor}
            onClick={() => onFiltroChange(item.valor)}
            className={`rounded-lg px-2 py-2 text-xs font-semibold transition sm:text-sm ${
              filtro === item.valor ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {item.rotulo} ({contagem(item.status)})
          </button>
        ))}
      </div>

      {lista.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-white/60 p-8 text-center">
          <ClipboardList className="h-8 w-8 text-slate-400" />
          <p className="text-sm text-slate-500">Nenhum pedido nesta etapa.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {lista.map((pedido) => (
            <li key={pedido.id} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-900">{pedido.cliente}</p>
                  <p className="truncate text-xs text-slate-500">{pedido.endereco}</p>
                </div>
                <StatusBadge status={pedido.status} />
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Truck className="h-3.5 w-3.5" />
                  {nomeMotorista(pedido.motorista_id)} · parada {pedido.ordem ?? '-'}
                </span>
                {pedido.baixa_em && <span>Baixa em {formatarHora(pedido.baixa_em)}</span>}
              </div>

              {pedido.status === 'despachado' ? (
                <button
                  type="button"
                  onClick={() => onRegistrarBaixa(pedido)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
                >
                  <PackageCheck className="h-4 w-4" />
                  Registrar baixa
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onVerComprovante(pedido)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:border-slate-400 hover:bg-slate-50"
                >
                  {pedido.status === 'entregue' ? (
                    <CircleCheck className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <CircleX className="h-4 w-4 text-rose-600" />
                  )}
                  Ver comprovante
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
