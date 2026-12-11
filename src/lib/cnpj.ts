import { FunctionsHttpError } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

export interface DadosCnpj {
  cnpj: string;
  razao_social: string;
  nome_fantasia: string;
  logradouro: string;
  numero: string;
  bairro: string;
  cep: string;
  municipio: string;
  uf: string;
}

const MENSAGEM_PADRAO = 'Não foi possível consultar o CNPJ';

export function enderecoDoCnpj(dados: DadosCnpj): string {
  const comNumero = [dados.logradouro, dados.numero].filter(Boolean).join(', ');
  return [comNumero, dados.bairro].filter(Boolean).join(' - ');
}


export async function consultarCnpj(cnpj: string): Promise<DadosCnpj> {
  const { data, error } = await supabase.functions.invoke<DadosCnpj>('cnpj-lookup', { body: { cnpj } });

  if (error) {
    if (error instanceof FunctionsHttpError) {
      const corpo = (await error.context.json().catch(() => null)) as { error?: string } | null;
      throw new Error(corpo?.error ?? MENSAGEM_PADRAO);
    }
    throw new Error(MENSAGEM_PADRAO);
  }

  if (!data || typeof data.razao_social !== 'string' || typeof data.logradouro !== 'string') {
    throw new Error('Resposta inválida ao consultar o CNPJ');
  }
  return data;
}
