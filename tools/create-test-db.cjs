require("dotenv/config");
const fs = require("node:fs");
const { Client } = require("pg");

async function main() {
  const baseUrl = process.env.DATABASE_URL;
  if (!baseUrl) throw new Error("DATABASE_URL is required");

  const client = new Client({ connectionString: baseUrl });
  await client.connect();
  const result = await client.query(
    "SELECT 1 FROM pg_database WHERE datname = $1",
    ["cxoa_test"],
  );
  if (!result.rowCount) {
    await client.query('CREATE DATABASE "cxoa_test"');
  }
  await client.end();

  const testUrl = new URL(baseUrl);
  testUrl.pathname = "/cxoa_test";
  fs.writeFileSync(".env.test", `TEST_DATABASE_URL=${testUrl.toString()}\n`);
  console.log("Dedicated cxoa_test database is ready");
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
