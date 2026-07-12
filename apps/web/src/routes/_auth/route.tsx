import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useConvexAuth } from "convex/react";
import type { ReactNode } from "react";

import { Card, CardContent } from "@ven-app/core.ui/card";

export const Route = createFileRoute("/_auth")({
	component: AuthLayout,
});

function AuthLayout() {
	const navigate = useNavigate();
	const { isLoading, isAuthenticated } = useConvexAuth();
	if (!isLoading && isAuthenticated) {
		navigate({ to: "/", replace: true });
	}

	return (
		<div className="bg-base flex min-h-svh flex-col items-center justify-center p-6 md:p-10">
			<div className="w-full max-w-sm md:max-w-3xl">
				<div className="flex flex-col gap-6">
					<Outlet />
				</div>
			</div>
		</div>
	);
}

export const AuthFormCard = ({ children }: { children: ReactNode }) => (
	<Card className="overflow-hidden p-0">
		<CardContent className="grid p-0 md:grid-cols-2">
			{children}
			<div className="bg-accent relative hidden md:block">
				<img
					src="/placeholder.svg"
					alt=""
					className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
				/>
			</div>
		</CardContent>
	</Card>
);
