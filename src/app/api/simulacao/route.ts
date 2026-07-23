import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { simulacaoCreateSchema } from "@/lib/validation";
import { handleApiError, jsonOk, requireSession } from "@/lib/api-helpers";
import { calcularFrete, distanciaKmEntreCeps, normalizarCep } from "@/lib/frete";

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession();
    const body = simulacaoCreateSchema.parse(await req.json());
    const cepOrigem = normalizarCep(body.cepOrigem);
    const cepDestino = normalizarCep(body.cepDestino);
    const distanciaKm = await distanciaKmEntreCeps(cepOrigem, cepDestino);

    const transportadoras = await prisma.transportadora.findMany({
      where: { ativa: true },
      include: { regra: true },
      orderBy: { nome: "asc" },
    });

    const resultados = [] as Array<{ transportadora: { id: string; nome: string; prazoBaseDias: number }; valorFrete: number; prazoDias: number }>;

    for (const transportadora of transportadoras) {
      const regra = transportadora.regra;
      if (!regra) continue;

      const valorFrete = calcularFrete({
        taxaFixa: regra.taxaFixa,
        valorPorKg: regra.valorPorKg,
        custoPorKm: regra.custoPorKm,
        percentualSeguro: regra.percentualSeguro,
        limiteFreteGratis: regra.limiteFreteGratis,
        peso: body.peso,
        distanciaKm,
        valorMercadoria: body.valorMercadoria,
      });

      resultados.push({
        transportadora: { id: transportadora.id, nome: transportadora.nome, prazoBaseDias: transportadora.prazoBaseDias },
        valorFrete,
        prazoDias: transportadora.prazoBaseDias,
      });
    }

    resultados.sort((a, b) => a.valorFrete - b.valorFrete);

    const simulacao = await prisma.simulacao.create({
      data: {
        usuarioId: session.sub,
        cepDestino,
        peso: body.peso,
        valorMercadoria: body.valorMercadoria,
        resultados: {
          create: resultados.map((item) => ({
            transportadoraId: item.transportadora.id,
            valorFrete: item.valorFrete,
            prazoDias: item.prazoDias,
          })),
        },
      },
    });

    return jsonOk({ simulacaoId: simulacao.id, distanciaKm, resultados });
  } catch (err) {
    return handleApiError(err);
  }
}
