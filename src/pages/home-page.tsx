"use client";

import { useCallback, useEffect, useState } from "react";
import { distanciaKmPorCep, normalizarCep } from "@/lib/frete";
import LoginPage from "@/pages/login-page";
import FrontController, {
  type Papel,
  type RegraFrete,
  type SimulacaoItem,
  type Transportadora,
  type Usuario,
} from "@/controller/controller";

const emptyTransportadora = { id: "", nome: "", prazoBaseDias: null as number | null, ativa: true };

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
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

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

    try {
      const cepOrigem = normalizarCep(simulacao.cepOrigem);
      const cepDestino = normalizarCep(simulacao.cepDestino);
      const peso = Number(simulacao.peso);
      const valorMercadoria = Number(simulacao.valorMercadoria);
      void distanciaKmPorCep(`${cepOrigem}-${cepDestino}`);
      const data = await FrontController.simularFrete({
        cepOrigem,
        cepDestino,
        peso,
        valorMercadoria,
      });
      setResultados(data.resultados || []);
      setSuccess("Simulação concluída");
      await carregarDados();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro na simulação");
    }
  }

  return (
    <div className="min-h-screen bg-taupe-50 p-6 text-slate-100">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <header className="flex items-center justify-between rounded-2xl text-red-800">
          <div>
            <h1 className="text-2xl font-semibold">FreteBox</h1>
            <p className="text-sm text-gray-600">
              Gestão de transportadoras e simulação de fretes.
            </p>
          </div>
          {usuario ? (
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-red-800 text-white px-3 py-1 text-sm">
                {usuario.nome} · {usuario.papel}
              </span>
              <button onClick={logout} className="text-red">
                Sair
              </button>
            </div>
          ) : (
            <div className="text-sm text-gray-600">
              Faça login para acessar o painel
            </div>
          )}
        </header>

        {error ? (
          <div className="rounded-xl border border-red-400/40 bg-red-500/10 p-3 text-sm text-red-300">
            {error}
          </div>
        ) : null}
        {success ? (
          <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/10 p-3 text-sm text-emerald-300">
            {success}
          </div>
        ) : null}

        {!usuario ? (
          <LoginPage
            onLogin={handleLogin}
            onError={(message) => setError(message)}
            onSuccess={(message) => setSuccess(message)}
          />
        ) : null}

        {usuario?.papel === "ADMIN" ? (
          <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <section className="rounded-2xl border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-red-700">
                Cadastro de transportadoras
              </h2>
              <form
                onSubmit={salvarTransportadora}
                className="mt-4 grid gap-3 md:grid-cols-2 text-black"
              >
                <input
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-black"
                  placeholder="Nome"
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
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-black"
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
                <label className="flex items-center gap-2 text-sm text-slate-400">
                  <input
                    type="checkbox"
                    checked={formTransportadora.ativa}
                    onChange={(e) =>
                      setFormTransportadora({
                        ...formTransportadora,
                        ativa: e.target.checked,
                      })
                    }
                  />
                  Ativa
                </label>
                <button className="bg-red-700 rounded-lg text-white p-1">
                  Salvar transportadora
                </button>
              </form>
              <div className="mt-6 space-y-2">
                {transportadoras.map((transportadora) => (
                  <div
                    key={transportadora.id}
                    className="rounded-xl border border-gray-300 p-3 text-gray-700"
                  >
                    <div className="flex items-center justify-between">
                      <strong>{transportadora.nome}</strong>
                      <span className="text-sm text-slate-400">
                        {transportadora.ativa ? "Ativa" : "Inativa"}
                      </span>
                    </div>
                    <p className="text-sm text-slate-400">
                      Prazo base: {transportadora.prazoBaseDias} dias
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-gray-200 text-black p-6">
              <h2 className="text-xl font-semibold text-red-700">Cadastro de regras</h2>
              <form onSubmit={salvarRegra} className="mt-4 grid gap-3">
                <select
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
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-black"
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
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-black"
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
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-black"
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
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-black"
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
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-black"
                  type="number"
                  step="0.01"
                  placeholder="Limite frete grátis (valor mínimo de compra, deixe vazio para desabilitar)"
                  value={formRegra.limiteFreteGratis}
                  onChange={(e) =>
                    setFormRegra({
                      ...formRegra,
                      limiteFreteGratis: e.target.value,
                    })
                  }
                />
                <button className="bg-red-700 rounded-lg text-white p-1">Salvar regra</button>
              </form>
              <div className="mt-6 space-y-2">
                {regras.map((regra) => {
                  const transportadora = transportadoras.find(
                    (item) => item.id === regra.transportadoraId,
                  );
                  return (
                    <div
                      key={regra.id}
                      className="rounded-xl border border-gray-300 p-3 text-sm"
                    >
                      <p className="font-semibold">
                        {transportadora?.nome ?? "Transportadora"}
                      </p>
                      <p className="text-slate-400">
                        Taxa fixa: R$ {regra.taxaFixa} · Por kg: R${" "}
                        {regra.valorPorKg} · Seguro:{" "}
                        {regra.percentualSeguro * 100}%
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        ) : null}

        {usuario?.papel === "ADMIN" ? (
          <section className="rounded-2xl border border-gray-200 p-6 text-black">
            <h2 className="text-xl font-semibold text-red-700">Gestão de usuários</h2>
            <form
              onSubmit={salvarUsuario}
              className="mt-4 grid gap-3"
            >
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <input
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-black"
                  placeholder="Nome"
                  value={formUsuario.nome}
                  onChange={(e) =>
                    setFormUsuario({ ...formUsuario, nome: e.target.value })
                  }
                  required
                />
                <input
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-black"
                  placeholder="E-mail"
                  value={formUsuario.email}
                  onChange={(e) =>
                    setFormUsuario({ ...formUsuario, email: e.target.value })
                  }
                  required
                />
                <input
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-black"
                  type="password"
                  placeholder="Senha"
                  value={formUsuario.senha}
                  onChange={(e) =>
                    setFormUsuario({ ...formUsuario, senha: e.target.value })
                  }
                  required
                />
                <select
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-black"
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
              <button className="bg-red-700 rounded-lg text-white p-1">Criar usuário</button>
            </form>
            <div className="mt-6 grid gap-2">
              {usuarios.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-gray-300 p-3"
                >
                  <p className="font-semibold">{item.nome}</p>
                  <p className="text-sm text-slate-400">
                    {item.email} · {item.papel}
                  </p>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {usuario?.papel === "OPERADOR" || usuario?.papel === "ADMIN" ? (
          <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
            <section className="rounded-2xl border border-gray-200 p-6 text-black">
              <h2 className="text-xl font-semibold">Simulação de frete</h2>
              <form onSubmit={simularFrete} className="mt-4 grid gap-3">
                <input
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-black"
                  placeholder="CEP de destino (00000-000)"
                  value={simulacao.cepDestino}
                  onChange={(e) =>
                    setSimulacao({ ...simulacao, cepDestino: e.target.value })
                  }
                  required
                />
                <input
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-black"
                  type="number"
                  step="0.01"
                  placeholder="Peso"
                  value={simulacao.peso}
                  onChange={(e) =>
                    setSimulacao({ ...simulacao, peso: e.target.value })
                  }
                  required
                />
                <input
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-black"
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
                <button className="bg-red-700 rounded-lg text-white p-1">Calcular</button>
              </form>
              <div className="mt-6 space-y-2">
                {resultados.length > 0 ? (
                  resultados.map((resultado) => (
                    <div
                      key={resultado.transportadora.id}
                      className="rounded-xl border border-gray-300 p-3"
                    >
                      <div className="flex items-center justify-between">
                        <strong>{resultado.transportadora.nome}</strong>
                        <span className="text-red-950">
                          R$ {resultado.valorFrete.toFixed(2)}
                        </span>
                      </div>
                      <p className="text-sm text-slate-400">
                        Prazo estimado: {resultado.prazoDias} dias
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Valor calculado com base na regra.
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm">
                    Ainda não há resultados. Faça uma simulação para visualizar
                    o ranking por menor valor.
                  </p>
                )}
              </div>
            </section>

            <section className="rounded-2xl border border-gray-200 p-6 text-black">
              <h2 className="text-xl font-semibold">Histórico</h2>
              <div className="mt-4 space-y-2">
                {historico.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-gray-300 p-3"
                  >
                    <div className="flex items-center justify-between text-sm">
                      <strong>{item.cepDestino}</strong>
                      <span className="text-slate-400">
                        {new Date(item.createdAt).toLocaleString("pt-BR")}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-400">
                      Peso: {item.peso} · Valor: R$ {item.valorMercadoria}
                    </p>
                    <div className="mt-2 space-y-1">
                      {item.resultados.map((resultado) => (
                        <div
                          key={resultado.id}
                          className="flex items-center justify-between text-sm"
                        >
                          <span>{resultado.transportadora.nome}</span>
                          <span className="text-red-950">
                            R$ {resultado.valorFrete.toFixed(2)} ·{" "}
                            {resultado.prazoDias} dias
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
