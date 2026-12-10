import { runApp } from "@server/app.ts";
import { runMigrate } from "@server/db/migrations.ts";
import { npmVersion as DRIZZLE_VERSION } from "drizzle-orm/version";
import elysiaPackage from "elysia/package.json" with { type: "json" };
import pc from "picocolors";

// Static imports are inlined at build time, so the compiled binary does not need node_modules
const ELYSIA_VERSION = elysiaPackage.version;

async function main() {
	const startTime = performance.now();

	// Clear the console screen on start
	// process.stdout.write("\x1Bc\n");

	try {
		await runMigrate(startTime, DRIZZLE_VERSION);
		runApp(startTime, ELYSIA_VERSION);
	} catch (error) {
		console.error(pc.red(" ❌  Error starting the server:"));
		console.error(error);
		process.exit(1);
	}
}

main().then(() => {
	console.log(pc.green(" ✅  Server started successfully"));
});
