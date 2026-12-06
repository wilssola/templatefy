import cors from "@elysiajs/cors";
import { env } from "@server/env.ts";
import Elysia from "elysia";
import { auth } from "@server/services/auth/index.ts";

export const AuthService = new Elysia({ name: "auth-service" })
	.use(
		cors({
			origin: [env.ORIGIN, env.SPA_CLIENT_ORIGIN, env.SPA_ADMIN_ORIGIN],
			methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
			credentials: true,
			allowedHeaders: ["Content-Type", "Authorization"],
		}),
	)
	.mount("/api", auth.handler)
	.macro({
		auth: {
			async resolve({ status, request: { headers } }) {
				const session = await auth.api.getSession({
					headers,
				});

				if (!session) return status(401);

				return {
					user: session.user,
					session: session.session,
				};
			},
		},
	});
