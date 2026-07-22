import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  senha: z.string().min(1, "Senha é obrigatória"),
});

export const transportadoraCreateSchema = z.object({
  nome: z.string().min(2, "Nome deve ter ao menos 2 caracteres"),
  prazoBaseDias: z.number().int().positive("Prazo deve ser um inteiro positivo"),
  ativa: z.boolean().optional().default(true),
});

export const transportadoraUpdateSchema = transportadoraCreateSchema.partial();

export const regraFreteCreateSchema = z.object({
  transportadoraId: z.string().min(1, "Transportadora é obrigatória"),
  taxaFixa: z.number().nonnegative(),
  valorPorKg: z.number().nonnegative(),
  custoPorKm: z.number().nonnegative(),
  percentualSeguro: z.number().min(0).max(1, "Use fração, ex: 0.02 para 2%"),
  limiteFreteGratis: z.number().nonnegative().nullable().optional(),
});

export const regraFreteUpdateSchema = regraFreteCreateSchema.partial();

export const usuarioCreateSchema = z.object({
  nome: z.string().min(2),
  email: z.string().email(),
  senha: z.string().min(6, "Senha deve ter ao menos 6 caracteres"),
  papel: z.enum(["ADMIN", "OPERADOR"]).default("OPERADOR"),
});

export const usuarioUpdateSchema = z.object({
  nome: z.string().min(2).optional(),
  email: z.string().email().optional(),
  senha: z.string().min(6).optional(),
  papel: z.enum(["ADMIN", "OPERADOR"]).optional(),
});

export const simulacaoCreateSchema = z.object({
  cepOrigem: z
    .string()
    .regex(/^\d{5}-?\d{3}$/, "CEP de origem inválido, use o formato 00000-000"),
  cepDestino: z
    .string()
    .regex(/^\d{5}-?\d{3}$/, "CEP de destino inválido, use o formato 00000-000"),
  peso: z.number().positive("Peso deve ser maior que zero"),
  valorMercadoria: z.number().nonnegative(),
  transportadoraId: z.string().optional(),
});