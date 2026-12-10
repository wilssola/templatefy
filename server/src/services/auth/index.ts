import { Settings } from "@server/const";
import { db } from "@server/db";
import { env, isProduction } from "@server/env.ts";
import { resolveAuthSecret } from "@server/services/auth/secret.ts";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import {
	admin,
	apiKey,
	captcha,
	emailOTP,
	haveIBeenPwned,
	oneTimeToken,
	organization,
	twoFactor,
} from "better-auth/plugins";

export const auth = betterAuth({
	basePath: "/auth",
	database: drizzleAdapter(db, {
		provider: "pg",
		usePlural: true,
	}),
	emailAndPassword: {
		enabled: true,
	},
	plugins: [
		admin(),
		apiKey(),
		twoFactor(),
		emailOTP({
			sendVerificationOnSignUp: isProduction,
			async sendVerificationOTP({ email, otp, type }) {
				console.log({ email, otp, type });
			},
		}),
		organization(),
		oneTimeToken(),
		...(isProduction ? [haveIBeenPwned()] : []),
		...(isProduction
			? [
					captcha({
						provider: "cloudflare-turnstile",
						secretKey: env.CAPTCHA_SECRET_KEY,
					}),
				]
			: []),
	],
	trustedOrigins: [env.ORIGIN, env.SPA_CLIENT_ORIGIN, env.SPA_ADMIN_ORIGIN],
	secret: resolveAuthSecret(env.AUTH_SECRET, isProduction),
	session: {
		expiresIn: Settings.SESSION_EXPIRATION,
	},
	advanced: {
		cookiePrefix: Settings.APP_NAME,
	},
});
