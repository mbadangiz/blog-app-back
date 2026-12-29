import { join } from "node:path";
import { DataSource } from "typeorm";
import { seedDatabase } from "../seed/seed.service.js";

async function seed(): Promise<void> {
  const url = process.env.DATA_BASE_CONNECTION_STRING;
  if (!url) {
    throw new Error("DATA_BASE_CONNECTION_STRING is not set");
  }

  const dbSsl = process.env.DB_SSL;
  const isLocal =
    url.includes("localhost") ||
    url.includes("127.0.0.1") ||
    url.includes("sslmode=disable");
  const useSsl = dbSsl !== undefined ? dbSsl === "true" : !isLocal;

  const dataSource = new DataSource({
    type: "postgres",
    url,
    ssl: useSsl ? { rejectUnauthorized: false } : false,
    entities: [join(import.meta.dirname, "entities", "*.entity{.ts,.js}")],
    synchronize: false,
  });

  await dataSource.initialize();

  try {
    const result = await seedDatabase(dataSource);
    console.log("Database seeded successfully:", result);
  } finally {
    await dataSource.destroy();
  }
}

await seed();
