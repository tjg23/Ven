import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "convex/react";
import { ChevronsUpDownIcon, LogOutIcon, SettingsIcon } from "lucide-react";

import { api } from "@ven-app/core.api";
import Avatar from "@ven-app/core.ui/avatar";
import DropdownMenu from "@ven-app/core.ui/dropdown-menu";
import Sidebar from "@ven-app/core.ui/sidebar";

import { authClient } from "#lib/auth-client.ts";

export function userInitials(user: { name?: string; email: string }) {
	const source = user.name?.trim() || user.email;
	const parts = source.split(/[\s@._-]+/).filter(Boolean);
	return parts
		.slice(0, 2)
		.map((part) => (part[0] as string).toUpperCase())
		.join("");
}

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
			<Sidebar.Menu>
				<Sidebar.Menu.Item>
					<Sidebar.Menu.Skeleton showIcon className="h-12" />
				</Sidebar.Menu.Item>
			</Sidebar.Menu>
		);
	}

	return (
		<Sidebar.Menu>
			<Sidebar.Menu.Item>
				<DropdownMenu>
					<DropdownMenu.Trigger asChild>
						<Sidebar.Menu.Button
							size="lg"
							className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
						>
							<Avatar
								className="h-8 w-8 rounded-lg text-xs"
								src={user.image ?? undefined}
								alt={user.name}
								fallback={userInitials(user)}
							/>
							<div className="grid flex-1 text-left text-sm leading-tight">
								<span className="truncate font-medium">{user.name}</span>
								<span className="text-muted-foreground truncate text-xs">
									{user.email}
								</span>
							</div>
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
								<Avatar
									className="h-8 w-8 rounded-lg text-xs"
									src={user.image ?? undefined}
									alt={user.name}
									fallback={userInitials(user)}
								/>
								<div className="grid flex-1 text-left text-sm leading-tight">
									<span className="truncate font-medium">{user.name}</span>
									<span className="text-muted-foreground truncate text-xs">
										{user.email}
									</span>
								</div>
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
			</Sidebar.Menu.Item>
		</Sidebar.Menu>
	);
}
