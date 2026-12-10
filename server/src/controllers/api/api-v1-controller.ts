import cors from "@elysiajs/cors";
import { openapi } from "@elysiajs/openapi";
import { env } from "@server/env.ts";
import { usersRoute } from "@server/routes/api/v1/users-route.ts";
import Elysia from "elysia";

export const ApiV1Controller = new Elysia({
	name: "api-v1-controller",
	prefix: "/api/v1",
})
	.use(
		cors({
			origin: [env.ORIGIN, env.SPA_CLIENT_ORIGIN, env.SPA_ADMIN_ORIGIN],
			methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
			credentials: true,
			allowedHeaders: ["Content-Type", "Authorization"],
		}),
	)
	.use(openapi())
	.use(usersRoute);
