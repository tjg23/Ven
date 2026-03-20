import { Avatar } from "@ven-app/core.ui/avatar";
import { Button } from "@ven-app/core.ui/button";
import { Input } from "@ven-app/core.ui/input";

export default function AppHeader() {
	return (
		<header className="w-full dark:bg-black">
			<div className="flex h-(--header-height) w-full items-center gap-2 px-4">
				<Input placeholder="Search" className="w-1/2" />
			</div>
		</header>
	)
}
