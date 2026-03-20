import Avatar from "@ven-app/core.ui/avatar";
import Sidebar from "@ven-app/core.ui/sidebar";

export { SidebarInset, SidebarProvider, SidebarTrigger } from "@ven-app/core.ui/sidebar"

export default function AppSidebar() {
	return (
		<Sidebar className="bg-base" collapsible="icon" variant="inset">
			<Sidebar.Content className="bg-background border border-border rounded-xl">
				<Sidebar.Group>
					<Sidebar.Group.Label>Library</Sidebar.Group.Label>
				</Sidebar.Group>
			</Sidebar.Content>
			<Sidebar.Footer>
				<Avatar src="" alt="Profile" fallback="#" />
			</Sidebar.Footer>
			<Sidebar.Rail />
		</Sidebar>
	)
}
