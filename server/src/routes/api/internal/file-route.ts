import { fileModel } from "@server/models/file-model.ts";
import { AuthService } from "@server/services/auth/service.ts";
import { StorageService } from "@server/services/storage/service.ts";
import Elysia from "elysia";

export const fileRoute = new Elysia({ prefix: "/file" })
	.use(AuthService)
	.decorate("storageService", new StorageService())
	.post(
		"/",
		async ({ body, storageService }) => storageService.uploadFile(body.file, "FILE"),
		{
			auth: true,
			type: "multipart/form-data",
			body: fileModel,
		},
	);
