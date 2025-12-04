import { authClient } from "@/lib/auth-client";

interface SignInResponse {
	success: boolean;
	message: string;
}

export async function signInUsername({
	password,
	username,
}: {
	password: string;
	username: string;
}): Promise<SignInResponse> {
	try {
		const result = await authClient.signIn.username({ password, username });

		// Check if Better Auth returned an error in the response
		if (result?.error) {
			throw new Error(result.error.message || "Invalid username or password");
		}

		return {
			success: true,
			message: "User successfully signed in",
		};
	} catch (error: any) {
		console.error("Error in signInUsername:", error);

		// Handle Better Auth specific error format
		const errorMessage =
			error?.body?.message || error?.message || "Invalid username or password";

		throw new Error(errorMessage);
	}
}
