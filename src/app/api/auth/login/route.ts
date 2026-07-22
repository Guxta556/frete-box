import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validation";
import { criarSessionToken, hashSenha, setSessionCookie, verificarSenha } from "@/lib/auth";
import { jsonOk, jsonError, handleApiError } from "@/lib/api-helpers";

export async function POST(req: NextRequest) {
  try {
    const body = loginSchema.parse(await req.json());

    let usuario = await prisma.user.findUnique({
      where: { email: body.email },
    });

    if (!usuario && body.email === process.env.ADM_email) {
      usuario = await prisma.user.create({
        data: {
          nome: "Administrador inicial",
          email: body.email,
          senhaHash: await hashSenha(process.env.ADM_password || "" ),
          papel: "ADMIN",
        },
      });
    }

    if (!usuario) {
      return jsonError("Email ou senha inválidos", 401);
    }

    const senhaOk = await verificarSenha(body.senha, usuario.senhaHash);
    if (!senhaOk) {
      return jsonError("Email ou senha inválidos", 401);
    }

    const token = await criarSessionToken({
      sub: usuario.id,
      email: usuario.email,
      papel: usuario.papel,
    });
    await setSessionCookie(token);

    return jsonOk({
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      papel: usuario.papel,
    });
  } catch (err) {
    return handleApiError(err);
  }
}