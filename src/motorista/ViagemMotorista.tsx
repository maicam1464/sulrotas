import { useState } from 'react';
import { LogOut, RefreshCw } from 'lucide-react';
import BaixaModal from '@/components/BaixaModal';
import ParadaViagem from '@/motorista/ParadaViagem';
import { confirmarEntrega } from '@/lib/pedidos';
import { mensagemErro } from '@/lib/erro';
import type { Pedido, Viagem } from '@/types';

interface ViagemMotoristaProps {
  viagem: Viagem;
  erro: string | null;
  onAtualizar: () => void;
  onSair?: () => void;
}

export default function ViagemMotorista({ viagem, erro, onAtualizar, onSair }: ViagemMotoristaProps) {
  const [baixaPedido, setBaixaPedido] = useState<Pedido | null>(null);
  const [confirmandoId, setConfirmandoId] = useState<string | null>(null);
  const [erroLocal, setErroLocal] = useState<string | null>(null);
  const concluidas = viagem.paradas.filter((parada) => parada.status === 'entregue' || parada.status === 'insucesso').length;
  const total = viagem.paradas.length;

  const confirmar = async (pedido: Pedido) => {
    setConfirmandoId(pedido.id);
    setErroLocal(null);
    try {
      await confirmarEntrega(pedido.id);
      onAtualizar();
    } catch (erroConfirmar) {
      setErroLocal(mensagemErro(erroConfirmar));
    } finally {
      setConfirmandoId(null);
    }
  };

  return (
    <div className="space-y-5">
      <section className="space-y-4 rounded-2xl bg-slate-900 p-5 text-white shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-widest text-teal-300">Viagem</p>
            <p className="font-mono text-3xl font-bold tracking-wider">{viagem.codigo}</p>
          </div>
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={onAtualizar}
              aria-label="Atualizar viagem"
              className="inline-flex items-center justify-center rounded-lg border border-slate-700 p-2 text-slate-200 transition hover:bg-slate-800"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
            {onSair && (
              <button
                type="button"
                onClick={onSair}
                aria-label="Sair da viagem"
                className="inline-flex items-center justify-center rounded-lg border border-slate-700 p-2 text-slate-200 transition hover:bg-slate-800"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
        <div className="space-y-1 text-sm text-slate-300">
          <p>
            Destino: <span className="font-medium text-white">{viagem.cidade}</span>
          </p>
          {viagem.motorista && (
            <p>
              Motorista: <span className="font-medium text-white">{viagem.motorista}</span>
            </p>
          )}
        </div>
        <div className="space-y-2">
          <div className="h-2 overflow-hidden rounded-full bg-slate-700">
            <div
              className="h-full rounded-full bg-teal-400 transition-all duration-500"
              style={{ width: total ? `${(concluidas / total) * 100}%` : '0%' }}
            />
          </div>
          <p className="text-xs text-slate-400">
            {concluidas} de {total} {total === 1 ? 'parada concluída' : 'paradas concluídas'}
          </p>
        </div>
      </section>

      {erro && (
        <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {erro}
        </p>
      )}
      {erroLocal && (
        <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {erroLocal}
        </p>
      )}

      {total === 0 && (
        <p className="rounded-2xl bg-white p-5 text-center text-sm text-slate-600 ring-1 ring-slate-200">
          Esta viagem não tem paradas cadastradas.
        </p>
      )}

      <ol className="space-y-3">
        {viagem.paradas.map((parada, indice) => (
          <ParadaViagem
            key={parada.id}
            pedido={parada}
            numero={indice + 1}
            onDarBaixa={() => setBaixaPedido(parada)}
            onConfirmarEntrega={() => void confirmar(parada)}
            confirmando={confirmandoId === parada.id}
          />
        ))}
      </ol>

      {baixaPedido && (
        <BaixaModal
          pedido={baixaPedido}
          onFechar={() => setBaixaPedido(null)}
          onSalvo={() => {
            setBaixaPedido(null);
            onAtualizar();
          }}
        />
      )}
    </div>
  );
}
