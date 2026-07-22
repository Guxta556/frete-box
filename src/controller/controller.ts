export type Papel = "ADMIN" | "OPERADOR";

export type Usuario = {
  id: string;
  nome: string;
  email: string;
  papel: Papel;
};

export type Transportadora = {
  id: string;
  nome: string;
  prazoBaseDias: number;
  ativa: boolean;
};

export type RegraFrete = {
  id: string;
  transportadoraId: string;
  taxaFixa: number;
  valorPorKg: number;
  custoPorKm: number;
  percentualSeguro: number;
  limiteFreteGratis: number | null;
};

export type SimulacaoItem = {
  id: string;
  cepDestino: string;
  peso: number;
  valorMercadoria: number;
  createdAt: string;
  resultados: Array<{
    id: string;
    valorFrete: number;
    prazoDias: number;
    transportadora: Transportadora;
  }>;
};

class FrontController {
  static async login(email: string, senha: string): Promise<Usuario> {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, senha }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(data.error || "Login inválido");
    }

    return data as Usuario;
  }

  static async logout(): Promise<void> {
    await fetch("/api/auth/logout", {
      method: "POST",
    });
  }

  static async carregarDados(usuario: Usuario | null) {
    if (!usuario) {
      return {
        transportadoras: [] as Transportadora[],
        regras: [] as RegraFrete[],
        usuarios: [] as Usuario[],
        historico: [] as SimulacaoItem[],
      };
    }

    if (usuario.papel === "ADMIN") {
      const [transportadorasRes, regrasRes, usuariosRes, historicoRes] =
        await Promise.all([
          fetch("/api/transportadoras"),
          fetch("/api/regras"),
          fetch("/api/usuarios"),
          fetch("/api/historico"),
        ]);

      const [transportadorasData, regrasData, usuariosData, historicoData] =
        await Promise.all([
          transportadorasRes.json(),
          regrasRes.json(),
          usuariosRes.json(),
          historicoRes.json(),
        ]);

      return {
        transportadoras: (transportadorasData.transportadoras ??
          []) as Transportadora[],
        regras: (regrasData.regras ?? []) as RegraFrete[],
        usuarios: (usuariosData.usuarios ?? []) as Usuario[],
        historico: (historicoData.simulacoes ?? []) as SimulacaoItem[],
      };
    }

    const historicoRes = await fetch("/api/historico");
    const historicoData = await historicoRes.json();

    return {
      transportadoras: [] as Transportadora[],
      regras: [] as RegraFrete[],
      usuarios: [] as Usuario[],
      historico: (historicoData.simulacoes ?? []) as SimulacaoItem[],
    };
  }

  static async salvarTransportadora(payload: {
    nome: string;
    prazoBaseDias: number;
    ativa: boolean;
  }) {
    const res = await fetch("/api/transportadoras", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(data.error || "Erro ao salvar transportadora");
    }

    return data;
  }

  static async salvarRegra(payload: {
    transportadoraId: string;
    taxaFixa: number;
    valorPorKg: number;
    custoPorKm: number;
    percentualSeguro: number;
    limiteFreteGratis: number | null;
  }) {
    const res = await fetch("/api/regras", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(data.error || "Erro ao salvar regra");
    }

    return data;
  }

  static async salvarUsuario(payload: {
    nome: string;
    email: string;
    senha: string;
    papel: Papel;
  }) {
    const res = await fetch("/api/usuarios", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(data.error || "Erro ao criar usuário");
    }

    return data;
  }

  static async simularFrete(payload: {
    cepOrigem: string;
    cepDestino: string;
    peso: number;
    valorMercadoria: number;
  }) {
    const res = await fetch("/api/simulacao", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(data.error || "Erro na simulação");
    }

    return data;
  }
}

export default FrontController;
