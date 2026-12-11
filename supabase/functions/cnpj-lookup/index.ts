const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function texto(valor: unknown): string {
  return typeof valor === "string" ? valor.trim() : "";
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const corpo = (await req.json()) as { cnpj?: unknown };
    const digitos = typeof corpo.cnpj === "string" ? corpo.cnpj.replace(/\D/g, "") : "";
    if (digitos.length !== 14) {
      return json({ error: "O CNPJ precisa ter 14 dígitos" }, 400);
    }

    const resposta = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${digitos}`);
    if (resposta.status === 404) {
      return json({ error: "CNPJ não encontrado na Receita Federal" }, 404);
    }
    if (!resposta.ok) {
      return json({ error: "Serviço de consulta de CNPJ indisponível no momento" }, 502);
    }

    const dados = (await resposta.json()) as Record<string, unknown>;
    const logradouro = [texto(dados.descricao_tipo_de_logradouro), texto(dados.logradouro)]
      .filter(Boolean)
      .join(" ");

    return json({
      cnpj: digitos,
      razao_social: texto(dados.razao_social),
      nome_fantasia: texto(dados.nome_fantasia),
      logradouro,
      numero: texto(dados.numero),
      bairro: texto(dados.bairro),
      cep: texto(dados.cep),
      municipio: texto(dados.municipio),
      uf: texto(dados.uf),
    });
  } catch (erro) {
    console.error("cnpj-lookup falhou", erro);
    return json({ error: "Não foi possível consultar o CNPJ" }, 500);
  }
});
