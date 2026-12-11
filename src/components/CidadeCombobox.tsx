import { useEffect, useMemo, useState } from 'react';
import { LoaderCircle, MapPin, Search } from 'lucide-react';
import { chaveCidade } from '@/lib/cidades';
import { buscarCentroCidade } from '@/lib/geocoding';
import { chaveTexto } from '@/lib/planilha';
import type { Cidade, Municipio } from '@/types';

interface CidadeComboboxProps {
  id: string;
  municipios: Municipio[];
  valor: Cidade | null;
  onSelecionar: (cidade: Cidade) => void;
  placeholder: string;
  className?: string;
}

const MAXIMO_SUGESTOES = 8;

export default function CidadeCombobox({ id, municipios, valor, onSelecionar, placeholder, className = '' }: CidadeComboboxProps) {
  const [texto, setTexto] = useState(valor ? chaveCidade(valor) : '');
  const [aberto, setAberto] = useState(false);
  const [buscando, setBuscando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    setTexto(valor ? chaveCidade(valor) : '');
  }, [valor]);

  const termo = chaveTexto(texto);
  const sugestoes = useMemo(() => {
    if (!termo) return [];
    return municipios.filter((municipio) => chaveTexto(chaveCidade(municipio)).includes(termo)).slice(0, MAXIMO_SUGESTOES);
  }, [municipios, termo]);

  const selecionar = async (municipio: Municipio) => {
    setBuscando(true);
    setErro(null);
    try {
      const centro = await buscarCentroCidade(municipio);
      if (!centro) {
        setErro(`Não foi possível localizar ${chaveCidade(municipio)} no mapa. Tente outra cidade.`);
        return;
      }
      onSelecionar({ ...municipio, centro });
      setAberto(false);
    } catch (erroBusca) {
      setErro(erroBusca instanceof Error ? erroBusca.message : 'Falha ao localizar a cidade');
    } finally {
      setBuscando(false);
    }
  };

  const mostrarLista = aberto && termo.length > 0;

  return (
    <div className={`relative ${className}`}>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          id={id}
          role="combobox"
          aria-expanded={mostrarLista}
          aria-autocomplete="list"
          autoComplete="off"
          value={texto}
          placeholder={placeholder}
          onChange={(evento) => {
            setTexto(evento.target.value);
            setAberto(true);
            setErro(null);
          }}
          onFocus={() => setAberto(true)}
          onBlur={() => setAberto(false)}
          onKeyDown={(evento) => {
            if (evento.key === 'Enter' && sugestoes[0]) {
              evento.preventDefault();
              void selecionar(sugestoes[0]);
            }
          }}
          className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/30"
        />
        {buscando && <LoaderCircle className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-teal-700" />}
      </div>

      {mostrarLista && (
        <ul
          role="listbox"
          className="absolute left-0 right-0 z-[1000] mt-1 max-h-64 overflow-y-auto rounded-xl bg-white p-1 shadow-xl ring-1 ring-slate-200"
        >
          {municipios.length === 0 && <li className="px-3 py-2 text-sm text-slate-500">Carregando cidades do IBGE...</li>}
          {municipios.length > 0 && sugestoes.length === 0 && (
            <li className="px-3 py-2 text-sm text-slate-500">Nenhuma cidade encontrada</li>
          )}
          {sugestoes.map((municipio) => (
            <li key={chaveCidade(municipio)} role="option" aria-selected={false}>
              <button
                type="button"
                onMouseDown={(evento) => evento.preventDefault()}
                onClick={() => void selecionar(municipio)}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-slate-800 transition hover:bg-teal-50"
              >
                <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span className="truncate">
                  {municipio.nome} <span className="text-slate-500">({municipio.uf})</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {erro && <p role="alert" className="mt-1.5 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">{erro}</p>}
    </div>
  );
}
