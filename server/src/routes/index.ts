import Elysia from "elysia";
import { healthRoute } from "@server/routes/health/health-route.ts";

export const Routes = new Elysia({
	name: "routes",
}).use(healthRoute);
