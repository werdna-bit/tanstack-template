import { createFileRoute, redirect } from "@tanstack/react-router";
import Logout from "@/components/logout";
import { getUserID } from "@/lib/auth-server-func";

export const Route = createFileRoute("/dashboard")({
	component: RouteComponent,
	beforeLoad: async () => {
		const userID = await getUserID();
		return {
			userID,
		};
	},
	loader: async ({ context }) => {
		if (!context.userID) {
			throw redirect({ to: "/accounts/login" });
		}

		return {
			userID: context.userID,
		};
	},
});

function RouteComponent() {
	const { userID } = Route.useLoaderData();
	return (
		<div>
			Hello "/dashboard"!
			<p>id:{userID}</p>
			<Logout />
		</div>
	);
}
