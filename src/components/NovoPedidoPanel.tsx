import { useCallback, useEffect, useState } from 'react';
import { Crosshair, LocateFixed, LoaderCircle, Save, Search } from 'lucide-react';
import { chaveCidade } from '@/lib/cidades';
import { enderecoDoCnpj, consultarCnpj } from '@/lib/cnpj';
import { mensagemErro } from '@/lib/erro';
import { buscarEndereco } from '@/lib/geocoding';
import { criarPedidos } from '@/lib/pedidos';
import { chaveTexto } from '@/lib/planilha';
import type { Cidade, Coordenada, SugestaoEndereco } from '@/types';

interface NovoPedidoPanelProps {
  cidade: Cidade;
  rascunho: Coordenada | null;
  sugestaoEndereco: SugestaoEndereco | null;
  modoClique: boolean;
  onModoCliqueChange: (ativo: boolean) => void;
  onLocalizar: (posicao: Coordenada) => void;
  onSalvo: () => void;
  onCancelar: () => void;
}

const CAMPO =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30';

const ROTULO = 'text-xs font-semibold uppercase tracking-wide text-slate-500';

export default function NovoPedidoPanel({
  cidade,
  rascunho,
  sugestaoEndereco,
  modoClique,
  onModoCliqueChange,
  onLocalizar,
  onSalvo,
  onCancelar,
}: NovoPedidoPanelProps) {
  const [cnpjTexto, setCnpjTexto] = useState('');
  const [consultandoCnpj, setConsultandoCnpj] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [cliente, setCliente] = useState('');
  const [endereco, setEndereco] = useState('');
  const [notaFiscal, setNotaFiscal] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [buscando, setBuscando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (sugestaoEndereco) setEndereco(sugestaoEndereco.texto);
  }, [sugestaoEndereco]);

  const localizarEndereco = useCallback(
    async (texto: string): Promise<boolean> => {
      const encontrado = await buscarEndereco(texto, cidade);
      if (!encontrado) return false;
      onLocalizar(encontrado);
      return true;
    },
    [cidade, onLocalizar],
  );

  const consultarCnpjInformado = async (digitos: string) => {
    setConsultandoCnpj(true);
    setErro(null);
    setAviso(null);
    try {
      const dados = await consultarCnpj(digitos);
      setCliente(dados.razao_social || dados.nome_fantasia);
      const enderecoCnpj = enderecoDoCnpj(dados);
      setEndereco(enderecoCnpj);
      if (dados.municipio && chaveTexto(dados.municipio) !== chaveTexto(cidade.nome)) {
        setAviso(`Este CNPJ está em ${dados.municipio}, diferente de ${cidade.nome}. Confira antes de salvar.`);
      }
      const localizado = await localizarEndereco(enderecoCnpj);
      if (!localizado) setErro('Endereço do CNPJ não localizado no mapa. Clique no local correto.');
    } catch (erroConsulta) {
      setErro(mensagemErro(erroConsulta));
    } finally {
      setConsultandoCnpj(false);
    }
  };

  const aoAlterarCnpj = (valor: string) => {
    setCnpjTexto(valor);
    const digitos = valor.replace(/\D/g, '');
    if (digitos.length === 14) void consultarCnpjInformado(digitos);
  };

  const buscarNoMapa = async () => {
    if (!endereco.trim()) {
      setErro('Digite o endereço para buscar no mapa');
      return;
    }
    setBuscando(true);
    setErro(null);
    try {
      const localizado = await localizarEndereco(endereco.trim());
      if (!localizado) setErro('Endereço não encontrado. Ajuste o texto ou clique diretamente no mapa.');
    } catch (erroBusca) {
      setErro(mensagemErro(erroBusca));
    } finally {
      setBuscando(false);
    }
  };

  const salvar = async () => {
    if (!cliente.trim() || !endereco.trim()) {
      setErro('Informe o nome do cliente e o endereço');
      return;
    }
    if (!rascunho) {
      setErro('Marque o local no mapa antes de salvar');
      return;
    }
    const digitosCnpj = cnpjTexto.replace(/\D/g, '');
    setSalvando(true);
    setErro(null);
    try {
      await criarPedidos([
        {
          cidade: chaveCidade(cidade),
          cliente: cliente.trim(),
          endereco: endereco.trim(),
          cnpj: digitosCnpj.length === 14 ? digitosCnpj : null,
          nota_fiscal: notaFiscal.trim() || null,
          observacoes: observacoes.trim() || null,
          lat: rascunho.lat,
          lng: rascunho.lng,
        },
      ]);
      setCnpjTexto('');
      setCliente('');
      setEndereco('');
      setNotaFiscal('');
      setObservacoes('');
      setAviso(null);
      onSalvo();
    } catch (erroSalvar) {
      setErro(mensagemErro(erroSalvar));
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold text-slate-900">Novo pedido</h2>
        <p className="text-sm text-slate-500">
          Informe o CNPJ, busque o endereço ou clique no mapa. Depois arraste o pino até o ponto exato da entrega.
        </p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={modoClique}
        onClick={() => onModoCliqueChange(!modoClique)}
        className={`flex w-full items-center justify-between gap-3 rounded-xl p-3 text-left ring-1 transition ${
          modoClique ? 'bg-teal-50 ring-teal-300' : 'bg-white ring-slate-200 hover:ring-slate-300'
        }`}
      >
        <span className="flex items-center gap-3">
          <Crosshair className={`h-5 w-5 ${modoClique ? 'text-teal-700' : 'text-slate-400'}`} />
          <span>
            <span className="block text-sm font-semibold text-slate-900">Cadastrar por clique no mapa</span>
            <span className="block text-xs text-slate-600">
              Cada clique marca o ponto e preenche o endereço automaticamente.
            </span>
          </span>
        </span>
        <span className={`relative h-6 w-11 shrink-0 rounded-full transition ${modoClique ? 'bg-teal-600' : 'bg-slate-300'}`}>
          <span
            className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${
              modoClique ? 'left-[22px]' : 'left-0.5'
            }`}
          />
        </span>
      </button>

      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <label className="block space-y-1.5">
          <span className={ROTULO}>Buscar por CNPJ</span>
          <div className="relative">
            <input
              className={`${CAMPO} pr-10`}
              inputMode="numeric"
              value={cnpjTexto}
              onChange={(evento) => aoAlterarCnpj(evento.target.value)}
              placeholder="00.000.000/0000-00"
            />
            {consultandoCnpj ? (
              <LoaderCircle className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-sky-600" />
            ) : (
              <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            )}
          </div>
          <span className="block text-xs text-slate-500">Ao digitar os 14 números, nome e endereço são preenchidos.</span>
        </label>

        {aviso && <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">{aviso}</p>}

        <label className="block space-y-1.5">
          <span className={ROTULO}>Cliente</span>
          <input className={CAMPO} value={cliente} onChange={(evento) => setCliente(evento.target.value)} placeholder="Nome do cliente" />
        </label>

        <label className="block space-y-1.5">
          <span className={ROTULO}>Endereço</span>
          <div className="flex gap-2">
            <input
              className={CAMPO}
              value={endereco}
              onChange={(evento) => setEndereco(evento.target.value)}
              onKeyDown={(evento) => {
                if (evento.key === 'Enter') void buscarNoMapa();
              }}
              placeholder="Rua, número, bairro"
            />
            <button
              type="button"
              onClick={() => void buscarNoMapa()}
              disabled={buscando}
              className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-sky-600 px-3.5 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:opacity-60"
            >
              {buscando ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <LocateFixed className="h-4 w-4" />}
              Buscar
            </button>
          </div>
        </label>

        <label className="block space-y-1.5">
          <span className={ROTULO}>Nota fiscal (opcional)</span>
          <input className={CAMPO} value={notaFiscal} onChange={(evento) => setNotaFiscal(evento.target.value)} placeholder="Número da NF" />
        </label>

        <label className="block space-y-1.5">
          <span className={ROTULO}>Observações</span>
          <textarea
            className={`${CAMPO} min-h-20 resize-y`}
            value={observacoes}
            onChange={(evento) => setObservacoes(evento.target.value)}
            placeholder="Portão azul, cachorro solto, entregar na portaria..."
          />
        </label>

        <div className="rounded-xl bg-slate-50 p-3 text-sm">
          {rascunho ? (
            <p className="text-slate-700">
              Pino posicionado em <span className="font-mono text-xs">{rascunho.lat.toFixed(6)}, {rascunho.lng.toFixed(6)}</span>
            </p>
          ) : (
            <p className="text-slate-500">Nenhum local marcado ainda.</p>
          )}
        </div>

        {erro && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{erro}</p>}

        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={onCancelar}
            className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => void salvar()}
            disabled={salvando}
            className="inline-flex flex-[2] items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:opacity-60"
          >
            {salvando ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Salvar pedido
          </button>
        </div>
      </div>
    </div>
  );
}
