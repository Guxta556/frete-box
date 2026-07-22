export class CalcError extends Error {}

function toNumber(value: number | string | null | undefined, name: string) {
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(parsed)) {
    throw new CalcError(`${name} inválido`);
  }
  return parsed;
}

export function calcularFrete(params: {
  taxaFixa: number | string;
  valorPorKg: number | string;
  custoPorKm: number | string;
  percentualSeguro: number | string;
  limiteFreteGratis?: number | string | null;
  peso: number | string;
  distanciaKm: number | string;
  valorMercadoria: number | string;
}) {
  const taxaFixa = toNumber(params.taxaFixa, "Taxa fixa");
  const valorPorKg = toNumber(params.valorPorKg, "Valor por kg");
  const custoPorKm = toNumber(params.custoPorKm, "Custo por km");
  const percentualSeguro = toNumber(params.percentualSeguro, "Percentual de seguro");
  const peso = toNumber(params.peso, "Peso");
  const distanciaKm = toNumber(params.distanciaKm, "Distância");
  const valorMercadoria = toNumber(params.valorMercadoria, "Valor da mercadoria");

  if (peso <= 0) {
    throw new CalcError("Peso deve ser maior que zero");
  }

  if (distanciaKm <= 0) {
    throw new CalcError("CEP inválido");
  }

  if (valorMercadoria < 0) {
    throw new CalcError("Valor da mercadoria inválido");
  }

  if (percentualSeguro < 0 || percentualSeguro > 1) {
    throw new CalcError("Percentual de seguro deve estar entre 0 e 1");
  }

  const frete =
    taxaFixa +
    peso * valorPorKg +
    distanciaKm * custoPorKm +
    valorMercadoria * percentualSeguro;

  const limiteFreteGratis = params.limiteFreteGratis == null ? null : toNumber(params.limiteFreteGratis, "Limite de frete grátis");
  if (limiteFreteGratis != null && limiteFreteGratis > 0 && valorMercadoria >= limiteFreteGratis) {
    return 0;
  }

  return Number(frete.toFixed(2));

}

export function normalizarCep(cep: string) {
  const digits = cep.replace(/\D/g, "");
  if (digits.length !== 8) {
    throw new CalcError("CEP inválido");
  }
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

export function distanciaKmPorCep(cep: string) {
  const digits = cep.replace(/\D/g, "");
  if (digits.length !== 8) {
    throw new CalcError("CEP inválido");
  }
  const prefixo = Number(digits.slice(0, 2));
  if (prefixo >= 10 && prefixo <= 20) return 120;
  if (prefixo >= 21 && prefixo <= 30) return 180;
  if (prefixo >= 31 && prefixo <= 40) return 260;
  if (prefixo >= 41 && prefixo <= 50) return 330;
  if (prefixo >= 51 && prefixo <= 60) return 410;
  return 520;
}

export function distanciaKmEntreCeps(cepOrigem: string, cepDestino: string) {
  const origem = cepOrigem.replace(/\D/g, "");
  const destino = cepDestino.replace(/\D/g, "");

  if (origem.length !== 8 || destino.length !== 8) {
    throw new CalcError("CEP inválido");
  }

  const prefixoOrigem = Number(origem.slice(0, 2));
  const prefixoDestino = Number(destino.slice(0, 2));
  const diferenca = Math.abs(prefixoDestino - prefixoOrigem);

  if (diferenca === 0) return 80;
  if (diferenca <= 3) return 140;
  if (diferenca <= 6) return 260;
  if (diferenca <= 10) return 390;
  return 560;
}
