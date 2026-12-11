import { chaveCidade } from '@/lib/cidades';
import { buscarCentroCidade, buscarEndereco } from '@/lib/geocoding';
import type { NovoPedido } from '@/lib/pedidos';
import { chaveTexto, type LinhaPlanilha } from '@/lib/planilha';
import type { Cidade, Coordenada, Municipio } from '@/types';

export interface ItemImportado {
  linha: LinhaPlanilha;
  cidade: Cidade | null;
  pedido: NovoPedido | null;
  mensagem: string;
}

const INTERVALO_NOMINATIM_MS = 1100;

function pausar(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function enderecoDaLinha(linha: LinhaPlanilha): string {
  const comNumero = linha.numero ? `${linha.endereco}, ${linha.numero}` : linha.endereco;
  return linha.bairro ? `${comNumero} - ${linha.bairro}` : comNumero;
}

function variantesDeBusca(linha: LinhaPlanilha): string[] {
  const comNumero = linha.numero ? `${linha.endereco}, ${linha.numero}` : linha.endereco;
  return [...new Set([enderecoDaLinha(linha), comNumero, linha.endereco])];
}

function municipioDaLinha(linha: LinhaPlanilha, municipios: Municipio[], cidadeSelecionada: Cidade): Municipio | null {
  if (!linha.cidade) return cidadeSelecionada;
  const alvo = chaveTexto(linha.cidade);
  const candidatos = municipios.filter((municipio) => chaveTexto(municipio.nome) === alvo);
  return candidatos.find((municipio) => municipio.uf === cidadeSelecionada.uf) ?? candidatos[0] ?? null;
}

export async function geocodificarLinhas(
  linhas: LinhaPlanilha[],
  cidadeSelecionada: Cidade,
  municipios: Municipio[],
  aoProgredir: (feitas: number, total: number) => void,
  continuar: () => boolean,
): Promise<ItemImportado[]> {
  const itens: ItemImportado[] = [];
  const centros = new Map<string, Coordenada | null>();

  const cidadeComCentro = async (municipio: Municipio): Promise<Cidade | null> => {
    const chave = chaveCidade(municipio);
    if (chave === chaveCidade(cidadeSelecionada)) return cidadeSelecionada;
    if (!centros.has(chave)) centros.set(chave, await buscarCentroCidade(municipio));
    const centro = centros.get(chave);
    return centro ? { ...municipio, centro } : null;
  };

  for (const [indice, linha] of linhas.entries()) {
    if (!continuar()) break;

    const municipio = municipioDaLinha(linha, municipios, cidadeSelecionada);
    let cidade: Cidade | null = null;
    let pedido: NovoPedido | null = null;
    let mensagem = 'Cidade da planilha não encontrada no IBGE';

    if (municipio) {
      mensagem = 'Endereço não localizado no mapa. Ajuste manualmente depois.';
      try {
        cidade = await cidadeComCentro(municipio);
        if (!cidade) {
          mensagem = `Não foi possível localizar ${chaveCidade(municipio)} no mapa`;
        } else {
          for (const variante of variantesDeBusca(linha)) {
            await pausar(INTERVALO_NOMINATIM_MS);
            const encontrado = await buscarEndereco(variante, cidade);
            if (encontrado) {
              pedido = {
                cidade: chaveCidade(cidade),
                cliente: linha.cliente,
                endereco: enderecoDaLinha(linha),
                cnpj: linha.cnpj,
                nota_fiscal: linha.notaFiscal,
                observacoes: null,
                lat: encontrado.lat,
                lng: encontrado.lng,
              };
              mensagem = 'Localizado no mapa';
              break;
            }
          }
        }
      } catch (erro) {
        mensagem = erro instanceof Error ? erro.message : 'Falha ao localizar o endereço';
      }
    }

    itens.push({ linha, cidade, pedido, mensagem });
    aoProgredir(indice + 1, linhas.length);
  }

  return itens;
}
