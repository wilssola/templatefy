import staticPlugin from "@elysiajs/static";
import { isProduction } from "@server/env.ts";
import { Elysia, file } from "elysia";
import { CacheControl, cacheControl } from "elysiajs-cdn-cache";

export const SpaAdminController = new Elysia({
	name: "spa-admin-controller",
	prefix: "/admin",
})
	.use(cacheControl("Cache-Control"))
	.use(
		isProduction
			? staticPlugin({
					prefix: "/",
					assets: "public/admin",
					alwaysStatic: true,
				})
			: new Elysia(),
	)
	.get("/*", ({ cacheControl }) => {
		cacheControl.set(
			"Cache-Control",
			new CacheControl()
				.set("public", true)
				.set("max-age", 3600)
				.set("s-maxage", 7200),
		);

		return file("public/admin/index.html");
	});
