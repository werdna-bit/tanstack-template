import { authClient } from "@/lib/auth-client";

interface SignUpResponse {
	success: boolean;
	message: string;
}

export async function signUp({
	email,
	name,
	password,
	username,
}: {
	email: string;
	name: string;
	password: string;
	username: string;
}): Promise<SignUpResponse> {
	try {
		const result = await authClient.signUp.email({
			email,
			name,
			password,
			username: username.toLowerCase(),
		});

		// Check if Better Auth returned an error in the response
		if (result?.error) {
			throw new Error(result.error.message || "Sign up failed");
		}

		return {
			success: true,
			message: "User successfully signed up",
		};
	} catch (error: any) {
		console.error("Error in signUp:", error);

		// Handle Better Auth specific error format
		const errorMessage =
			error?.body?.message ||
			error?.message ||
			"Sign up failed. Please try again.";

		throw new Error(errorMessage);
	}
}
