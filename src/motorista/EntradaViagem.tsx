import { useState, type FormEvent } from 'react';
import { Route } from 'lucide-react';

interface EntradaViagemProps {
  erro: string | null;
  onEntrar: (codigo: string) => void;
}

const CAMPO =
  'w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-center font-mono text-lg font-semibold uppercase tracking-wider text-slate-900 placeholder:font-sans placeholder:text-base placeholder:font-normal placeholder:normal-case placeholder:tracking-normal placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30';

export default function EntradaViagem({ erro, onEntrar }: EntradaViagemProps) {
  const [codigo, setCodigo] = useState('');

  const enviar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    const normalizado = codigo.trim().toUpperCase();
    if (normalizado) onEntrar(normalizado);
  };

  return (
    <div className="space-y-6 py-6">
      <div className="space-y-2 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
          <Route className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Acesse sua viagem</h1>
        <p className="text-sm text-slate-600">Digite o código enviado pela Torre de Controle.</p>
      </div>

      <form onSubmit={enviar} className="space-y-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <label className="block space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Digite o Código da Viagem</span>
          <input
            className={CAMPO}
            value={codigo}
            onChange={(evento) => setCodigo(evento.target.value)}
            placeholder="ROTA-582"
            autoCapitalize="characters"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            aria-label="Código da viagem"
          />
        </label>

        {erro && (
          <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {erro}
          </p>
        )}

        <button
          type="submit"
          disabled={!codigo.trim()}
          className="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Entrar / Carregar Viagem
        </button>
      </form>
    </div>
  );
}
