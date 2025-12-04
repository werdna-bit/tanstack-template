import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/(protected)/test")({
	component: RouteComponent,
});

function RouteComponent() {
	const { userID } = Route.useRouteContext();

	return <div>Hello "/(protected)/test"! {userID}</div>;
}
