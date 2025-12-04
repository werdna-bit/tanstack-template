import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { getUserID } from "@/lib/auth-server-func";

export const Route = createFileRoute("/(protected)")({
	beforeLoad: async ({ location }) => {
		const userID = await getUserID();

		if (!userID) {
			throw redirect({
				to: "/accounts/login",
				search: {
					redirect: location.pathname,
				},
			});
		}

		return { userID };
	},
	component: () => <Outlet />,
});
