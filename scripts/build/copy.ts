#!/usr/bin/env bun

/**
 * DESCRIPTION:
 *   Manages the build pipeline for monorepo.
 *   Copies build artifacts from client/admin to server, then from server to root dist.
 *
 * BUILD FLOW:
 *   1. Client build → server/public/
 *   2. Admin build → server/public/admin/
 *   3. Server build → root dist/
 *
 * USAGE:
 *   bun scripts/build/copy.ts client     # Copy client build to server/public
 *   bun scripts/build/copy.ts admin      # Copy admin build to server/public/admin
 *   bun scripts/build/copy.ts server     # Copy server build to root dist
 */

import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import chalk from "chalk";
import { program } from "commander";
import ora from "ora";

const rootDir = resolve(import.meta.dir, "..", "..");

// Build pipeline configuration
const buildConfig = {
	client: {
		source: join(rootDir, "client", "dist"),
		target: join(rootDir, "server", "public"),
		description: "Client build → server/public/",
	},
	admin: {
		source: join(rootDir, "admin", "dist"),
		target: join(rootDir, "server", "public", "admin"),
		description: "Admin build → server/public/admin/",
	},
	server: {
		source: join(rootDir, "server", "dist"),
		publicSource: join(rootDir, "server", "public"),
		migrationsSource: join(rootDir, "server", "drizzle"),
		target: join(rootDir, "dist"),
		description: "Server build + public/ + drizzle/ → root dist/",
	},
};

/**
 * Safely removes a directory if it exists
 */
function cleanDirectory(path: string): void {
	if (existsSync(path)) {
		rmSync(path, { recursive: true, force: true });
	}
}

/**
 * Ensures a directory exists
 */
function ensureDirectory(path: string): void {
	if (!existsSync(path)) {
		mkdirSync(path, { recursive: true });
	}
}

/**
 * Copies directory recursively
 */
function copyDirectory(source: string, target: string): void {
	if (!existsSync(source)) {
		throw new Error(`Source directory does not exist: ${source}`);
	}
	cpSync(source, target, { recursive: true, force: true });
}

/**
 * Copies client build to server/public
 */
function copyClientBuild(): void {
	const spinner = ora(chalk.blue(buildConfig.client.description)).start();

	try {
		cleanDirectory(buildConfig.client.target);
		ensureDirectory(buildConfig.client.target);
		copyDirectory(buildConfig.client.source, buildConfig.client.target);

		spinner.succeed(chalk.green(`Client build copied to server/public/`));
	} catch (error) {
		spinner.fail(chalk.red(`✗ Failed to copy client build`));
		throw error;
	}
}

/**
 * Copies admin build to server/public/admin
 */
function copyAdminBuild(): void {
	const spinner = ora(chalk.blue(buildConfig.admin.description)).start();

	try {
		cleanDirectory(buildConfig.admin.target);
		ensureDirectory(buildConfig.admin.target);
		copyDirectory(buildConfig.admin.source, buildConfig.admin.target);

		spinner.succeed(chalk.green(`Admin build copied to server/public/admin/`));
	} catch (error) {
		spinner.fail(chalk.red(`✗ Failed to copy admin build`));
		throw error;
	}
}

/**
 * Copies server build directory to root dist
 */
function copyServerBuild(): void {
	const spinner = ora(chalk.blue(buildConfig.server.description)).start();

	try {
		// Clean and prepare target directory
		cleanDirectory(buildConfig.server.target);
		ensureDirectory(buildConfig.server.target);

		// The compiled binary looks for migrations in drizzle/ next to itself. They go
		// into server/dist first, because the root build:copy copies that folder again.
		copyDirectory(
			buildConfig.server.migrationsSource,
			join(buildConfig.server.source, "drizzle"),
		);

		// Copy server executable and dist files
		copyDirectory(buildConfig.server.source, buildConfig.server.target);

		spinner.succeed(chalk.green(`Server build copied to root dist/`));
	} catch (error) {
		spinner.fail(chalk.red(`Failed to copy server build`));
		throw error;
	}
}

// CLI Setup
program
	.name("build-copy")
	.description("Copy build artifacts in the monorepo build pipeline")
	.version("1.0.0");

program
	.argument("<target>", "Target to copy (client, admin, or server)")
	.action(async (target: string) => {
		console.log(chalk.bold("\n🏗️  Build Orchestrator\n"));

		try {
			switch (target.toLowerCase()) {
				case "client":
					copyClientBuild();
					break;
				case "admin":
					copyAdminBuild();
					break;
				case "server":
					copyServerBuild();
					break;
				default:
					console.error(
						chalk.red(
							`\n❌ Invalid target: ${target}. Use 'client', 'admin', or 'server'`,
						),
					);
					process.exit(1);
			}

			console.log(chalk.green("\n✅ Build copy completed successfully!\n"));
		} catch (error) {
			console.error(chalk.red(`\n❌ Build copy failed: ${error}\n`));
			process.exit(1);
		}
	});

// Parse command line arguments
program.parse();
