import { describe, expect, test } from "bun:test";
import { hasRole } from "@server/services/auth/service.ts";

describe("hasRole", () => {
	test("matches a single role", () => {
		expect(hasRole("admin", "admin")).toBe(true);
		expect(hasRole("user", "admin")).toBe(false);
	});

	test("matches comma-separated roles", () => {
		expect(hasRole("user, admin", "admin")).toBe(true);
		expect(hasRole("user,superadmin", "admin")).toBe(false);
	});

	test("handles missing roles", () => {
		expect(hasRole(null, "admin")).toBe(false);
		expect(hasRole(undefined, "admin")).toBe(false);
	});
});
