import type { Municipio } from '@/types';

const URL_MUNICIPIOS = 'https://servicodados.ibge.gov.br/api/v1/localidades/municipios?orderBy=nome';

interface MunicipioIbge {
  nome?: unknown;
  microrregiao?: { mesorregiao?: { UF?: { sigla?: unknown } } };
}

export async function listarMunicipios(): Promise<Municipio[]> {
  const resposta = await fetch(URL_MUNICIPIOS);
  if (!resposta.ok) throw new Error('Não foi possível carregar a lista de cidades do IBGE');

  const dados: unknown = await resposta.json();
  if (!Array.isArray(dados)) throw new Error('Resposta inválida da lista de cidades do IBGE');

  return dados.flatMap((item: unknown) => {
    const municipio = item as MunicipioIbge;
    const uf = municipio.microrregiao?.mesorregiao?.UF?.sigla;
    return typeof municipio.nome === 'string' && typeof uf === 'string' ? [{ nome: municipio.nome, uf }] : [];
  });
}
