import { describe, expect, inject, test } from "vitest";

const baseUrl = inject("baseUrl");

describe("GET /", () => {
  test("retorna 200 e mostra a página Em Construção", async () => {
    const response = await fetch(`${baseUrl}/`);
    const html = await response.text();

    expect(response.status).toBe(200);
    expect(html).toContain("Em Construção");
  });
});

describe("GET em uma rota inexistente", () => {
  test("retorna 404", async () => {
    const response = await fetch(`${baseUrl}/rota-que-nao-existe`);
    await response.body?.cancel();

    expect(response.status).toBe(404);
  });
});
