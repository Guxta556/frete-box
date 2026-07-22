"use client";
import { useState, type FormEvent } from "react";
import FrontController from "@/controller/controller";

type Papel = "ADMIN" | "OPERADOR";

type Usuario = {
  id: string;
  nome: string;
  email: string;
  papel: Papel;
};

type LoginPageProps = {
  onLogin: (usuario: Usuario) => void;
  onError?: (message: string) => void;
  onSuccess?: (message: string) => void;
};

export default function LoginPage({
  onLogin,
  onError,
  onSuccess,
}: LoginPageProps) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);

    try {
      const usuario = await FrontController.login(email, senha);
      onLogin(usuario);
      onSuccess?.("Login realizado com sucesso");
    } catch (error) {
      onError?.(error instanceof Error ? error.message : "Falha no login");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="rounded-2xl border border-gray-300 p-6">
      <h2 className="text-xl text-red-800 font-semibold">Acesso ao sistema</h2>
      <form onSubmit={handleSubmit} className="mt-4 grid gap-4 md:grid-cols-1">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <label className="mb-2 block text-sm font-medium text-red-900">
                E-mail
            </label>
            <input
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-black placeholder-slate-400 focus:border-red-500 focus:ring-red-500"
                placeholder="email@exemplo.com"
                required
            />
            <label className="mb-2 mt-3 block text-sm font-medium text-red-900">
                Senha
            </label>
            <input
                type="password"
                value={senha}
                placeholder="**********"
                onChange={(event) => setSenha(event.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-black focus:border-red-500 focus:ring-red-500"
                required
            />
            <button
                type="submit"
                disabled={isSubmitting}
                className="mt-4 w-full rounded-md bg-red-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
                {isSubmitting ? "Entrando..." : "Entrar"}
            </button>
        </div>
      </form>
    </section>
  );
}
