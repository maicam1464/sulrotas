import { useCallback, useEffect, useState } from 'react';
import { LoaderCircle, Truck } from 'lucide-react';
import ViagemMotorista from '@/motorista/ViagemMotorista';
import MapaViagemMotorista from '@/motorista/MapaViagemMotorista';
import { buscarPedidosNaOrdem } from '@/lib/pedidos';
import { mensagemErro } from '@/lib/erro';
import type { LinkMotorista, ParadaLink } from '@/lib/linkMotorista';
import type { Pedido, Viagem } from '@/types';

interface MotoristaLinkAppProps {
  link: LinkMotorista;
}

type CamposComplementares = Omit<Pedido, 'id' | 'cidade' | 'cliente' | 'endereco' | 'lat' | 'lng'>;

const CAMPOS_PADRAO: CamposComplementares = {
  cnpj: null,
  nota_fiscal: null,
  localizacao_confirmada: true,
  status: 'pendente',
  motorista_id: null,
  ordem: null,
  observacoes: null,
  lat_baixa: null,
  lng_baixa: null,
  baixa_em: null,
  recebedor: null,
  motivo_insucesso: null,
  created_at: '',
};

function montarParada(parada: ParadaLink, cidade: string, doBanco: Pedido | undefined): Pedido {
  return { ...CAMPOS_PADRAO, ...doBanco, id: parada.id, cidade, cliente: parada.cliente, endereco: parada.endereco, lat: parada.lat, lng: parada.lng };
}

export default function MotoristaLinkApp({ link }: MotoristaLinkAppProps) {
  const [viagem, setViagem] = useState<Viagem | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    let doBanco = new Map<string, Pedido>();
    try {
      const linhas = await buscarPedidosNaOrdem(link.paradas.map((parada) => parada.id));
      doBanco = new Map(linhas.map((linha) => [linha.id, linha]));
    } catch (erroCarga) {
      setErro(`Não foi possível atualizar o status das entregas. ${mensagemErro(erroCarga)}`);
    }
    setViagem({
      codigo: link.cidade,
      cidade: link.cidade,
      motorista: null,
      paradas: link.paradas.map((parada) => montarParada(parada, link.cidade, doBanco.get(parada.id))),
    });
    setCarregando(false);
  }, [link]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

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

      <main className="mx-auto max-w-md space-y-5 px-4 py-6">
        {carregando && (
          <p className="flex items-center justify-center gap-2 py-16 text-sm text-slate-600">
            <LoaderCircle className="h-4 w-4 animate-spin" /> Carregando viagem...
          </p>
        )}
        {!carregando && viagem && link.origem && viagem.paradas.length > 0 && (
          <MapaViagemMotorista origem={link.origem} paradas={viagem.paradas} />
        )}
        {!carregando && viagem && <ViagemMotorista viagem={viagem} erro={erro} onAtualizar={() => void carregar()} />}
      </main>
    </div>
  );
}
