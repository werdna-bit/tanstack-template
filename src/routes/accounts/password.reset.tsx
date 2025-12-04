import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { ResetForm } from "@/components/reset-password-form";

const tokenSchema = z.object({
	token: z.string(),
});

export const Route = createFileRoute("/accounts/password/reset")({
	validateSearch: tokenSchema,
	component: RouteComponent,
	beforeLoad: () => {},
});

function RouteComponent() {
	const { token } = Route.useSearch();
	return (
		<section className="flex items-center justify-center w-full p-4 h-full">
			<ResetForm token={token} />
		</section>
	);
}
