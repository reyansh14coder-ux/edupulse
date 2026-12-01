import { execSync } from "node:child_process";

const pgUrl = process.env.NETLIFY_DB_URL || "";
const isPostgres = /^postgres(ql)?:\/\//i.test(pgUrl);

const env = { ...process.env };
if (isPostgres) env.DATABASE_URL = pgUrl;

const run = (cmd) => {
  console.log(`\n[netlify-build] > ${cmd}`);
  execSync(cmd, { stdio: "inherit", env });
};

run("node scripts/prepare-db.mjs");
run("npx prisma generate");
run("npx prisma db push --skip-generate");

if (isPostgres) {
  // Seeds the demo school only when the database is empty (idempotent guard).
  run("npx tsx prisma/seed.ts");
}

run("npm run build");

console.log(
  `\n[netlify-build] done (database: ${isPostgres ? "PostgreSQL" : "SQLite"})`
);
