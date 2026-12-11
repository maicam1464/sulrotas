import { useCallback, useEffect, useState, type ChangeEvent } from 'react';
import { Camera, CircleCheck, CircleX, LoaderCircle, LocateFixed, MapPin } from 'lucide-react';
import Modal from '@/components/Modal';
import SignaturePad from '@/components/SignaturePad';
import { MOTIVOS_INSUCESSO } from '@/constants';
import { distanciaMetros } from '@/lib/geo';
import { mensagemErro } from '@/lib/erro';
import { comprimirImagem } from '@/lib/imagem';
import { registrarBaixa } from '@/lib/pedidos';
import { urlGoogleMaps } from '@/lib/links';
import type { Coordenada, Pedido } from '@/types';

interface BaixaModalProps {
  pedido: Pedido;
  onFechar: () => void;
  onSalvo: () => void;
}

type EstadoGps =
  | { situacao: 'buscando' }
  | { situacao: 'ok'; posicao: Coordenada; precisao: number }
  | { situacao: 'erro'; mensagem: string };

type ResultadoBaixa = 'entregue' | 'insucesso';

const CAMPO =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30';

const ROTULO = 'text-xs font-semibold uppercase tracking-wide text-slate-500';

export default function BaixaModal({ pedido, onFechar, onSalvo }: BaixaModalProps) {
  const [resultado, setResultado] = useState<ResultadoBaixa>('entregue');
  const [recebedor, setRecebedor] = useState('');
  const [motivo, setMotivo] = useState(MOTIVOS_INSUCESSO[0]);
  const [observacoes, setObservacoes] = useState(pedido.observacoes ?? '');
  const [foto, setFoto] = useState<string | null>(null);
  const [assinatura, setAssinatura] = useState<string | null>(null);
  const [gps, setGps] = useState<EstadoGps>({ situacao: 'buscando' });
  const [atualizarCadastro, setAtualizarCadastro] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const capturarGps = useCallback(() => {
    if (!navigator.geolocation) {
      setGps({ situacao: 'erro', mensagem: 'Este aparelho não oferece GPS.' });
      return;
    }
    setGps({ situacao: 'buscando' });
    navigator.geolocation.getCurrentPosition(
      (leitura) =>
        setGps({
          situacao: 'ok',
          posicao: { lat: leitura.coords.latitude, lng: leitura.coords.longitude },
          precisao: leitura.coords.accuracy,
        }),
      () => setGps({ situacao: 'erro', mensagem: 'Permita o acesso à localização para registrar o ponto da baixa.' }),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  }, []);

  useEffect(() => {
    capturarGps();
  }, [capturarGps]);

  const aoEscolherFoto = async (evento: ChangeEvent<HTMLInputElement>) => {
    const arquivo = evento.target.files?.[0];
    if (!arquivo) return;
    try {
      setFoto(await comprimirImagem(arquivo));
      setErro(null);
    } catch (erroFoto) {
      setErro(mensagemErro(erroFoto));
    }
  };

  const posicaoBaixa = gps.situacao === 'ok' ? gps.posicao : null;
  const distancia = posicaoBaixa ? distanciaMetros(posicaoBaixa, pedido) : null;

  const salvar = async () => {
    if (resultado === 'entregue' && (!recebedor.trim() || !foto || !assinatura)) {
      setErro('Para entregas, informe quem recebeu, tire a foto e colete a assinatura.');
      return;
    }
    setSalvando(true);
    setErro(null);
    try {
      await registrarBaixa(pedido.id, {
        status: resultado,
        coordenadaBaixa: posicaoBaixa,
        recebedor: resultado === 'entregue' ? recebedor.trim() : null,
        motivoInsucesso: resultado === 'insucesso' ? motivo : null,
        observacoes: observacoes.trim() || null,
        foto: resultado === 'entregue' ? foto : null,
        assinatura: resultado === 'entregue' ? assinatura : null,
        atualizarCadastro: atualizarCadastro && posicaoBaixa !== null,
      });
      onSalvo();
    } catch (erroSalvar) {
      setErro(mensagemErro(erroSalvar));
    } finally {
      setSalvando(false);
    }
  };

  return (
    <Modal titulo={`Baixa: ${pedido.cliente}`} onClose={onFechar}>
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-2">
          {(['entregue', 'insucesso'] as const).map((opcao) => {
            const ativo = resultado === opcao;
            const Icone = opcao === 'entregue' ? CircleCheck : CircleX;
            return (
              <button
                key={opcao}
                type="button"
                onClick={() => setResultado(opcao)}
                className={`flex items-center justify-center gap-2 rounded-xl border-2 px-3 py-3 text-sm font-semibold transition ${
                  ativo
                    ? opcao === 'entregue'
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                      : 'border-rose-600 bg-rose-50 text-rose-800'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                <Icone className="h-4 w-4" />
                {opcao === 'entregue' ? 'Entregue' : 'Insucesso'}
              </button>
            );
          })}
        </div>

        {resultado === 'entregue' ? (
          <>
            <label className="block space-y-1.5">
              <span className={ROTULO}>Quem recebeu</span>
              <input className={CAMPO} value={recebedor} onChange={(evento) => setRecebedor(evento.target.value)} placeholder="Nome de quem recebeu" />
            </label>

            <div className="space-y-1.5">
              <span className={ROTULO}>Foto da entrega</span>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-sm font-medium text-slate-600 transition hover:border-sky-400 hover:text-sky-700">
                <Camera className="h-4 w-4" />
                {foto ? 'Trocar foto' : 'Tirar ou escolher foto'}
                <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={aoEscolherFoto} />
              </label>
              {foto && <img src={foto} alt="Foto da entrega" className="max-h-48 w-full rounded-xl object-cover" />}
            </div>

            <div className="space-y-1.5">
              <span className={ROTULO}>Assinatura</span>
              <SignaturePad onChange={setAssinatura} />
            </div>
          </>
        ) : (
          <label className="block space-y-1.5">
            <span className={ROTULO}>Motivo do insucesso</span>
            <select className={CAMPO} value={motivo} onChange={(evento) => setMotivo(evento.target.value)}>
              {MOTIVOS_INSUCESSO.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
        )}

        <label className="block space-y-1.5">
          <span className={ROTULO}>Observações</span>
          <textarea className={`${CAMPO} min-h-20 resize-y`} value={observacoes} onChange={(evento) => setObservacoes(evento.target.value)} />
        </label>

        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center justify-between gap-3">
            <span className={ROTULO}>Ponto da baixa (GPS)</span>
            <button type="button" onClick={capturarGps} className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-900">
              <LocateFixed className="h-3.5 w-3.5" />
              Atualizar
            </button>
          </div>

          {gps.situacao === 'buscando' && (
            <p className="flex items-center gap-2 text-sm text-slate-600">
              <LoaderCircle className="h-4 w-4 animate-spin" /> Obtendo localização do aparelho...
            </p>
          )}
          {gps.situacao === 'erro' && <p className="text-sm text-amber-700">{gps.mensagem}</p>}
          {gps.situacao === 'ok' && (
            <div className="space-y-3">
              <p className="text-sm text-slate-700">
                <span className="font-mono text-xs">{gps.posicao.lat.toFixed(6)}, {gps.posicao.lng.toFixed(6)}</span>
                <span className="text-slate-500"> · precisão de {Math.round(gps.precisao)} m</span>
              </p>
              {distancia !== null && (
                <p className="text-sm text-slate-600">
                  Está a {Math.round(distancia)} m do pino cadastrado.
                </p>
              )}
              <label className="flex items-start gap-3 rounded-lg bg-white p-3 ring-1 ring-slate-200">
                <input
                  type="checkbox"
                  checked={atualizarCadastro}
                  onChange={(evento) => setAtualizarCadastro(evento.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                />
                <span className="text-sm text-slate-700">
                  Atualizar localização cadastral deste endereço com o ponto da baixa
                  <span className="mt-0.5 block text-xs text-slate-500">Próximas entregas neste endereço usarão este ponto.</span>
                </span>
              </label>
              <a href={urlGoogleMaps(gps.posicao)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 hover:text-sky-900">
                <MapPin className="h-3.5 w-3.5" /> Ver ponto da baixa no Google Maps
              </a>
            </div>
          )}
        </div>

        {erro && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{erro}</p>}

        <button
          type="button"
          onClick={() => void salvar()}
          disabled={salvando}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-60"
        >
          {salvando && <LoaderCircle className="h-4 w-4 animate-spin" />}
          Confirmar baixa
        </button>
      </div>
    </Modal>
  );
}
