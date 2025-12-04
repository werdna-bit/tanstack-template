import { useMutation } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { signOut } from "@/auth/signOut";
import { Button } from "./ui/button";

export default function Logout() {
	const router = useRouter();

	const signOutMutation = useMutation({
		mutationFn: signOut,
		onSuccess: () => {
			router.navigate({ to: "/accounts/login" });
		},
		onError: (error) => {
			toast.error(error.message || "Failed to sign out");
		},
	});

	return (
		<Button
			className="cursor-pointer"
			disabled={signOutMutation.isPending}
			onClick={() => signOutMutation.mutate()}
		>
			{signOutMutation.isPending ? (
				<Loader2 className="animate-spin w-4 h-4" />
			) : (
				"Sign Out"
			)}
		</Button>
	);
}
