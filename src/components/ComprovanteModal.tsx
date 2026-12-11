import { useEffect, useState } from 'react';
import { CircleCheck, CircleX, LoaderCircle, MapPin, Truck } from 'lucide-react';
import Modal from '@/components/Modal';
import StatusBadge from '@/components/StatusBadge';
import { buscarComprovante } from '@/lib/pedidos';
import { urlGoogleMaps } from '@/lib/links';
import type { Comprovante, Pedido } from '@/types';

interface ComprovanteModalProps {
  pedido: Pedido;
  onFechar: () => void;
}

type Estado =
  | { situacao: 'carregando' }
  | { situacao: 'erro'; mensagem: string }
  | { situacao: 'ok'; comprovante: Comprovante };

function formatarDataHora(iso: string): string {
  return new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}

export default function ComprovanteModal({ pedido, onFechar }: ComprovanteModalProps) {
  const [estado, setEstado] = useState<Estado>({ situacao: 'carregando' });

  useEffect(() => {
    let cancelado = false;
    buscarComprovante(pedido.id)
      .then((comprovante) => {
        if (!cancelado) setEstado({ situacao: 'ok', comprovante });
      })
      .catch((erro: unknown) => {
        if (!cancelado) {
          setEstado({
            situacao: 'erro',
            mensagem: erro instanceof Error ? erro.message : 'Não foi possível carregar o comprovante',
          });
        }
      });
    return () => {
      cancelado = true;
    };
  }, [pedido.id]);

  const entregue = pedido.status === 'entregue';
  const pontoBaixa =
    pedido.lat_baixa !== null && pedido.lng_baixa !== null
      ? { lat: pedido.lat_baixa, lng: pedido.lng_baixa }
      : null;

  return (
    <Modal titulo="Comprovante de entrega" onClose={onFechar}>
      <div className="space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-semibold text-slate-900">{pedido.cliente}</p>
            <p className="text-sm text-slate-500">{pedido.endereco}</p>
          </div>
          <StatusBadge status={pedido.status} />
        </div>

        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-xl bg-slate-50 p-3">
            <dt className="text-xs text-slate-500">Resultado</dt>
            <dd className="mt-1 flex items-center gap-1.5 font-medium text-slate-900">
              {entregue ? <CircleCheck className="h-4 w-4 text-emerald-600" /> : <CircleX className="h-4 w-4 text-rose-600" />}
              {entregue ? 'Entregue' : 'Insucesso'}
            </dd>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <dt className="text-xs text-slate-500">Data e hora</dt>
            <dd className="mt-1 font-medium text-slate-900">{pedido.baixa_em ? formatarDataHora(pedido.baixa_em) : '-'}</dd>
          </div>
          {entregue ? (
            <div className="col-span-2 rounded-xl bg-slate-50 p-3">
              <dt className="text-xs text-slate-500">Recebido por</dt>
              <dd className="mt-1 font-medium text-slate-900">{pedido.recebedor ?? '-'}</dd>
            </div>
          ) : (
            <div className="col-span-2 rounded-xl bg-slate-50 p-3">
              <dt className="text-xs text-slate-500">Motivo</dt>
              <dd className="mt-1 font-medium text-slate-900">{pedido.motivo_insucesso ?? '-'}</dd>
            </div>
          )}
        </dl>

        {pedido.observacoes && <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700">{pedido.observacoes}</p>}

        {pontoBaixa && (
          <a
            href={urlGoogleMaps(pontoBaixa)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 hover:text-sky-900"
          >
            <MapPin className="h-4 w-4" /> Ponto registrado pelo motorista no Google Maps
          </a>
        )}

        <p className="inline-flex items-center gap-1.5 text-xs text-slate-500">
          <Truck className="h-3.5 w-3.5" /> Parada {pedido.ordem ?? '-'}
        </p>

        {estado.situacao === 'carregando' && (
          <p className="flex items-center gap-2 text-sm text-slate-600">
            <LoaderCircle className="h-4 w-4 animate-spin" /> Carregando comprovante...
          </p>
        )}
        {estado.situacao === 'erro' && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{estado.mensagem}</p>}
        {estado.situacao === 'ok' && (
          <div className="space-y-4">
            {entregue && (
              <div className="space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Foto</p>
                {estado.comprovante.foto ? (
                  <img src={estado.comprovante.foto} alt="Foto da entrega" className="w-full rounded-xl object-cover" />
                ) : (
                  <p className="text-sm text-slate-500">Sem foto registrada.</p>
                )}
              </div>
            )}
            {entregue && (
              <div className="space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Assinatura</p>
                {estado.comprovante.assinatura ? (
                  <img src={estado.comprovante.assinatura} alt="Assinatura" className="w-full rounded-xl border border-slate-200 bg-white" />
                ) : (
                  <p className="text-sm text-slate-500">Sem assinatura registrada.</p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
