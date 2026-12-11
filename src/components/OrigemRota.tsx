import { useState } from 'react';
import { CircleCheck, LoaderCircle, LocateFixed, MapPin, Save, TriangleAlert } from 'lucide-react';
import CidadeCombobox from '@/components/CidadeCombobox';
import { chaveCidade } from '@/lib/cidades';
import { salvarFilial } from '@/lib/filiais';
import { buscarEndereco, buscarEnderecoReverso, type EnderecoEncontrado } from '@/lib/geocoding';
import { mensagemErro } from '@/lib/erro';
import type { Cidade, Coordenada, Filial, Municipio } from '@/types';

interface OrigemRotaProps {
  municipios: Municipio[];
  origem: Cidade | null;
  filial: Filial | null;
  editando: boolean;
  pontoCd: Coordenada | null;
  onEditandoChange: (editando: boolean) => void;
  onPontoCdChange: (posicao: Coordenada | null) => void;
  onLocalizarPontoCd: (posicao: Coordenada) => void;
  onOrigemChange: (cidade: Cidade) => void;
  onFilialSalva: () => void;
  onRedefinirPartida: () => void;
}

const CAMPO =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30';

export default function OrigemRota({
  municipios,
  origem,
  filial,
  editando,
  pontoCd,
  onEditandoChange,
  onPontoCdChange,
  onLocalizarPontoCd,
  onOrigemChange,
  onFilialSalva,
  onRedefinirPartida,
}: OrigemRotaProps) {
  const [endereco, setEndereco] = useState('');
  const [encontrado, setEncontrado] = useState<EnderecoEncontrado | null>(null);
  const [buscando, setBuscando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const iniciarEdicao = () => {
    if (!origem) return;
    setEndereco(filial?.endereco ?? '');
    setEncontrado(null);
    setErro(null);
    setAviso(null);
    onPontoCdChange(filial ? { lat: filial.lat, lng: filial.lng } : origem.centro);
    onEditandoChange(true);
  };

  const cancelarEdicao = () => {
    setErro(null);
    setAviso(null);
    onPontoCdChange(null);
    onEditandoChange(false);
  };

  const buscarPonto = async () => {
    if (!origem || !endereco.trim()) {
      setErro('Digite o endereço do CD');
      return;
    }
    setBuscando(true);
    setErro(null);
    setAviso(null);
    try {
      const resultado = await buscarEndereco(endereco.trim(), origem);
      if (resultado) {
        setEncontrado(resultado);
        onLocalizarPontoCd(resultado);
      } else {
        setEncontrado(null);
        onLocalizarPontoCd(origem.centro);
        setAviso(
          `Endereço não localizado em ${chaveCidade(origem)}. O pino foi colocado no centro da cidade: arraste-o até o galpão e clique em "Salvar ponto do CD".`,
        );
      }
    } catch (erroBusca) {
      setErro(mensagemErro(erroBusca));
    } finally {
      setBuscando(false);
    }
  };

  const salvarPonto = async () => {
    if (!origem || !pontoCd) return;
    setSalvando(true);
    setErro(null);
    try {
      const enderecoFinal =
        endereco.trim() ||
        (await buscarEnderecoReverso(pontoCd).catch(() => null)) ||
        `Ponto no mapa - ${chaveCidade(origem)}`;
      await salvarFilial(chaveCidade(origem), enderecoFinal, pontoCd);
      setAviso(null);
      onPontoCdChange(null);
      onEditandoChange(false);
      onFilialSalva();
    } catch (erroSalvar) {
      setErro(mensagemErro(erroSalvar));
    } finally {
      setSalvando(false);
    }
  };

  return (
    <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="space-y-1.5">
        <label htmlFor="origem" className="text-sm font-semibold text-slate-800">
          Cidade de origem / saída
        </label>
        <CidadeCombobox
          id="origem"
          municipios={municipios}
          valor={origem}
          onSelecionar={onOrigemChange}
          placeholder="Ex.: Rosário do Sul"
        />
      </div>

      {origem && !editando && filial && (
        <div className="flex items-start justify-between gap-3 rounded-xl bg-sky-50 p-3">
          <div className="flex min-w-0 items-start gap-2.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-600 text-xs font-bold text-white">
              0
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-sky-800">Partida (CD)</p>
              <p className="truncate text-sm text-slate-800">{filial.endereco}</p>
            </div>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1.5">
            <button type="button" onClick={iniciarEdicao} className="text-xs font-semibold text-sky-800 hover:text-sky-950">
              Alterar
            </button>
            <button type="button" onClick={onRedefinirPartida} className="text-xs font-semibold text-slate-600 hover:text-slate-900">
              Redefinir
            </button>
          </div>
        </div>
      )}
      {origem && !editando && filial && (
        <p className="text-xs text-slate-500">Arraste o marcador CD no mapa para ajustar o ponto de partida.</p>
      )}

      {origem && !editando && !filial && (
        <div className="space-y-2 rounded-xl bg-amber-50 p-3">
          <p className="text-sm text-amber-900">Defina o endereço exato do CD para montar a rota a partir dele.</p>
          <button
            type="button"
            onClick={iniciarEdicao}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-2 text-xs font-semibold text-slate-900 transition hover:bg-amber-400"
          >
            <MapPin className="h-3.5 w-3.5" />
            Definir ponto de partida
          </button>
        </div>
      )}

      {origem && editando && (
        <div className="space-y-3">
          <p className="text-xs text-slate-600">
            Clique no mapa para posicionar o CD ou busque o endereço. Depois arraste o pino até o galpão, se precisar.
          </p>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Endereço do CD</span>
            <div className="flex gap-2">
              <input
                className={CAMPO}
                value={endereco}
                onChange={(evento) => {
                  setEndereco(evento.target.value);
                  setEncontrado(null);
                }}
                onKeyDown={(evento) => {
                  if (evento.key === 'Enter') void buscarPonto();
                }}
                placeholder="Rua, número, bairro"
              />
              <button
                type="button"
                onClick={() => void buscarPonto()}
                disabled={buscando}
                className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-sky-600 px-3.5 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:opacity-60"
              >
                {buscando ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <LocateFixed className="h-4 w-4" />}
                Buscar
              </button>
            </div>
          </label>

          {encontrado && (
            <p className="flex items-start gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
              <CircleCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span className="min-w-0 break-words">Localizado: {encontrado.nome}</span>
            </p>
          )}

          {aviso && (
            <p className="flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">
              <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span className="min-w-0">{aviso}</span>
            </p>
          )}

          {erro && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{erro}</p>}

          <div className="flex gap-2">
            <button
              type="button"
              onClick={cancelarEdicao}
              className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => void salvarPonto()}
              disabled={!pontoCd || salvando}
              className="inline-flex flex-[2] items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
            >
              {salvando ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Salvar ponto do CD
            </button>
          </div>
        </div>
      )}

      {!origem && <p className="text-xs text-slate-500">Escolha a cidade de onde os pedidos saem.</p>}
    </section>
  );
}
