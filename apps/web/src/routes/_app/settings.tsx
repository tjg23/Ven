import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "convex/react";

import { api } from "@ven-app/core.api";
import Avatar from "@ven-app/core.ui/avatar";
import { Badge } from "@ven-app/core.ui/badge";
import { Button } from "@ven-app/core.ui/button";
import Card from "@ven-app/core.ui/card";
import { Separator } from "@ven-app/core.ui/separator";
import { Skeleton } from "@ven-app/core.ui/skeleton";

import { userInitials } from "#chrome/NavUser.tsx";
import { type MusicProvider, musicProviders } from "#lib/music-providers.tsx";

export const Route = createFileRoute("/_app/settings")({
	component: SettingsPage,
});

function SettingsPage() {
	return (
		<div className="mx-auto flex w-full max-w-2xl flex-col gap-8 p-4">
			<div>
				<h1 className="text-2xl font-semibold">Settings</h1>
				<p className="text-muted-foreground text-sm">
					Manage your account and linked music services.
				</p>
			</div>
			<AccountSection />
			<Separator />
			<LinkedServicesSection />
		</div>
	);
}

function AccountSection() {
	const user = useQuery(api.auth.getCurrentUser);

	return (
		<section className="flex flex-col gap-4">
			<div>
				<h2 className="text-lg font-medium">Account</h2>
				<p className="text-muted-foreground text-sm">
					Your profile information.
				</p>
			</div>
			{user ? (
				<div className="flex items-center gap-4">
					<Avatar
						className="h-12 w-12"
						src={user.image ?? undefined}
						alt={user.name}
						fallback={userInitials(user)}
					/>
					<div className="grid text-sm leading-tight">
						<span className="font-medium">{user.name}</span>
						<span className="text-muted-foreground">{user.email}</span>
					</div>
				</div>
			) : (
				<div className="flex items-center gap-4">
					<Skeleton className="h-12 w-12 rounded-full" />
					<div className="grid gap-1.5">
						<Skeleton className="h-4 w-32" />
						<Skeleton className="h-4 w-48" />
					</div>
				</div>
			)}
		</section>
	);
}

function LinkedServicesSection() {
	return (
		<section className="flex flex-col gap-4">
			<div>
				<h2 className="text-lg font-medium">Linked services</h2>
				<p className="text-muted-foreground text-sm">
					Connect your music providers to bring your library into Ven.
				</p>
			</div>
			<Card className="gap-0 py-2">
				{musicProviders.map((provider, index) => (
					<div key={provider.id}>
						{index > 0 && <Separator />}
						<LinkedServiceRow provider={provider} />
					</div>
				))}
			</Card>
		</section>
	);
}

function LinkedServiceRow({ provider }: { provider: MusicProvider }) {
	// TODO: read link state from the backend once provider account linking lands
	const isLinked = false;

	const connect = () => {
		// TODO: kick off the provider OAuth flow once the backend supports it
	};

	return (
		<div className="flex items-center gap-4 px-6 py-4">
			<provider.icon className="size-8 shrink-0" />
			<div className="grid flex-1 gap-0.5 text-sm leading-tight">
				<span className="flex items-center gap-2 font-medium">
					{provider.name}
					<Badge variant={isLinked ? "default" : "secondary"}>
						{isLinked ? "Connected" : "Not connected"}
					</Badge>
				</span>
				<span className="text-muted-foreground">{provider.description}</span>
			</div>
			<Button
				variant={isLinked ? "outline" : "default"}
				size="sm"
				onClick={connect}
			>
				{isLinked ? "Disconnect" : "Connect"}
			</Button>
		</div>
	);
}
