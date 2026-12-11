import { chaveCidade } from '@/lib/cidades';
import type { Cidade } from '@/types';

interface PracasBarProps {
  pracas: (Cidade & { quantidade: number })[];
  atual: Cidade | null;
  onSelecionar: (praca: Cidade) => void;
}

export default function PracasBar({ pracas, atual, onSelecionar }: PracasBarProps) {
  if (pracas.length === 0) return null;
  const chaveAtual = atual ? chaveCidade(atual) : null;

  return (
    <div role="group" aria-label="Praças com pedidos" className="flex items-center gap-2 overflow-x-auto border-t border-slate-700 bg-slate-800 px-4 py-2.5 sm:px-5">
      <span className="shrink-0 text-xs font-semibold uppercase tracking-wide text-slate-400">Praças</span>
      {pracas.map((praca) => {
        const ativa = chaveCidade(praca) === chaveAtual;
        return (
          <button
            key={chaveCidade(praca)}
            type="button"
            aria-pressed={ativa}
            onClick={() => onSelecionar(praca)}
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition ${
              ativa ? 'bg-teal-500 text-slate-900' : 'bg-slate-700 text-slate-100 hover:bg-slate-600'
            }`}
          >
            {praca.nome} <span className={ativa ? 'text-slate-800' : 'text-slate-300'}>({praca.quantidade})</span>
          </button>
        );
      })}
    </div>
  );
}
