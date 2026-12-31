import Sidebar from "@ven-app/core.ui/sidebar";

import NavUser from "./NavUser.tsx";

export {
	SidebarInset,
	SidebarProvider,
	SidebarTrigger,
} from "@ven-app/core.ui/sidebar";

export default function AppSidebar() {
	return (
		<Sidebar className="bg-base" collapsible="icon" variant="inset">
			<Sidebar.Content className="bg-background border border-border rounded-xl">
				<Sidebar.Group>
					<Sidebar.Group.Label>Library</Sidebar.Group.Label>
				</Sidebar.Group>
			</Sidebar.Content>
			<Sidebar.Footer>
				<Sidebar.Menu>
					<Sidebar.Menu.Item>
						<NavUser />
					</Sidebar.Menu.Item>
				</Sidebar.Menu>
			</Sidebar.Footer>
			<Sidebar.Rail />
		</Sidebar>
	);
}
