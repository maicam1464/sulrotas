import { CHAVES_ACESSO } from '@/constants';

const CHAVE_STORAGE = 'sulrotas_chave_licenca';

export function chaveValida(chave: string): boolean {
  const normalizada = chave.trim().toLowerCase();
  return CHAVES_ACESSO.some((valida) => valida.toLowerCase() === normalizada);
}

export function sessaoSalva(): boolean {
  const salva = localStorage.getItem(CHAVE_STORAGE);
  return salva !== null && chaveValida(salva);
}

export function salvarSessao(chave: string): void {
  localStorage.setItem(CHAVE_STORAGE, chave.trim().toLowerCase());
}

export function encerrarSessao(): void {
  localStorage.removeItem(CHAVE_STORAGE);
  sessionStorage.removeItem(CHAVE_STORAGE);
}
