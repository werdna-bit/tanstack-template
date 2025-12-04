import { createMiddleware } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { authClient } from "./auth-client";

export const authMiddleware = createMiddleware().server(async ({ next }) => {
	const request = getRequest();
	const { data: session } = await authClient.getSession({
		fetchOptions: {
			headers: request.headers as HeadersInit,
		},
	});

	return await next({
		context: {
			user: {
				id: session?.user.id,
				name: session?.user.name,
				image: session?.user.image,
				username: session?.user.username,
			},
		},
	});
});
