import { createServerFn } from "@tanstack/react-start";
import { eq } from "drizzle-orm";
import { user } from "@/db/schema";
import { db } from "../db/index";

export const findEmailWithUsername = createServerFn({
	method: "POST",
})
	.inputValidator((username: string) => username)
	.handler(async ({ data: username }) => {
		const [existingUser] = await db
			.select()
			.from(user)
			.where(eq(user.username, username));

		if (!existingUser) {
			throw new Error("User not found");
		}

		return { email: existingUser.email };
	});

export const findEmailWithEmail = createServerFn({ method: "POST" })
	.inputValidator((email: string) => email)
	.handler(async ({ data: email }) => {
		const [existingUser] = await db
			.select()
			.from(user)
			.where(eq(user.email, email))
			.limit(1);

		if (!existingUser) {
			throw new Error("User not found");
		}

		return { email: existingUser.email };
	});
