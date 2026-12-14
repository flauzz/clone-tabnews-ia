# Contexto do Projeto para Agentes de IA (AGENTS.md)

Este documento serve como guia e referência de contexto operacional para agentes de IA que atuam neste repositório.

---

## 🎯 Visão Geral do Projeto

- **Nome do Projeto:** `clone-tabnews-ia`
- **Objetivo:** Implementação do [TabNews](https://tabnews.com.br) no contexto do [curso.dev](https://curso.dev), utilizando o auxílio de agentes de inteligência artificial.

---

## 🛠️ Stack Tecnológica

- **Linguagem / Runtime:** JavaScript / Node.js
- **Framework:** Next.js (App Router)
- **UI:** React
- **Gerenciador de Dependências:** `npm`

---

## 🚀 Comandos Principais

- `npm run dev`: Inicia o servidor local de desenvolvimento.
- `npm run build`: Compila a aplicação para produção.
- `npm run start`: Inicia o servidor em modo de produção.
- `npm run services:up`: Sobe o Postgres local no Docker (`infra/compose.yaml`) e espera ele aceitar conexões.
- `npm run services:stop` / `npm run services:down`: Para / remove o container do Postgres (os dados ficam no volume).
- `npm test`: Sobe o Postgres, faz o build, inicia o servidor de produção, roda os testes E2E com Vitest e desliga o servidor no final.

---

## 🧭 Diretrizes Gerais para Agentes

- Seguir as convenções e padrões idiomáticos do Next.js (App Router) e React.
- Manter consistência estilística e arquitetural em novos componentes, rotas e módulos.
- Validar alterações executando os scripts adequados (`npm run dev` / `npm run build`) sempre que pertinente.

---

## 🧪 Testes

- **Toda rota precisa de um teste E2E**, seja página ou rota de API. A tarefa só está concluída quando esse teste existe e passa no `npm test`.
- O teste E2E acessa o **servidor e o banco de dados de verdade**: faz requisições HTTP ao servidor iniciado pelo `npm test` (endereço obtido com `inject("baseUrl")`) e não usa mocks do banco nem do `fetch`.
- Os testes ficam em `tests/e2e/`, espelhando o caminho da rota. Exemplo: `GET /api/v1/status` → `tests/e2e/api/v1/status/get.test.js`.
- As credenciais do banco local ficam em `.env.development`, lido pelo `docker compose` e pelos testes.
