export interface LinhaPlanilha {
  linha: number;
  cliente: string;
  cnpj: string | null;
  endereco: string;
  numero: string;
  bairro: string;
  cidade: string | null;
  notaFiscal: string | null;
}

export interface LinhaRejeitada {
  linha: number;
  motivo: string;
}

export interface PlanilhaLida {
  linhas: LinhaPlanilha[];
  rejeitadas: LinhaRejeitada[];
}

interface SheetJS {
  read(dados: string | ArrayBuffer, opcoes: { type: 'string' | 'array' }): { SheetNames: string[]; Sheets: Record<string, unknown> };
  utils: {
    sheet_to_json(planilha: unknown, opcoes: { header: 1; defval: string; raw: false; blankrows: false }): unknown[][];
  };
}

const CAMPOS = {
  cliente: ['cliente', 'destinatario', 'razaosocial', 'nomecliente', 'nome'],
  cnpj: ['cnpj', 'cnpjcpf'],
  endereco: ['endereco', 'logradouro', 'rua', 'end'],
  numero: ['numero', 'num', 'nro', 'n'],
  bairro: ['bairro'],
  cidade: ['cidade', 'municipio'],
  nota: ['nf', 'notafiscal', 'nota', 'nnf', 'numeronf'],
} as const;

type Campo = keyof typeof CAMPOS;

export function chaveTexto(valor: unknown): string {
  return String(valor ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

function mapearColunas(cabecalho: unknown[]): Partial<Record<Campo, number>> {
  const normalizados = cabecalho.map(chaveTexto);
  const mapa: Partial<Record<Campo, number>> = {};
  (Object.keys(CAMPOS) as Campo[]).forEach((campo) => {
    for (const candidato of CAMPOS[campo]) {
      const indice = normalizados.indexOf(candidato);
      if (indice >= 0) {
        mapa[campo] = indice;
        break;
      }
    }
  });
  return mapa;
}

function normalizarCnpj(valor: string): string | null {
  const digitos = valor.replace(/\D/g, '');
  if (!digitos) return null;
  return digitos.length >= 12 && digitos.length < 14 ? digitos.padStart(14, '0') : digitos;
}

function obterSheetJS(): SheetJS {
  const XLSX = (window as unknown as { XLSX?: SheetJS }).XLSX;
  if (!XLSX) throw new Error('Leitor de planilhas indisponível. Recarregue a página.');
  return XLSX;
}

async function lerMatriz(arquivo: File): Promise<unknown[][]> {
  const XLSX = obterSheetJS();
  const ehCsv = arquivo.name.toLowerCase().endsWith('.csv');
  const livro = ehCsv
    ? XLSX.read(await arquivo.text(), { type: 'string' })
    : XLSX.read(await arquivo.arrayBuffer(), { type: 'array' });
  const primeira = livro.SheetNames[0];
  if (!primeira) throw new Error('A planilha não tem abas com dados');
  return XLSX.utils.sheet_to_json(livro.Sheets[primeira], { header: 1, defval: '', raw: false, blankrows: false });
}

export async function lerPlanilha(arquivo: File): Promise<PlanilhaLida> {
  const matriz = await lerMatriz(arquivo);
  const [cabecalho, ...corpo] = matriz;
  if (!cabecalho) throw new Error('A planilha está vazia');

  const colunas = mapearColunas(cabecalho);
  if (colunas.cliente === undefined || colunas.endereco === undefined) {
    throw new Error('A planilha precisa ter as colunas Cliente (ou Destinatário) e Endereço');
  }

  const celula = (linha: unknown[], campo: Campo): string => {
    const indice = colunas[campo];
    return indice === undefined ? '' : String(linha[indice] ?? '').trim();
  };

  const resultado: PlanilhaLida = { linhas: [], rejeitadas: [] };
  corpo.forEach((linhaBruta, indice) => {
    const numeroLinha = indice + 2;
    const cliente = celula(linhaBruta, 'cliente');
    const endereco = celula(linhaBruta, 'endereco');
    if (!cliente && !endereco) return;
    if (!cliente || !endereco) {
      resultado.rejeitadas.push({ linha: numeroLinha, motivo: 'Cliente e endereço são obrigatórios' });
      return;
    }
    resultado.linhas.push({
      linha: numeroLinha,
      cliente,
      cnpj: normalizarCnpj(celula(linhaBruta, 'cnpj')),
      endereco,
      numero: celula(linhaBruta, 'numero'),
      bairro: celula(linhaBruta, 'bairro'),
      cidade: celula(linhaBruta, 'cidade') || null,
      notaFiscal: celula(linhaBruta, 'nota') || null,
    });
  });
  return resultado;
}
