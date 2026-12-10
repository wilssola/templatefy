import { describe, expect, test } from "bun:test";
import { app } from "@server/app.ts";

// Valid 1x1 PNG, so the upload passes body validation and reaches the auth check
const PNG_1X1 = Uint8Array.from(
	atob(
		"iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
	),
	(char) => char.charCodeAt(0),
);

// These requests carry no session cookie, so they are rejected before touching the database.
describe("protected routes", () => {
	test("GET /api/v1/users requires a session", async () => {
		const response = await app.handle(new Request("http://localhost/api/v1/users"));
		expect(response.status).toBe(401);
	});

	test("DELETE /api/v1/users/:id requires a session", async () => {
		const response = await app.handle(
			new Request("http://localhost/api/v1/users/some-id", { method: "DELETE" }),
		);
		expect(response.status).toBe(401);
	});

	test("POST /api/internal/file requires a session", async () => {
		const form = new FormData();
		form.append("file", new File([PNG_1X1], "pixel.png", { type: "image/png" }));
		const response = await app.handle(
			new Request("http://localhost/api/internal/file", {
				method: "POST",
				body: form,
			}),
		);
		expect(response.status).toBe(401);
	});
});

describe("CORS", () => {
	test("does not allow arbitrary origins on /api/v1", async () => {
		const response = await app.handle(
			new Request("http://localhost/api/v1/users", {
				headers: { Origin: "https://evil.example" },
			}),
		);
		const allowed = response.headers.get("access-control-allow-origin");
		expect(allowed === "*" || allowed === "https://evil.example").toBe(false);
	});
});
