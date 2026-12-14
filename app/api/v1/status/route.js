import database from "infra/database.js";

export const dynamic = "force-dynamic";

export async function GET() {
  const updatedAt = new Date().toISOString();

  const versionResult = await database.query("SHOW server_version;");
  // Versão errada de propósito para testar o CI. NÃO FAZER MERGE.
  const version = versionResult.rows[0].server_version.replace("19", "18");

  const maxConnectionsResult = await database.query("SHOW max_connections;");
  const maxConnections = Number(maxConnectionsResult.rows[0].max_connections);

  const openedConnectionsResult = await database.query({
    text: "SELECT count(*)::int AS count FROM pg_stat_activity WHERE datname = $1;",
    values: [process.env.POSTGRES_DB],
  });
  const openedConnections = openedConnectionsResult.rows[0].count;

  return Response.json({
    updated_at: updatedAt,
    dependencies: {
      database: {
        version,
        max_connections: maxConnections,
        opened_connections: openedConnections,
      },
    },
  });
}
