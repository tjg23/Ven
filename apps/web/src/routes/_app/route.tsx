import { createFileRoute, Navigate, Outlet } from "@tanstack/react-router";
import { useConvexAuth } from "convex/react";

import AppSidebar, {
	SidebarInset,
	SidebarProvider,
} from "#chrome/AppSidebar.tsx";

export const Route = createFileRoute("/_app")({
	component: AuthGuard,
});

function AuthGuard() {
	const { isLoading, isAuthenticated } = useConvexAuth();
	return !isLoading && !isAuthenticated ? (
		<Navigate to="/auth" search={{ mode: "login" }} replace />
	) : (
		<AppLayout />
	);
}

function AppLayout() {
	return (
		<SidebarProvider className="bg-base">
			<AppSidebar />
			<SidebarInset className="m-2 bg-background border border-border p-2 py-4 rounded-xl">
				<Outlet />
			</SidebarInset>
		</SidebarProvider>
	);
}
