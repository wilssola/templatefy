import serverTiming from "@elysiajs/server-timing";
import { logger } from "@tqman/nice-logger";
import { Elysia } from "elysia";
import pc from "picocolors";
import { Controllers } from "./controllers/index.ts";
import { env } from "./env.ts";
import { Jobs } from "./jobs/index.ts";
import { Routes } from "./routes/index.ts";

// Input is stored as received. Drizzle parameterizes every query (no SQL injection via values)
// and React escapes on render; escape explicitly only where raw HTML is produced (e.g. emails).
export const app = new Elysia()
	.use(
		logger({
			mode: "live",
			enabled: true,
			withTimestamp: true,
		}),
	)
	.use(serverTiming())
	.use(Jobs)
	.use(Controllers)
	.use(Routes);

export function runApp(startTime: number, version: string) {
	app.listen(
		{
			port: env.PORT,
			hostname: env.HOSTNAME,
		},
		(server) => {
			const duration = performance.now() - startTime;

			console.log(
				` 🦊 ${pc.green(`${pc.bold("Elysia")} v${version}`)}  ${pc.gray("started in")} ${pc.bold(duration.toFixed(0))} ms\n`,
			);
			console.log(
				` ${pc.green(" ➜ ")} ${pc.bold("Server")}:   ${pc.cyan(String(server.url))}`,
			);
			console.log(
				` ${pc.green(" ➜ ")} ${pc.bold("Database")}: ${pc.cyan(env.DATABASE_URL)}`,
				"\n",
			);
		},
	);
}
