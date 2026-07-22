import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { getSession, SessionPayload } from "./auth";

export function jsonOk(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

export function jsonError(message: string, status = 400, details?: unknown) {
  return NextResponse.json({ error: message, details }, { status });
}

export function handleApiError(err: unknown) {
  if (err instanceof ApiAuthError) {
    return jsonError(err.message, err.status);
  }
  if (err instanceof ZodError) {
    return jsonError("Dados inválidos", 422, err.flatten());
  }
  if (err instanceof Error) {
    return jsonError(err.message, 400);
  }
  console.error(err);
  return jsonError("Erro interno do servidor", 500);
}

export async function requireSession(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) {
    throw new ApiAuthError("Não autenticado", 401);
  }
  return session;
}

export async function requireAdmin(): Promise<SessionPayload> {
  const session = await requireSession();
  if (session.papel !== "ADMIN") {
    throw new ApiAuthError("Acesso restrito ao perfil ADMIN", 403);
  }
  return session;
}

export class ApiAuthError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}