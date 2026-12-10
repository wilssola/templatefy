import { existsSync } from "node:fs";
import * as path from "node:path";
import { db } from "@server/db/index.ts";
import { env } from "@server/env.ts";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import pc from "picocolors";

/**
 * Pastas onde as migrations podem estar, em ordem de prioridade:
 * 1. MIGRATIONS_DIR, quando definida
 * 2. `drizzle/` ao lado do executável (binário compilado em `dist/`)
 * 3. `server/drizzle/` relativo ao código-fonte (`bun src/index.ts`)
 *
 * O binário compilado não pode depender de `__dirname`/`import.meta.dir`,
 * que apontam para o sistema de arquivos virtual do Bun (`/$bunfs`).
 */
export function migrationFolderCandidates(): string[] {
	return [
		env.MIGRATIONS_DIR,
		path.join(path.dirname(process.execPath), "drizzle"),
		path.join(import.meta.dir, "..", "..", "drizzle"),
	].filter((candidate): candidate is string => Boolean(candidate));
}

export function resolveMigrationsFolder(
	candidates: string[] = migrationFolderCandidates(),
): string {
	const folder = candidates.find((candidate) =>
		existsSync(path.join(candidate, "meta", "_journal.json")),
	);

	if (!folder) {
		throw new Error(
			`Drizzle migrations folder not found (meta/_journal.json). Tried: ${candidates.join(", ")}. Set MIGRATIONS_DIR to override.`,
		);
	}

	return folder;
}

export async function runMigrate(startTime: number, version: string) {
	const duration = performance.now() - startTime;

	console.log(
		` 💦 ${pc.yellow(`${pc.bold("Drizzle")}`)} v${version}  ${pc.gray("database migration started in")} ${pc.bold(duration.toFixed(0))} ms\n`,
	);

	try {
		await migrate(db, {
			migrationsFolder: resolveMigrationsFolder(),
		});
		console.log(
			` 💦 ${pc.green(`${pc.bold("Drizzle")}`)} v${version}  ${pc.gray("database migration finished in")} ${pc.bold(
				duration.toFixed(0),
			)} ms\n`,
		);
	} catch (error) {
		console.error(
			` 💦 ${pc.red(`${pc.bold("Drizzle")}`)} v${version}  ${pc.gray("database migration failed in")} ${pc.bold(
				duration.toFixed(0),
			)} ms\n`,
		);
		throw error;
	}
}
