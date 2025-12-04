import { createFileRoute, redirect } from "@tanstack/react-router";
import { SignupForm } from "@/components/signup-form";
import { getUserID } from "@/lib/auth-server-func";

export const Route = createFileRoute("/accounts/signup")({
	component: RouteComponent,
	beforeLoad: async () => {
		const userID = await getUserID();
		return {
			userID,
		};
	},
	loader: async ({ context }) => {
		if (context.userID) {
			throw redirect({ to: "/" });
		}
	},
});

function RouteComponent() {
	return (
		<section className="flex items-center justify-center w-full p-4 h-full">
			<SignupForm />
		</section>
	);
}
