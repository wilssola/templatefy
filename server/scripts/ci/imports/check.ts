#!/usr/bin/env bun

/**
 * Import Checker - Server
 *
 * DESCRIPTION:
 *   CLI tool to check for forbidden relative imports in source files.
 *   Ensures all imports use @server/* alias instead of relative paths.
 *
 * FEATURES:
 *   ✅ Scans all TypeScript/JavaScript files in src directory
 *   ✅ Detects relative imports (./... or ../...)
 *   ✅ Reports errors with file path and line number
 *   ✅ Suggests automatic fix command
 *
 * USAGE:
 *   bun run server/scripts/imports/check.ts
 */

import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import chalk from "chalk";
import { program } from "commander";
import ora from "ora";

const ALLOWED_EXTENSIONS = [".ts", ".tsx", ".js", ".jsx"];
const RELATIVE_IMPORT_REGEX = /import.*from\s*['"]\.[./]/;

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
		if (RELATIVE_IMPORT_REGEX.test(line)) {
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
	.description("Check for forbidden relative imports in source files")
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
				console.error(chalk.red(`\n❌ Relative import found in ${error.file}:`));
				console.error(chalk.gray(`   Line ${error.line}: ${error.content}`));
			}

			console.error(
				chalk.yellow("\n💡 Use @server/* imports instead of relative imports"),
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
