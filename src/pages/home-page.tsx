"use client";

import { useCallback, useEffect, useState } from "react";
import { normalizarCep } from "@/lib/frete";
import LoginPage from "@/pages/login-page";
import FrontController, {
  type Papel,
  type RegraFrete,
  type SimulacaoItem,
  type Transportadora,
  type Usuario,
} from "@/controller/controller";

const emptyTransportadora = { id: "", nome: "", prazoBaseDias: null as number | null, ativa: true };

const formatarMoeda = (value: number | string | null | undefined) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(Number(value ?? 0));

const formatarNumero = (value: number | string | null | undefined, casas = 2) =>
  new Intl.NumberFormat("pt-BR", { maximumFractionDigits: casas }).format(Number(value ?? 0));

const formatarPercentual = (value: number | string | null | undefined) =>
  `${formatarNumero(Number(value ?? 0) * 100, 2)}%`;

export default function HomePage() {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [transportadoras, setTransportadoras] = useState<Transportadora[]>([]);
  const [regras, setRegras] = useState<RegraFrete[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [historico, setHistorico] = useState<SimulacaoItem[]>([]);
  const [formTransportadora, setFormTransportadora] =
    useState(emptyTransportadora);
  const [formRegra, setFormRegra] = useState({
    transportadoraId: "",
    taxaFixa: "",
    valorPorKg: "",
    custoPorKm: "",
    percentualSeguro: "",
    limiteFreteGratis: "",
  });
  const [formUsuario, setFormUsuario] = useState({
    nome: "",
    email: "",
    senha: "",
    papel: "OPERADOR" as Papel,
  });
  const [simulacao, setSimulacao] = useState({
    cepOrigem: "",
    cepDestino: "",
    peso: "",
    valorMercadoria: "",
  });
  const [resultados, setResultados] = useState<
    Array<{
      transportadora: Transportadora;
      valorFrete: number;
      prazoDias: number;
    }>
  >([]);
  const [distanciaKm, setDistanciaKm] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [carregandoSimulacao, setCarregandoSimulacao] = useState(false);

  const carregarDados = useCallback(async () => {
    try {
      const dados = await FrontController.carregarDados(usuario);
      setTransportadoras(dados.transportadoras);
      setRegras(dados.regras);
      setUsuarios(dados.usuarios);
      setHistorico(dados.historico);
    } catch {
      setError("Não foi possível carregar os dados inicializados.");
    }
  }, [usuario]);

  useEffect(() => {
    if (!usuario) return;

    const carregar = async () => {
      await carregarDados();
    };

    void carregar();
  }, [carregarDados, usuario]);

  async function handleLogin(usuarioLogado: Usuario) {
    setError(null);
    setSuccess(null);
    setUsuario(usuarioLogado);
  }

  async function logout() {
    setError(null);
    setSuccess(null);

    try {
      await FrontController.logout();
    } catch {
      setError("Não foi possível encerrar a sessão");
    } finally {
      setUsuario(null);
    }
  }

  async function salvarTransportadora(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    try {
      await FrontController.salvarTransportadora({
        nome: formTransportadora.nome,
        prazoBaseDias: formTransportadora.prazoBaseDias ? Number(formTransportadora.prazoBaseDias) : 1,
        ativa: formTransportadora.ativa,
      });
      setSuccess("Transportadora cadastrada com sucesso");
      setFormTransportadora(emptyTransportadora);
      await carregarDados();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro ao salvar transportadora",
      );
    }
  }

  async function salvarRegra(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    try {
      await FrontController.salvarRegra({
        transportadoraId: formRegra.transportadoraId,
        taxaFixa: Number(formRegra.taxaFixa),
        valorPorKg: Number(formRegra.valorPorKg),
        custoPorKm: Number(formRegra.custoPorKm),
        percentualSeguro: Number(formRegra.percentualSeguro),
        limiteFreteGratis: formRegra.limiteFreteGratis
          ? Number(formRegra.limiteFreteGratis)
          : null,
      });
      setSuccess("Regra cadastrada com sucesso");
      setFormRegra({
        transportadoraId: "",
        taxaFixa: "",
        valorPorKg: "",
        custoPorKm: "",
        percentualSeguro: "",
        limiteFreteGratis: "",
      });
      await carregarDados();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar regra");
    }
  }

  async function salvarUsuario(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    try {
      await FrontController.salvarUsuario({ ...formUsuario });
      setSuccess("Usuário criado com sucesso");
      setFormUsuario({ nome: "", email: "", senha: "", papel: "OPERADOR" });
      await carregarDados();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao criar usuário");
    }
  }

  async function simularFrete(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setCarregandoSimulacao(true);

    try {
      const cepOrigem = normalizarCep(simulacao.cepOrigem);
      const cepDestino = normalizarCep(simulacao.cepDestino);
      const peso = Number(simulacao.peso);
      const valorMercadoria = Number(simulacao.valorMercadoria);
      const data = await FrontController.simularFrete({
        cepOrigem,
        cepDestino,
        peso,
        valorMercadoria,
      });
      setResultados(data.resultados || []);
      setDistanciaKm(data.distanciaKm ?? null);
      setSuccess("Simulação concluída");
      await carregarDados();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro na simulação");
    } finally {
      setCarregandoSimulacao(false);
    }
  }

  return (
    <div className="min-h-screen bg-stone-100 p-6 text-stone-800 antialiased">
      {/* Modal de Alerta (Erro ou Sucesso) */}
      {(error || success) && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 p-4 backdrop-blur-xs transition-opacity"
          onClick={() => {
            setError(null);
            setSuccess(null);
          }}
        >
          <div 
            className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl transition-all ${
              error 
                ? "border-red-200 bg-red-900 text-red-50" 
                : "border-emerald-200 bg-emerald-900 text-emerald-50"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-base font-semibold tracking-wide">
                  {error ? "Atenção" : "Sucesso"}
                </h3>
                <p className="mt-1 text-sm opacity-90">
                  {error || success}
                </p>
              </div>
              <button
                onClick={() => {
                  setError(null);
                  setSuccess(null);
                }}
                className="rounded-lg p-1.5 text-current transition hover:bg-black/10"
              >
                ✕
              </button>
            </div>
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => {
                  setError(null);
                  setSuccess(null);
                }}
                className={`rounded-lg px-4 py-2 text-sm font-medium text-white shadow-xs transition ${
                  error ? "bg-red-700 hover:bg-red-800" : "bg-emerald-700 hover:bg-emerald-800"
                }`}
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <header className="flex items-center justify-between rounded-2xl border border-stone-200/80 bg-white p-6 shadow-xs">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-red-700">FreteBox</h1>
            <p className="text-sm text-stone-500">
              Gestão inteligente de transportadoras e simulação de fretes.
            </p>
          </div>
          {usuario ? (
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-red-50 px-3.5 py-1 text-xs font-semibold tracking-wide text-red-700 border border-red-200/60">
                {usuario.nome} · {usuario.papel}
              </span>
              <button 
                onClick={logout} 
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-stone-600 transition hover:bg-stone-100 hover:text-red-700"
              >
                Sair
              </button>
            </div>
          ) : (
            <div className="text-sm font-medium text-stone-500">
              Faça login para acessar o painel
            </div>
          )}
        </header>

        {!usuario ? (
          <LoginPage
            onLogin={handleLogin}
            onError={(message) => setError(message)}
            onSuccess={(message) => setSuccess(message)}
          />
        ) : null}

        {usuario?.papel === "ADMIN" ? (
          <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <section className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-xs">
              <h2 className="text-lg font-semibold text-stone-900">
                Cadastro de transportadoras
              </h2>
              <form
                onSubmit={salvarTransportadora}
                className="mt-4 grid gap-4 md:grid-cols-2"
              >
                <input
                  className="w-full rounded-xl border border-stone-300 bg-stone-50/50 px-3.5 py-2.5 text-sm text-stone-800 placeholder-stone-400 transition focus:border-red-700 focus:bg-white focus:outline-hidden"
                  placeholder="Nome da transportadora"
                  value={formTransportadora.nome}
                  onChange={(e) =>
                    setFormTransportadora({
                      ...formTransportadora,
                      nome: e.target.value,
                    })
                  }
                  required
                />
                <input
                  className="w-full rounded-xl border border-stone-300 bg-stone-50/50 px-3.5 py-2.5 text-sm text-stone-800 placeholder-stone-400 transition focus:border-red-700 focus:bg-white focus:outline-hidden"
                  type="text"
                  placeholder="Prazo base (dias)"
                  value={formTransportadora.prazoBaseDias ?? ""}
                  onChange={(e) =>
                    setFormTransportadora({
                      ...formTransportadora,
                      prazoBaseDias: e.target.value ? Number(e.target.value) : 1,
                    })
                  }
                  required
                />
                <label className="flex items-center gap-2.5 text-sm font-medium text-stone-600 md:col-span-2 select-none cursor-pointer">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-stone-300 text-red-700 focus:ring-red-700"
                    checked={formTransportadora.ativa}
                    onChange={(e) =>
                      setFormTransportadora({
                        ...formTransportadora,
                        ativa: e.target.checked,
                      })
                    }
                  />
                  Transportadora ativa no sistema
                </label>
                <button className="rounded-xl bg-red-700 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-red-800 md:col-span-2">
                  Salvar transportadora
                </button>
              </form>
              <div className="mt-6 space-y-2.5">
                {transportadoras.map((transportadora) => (
                  <div
                    key={transportadora.id}
                    className="flex items-center justify-between rounded-xl border border-stone-200/60 bg-stone-50/50 p-3.5 transition hover:bg-stone-50"
                  >
                    <div>
                      <strong className="text-sm font-semibold text-stone-800">{transportadora.nome}</strong>
                      <p className="text-xs text-stone-500 mt-0.5">
                        Prazo base: {transportadora.prazoBaseDias ?? 1} dia(s)
                      </p>
                    </div>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      transportadora.ativa ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60" : "bg-stone-200 text-stone-600"
                    }`}>
                      {transportadora.ativa ? "Ativa" : "Inativa"}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-xs">
              <h2 className="text-lg font-semibold text-stone-900">Cadastro de regras</h2>
              <form onSubmit={salvarRegra} className="mt-4 grid gap-3.5">
                <select
                  className="w-full rounded-xl border border-stone-300 bg-stone-50/50 px-3.5 py-3 text-sm text-stone-800 transition focus:border-red-700 focus:bg-white focus:outline-hidden"
                  value={formRegra.transportadoraId}
                  onChange={(e) =>
                    setFormRegra({
                      ...formRegra,
                      transportadoraId: e.target.value,
                    })
                  }
                  required
                >
                  <option value="">Selecione a transportadora</option>
                  {transportadoras.map((transportadora) => (
                    <option key={transportadora.id} value={transportadora.id}>
                      {transportadora.nome}
                    </option>
                  ))}
                </select>
                <input
                  className="w-full rounded-xl border border-stone-300 bg-stone-50/50 px-3.5 py-2.5 text-sm text-stone-800 placeholder-stone-400 transition focus:border-red-700 focus:bg-white focus:outline-hidden"
                  type="number"
                  step="0.01"
                  placeholder="Taxa fixa (ex: 15.00)"
                  value={formRegra.taxaFixa}
                  onChange={(e) =>
                    setFormRegra({ ...formRegra, taxaFixa: e.target.value })
                  }
                  required
                />
                <input
                  className="w-full rounded-xl border border-stone-300 bg-stone-50/50 px-3.5 py-2.5 text-sm text-stone-800 placeholder-stone-400 transition focus:border-red-700 focus:bg-white focus:outline-hidden"
                  type="number"
                  step="0.01"
                  placeholder="Valor por kg (ex: 5.50)"
                  value={formRegra.valorPorKg}
                  onChange={(e) =>
                    setFormRegra({ ...formRegra, valorPorKg: e.target.value })
                  }
                  required
                />
                <input
                  className="w-full rounded-xl border border-stone-300 bg-stone-50/50 px-3.5 py-2.5 text-sm text-stone-800 placeholder-stone-400 transition focus:border-red-700 focus:bg-white focus:outline-hidden"
                  type="number"
                  step="0.01"
                  placeholder="Custo por km (ex: 0.50)"
                  value={formRegra.custoPorKm}
                  onChange={(e) =>
                    setFormRegra({ ...formRegra, custoPorKm: e.target.value })
                  }
                  required
                />
                <input
                  className="w-full rounded-xl border border-stone-300 bg-stone-50/50 px-3.5 py-2.5 text-sm text-stone-800 placeholder-stone-400 transition focus:border-red-700 focus:bg-white focus:outline-hidden"
                  type="number"
                  step="0.01"
                  placeholder="Percentual de seguro (ex: 0.02 = 2%)"
                  value={formRegra.percentualSeguro}
                  onChange={(e) =>
                    setFormRegra({
                      ...formRegra,
                      percentualSeguro: e.target.value,
                    })
                  }
                  required
                />
                <input
                  className="w-full rounded-xl border border-stone-300 bg-stone-50/50 px-3.5 py-2.5 text-sm text-stone-800 placeholder-stone-400 transition focus:border-red-700 focus:bg-white focus:outline-hidden"
                  type="number"
                  step="0.01"
                  placeholder="Limite frete grátis (opcional)"
                  value={formRegra.limiteFreteGratis}
                  onChange={(e) =>
                    setFormRegra({
                      ...formRegra,
                      limiteFreteGratis: e.target.value,
                    })
                  }
                />
                <button className="rounded-xl bg-red-700 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-red-800">
                  Salvar regra
                </button>
              </form>
              <div className="mt-6 space-y-2.5">
                {regras.map((regra) => {
                  const transportadora = transportadoras.find(
                    (item) => item.id === regra.transportadoraId,
                  );
                  return (
                    <div
                      key={regra.id}
                      className="rounded-xl border border-stone-200/60 bg-stone-50/50 p-3.5 text-sm text-stone-700"
                    >
                      <p className="font-semibold text-stone-800">
                        {transportadora?.nome ?? "Transportadora"}
                      </p>
                      <p className="text-xs text-stone-500 mt-1">
                        Taxa fixa: {formatarMoeda(regra.taxaFixa)} · Por kg: {formatarMoeda(regra.valorPorKg)} · Seguro: {formatarPercentual(regra.percentualSeguro)}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        ) : null}

        {usuario?.papel === "ADMIN" ? (
          <section className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-xs">
            <h2 className="text-lg font-semibold text-stone-900">Gestão de usuários</h2>
            <form onSubmit={salvarUsuario} className="mt-4 grid gap-4">
              <div className="grid gap-3.5 md:grid-cols-2">
                <input
                  className="w-full rounded-xl border border-stone-300 bg-stone-50/50 px-3.5 py-2.5 text-sm text-stone-800 placeholder-stone-400 transition focus:border-red-700 focus:bg-white focus:outline-hidden"
                  placeholder="Nome completo"
                  value={formUsuario.nome}
                  onChange={(e) =>
                    setFormUsuario({ ...formUsuario, nome: e.target.value })
                  }
                  required
                />
                <input
                  className="w-full rounded-xl border border-stone-300 bg-stone-50/50 px-3.5 py-2.5 text-sm text-stone-800 placeholder-stone-400 transition focus:border-red-700 focus:bg-white focus:outline-hidden"
                  type="email"
                  placeholder="E-mail de acesso"
                  value={formUsuario.email}
                  onChange={(e) =>
                    setFormUsuario({ ...formUsuario, email: e.target.value })
                  }
                  required
                />
                <input
                  className="w-full rounded-xl border border-stone-300 bg-stone-50/50 px-3.5 py-2.5 text-sm text-stone-800 placeholder-stone-400 transition focus:border-red-700 focus:bg-white focus:outline-hidden"
                  type="password"
                  placeholder="Senha"
                  value={formUsuario.senha}
                  onChange={(e) =>
                    setFormUsuario({ ...formUsuario, senha: e.target.value })
                  }
                  required
                />
                <select
                  className="w-full rounded-xl border border-stone-300 bg-stone-50/50 px-3.5 py-2.5 text-sm text-stone-800 transition focus:border-red-700 focus:bg-white focus:outline-hidden"
                  value={formUsuario.papel}
                  onChange={(e) =>
                    setFormUsuario({
                      ...formUsuario,
                      papel: e.target.value as Papel,
                    })
                  }
                >
                  <option value="ADMIN">ADMIN</option>
                  <option value="OPERADOR">OPERADOR</option>
                </select>
              </div>
              <button className="rounded-xl bg-red-700 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-red-800 w-fit">
                Criar usuário
              </button>
            </form>
            <div className="mt-6 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {usuarios.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-stone-200/60 bg-stone-50/50 p-3.5"
                >
                  <p className="font-semibold text-stone-800 text-sm">{item.nome}</p>
                  <p className="text-xs text-stone-500 mt-0.5">
                    {item.email} · <span className="font-medium text-stone-700">{item.papel}</span>
                  </p>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {usuario?.papel === "OPERADOR" || usuario?.papel === "ADMIN" ? (
          <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
            <section className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-xs">
              <h2 className="text-lg font-semibold text-stone-900">Simulação de frete</h2>
              <form onSubmit={simularFrete} className="mt-4 grid gap-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <input
                    className="w-full rounded-xl border border-stone-300 bg-stone-50/50 px-3.5 py-2.5 text-sm text-stone-800 placeholder-stone-400 transition focus:border-red-700 focus:bg-white focus:outline-hidden"
                    placeholder="CEP de origem (00000-000)"
                    value={simulacao.cepOrigem}
                    onChange={(e) =>
                      setSimulacao({ ...simulacao, cepOrigem: e.target.value })
                    }
                    required
                  />
                  <input
                    className="w-full rounded-xl border border-stone-300 bg-stone-50/50 px-3.5 py-2.5 text-sm text-stone-800 placeholder-stone-400 transition focus:border-red-700 focus:bg-white focus:outline-hidden"
                    placeholder="CEP de destino (00000-000)"
                    value={simulacao.cepDestino}
                    onChange={(e) =>
                      setSimulacao({ ...simulacao, cepDestino: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <input
                    className="w-full rounded-xl border border-stone-300 bg-stone-50/50 px-3.5 py-2.5 text-sm text-stone-800 placeholder-stone-400 transition focus:border-red-700 focus:bg-white focus:outline-hidden"
                    type="number"
                    step="0.01"
                    placeholder="Peso (kg)"
                    value={simulacao.peso}
                    onChange={(e) =>
                      setSimulacao({ ...simulacao, peso: e.target.value })
                    }
                    required
                  />
                  <input
                    className="w-full rounded-xl border border-stone-300 bg-stone-50/50 px-3.5 py-2.5 text-sm text-stone-800 placeholder-stone-400 transition focus:border-red-700 focus:bg-white focus:outline-hidden"
                    type="number"
                    step="0.01"
                    placeholder="Valor da mercadoria"
                    value={simulacao.valorMercadoria}
                    onChange={(e) =>
                      setSimulacao({
                        ...simulacao,
                        valorMercadoria: e.target.value,
                      })
                    }
                    required
                  />
                </div>
                <button 
                  disabled={carregandoSimulacao}
                  className="flex items-center justify-center gap-2 rounded-xl bg-red-700 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-red-800 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {carregandoSimulacao ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Aguardando...
                    </>
                  ) : (
                    "Calcular frete"
                  )}
                </button>
              </form>
              <div className="mt-6 space-y-3">
                {distanciaKm != null ? (
                  <div className="rounded-xl border border-stone-200/60 bg-stone-50/50 p-3.5 text-sm text-stone-600">
                    Distância estimada: <span className="font-semibold text-stone-800">{formatarNumero(distanciaKm)} km</span>
                  </div>
                ) : null}
                {carregandoSimulacao ? (
                  <div className="flex flex-col items-center justify-center rounded-xl border border-stone-200/60 bg-stone-50/50 p-8 text-center">
                    <span className="h-6 w-6 animate-spin rounded-full border-2 border-red-700 border-t-transparent" />
                    <p className="mt-3 text-sm font-medium text-stone-600">Calculando opções de frete e distâncias...</p>
                    <p className="text-xs text-stone-400 mt-1">Por favor, aguarde alguns instantes.</p>
                  </div>
                ) : resultados.length > 0 ? (
                  resultados.map((resultado) => (
                    <div
                      key={resultado.transportadora.id}
                      className="rounded-xl border border-stone-200/60 bg-stone-50/50 p-4 transition hover:bg-stone-50"
                    >
                      <div className="flex items-center justify-between">
                        <strong className="text-sm font-semibold text-stone-800">{resultado.transportadora.nome}</strong>
                        <span className="font-bold text-red-700 text-base">
                          {formatarMoeda(resultado.valorFrete)}
                        </span>
                      </div>
                      <p className="text-xs text-stone-500 mt-1">
                        Prazo estimado: <span className="font-medium text-stone-700">{resultado.prazoDias} dia(s)</span>
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-stone-400 italic">
                    Ainda não há resultados. Faça uma simulação para visualizar o ranking por menor valor.
                  </p>
                )}
              </div>
            </section>

            <section className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-xs">
              <h2 className="text-lg font-semibold text-stone-900">Histórico de simulações</h2>
              <div className="mt-4 space-y-3 overflow-auto max-h-[420px] pr-1">
                {historico.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-stone-200/60 bg-stone-50/50 p-4"
                  >
                    <div className="flex items-center justify-between text-xs font-medium text-stone-500">
                      <span>Destino: <strong className="text-stone-700">{item.cepDestino}</strong></span>
                      <span>{new Date(item.createdAt).toLocaleString("pt-BR")}</span>
                    </div>
                    <p className="mt-1.5 text-xs text-stone-500">
                      Peso: <span className="text-stone-700">{formatarNumero(item.peso)} kg</span> · Valor: <span className="text-stone-700">{formatarMoeda(item.valorMercadoria)}</span>
                    </p>
                    <div className="mt-3 space-y-1.5 border-t border-stone-200/60 pt-2.5">
                      {item.resultados.map((resultado) => (
                        <div
                          key={resultado.id}
                          className="flex items-center justify-between text-xs"
                        >
                          <span className="text-stone-600 font-medium">{resultado.transportadora.nome}</span>
                          <span className="font-semibold text-red-700">
                            {formatarMoeda(resultado.valorFrete)} · {resultado.prazoDias}d
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        ) : null}
      </div>
    </div>
  );
}