import { afterAll, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import * as path from "node:path";
import { resolveMigrationsFolder } from "@server/db/migrations.ts";

const root = mkdtempSync(path.join(tmpdir(), "templatefy-migrations-"));
const missing = path.join(root, "missing");
const valid = path.join(root, "drizzle");

mkdirSync(path.join(valid, "meta"), { recursive: true });
writeFileSync(path.join(valid, "meta", "_journal.json"), "{}");

afterAll(() => rmSync(root, { recursive: true, force: true }));

describe("resolveMigrationsFolder", () => {
	test("returns the first candidate that has a journal", () => {
		expect(resolveMigrationsFolder([missing, valid])).toBe(valid);
	});

	test("throws listing every path it tried", () => {
		expect(() => resolveMigrationsFolder([missing])).toThrow(missing);
	});

	test("finds the repository migrations by default", () => {
		const folder = resolveMigrationsFolder();
		expect(folder.endsWith(`${path.sep}drizzle`)).toBe(true);
	});
});
