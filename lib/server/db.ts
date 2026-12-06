import postgres from "postgres";

let client: postgres.Sql | null = null;

export function getDb() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not configured. Add your Neon pooled connection string to .env.local.");
  }

  client ??= postgres(url, {
    max: 5,
    prepare: false,
  });

  return client;
}

