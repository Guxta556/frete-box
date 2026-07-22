import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { regraFreteUpdateSchema } from "@/lib/validation";
import { handleApiError, jsonOk, requireAdmin } from "@/lib/api-helpers";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = regraFreteUpdateSchema.parse(await req.json());
    const regra = await prisma.regraFrete.update({
      where: { id },
      data: {
        ...body,
      },
    });
    return jsonOk(regra);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    await prisma.regraFrete.delete({ where: { id } });
    return jsonOk({ ok: true });
    } catch (err) {
    return handleApiError(err);
  }
}
