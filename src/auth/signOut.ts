import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

export const signOut = async () => {
	try {
		await authClient.signOut();
		toast.success("User successfully logged out");
		return { success: true };
	} catch (error) {
		const e = error as Error;
		toast.error(e.message || "Failed to sign out");
		throw error;
	}
};
