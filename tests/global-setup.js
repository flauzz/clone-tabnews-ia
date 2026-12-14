import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { existsSync } from "node:fs";

const SERVER_READY_TIMEOUT_MS = 30_000;
const SERVER_STOP_TIMEOUT_MS = 5_000;

export default async function setup(project) {
  if (!existsSync(".next/BUILD_ID")) {
    throw new Error("Build não encontrado. Rode `npm test`, que faz o build.");
  }

  // `next start` roda em modo produção e não lê o `.env.development` sozinho.
  // Carregando aqui, o servidor herda as credenciais do banco local.
  process.loadEnvFile(".env.development");

  const port = await getFreePort();
  const baseUrl = `http://localhost:${port}`;

  // `detached` cria um grupo de processos próprio, para encerrar o
  // `next start` junto com qualquer processo filho que ele criar.
  const server = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "--port", String(port)],
    { detached: true, stdio: ["ignore", "inherit", "inherit"] },
  );

  try {
    await waitForServer(baseUrl, server);
  } catch (error) {
    await stopServer(server);
    throw error;
  }

  project.provide("baseUrl", baseUrl);

  return () => stopServer(server);
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const probe = createServer();
    probe.unref();
    probe.on("error", reject);
    probe.listen(0, () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });
}

async function waitForServer(baseUrl, server) {
  const deadline = Date.now() + SERVER_READY_TIMEOUT_MS;

  while (Date.now() < deadline) {
    if (server.exitCode !== null) {
      throw new Error(
        `O servidor encerrou antes de ficar pronto (código ${server.exitCode}).`,
      );
    }

    try {
      const response = await fetch(`${baseUrl}/`, { method: "HEAD" });
      await response.body?.cancel();
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }

  throw new Error(
    `O servidor não respondeu em ${SERVER_READY_TIMEOUT_MS / 1000}s.`,
  );
}

async function stopServer(server) {
  if (server.exitCode !== null || server.signalCode !== null) {
    return;
  }

  const exited = new Promise((resolve) => server.once("exit", resolve));

  killGroup(server, "SIGTERM");

  const timeout = new Promise((resolve) =>
    setTimeout(() => resolve("timeout"), SERVER_STOP_TIMEOUT_MS).unref(),
  );

  if ((await Promise.race([exited, timeout])) === "timeout") {
    killGroup(server, "SIGKILL");
    await exited;
  }
}

function killGroup(server, signal) {
  try {
    process.kill(-server.pid, signal);
  } catch {
    // O processo já terminou.
  }
}
