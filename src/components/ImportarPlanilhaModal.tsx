import { useEffect, useRef, useState } from 'react';
import { CircleCheck, CircleX, FileSpreadsheet, LoaderCircle, Plus } from 'lucide-react';
import Modal from '@/components/Modal';
import { chaveCidade } from '@/lib/cidades';
import { mensagemErro } from '@/lib/erro';
import { geocodificarLinhas, type ItemImportado } from '@/lib/importacao';
import { criarPedidos } from '@/lib/pedidos';
import { lerPlanilha, type LinhaRejeitada } from '@/lib/planilha';
import type { Cidade, Municipio } from '@/types';

interface ImportarPlanilhaModalProps {
  cidade: Cidade;
  municipios: Municipio[];
  onImportado: (quantidade: number) => void;
  onFechar: () => void;
}

type Fase = 'escolher' | 'processando' | 'revisao';

export default function ImportarPlanilhaModal({ cidade, municipios, onImportado, onFechar }: ImportarPlanilhaModalProps) {
  const [fase, setFase] = useState<Fase>('escolher');
  const [progresso, setProgresso] = useState({ feitas: 0, total: 0 });
  const [itens, setItens] = useState<ItemImportado[]>([]);
  const [rejeitadas, setRejeitadas] = useState<LinhaRejeitada[]>([]);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const ativoRef = useRef(true);

  useEffect(() => {
    ativoRef.current = true;
    return () => {
      ativoRef.current = false;
    };
  }, []);

  const aoEscolherArquivo = async (arquivo: File | undefined) => {
    if (!arquivo) return;
    setErro(null);
    setFase('processando');
    try {
      const planilha = await lerPlanilha(arquivo);
      setRejeitadas(planilha.rejeitadas);
      setProgresso({ feitas: 0, total: planilha.linhas.length });
      const resultado = await geocodificarLinhas(
        planilha.linhas,
        cidade,
        municipios,
        (feitas, total) => {
          if (ativoRef.current) setProgresso({ feitas, total });
        },
        () => ativoRef.current,
      );
      if (!ativoRef.current) return;
      setItens(resultado);
      setFase('revisao');
    } catch (erroLeitura) {
      setErro(mensagemErro(erroLeitura));
      setFase('escolher');
    }
  };

  const prontos = itens.flatMap((item) => (item.pedido ? [item.pedido] : []));

  const salvar = async () => {
    if (prontos.length === 0) return;
    setSalvando(true);
    setErro(null);
    try {
      await criarPedidos(prontos);
      onImportado(prontos.length);
    } catch (erroSalvar) {
      setErro(mensagemErro(erroSalvar));
    } finally {
      setSalvando(false);
    }
  };

  return (
    <Modal titulo="Importar planilha" onClose={onFechar}>
      {fase === 'escolher' && (
        <div className="space-y-5">
          <div className="space-y-2 text-sm text-slate-600">
            <p>Envie um arquivo CSV ou Excel. Colunas reconhecidas:</p>
            <p className="rounded-lg bg-slate-50 p-3 font-mono text-xs text-slate-700">
              Cliente (ou Destinatário), CNPJ, Endereço, Número, Bairro, Cidade, NF
            </p>
            <p>Todas as linhas entram como uma única viagem integrada. Com coluna Cidade, cada parada é georreferenciada na sua própria praça; sem ela, os pedidos entram em {chaveCidade(cidade)}.</p>
          </div>
          <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center transition hover:border-teal-500 hover:bg-teal-50/40">
            <FileSpreadsheet className="h-9 w-9 text-teal-700" />
            <span className="text-sm font-semibold text-slate-800">Escolher arquivo</span>
            <span className="text-xs text-slate-500">.csv, .xlsx ou .xls</span>
            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              className="sr-only"
              onChange={(evento) => void aoEscolherArquivo(evento.target.files?.[0])}
            />
          </label>
          {erro && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{erro}</p>}
        </div>
      )}

      {fase === 'processando' && (
        <div className="space-y-4 py-6 text-center">
          <LoaderCircle className="mx-auto h-8 w-8 animate-spin text-teal-700" />
          <p className="text-sm font-semibold text-slate-800">
            Localizando endereços {progresso.feitas} de {progresso.total}
          </p>
          <div className="h-2 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full bg-teal-600 transition-all duration-300"
              style={{ width: `${progresso.total ? (progresso.feitas / progresso.total) * 100 : 0}%` }}
            />
          </div>
          <p className="text-xs text-slate-500">A consulta de mapas leva cerca de 1 segundo por endereço.</p>
        </div>
      )}

      {fase === 'revisao' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2 text-center">
            <div className="rounded-xl bg-emerald-50 p-3">
              <p className="text-2xl font-bold text-emerald-800">{prontos.length}</p>
              <p className="text-xs font-medium text-emerald-800">prontos para a rota</p>
            </div>
            <div className="rounded-xl bg-rose-50 p-3">
              <p className="text-2xl font-bold text-rose-800">{itens.length - prontos.length + rejeitadas.length}</p>
              <p className="text-xs font-medium text-rose-800">com problema</p>
            </div>
          </div>

          <ul className="max-h-72 space-y-2 overflow-y-auto pr-1">
            {itens.map((item) => (
              <li key={item.linha.linha} className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 p-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">{item.linha.cliente}</p>
                  <p className="truncate text-xs text-slate-500">
                    {item.pedido?.endereco ?? item.linha.endereco} · {item.cidade ? chaveCidade(item.cidade) : 'Cidade não identificada'}
                  </p>
                  {!item.pedido && <p className="mt-1 text-xs text-rose-700">{item.mensagem}</p>}
                </div>
                {item.pedido ? (
                  <CircleCheck className="h-5 w-5 shrink-0 text-emerald-600" />
                ) : (
                  <CircleX className="h-5 w-5 shrink-0 text-rose-600" />
                )}
              </li>
            ))}
            {rejeitadas.map((rejeitada) => (
              <li key={`r-${rejeitada.linha}`} className="flex items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50/50 p-3">
                <p className="text-xs text-rose-800">Linha {rejeitada.linha}: {rejeitada.motivo}</p>
                <CircleX className="h-5 w-5 shrink-0 text-rose-600" />
              </li>
            ))}
          </ul>

          {erro && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{erro}</p>}

          <button
            type="button"
            onClick={() => void salvar()}
            disabled={salvando || prontos.length === 0}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
          >
            {salvando ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Adicionar {prontos.length} {prontos.length === 1 ? 'ponto' : 'pontos'} à fila de roteirização
          </button>
        </div>
      )}
    </Modal>
  );
}
