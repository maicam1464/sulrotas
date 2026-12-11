import { useState, type FormEvent } from 'react';
import { CircleCheck, CircleX, LoaderCircle, Plus } from 'lucide-react';
import Modal from '@/components/Modal';
import { mensagemErro } from '@/lib/erro';
import { criarMotorista, definirMotoristaAtivo } from '@/lib/pedidos';
import type { Motorista } from '@/types';

interface MotoristasModalProps {
  motoristas: Motorista[];
  onAlterado: () => void;
  onFechar: () => void;
}

const CAMPO =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30';

export default function MotoristasModal({ motoristas, onAlterado, onFechar }: MotoristasModalProps) {
  const [nome, setNome] = useState('');
  const [placa, setPlaca] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const cadastrar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    if (!nome.trim()) {
      setErro('Informe o nome do motorista');
      return;
    }
    setOcupado(true);
    setErro(null);
    try {
      await criarMotorista(nome.trim(), placa.trim() || null);
      setNome('');
      setPlaca('');
      onAlterado();
    } catch (erroCadastro) {
      setErro(mensagemErro(erroCadastro));
    } finally {
      setOcupado(false);
    }
  };

  const alternarAtivo = async (motorista: Motorista) => {
    setErro(null);
    try {
      await definirMotoristaAtivo(motorista.id, !motorista.ativo);
      onAlterado();
    } catch (erroAlternar) {
      setErro(mensagemErro(erroAlternar));
    }
  };

  return (
    <Modal titulo="Motoristas" onClose={onFechar}>
      <div className="space-y-6">
        <form onSubmit={cadastrar} className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Novo motorista</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_120px]">
            <input className={CAMPO} value={nome} onChange={(evento) => setNome(evento.target.value)} placeholder="Nome completo" />
            <input className={CAMPO} value={placa} onChange={(evento) => setPlaca(evento.target.value.toUpperCase())} placeholder="Placa" />
          </div>
          <button
            type="submit"
            disabled={ocupado}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-60"
          >
            {ocupado ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Cadastrar motorista
          </button>
        </form>

        {erro && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{erro}</p>}

        <ul className="space-y-2">
          {motoristas.length === 0 && <li className="text-sm text-slate-500">Nenhum motorista cadastrado.</li>}
          {motoristas.map((motorista) => (
            <li key={motorista.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">{motorista.nome}</p>
                <p className="text-xs text-slate-500">{motorista.placa ?? 'Sem placa'}</p>
              </div>
              <button
                type="button"
                onClick={() => void alternarAtivo(motorista)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset transition ${
                  motorista.ativo
                    ? 'bg-emerald-50 text-emerald-800 ring-emerald-300 hover:bg-emerald-100'
                    : 'bg-slate-100 text-slate-600 ring-slate-300 hover:bg-slate-200'
                }`}
              >
                {motorista.ativo ? <CircleCheck className="h-3.5 w-3.5" /> : <CircleX className="h-3.5 w-3.5" />}
                {motorista.ativo ? 'Ativo' : 'Inativo'}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Modal>
  );
}
