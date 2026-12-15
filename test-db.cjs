require("dotenv/config");

const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");

async function main() {
  const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
  });

  const prisma = new PrismaClient({ adapter });

  try {
    const result = await prisma.$queryRaw`
      SELECT current_database() AS database_name,
             current_schema() AS schema_name
    `;

    const count = await prisma.planningCycle.count();

    console.log("Database connection successful!");
    console.log("Connected to:", result[0].database_name);
    console.log("Schema:", result[0].schema_name);
    console.log("Planning cycles:", count);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("Database test failed:", error.message);
  process.exitCode = 1;
});