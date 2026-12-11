import { useEffect, useState } from 'react';
import App from './App';
import AcessoRestrito from '@/components/AcessoRestrito';
import MotoristaApp from '@/motorista/MotoristaApp';
import MotoristaLinkApp from '@/motorista/MotoristaLinkApp';
import { lerLinkMotorista } from '@/lib/linkMotorista';

function ehTelaMotorista(pathname: string): boolean {
  return pathname.replace(/\/+$/, '') === '/motorista';
}

export default function NavegacaoAplicacao() {
  const linkMotorista = lerLinkMotorista(window.location.search);
  const [caminho, setCaminho] = useState(window.location.pathname);

  useEffect(() => {
    const atualizarCaminho = () => setCaminho(window.location.pathname);
    window.addEventListener('popstate', atualizarCaminho);
    return () => window.removeEventListener('popstate', atualizarCaminho);
  }, []);

  const abrirMotorista = () => {
    window.history.pushState({}, '', '/motorista');
    setCaminho('/motorista');
  };

  if (linkMotorista) return <MotoristaLinkApp link={linkMotorista} />;
  if (ehTelaMotorista(caminho)) return <MotoristaApp />;

  return <AcessoRestrito>{(bloquear) => <App onBloquear={bloquear} onAbrirMotorista={abrirMotorista} />}</AcessoRestrito>;
}
