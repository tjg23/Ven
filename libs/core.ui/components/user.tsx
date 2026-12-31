import Avatar from "#components/avatar.tsx"
import { cn } from "#functions/utils.ts";

function userInitials(user: { name?: string; email: string }) {
	const source = user.name?.trim() || user.email;
	const parts = source.split(/[\s@._-]+/).filter(Boolean);
	return parts
		.slice(0, 2)
		.map((part) => (part[0] as string).toUpperCase())
		.join("");
}

interface DisplayUser {
	email: string;
	name?: string;
	image?: string | null;
}

function UserAvatar({
	user,
	className,
	...props
}: {
	user: DisplayUser;
	className?: string;
}) {
	return (
		<Avatar
			src={user.image ?? undefined}
			alt={user.name}
			fallback={userInitials(user)}
			className={className}
			{...props}
		/>
	);
}

function UserView({ user, className, ...props }: { user: DisplayUser; className?: string; }) {
	return (
		<>
			<UserAvatar user={user} className={cn("h-8 w-8 rounded-lg text-xs", className)} {...props} />
			<div className="grid flex-1 text-left text-sm leading-tight">
				<span className="truncate font-medium">{user.name}</span>
				<span className="text-muted-foreground truncate text-xs">
					{user.email}
				</span>
			</div>
		</>
	)
}

export { type DisplayUser, UserAvatar, UserView };
