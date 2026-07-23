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

/**
 * Uso para aproximaçao, falback de falha 
 */
export function distanciaKmEntreCepsAproximada(cepOrigem: string, cepDestino: string) {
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

type Coordenadas = { lat: number; lon: number };
const geocodeCache = new Map<string, Coordenadas>();
const distanciaCache = new Map<string, number>();

/**
 * procura por coordenadas de acordo com o cep
 */
async function geocodificarCep(cep: string): Promise<Coordenadas> {
  const cached = geocodeCache.get(cep);
  if (cached) return cached;

  try {
    const resp = await fetch(`https://brasilapi.com.br/api/cep/v2/${cep}`);
    if (resp.ok) {
      const data = await resp.json();
      const lat = data?.location?.coordinates?.latitude;
      const lon = data?.location?.coordinates?.longitude;
      if (lat && lon) {
        const coords = { lat: Number(lat), lon: Number(lon) };
        geocodeCache.set(cep, coords);
        return coords;
      }
      const endereco = [data?.street, data?.neighborhood, data?.city, data?.state, "Brasil"]
        .filter(Boolean)
        .join(", ");
      if (endereco) {
        const coords = await geocodificarEndereco(endereco);
        if (coords) {
          geocodeCache.set(cep, coords);
          return coords;
        } 
      }
    }
  } catch {
  }

  try {
    const resp = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
    if (resp.ok) {
      const data = await resp.json();
      if (!data?.erro) {
        const endereco = [data.logradouro, data.bairro, data.localidade, data.uf, "Brasil"]
          .filter(Boolean)
          .join(", ");
        const coords = await geocodificarEndereco(endereco);
        if (coords) {
          geocodeCache.set(cep, coords);
          return coords;
        }
        const enderecoCidade = [data.localidade, data.uf, "Brasil"].filter(Boolean).join(", ");
        const coordsCidade = await geocodificarEndereco(enderecoCidade);
        if (coordsCidade) {
          geocodeCache.set(cep, coordsCidade);
          return coordsCidade;
        }
      }
    }
  } catch {
  }

  throw new CalcError(`Não foi possível localizar o CEP ${cep}`);
}

//outra forma de geodecodificar para obter cordenadas
async function geocodificarEndereco(endereco: string): Promise<Coordenadas | null> {
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(endereco)}`;
  const resp = await fetch(url, {
    headers: {
      "User-Agent": "frete-app/1.0 (contato@exemplo.com)",
      "Accept-Language": "pt-BR",
    },
  });
  if (!resp.ok) return null;
  const data = await resp.json();
  if (!Array.isArray(data) || data.length === 0) return null;
  const lat = Number(data[0].lat);
  const lon = Number(data[0].lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  return { lat, lon };
}

/** Distância em linha reta de duas coordenadas, fórmula de Haversine. */
function distanciaHaversine(a: Coordenadas, b: Coordenadas) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLon = ((b.lon - a.lon) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return R * c;
}

/**
 * Gerenciador de distância de rota OSRM tentativas open soource
 * Routing machine), usando o servidor demo público e gratuito.
 * Retorna null se o serviço falhar, e caso decidir o fallback.
 */
async function distanciaRotaOsrm(a: Coordenadas, b: Coordenadas): Promise<number | null> {
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${a.lon},${a.lat};${b.lon},${b.lat}?overview=false`;
    const resp = await fetch(url);
    if (!resp.ok) return null;
    const data = await resp.json();
    const metros = data?.routes?.[0]?.distance;
    if (typeof metros !== "number") return null;
    return metros / 1000;
  } catch {
    return null;
  }
}

/**
 * Monta a distancia usando todas as tentativas ou fallback se falhar
 */
export async function distanciaKmEntreCeps(cepOrigem: string, cepDestino: string): Promise<number> {
  const origem = cepOrigem.replace(/\D/g, "");
  const destino = cepDestino.replace(/\D/g, "");

  if (origem.length !== 8 || destino.length !== 8) {
    throw new CalcError("CEP inválido");
  }

  if (origem === destino) return 0;

  const chaveCache = `${origem}-${destino}`;
  const distanciaEmCache = distanciaCache.get(chaveCache);
  if (distanciaEmCache != null) return distanciaEmCache;

  try {
    const [coordsOrigem, coordsDestino] = await Promise.all([
      geocodificarCep(origem),
      geocodificarCep(destino),
    ]);

    const distanciaRota = await distanciaRotaOsrm(coordsOrigem, coordsDestino);
    const distanciaKm =
      distanciaRota ?? distanciaHaversine(coordsOrigem, coordsDestino) * 1.3;

    const resultado = Number(distanciaKm.toFixed(1));
    distanciaCache.set(chaveCache, resultado);
    return resultado;
  } catch {
    return distanciaKmEntreCepsAproximada(origem, destino);
  }
}
