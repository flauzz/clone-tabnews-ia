import { describe, expect, inject, test } from "vitest";

const baseUrl = inject("baseUrl");

describe("GET /api/v1/status", () => {
  test("retorna 200 com a data atual e o estado do banco de dados", async () => {
    const response = await fetch(`${baseUrl}/api/v1/status`);
    const body = await response.json();

    expect(response.status).toBe(200);

    const parsedUpdatedAt = new Date(body.updated_at).toISOString();
    expect(body.updated_at).toBe(parsedUpdatedAt);
    expect(Math.abs(Date.now() - Date.parse(body.updated_at))).toBeLessThan(
      60_000,
    );

    // Valores reais do Postgres que sobe pelo `infra/compose.yaml`.
    expect(body.dependencies.database).toEqual({
      version: "19.0",
      max_connections: 100,
      // Só a conexão que está fazendo a própria consulta.
      opened_connections: 1,
    });
  });

  // Teste sem expect de propósito para testar o lint do CI. NÃO FAZER MERGE.
  test("responde com JSON", async () => {
    const response = await fetch(`${baseUrl}/api/v1/status`);
    await response.json();
  });
});
