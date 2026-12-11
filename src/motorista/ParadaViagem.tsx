import { CircleCheck, CircleX, LoaderCircle, MapPin, Navigation } from 'lucide-react';
import StatusBadge from '@/components/StatusBadge';
import { urlNavegacao } from '@/lib/links';
import type { Pedido } from '@/types';

interface ParadaViagemProps {
  pedido: Pedido;
  numero: number;
  onDarBaixa: () => void;
  onConfirmarEntrega: () => void;
  confirmando: boolean;
}

const BOTAO_SECUNDARIO =
  'flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50';

export default function ParadaViagem({ pedido, numero, onDarBaixa, onConfirmarEntrega, confirmando }: ParadaViagemProps) {
  const finalizada = pedido.status === 'entregue' || pedido.status === 'insucesso';
  const EntregaFeita = pedido.status === 'entregue' ? CircleCheck : CircleX;

  return (
    <li
      className={`space-y-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 ${finalizada ? 'opacity-80' : ''}`}
    >
      <div className="flex items-start gap-3">
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
            finalizada ? 'bg-slate-200 text-slate-600' : 'bg-sky-600 text-white'
          }`}
        >
          {numero}
        </span>
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className={`font-semibold leading-snug text-slate-900 ${pedido.status === 'entregue' ? 'line-through text-slate-500' : ''}`}>
              {pedido.cliente}
            </p>
            <StatusBadge status={pedido.status} />
          </div>
          <p className="flex items-start gap-1.5 text-sm text-slate-600">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span>{pedido.endereco}</span>
          </p>
          {pedido.nota_fiscal && <p className="text-xs text-slate-500">NF {pedido.nota_fiscal}</p>}
        </div>
      </div>

      {finalizada ? (
        <p className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-sm text-slate-600">
          <EntregaFeita className={`h-4 w-4 shrink-0 ${pedido.status === 'entregue' ? 'text-emerald-600' : 'text-rose-600'}`} />
          {pedido.status === 'entregue'
            ? `Entregue${pedido.recebedor ? ` para ${pedido.recebedor}` : ''}`
            : `Insucesso${pedido.motivo_insucesso ? `: ${pedido.motivo_insucesso}` : ''}`}
        </p>
      ) : (
        <div className="space-y-2">
          <button
            type="button"
            onClick={onConfirmarEntrega}
            disabled={confirmando}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-4 text-base font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
          >
            {confirmando ? <LoaderCircle className="h-5 w-5 animate-spin" /> : <CircleCheck className="h-5 w-5" />}
            Confirmar Entrega
          </button>
          <div className="grid gap-2 sm:grid-cols-2">
            <a href={urlNavegacao(pedido)} target="_blank" rel="noopener noreferrer" className={BOTAO_SECUNDARIO}>
              <Navigation className="h-4 w-4 text-sky-700" />
              Iniciar Navegação
            </a>
            <button
              type="button"
              onClick={onDarBaixa}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
            >
              <CircleX className="h-4 w-4 text-rose-600" />
              Registrar Insucesso
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
