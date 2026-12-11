import { useState } from 'react';
import { LoaderCircle, Truck } from 'lucide-react';
import EntradaViagem from '@/motorista/EntradaViagem';
import ViagemMotorista from '@/motorista/ViagemMotorista';
import { buscarViagem } from '@/lib/pedidos';
import { mensagemErro } from '@/lib/erro';
import type { Viagem } from '@/types';

export default function MotoristaApp() {
  const [viagem, setViagem] = useState<Viagem | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const abrirViagem = async (codigo: string) => {
    setCarregando(true);
    setErro(null);
    try {
      const encontrada = await buscarViagem(codigo);
      if (!encontrada) {
        setErro(`Nenhuma viagem encontrada com o código ${codigo}. Confira com a Torre de Controle.`);
        return;
      }
      setViagem(encontrada);
    } catch (erroCarga) {
      setErro(mensagemErro(erroCarga));
    } finally {
      setCarregando(false);
    }
  };

  const sairDaViagem = () => {
    setViagem(null);
    setErro(null);
  };

  return (
    <div className="min-h-dvh bg-slate-100 text-slate-900">
      <header className="bg-slate-900 text-white shadow-md">
        <div className="mx-auto flex max-w-md items-center gap-3 px-4 py-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-500 text-slate-900">
            <Truck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold leading-tight">Viagem do motorista</p>
            <p className="text-xs leading-tight text-slate-400">Torre de Controle Logística</p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-md px-4 py-6">
        {carregando && (
          <p className="flex items-center justify-center gap-2 py-16 text-sm text-slate-600">
            <LoaderCircle className="h-4 w-4 animate-spin" /> Carregando viagem...
          </p>
        )}
        {!carregando && !viagem && <EntradaViagem erro={erro} onEntrar={(codigo) => void abrirViagem(codigo)} />}
        {!carregando && viagem && (
          <ViagemMotorista
            viagem={viagem}
            erro={erro}
            onAtualizar={() => void abrirViagem(viagem.codigo)}
            onSair={sairDaViagem}
          />
        )}
      </main>
    </div>
  );
}
