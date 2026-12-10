import { describe, expect, test } from "bun:test";
import { DEV_AUTH_SECRET, resolveAuthSecret } from "@server/services/auth/secret.ts";

const STRONG_SECRET = "a".repeat(32);

describe("resolveAuthSecret", () => {
	test("falls back to the dev secret outside production", () => {
		expect(resolveAuthSecret(undefined, false)).toBe(DEV_AUTH_SECRET);
		expect(resolveAuthSecret("  ", false)).toBe(DEV_AUTH_SECRET);
	});

	test("uses the configured secret outside production", () => {
		expect(resolveAuthSecret("short", false)).toBe("short");
	});

	test("requires a secret in production", () => {
		expect(() => resolveAuthSecret(undefined, true)).toThrow("required");
		expect(() => resolveAuthSecret("", true)).toThrow("required");
	});

	test("rejects the public defaults in production", () => {
		expect(() => resolveAuthSecret(DEV_AUTH_SECRET, true)).toThrow("public");
		expect(() => resolveAuthSecret("auth-secret-123456789", true)).toThrow("public");
	});

	test("rejects short secrets in production", () => {
		expect(() => resolveAuthSecret("a".repeat(31), true)).toThrow("32");
	});

	test("accepts a strong secret in production", () => {
		expect(resolveAuthSecret(` ${STRONG_SECRET} `, true)).toBe(STRONG_SECRET);
	});
});
