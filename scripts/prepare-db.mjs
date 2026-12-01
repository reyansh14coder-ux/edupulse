import fs from "node:fs";

const url = process.env.NETLIFY_DB_URL || process.env.DATABASE_URL || "";
const isPostgres = /^postgres(ql)?:\/\//i.test(url);
const target = isPostgres ? "postgresql" : "sqlite";
const schemaPath = "prisma/schema.prisma";

const schema = fs.readFileSync(schemaPath, "utf8");
const updated = schema.replace(
  /provider = "(sqlite|postgresql)"/,
  `provider = "${target}"`
);

if (updated !== schema) {
  fs.writeFileSync(schemaPath, updated);
}

console.log(`[prepare-db] datasource provider = ${target}`);
