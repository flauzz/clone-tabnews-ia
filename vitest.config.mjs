import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.js"],
    // Sobe o servidor de produção (`next start`) antes dos testes e o desliga no fim.
    globalSetup: ["tests/global-setup.js"],
    // A home espera a API do TabNews (timeout de 3s) antes de terminar o streaming.
    testTimeout: 15_000,
  },
});
