-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "senhaHash" TEXT NOT NULL,
    "papel" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Transportadora" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nome" TEXT NOT NULL,
    "prazoBaseDias" INTEGER NOT NULL,
    "ativa" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "RegraFrete" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "transportadoraId" TEXT NOT NULL,
    "taxaFixa" REAL NOT NULL,
    "valorPorKg" REAL NOT NULL,
    "custoPorKm" REAL NOT NULL,
    "percentualSeguro" REAL NOT NULL,
    "limiteFreteGratis" REAL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "RegraFrete_transportadoraId_fkey" FOREIGN KEY ("transportadoraId") REFERENCES "Transportadora" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Simulacao" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "usuarioId" TEXT NOT NULL,
    "cepDestino" TEXT NOT NULL,
    "peso" REAL NOT NULL,
    "valorMercadoria" REAL NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Simulacao_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ResultadoSimulacao" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "simulacaoId" TEXT NOT NULL,
    "transportadoraId" TEXT NOT NULL,
    "valorFrete" REAL NOT NULL,
    "prazoDias" INTEGER NOT NULL,
    CONSTRAINT "ResultadoSimulacao_simulacaoId_fkey" FOREIGN KEY ("simulacaoId") REFERENCES "Simulacao" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ResultadoSimulacao_transportadoraId_fkey" FOREIGN KEY ("transportadoraId") REFERENCES "Transportadora" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Transportadora_nome_key" ON "Transportadora"("nome");

-- CreateIndex
CREATE UNIQUE INDEX "RegraFrete_transportadoraId_key" ON "RegraFrete"("transportadoraId");

-- CreateIndex
CREATE INDEX "Simulacao_usuarioId_idx" ON "Simulacao"("usuarioId");

-- CreateIndex
CREATE INDEX "ResultadoSimulacao_simulacaoId_idx" ON "ResultadoSimulacao"("simulacaoId");

-- CreateIndex
CREATE INDEX "ResultadoSimulacao_transportadoraId_idx" ON "ResultadoSimulacao"("transportadoraId");
