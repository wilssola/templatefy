#!/usr/bin/env bun

/**
 * Import Checker - Client
 *
 * DESCRIPTION:
 *   CLI tool to check for forbidden direct @shared/@server imports.
 *   Ensures imports use workspace packages.
 *
 * FEATURES:
 *   ✅ Scans all TypeScript/JavaScript files in src directory
 *   ✅ Detects direct @shared/* and @server/* imports
 *   ✅ Reports errors with file path and line number
 *   ✅ Suggests automatic fix command
 *
 * USAGE:
 *   bun run client/scripts/imports/check.ts
 */

import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import chalk from "chalk";
import { program } from "commander";
import ora from "ora";

const ALLOWED_EXTENSIONS = [".ts", ".tsx", ".js", ".jsx"];
const FORBIDDEN_IMPORT_REGEX = /import.*from\s*["']@(shared|server)\/[^"']*/;

interface ImportError {
	file: string;
	line: number;
	content: string;
}

function getAllFiles(dir: string, files: string[] = []): string[] {
	const items = readdirSync(dir);

	for (const item of items) {
		const fullPath = join(dir, item);
		const stat = statSync(fullPath);

		if (stat.isDirectory()) {
			getAllFiles(fullPath, files);
		} else if (ALLOWED_EXTENSIONS.includes(extname(item))) {
			files.push(fullPath);
		}
	}

	return files;
}

function checkFile(filePath: string): ImportError[] {
	const content = readFileSync(filePath, "utf8");
	const lines = content.split("\n");
	const errors: ImportError[] = [];

	lines.forEach((line, index) => {
		if (FORBIDDEN_IMPORT_REGEX.test(line)) {
			errors.push({
				file: filePath,
				line: index + 1,
				content: line.trim(),
			});
		}
	});

	return errors;
}

program
	.name("check")
	.description("Check for forbidden direct @shared/@server imports")
	.version("1.0.0");

program.option("-v, --verbose", "Show verbose output", false).action(async (options) => {
	const spinner = ora("Checking imports...").start();

	try {
		const srcDir = join(process.cwd(), "src");
		const files = getAllFiles(srcDir);
		const allErrors: ImportError[] = [];

		for (const file of files) {
			const errors = checkFile(file);
			allErrors.push(...errors);
		}

		if (allErrors.length > 0) {
			spinner.fail(chalk.red(`Found ${allErrors.length} forbidden import(s)`));

			for (const error of allErrors) {
				console.error(
					chalk.red(
						`\n❌ Direct @shared/@server import found in ${error.file}:`,
					),
				);
				console.error(chalk.gray(`   Line ${error.line}: ${error.content}`));
			}

			console.error(
				chalk.yellow(
					"\n💡 Use workspace packages instead: @templatefy/shared or @templatefy/server",
				),
			);
			console.error(
				chalk.blue(
					`   Run ${chalk.cyan("bun run check:imports:fix")} to fix automatically`,
				),
			);
			process.exit(1);
		}

		spinner.succeed(chalk.green("No forbidden imports found"));

		if (options.verbose) {
			console.log(chalk.blue(`\n📊 Checked ${files.length} file(s)`));
		}
	} catch (error) {
		spinner.fail("Failed to check imports");
		console.error(
			chalk.red(
				`\n❌ Error: ${error instanceof Error ? error.message : String(error)}`,
			),
		);
		process.exit(1);
	}
});

program.parse();
