import { supabase } from '@/lib/supabase';
import type { Coordenada, Filial } from '@/types';

function verificar(error: { message: string } | null): void {
  if (error) throw new Error(error.message);
}

export async function listarFiliais(): Promise<Filial[]> {
  const { data, error } = await supabase.from('filiais').select('id,cidade,endereco,lat,lng');
  verificar(error);
  return (data ?? []) as Filial[];
}

export async function salvarFilial(cidade: string, endereco: string, posicao: Coordenada): Promise<void> {
  const { error } = await supabase
    .from('filiais')
    .upsert({ cidade, endereco, lat: posicao.lat, lng: posicao.lng }, { onConflict: 'cidade' });
  verificar(error);
}
