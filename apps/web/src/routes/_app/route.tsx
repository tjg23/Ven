import { createFileRoute, Outlet } from "@tanstack/react-router";

import AppSidebar, {
	SidebarInset,
	SidebarProvider,
} from "#chrome/AppSidebar.tsx";

export const Route = createFileRoute("/_app")({
	component: AppLayout,
});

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
