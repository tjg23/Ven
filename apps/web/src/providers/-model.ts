import type { FunctionReturnType } from "convex/server";
import type * as React from "react";

import type { api } from "@ven-app/core.api";

import { authClient } from "#/lib/auth-client.ts";

// How the app presents a music provider and connects to it. Each one is
// declared in providers/<id>.tsx and listed in providers.ts, under the
// same id as the backend's catalog.
export interface Provider {
	name: string;
	description: string;
	icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
	// Connect and disconnect for the signed-in user. A hook, since custom
	// flows call Convex functions.
	useConnection: () => Connection;
}

export interface Connection {
	connect: () => Promise<void>;
	disconnect: () => Promise<void>;
}

// A provider's connection status for the signed-in user
export type ConnectionStatus = NonNullable<
	FunctionReturnType<typeof api.connections.list>
>[number];

export type ProviderId = ConnectionStatus["provider"];

// For providers the backend connects through better-auth OAuth: a
// full-page redirect out to the provider, whose callback stores the
// account (and, via a trigger, the connection) and comes back here.
export const oauthConnection = (provider: ProviderId) => (): Connection => ({
	connect: async () => {
		const { error } = await authClient.linkSocial({
			provider,
			callbackURL: window.location.href,
		});
		if (error) throw new Error(error.message);
	},
	disconnect: async () => {
		const { error } = await authClient.unlinkAccount({
			providerId: provider,
		});
		if (error) throw new Error(error.message);
	},
});
