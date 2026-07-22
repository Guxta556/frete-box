import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { regraFreteCreateSchema } from "@/lib/validation";
import { handleApiError, jsonOk, requireAdmin } from "@/lib/api-helpers";

export async function GET() {
  try {
    await requireAdmin();
    const regras = await prisma.regraFrete.findMany({ orderBy: { createdAt: "desc" } });
    return jsonOk({ regras });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = regraFreteCreateSchema.parse(await req.json());
    const regra = await prisma.regraFrete.upsert({
      where: {
        transportadoraId: body.transportadoraId,
      },
      create: {
        transportadoraId: body.transportadoraId,
        taxaFixa: body.taxaFixa,
        valorPorKg: body.valorPorKg,
        custoPorKm: body.custoPorKm,
        percentualSeguro: body.percentualSeguro,
        limiteFreteGratis: body.limiteFreteGratis ?? null,
      },
      update: {
        taxaFixa: body.taxaFixa,
        valorPorKg: body.valorPorKg,
        custoPorKm: body.custoPorKm,
        percentualSeguro: body.percentualSeguro,
        limiteFreteGratis: body.limiteFreteGratis ?? null,
      },
    });
    return jsonOk(regra, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
