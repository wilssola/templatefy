import { type Static, type TObject, Type } from "@sinclair/typebox";
import { Value } from "@sinclair/typebox/value";

function parseEnv<T extends TObject>(
    schema: T,
    env: Record<string, string | undefined>,
): Static<T> {
    const cleaned = Object.fromEntries(
        Object.entries(env).filter(([key]) =>
            Object.keys(schema.properties).includes(key),
        ),
    );

    const converted = Value.Convert(schema, Value.Default(schema, cleaned));

    const isValid = Value.Check(schema, converted);

    if (!isValid) {
        const errors = Value.Errors(schema, converted);

        throw new Error(
            `Invalid environment variables: ${[...errors].map((e) => `${e.path}: ${e.message}`).join(", ")}`,
        );
    }

    return converted;
}

const envDTO = Type.Object({
    NODE_ENV: Type.Enum(
        {
            development: "development",
            production: "production",
            test: "test",
        },
        {
            default: "production",
        },
    ),

    VERSION: Type.String({ default: "dev" }),

    PORT: Type.Number({ default: 3000 }),
    HOSTNAME: Type.String({ default: "localhost" }),

    ORIGIN: Type.String({ default: "http://localhost:3000" }),
    SPA_CLIENT_ORIGIN: Type.String({ default: "http://localhost:5173" }),
    SPA_ADMIN_ORIGIN: Type.String({ default: "http://localhost:5174" }),

    // Required in production (see services/auth/secret.ts). Generate with `bun run auth:secret`.
    AUTH_SECRET: Type.Optional(Type.String()),

    DATABASE_URL: Type.String({
        default: "postgresql://postgres:postgres@localhost:5432/payconductor",
    }),

    // Optional override for the Drizzle migrations folder (see db/migrations.ts)
    MIGRATIONS_DIR: Type.Optional(Type.String()),

    CACHE_URL: Type.String({
        default: "redis://localhost:6379",
    }),

    CAPTCHA_SECRET_KEY: Type.String({ default: "" }),

    AWS_S3_BUCKET: Type.String({ default: "templatefy" }),
    AWS_REGION: Type.String({ default: "us-east-1" }),
    AWS_ENDPOINT: Type.Optional(Type.String()),
    AWS_ACCESS_KEY_ID: Type.String({ default: "" }),
    AWS_SECRET_ACCESS_KEY: Type.String({ default: "" }),
});

// Use Bun.env if available (Bun runtime), otherwise fallback to process.env (Node.js/drizzle-kit)
const runtimeEnv = typeof Bun !== "undefined" ? Bun.env : process.env;

export const isProduction = runtimeEnv.NODE_ENV === "production";
export const env = parseEnv(envDTO, runtimeEnv);
