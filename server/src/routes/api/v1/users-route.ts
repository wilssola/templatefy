import { db } from "@server/db";
import { UserInsertSchema } from "@server/db/models";
import { users } from "@server/db/schemas/auth-schema.ts";
import { AuthService } from "@server/services/auth/service.ts";
import Elysia, { t } from "elysia";

const createUser = t.Omit(UserInsertSchema, ["id", "updatedAt", "createdAt"]);
const updateUser = t.Partial(createUser);

// User management is restricted to admins: every route below requires an admin session.
export const usersRoute = new Elysia({ prefix: "/users" })
	.use(AuthService)
	.guard({ admin: true })
	.get("/", () => {
		return db.select().from(users);
	})
	.get("/:id", ({ params }) => {
		return params;
	})
	.post(
		"/",
		async ({ body }) => {
			return body;
		},
		{
			body: createUser,
		},
	)
	.patch(
		"/:id",
		async ({ params, body }) => {
			return { params, body };
		},
		{
			body: updateUser,
		},
	)
	.delete("/:id", async ({ params }) => {
		return params;
	});
