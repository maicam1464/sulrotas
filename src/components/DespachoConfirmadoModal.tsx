import { useState } from 'react';
import { Check, Copy, MessageCircle } from 'lucide-react';
import Modal from '@/components/Modal';

interface DespachoConfirmadoModalProps {
  codigo: string;
  onFechar: () => void;
}

export default function DespachoConfirmadoModal({ codigo, onFechar }: DespachoConfirmadoModalProps) {
  const [copiado, setCopiado] = useState(false);
  const [erroCopia, setErroCopia] = useState(false);

  const mensagem = `Sua viagem ${codigo} está pronta. Abra ${window.location.origin}/motorista e digite o código ${codigo} para ver as paradas na ordem.`;
  const linkWhatsApp = `https://wa.me/?text=${encodeURIComponent(mensagem)}`;

  const copiarCodigo = async () => {
    try {
      await navigator.clipboard.writeText(codigo);
      setErroCopia(false);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      setErroCopia(true);
    }
  };

  return (
    <Modal titulo="Viagem despachada" onClose={onFechar}>
      <div className="space-y-6">
        <div className="rounded-2xl bg-slate-900 px-5 py-6 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-teal-300">Código da viagem</p>
          <p className="mt-2 font-mono text-4xl font-bold tracking-wider text-white sm:text-5xl">{codigo}</p>
        </div>

        <p className="text-sm text-slate-600">
          Envie este código ao motorista. Ele digita o código no acesso do motorista para ver as paradas na ordem e dar baixa em cada entrega.
        </p>

        {erroCopia && (
          <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
            Não foi possível copiar automaticamente. Selecione o código e copie manualmente.
          </p>
        )}

        <div className="grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => void copiarCodigo()}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
          >
            {copiado ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
            {copiado ? 'Código copiado' : 'Copiar Código'}
          </button>
          <a
            href={linkWhatsApp}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            <MessageCircle className="h-4 w-4" />
            Enviar via WhatsApp
          </a>
        </div>
      </div>
    </Modal>
  );
}
