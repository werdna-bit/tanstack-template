import { createFileRoute } from "@tanstack/react-router";
import { ForgotPasswordForm } from "@/components/forgotpassword";

export const Route = createFileRoute("/accounts/forgot-password")({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<section className="flex items-center justify-center w-full p-4 h-full">
			<ForgotPasswordForm />
		</section>
	);
}
