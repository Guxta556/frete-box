import { prisma } from "@/lib/prisma";
import { handleApiError, jsonOk, requireSession } from "@/lib/api-helpers";

export async function GET() {
  try {
    const session = await requireSession();
    const simulacoes = await prisma.simulacao.findMany({
      where: { usuarioId: session.sub },
      orderBy: { createdAt: "desc" },
      include: {
        resultados: {
          include: {
            transportadora: true,
          },
        },
      },
    });
    return jsonOk({ simulacoes });
  } catch (err) {
    return handleApiError(err);
  }
}
