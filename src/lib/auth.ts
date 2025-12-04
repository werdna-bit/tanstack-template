import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { username } from "better-auth/plugins";
import { db } from "../db/index"; // your drizzle instance
import { sendResetEmail } from "./sendEmail";

export const auth = betterAuth({
	emailAndPassword: {
		enabled: true,
		sendResetPassword: async ({ user, url }) => {
			await sendResetEmail({
				data: {
					sender: "Outfira <security@outfira.werdnadev.com>",
					email: user.email,
					username: user.name,
					url: url,
					subject: "Reset your password",
				},
			});
		},
	},
	database: drizzleAdapter(db, {
		provider: "pg", // or "mysql", "sqlite"
	}),
	plugins: [username()],
});
