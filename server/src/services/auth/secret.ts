/** Fallback used only outside production, so local dev works without configuration. */
export const DEV_AUTH_SECRET = "templatefy-dev-only-auth-secret-do-not-use";

/** Secrets that were published in this template and must never sign production sessions. */
const KNOWN_PUBLIC_SECRETS = new Set([DEV_AUTH_SECRET, "auth-secret-123456789"]);

const MIN_PRODUCTION_LENGTH = 32;

/**
 * Returns the secret Better Auth should use.
 * In production it fails fast instead of silently signing sessions with a known value.
 */
export function resolveAuthSecret(
	secret: string | undefined,
	production: boolean,
): string {
	const value = secret?.trim();

	if (!production) return value || DEV_AUTH_SECRET;

	if (!value) {
		throw new Error(
			"AUTH_SECRET is required in production. Generate one with `bun run auth:secret`.",
		);
	}

	if (KNOWN_PUBLIC_SECRETS.has(value)) {
		throw new Error(
			"AUTH_SECRET is set to a public default value. Generate a new one with `bun run auth:secret`.",
		);
	}

	if (value.length < MIN_PRODUCTION_LENGTH) {
		throw new Error(
			`AUTH_SECRET must be at least ${MIN_PRODUCTION_LENGTH} characters in production.`,
		);
	}

	return value;
}
