import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";
import { LoginForm } from "@/components/login-form";
import { getUserID } from "../../lib/auth-server-func.ts";

const searchSchema = z.object({
	redirect: z.string().optional(),
});

export const Route = createFileRoute("/accounts/login")({
	validateSearch: searchSchema,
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
	const { redirect } = Route.useSearch();

	return (
		<section className="flex items-center justify-center w-full p-4 h-full">
			<LoginForm redirect={redirect} />
		</section>
	);
}
