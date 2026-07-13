import { createFileRoute } from "@tanstack/react-router";
import { useAction, useMutation, useQuery } from "convex/react";
import { useState } from "react";

import { api } from "@ven-app/core.api";
import Avatar from "@ven-app/core.ui/avatar";
import { Badge } from "@ven-app/core.ui/badge";
import { Button } from "@ven-app/core.ui/button";
import Card from "@ven-app/core.ui/card";
import { Separator } from "@ven-app/core.ui/separator";
import { Skeleton } from "@ven-app/core.ui/skeleton";

import { userInitials } from "#chrome/NavUser.tsx";
import { authClient } from "#lib/auth-client.ts";
import { type MusicProvider, musicProviders } from "#lib/music-providers.tsx";
import { authorizeAppleMusic, unauthorizeAppleMusic } from "#lib/musickit.ts";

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
	const linked = useQuery(api.services.listLinked);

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
						<LinkedServiceRow
							provider={provider}
							status={linked?.[provider.statusKey]}
						/>
					</div>
				))}
			</Card>
		</section>
	);
}

interface ProviderStatus {
	configured: boolean;
	linked: boolean;
	linkedAt: number | null;
}

function LinkedServiceRow({
	provider,
	status,
}: {
	provider: MusicProvider;
	status: ProviderStatus | undefined;
}) {
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const issueDeveloperToken = useAction(api.appleMusic.issueDeveloperToken);
	const linkAppleMusic = useMutation(api.services.linkAppleMusic);
	const unlinkAppleMusic = useMutation(api.services.unlinkAppleMusic);

	const connect = async () => {
		if (provider.id === "spotify") {
			// Full-page redirect out to Spotify; better-auth's callback writes
			// the account (and, via trigger, our connection row) and returns
			// the browser here, where listLinked already reflects it.
			await authClient.linkSocial({
				provider: "spotify",
				callbackURL: `${window.location.origin}/settings`,
			});
		} else {
			const developerToken = await issueDeveloperToken();
			const { musicUserToken, storefront } =
				await authorizeAppleMusic(developerToken);
			await linkAppleMusic({ musicUserToken, storefront });
		}
	};

	const disconnect = async () => {
		if (provider.id === "spotify") {
			await authClient.unlinkAccount({ providerId: "spotify" });
		} else {
			await unlinkAppleMusic();
			await unauthorizeAppleMusic();
		}
	};

	const run = (task: () => Promise<void>) => async () => {
		setBusy(true);
		setError(null);
		try {
			await task();
		} catch (err) {
			setError(err instanceof Error ? err.message : "Something went wrong");
		} finally {
			setBusy(false);
		}
	};

	return (
		<div className="flex items-center gap-4 px-6 py-4">
			<provider.icon className="size-8 shrink-0" />
			<div className="grid flex-1 gap-0.5 text-sm leading-tight">
				<span className="flex items-center gap-2 font-medium">
					{provider.name}
					{status === undefined ? (
						<Skeleton className="h-4 w-20 rounded-full" />
					) : (
						<Badge variant={status.linked ? "default" : "secondary"}>
							{status.linked
								? "Connected"
								: status.configured
									? "Not connected"
									: "Setup required"}
						</Badge>
					)}
				</span>
				<span className={error ? "text-destructive" : "text-muted-foreground"}>
					{error ?? provider.description}
				</span>
			</div>
			<Button
				variant={status?.linked ? "outline" : "default"}
				size="sm"
				disabled={busy || status === undefined || !status.configured}
				onClick={run(status?.linked ? disconnect : connect)}
			>
				{busy ? "Working…" : status?.linked ? "Disconnect" : "Connect"}
			</Button>
		</div>
	);
}
