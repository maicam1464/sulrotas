import { useCallback, useState, type FormEvent, type ReactNode } from 'react';
import { CircleAlert, KeyRound, Lock } from 'lucide-react';
import { chaveValida, encerrarSessao, salvarSessao, sessaoSalva } from '@/lib/acesso';

interface AcessoRestritoProps {
  children: (bloquear: () => void) => ReactNode;
}

export default function AcessoRestrito({ children }: AcessoRestritoProps) {
  const [autenticado, setAutenticado] = useState(sessaoSalva);

  const bloquear = useCallback(() => {
    encerrarSessao();
    setAutenticado(false);
  }, []);

  if (autenticado) return <>{children(bloquear)}</>;
  return <TelaBloqueio onAutenticar={() => setAutenticado(true)} />;
}

function TelaBloqueio({ onAutenticar }: { onAutenticar: () => void }) {
  const [chave, setChave] = useState('');
  const [erro, setErro] = useState<string | null>(null);

  const entrar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    if (!chaveValida(chave)) {
      setErro('Chave inválida. Verifique e tente novamente.');
      return;
    }
    salvarSessao(chave);
    onAutenticar();
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center overflow-y-auto bg-slate-900 px-4 py-8">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
          <Lock className="h-7 w-7" />
        </div>
        <h1 className="mt-5 text-center text-xl font-semibold text-slate-900">Torre de Controle Logística</h1>
        <p className="mt-2 text-center text-sm text-slate-600">Informe a chave de acesso para abrir o painel e o mapa.</p>

        <form onSubmit={entrar} className="mt-6 space-y-4">
          <div>
            <label htmlFor="chave-acesso" className="block text-sm font-medium text-slate-700">
              Chave de acesso
            </label>
            <div className="relative mt-1.5">
              <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="chave-acesso"
                type="password"
                autoComplete="off"
                autoFocus
                value={chave}
                onChange={(evento) => {
                  setChave(evento.target.value);
                  setErro(null);
                }}
                className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 font-mono text-sm text-slate-900 outline-none transition focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
                placeholder="Digite sua chave"
              />
            </div>
          </div>

          {erro && (
            <p role="alert" className="flex items-start gap-2 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800 ring-1 ring-rose-200">
              <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
              {erro}
            </p>
          )}

          <button
            type="submit"
            disabled={chave.trim() === ''}
            className="w-full rounded-lg bg-sky-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
          >
            Entrar
          </button>
        </form>
      </div>
    </div>
  );
}
