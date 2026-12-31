import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "convex/react";
import { ChevronsUpDownIcon, LogOutIcon, SettingsIcon } from "lucide-react";

import { api } from "@ven-app/core.api";
import { UserView } from "@ven-app/core.ui/user";
import DropdownMenu from "@ven-app/core.ui/dropdown-menu";
import Sidebar from "@ven-app/core.ui/sidebar";

import { authClient } from "#/lib/auth-client.ts";

export default function NavUser() {
	const user = useQuery(api.auth.getCurrentUser);
	const navigate = useNavigate();
	const { isMobile } = Sidebar.useSidebar();

	const signOut = async () => {
		await authClient.signOut();
		navigate({ to: "/sign-in" });
	};

	if (!user) {
		return (
			<Sidebar.Menu.Skeleton showIcon className="h-12" />
		);
	}

	return (
		<DropdownMenu>
			<DropdownMenu.Trigger asChild>
				<Sidebar.Menu.Button
					size="lg"
					className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
				>
					<UserView user={user} />
					<ChevronsUpDownIcon className="ml-auto size-4" />
				</Sidebar.Menu.Button>
			</DropdownMenu.Trigger>
			<DropdownMenu.Content
				className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
				side={isMobile ? "bottom" : "right"}
				align="end"
				sideOffset={4}
			>
				<DropdownMenu.Label className="p-0 font-normal">
					<div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
						<UserView user={user} />
					</div>
				</DropdownMenu.Label>
				<DropdownMenu.Separator />
				<DropdownMenu.Group>
					<DropdownMenu.Item asChild>
						<Link to="/settings">
							<SettingsIcon />
							Settings
						</Link>
					</DropdownMenu.Item>
				</DropdownMenu.Group>
				<DropdownMenu.Separator />
				<DropdownMenu.Item onSelect={signOut}>
					<LogOutIcon />
					Sign out
				</DropdownMenu.Item>
			</DropdownMenu.Content>
		</DropdownMenu>
	);
}
