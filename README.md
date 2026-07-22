This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## FreteBox
Sistema web desenvolvido com **Next.js**, **Prisma ORM** e **SQLite** para gerenciamento, cálculo e simulação de fretes de transportadoras, com controle de usuários administrativos e registro de histórico de simulações.

---

## Funcionalidades Principais

* **Autenticação de Usuários**: Sistema de login seguro para administradores (`ADMIN`) e operadores.
* **Gerenciamento de Transportadoras**: Cadastro, edição e listagem de parceiros logísticos.
* **Regras de Frete**: Configuração de tarifas base, peso, faixas de CEP e restrições por transportadora.
* **Simulação de Frete**: Interface interativa para calcular e comparar custos de envio instantaneamente.
* **Histórico de Simulações**: Registro detalhado das consultas e simulações realizadas no sistema.
* **Gestão de Usuários**: Controle de acessos e perfis administrativos.

---

## Como Executar o Projeto

### 1. Pré-requisitos
Certifique-se de ter instalado em sua máquina:
* **Node.js** (versão 18 ou superior recomendada)
* **npm** ou **yarn**

### 2. Instalação das Dependências
Clone o repositório e instale as dependências do projeto:
```bash
git clone <url-do-repositorio>
cd frete-box
npm install
```

### 3. Configuração do Banco de Dados
Gere o cliente do Prisma e configure o banco de dados SQLite:
```bash
npx prisma generate
npx prisma db push
```

### 4. Executando em Modo de Desenvolvimento
Para iniciar o servidor de desenvolvimento na porta padrão (`3000`):
```bash
npm run dev
```
Acesse `http://localhost:3000` no seu navegador.

### 5. Executando em Produção (Build e PM2)
Para compilar a aplicação otimizada para produção:
```bash
# Definir limite de memória se necessário (ex: em VPS com pouca RAM)
NODE_OPTIONS="--max-old-space-size=1024" npm run build

# Iniciar ou reiniciar o serviço usando PM2
pm2 start npm --name "frete-box" -- run start --update-env
pm2 save
```
