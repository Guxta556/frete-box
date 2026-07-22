import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { transportadoraCreateSchema } from "@/lib/validation";
import { handleApiError, jsonOk, jsonError, requireAdmin } from "@/lib/api-helpers";

export async function GET() {
  try {
    await requireAdmin();
    const transportadoras = await prisma.transportadora.findMany({ orderBy: { createdAt: "desc" } });
    return jsonOk({ transportadoras });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = transportadoraCreateSchema.parse(await req.json());
    const transportadora = await prisma.transportadora.create({
      data: {
        nome: body.nome,
        prazoBaseDias: body.prazoBaseDias,
        ativa: body.ativa,
      },
    });
    return jsonOk(transportadora, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
