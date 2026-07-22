import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { transportadoraUpdateSchema } from "@/lib/validation";
import { handleApiError, jsonOk, requireAdmin } from "@/lib/api-helpers";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = transportadoraUpdateSchema.parse(await req.json());
    const transportadora = await prisma.transportadora.update({
      where: { id },
      data: {
        ...body,
      },
    });
    return jsonOk(transportadora);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    await prisma.transportadora.delete({ where: { id } });
    return jsonOk({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
