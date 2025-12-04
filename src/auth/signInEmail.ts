import { authClient } from "@/lib/auth-client";

interface SignInResponse {
	success: boolean;
	message: string;
}

export async function signInEmail({
	password,
	email,
}: {
	password: string;
	email: string;
}): Promise<SignInResponse> {
	try {
		const result = await authClient.signIn.email({ password, email });

		// Check if Better Auth returned an error in the response
		if (result?.error) {
			throw new Error(result.error.message || "Invalid email or password");
		}

		return {
			success: true,
			message: "User successfully signed in",
		};
	} catch (error: any) {
		console.error("Error in signInEmail:", error);

		// Handle Better Auth specific error format
		const errorMessage =
			error?.body?.message || error?.message || "Invalid email or password";

		throw new Error(errorMessage);
	}
}
