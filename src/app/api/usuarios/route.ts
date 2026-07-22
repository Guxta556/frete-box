import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { usuarioCreateSchema } from "@/lib/validation";
import { handleApiError, jsonOk, requireAdmin } from "@/lib/api-helpers";
import { hashSenha } from "@/lib/auth";

export async function GET() {
  try {
    await requireAdmin();
    const usuarios = await prisma.user.findMany({ orderBy: { createdAt: "desc" } });
    return jsonOk({ usuarios });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = usuarioCreateSchema.parse(await req.json());
    const usuario = await prisma.user.create({
      data: {
        nome: body.nome,
        email: body.email,
        senhaHash: await hashSenha(body.senha),
        papel: body.papel,
      },
    });
    return jsonOk({ id: usuario.id, nome: usuario.nome, email: usuario.email, papel: usuario.papel }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
