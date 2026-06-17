import { createRouter as createTanStackRouter } from "@tanstack/react-router";
import { ConvexBetterAuthProvider } from "@convex-dev/better-auth/react";
import { ConvexReactClient } from "convex/react";

import { ThemeProvider } from "#chrome/ThemeProvider.tsx";
import { authClient } from "#lib/auth-client.ts";
import { routeTree } from "#/routeTree.gen";

export function getRouter() {
	const convex = new ConvexReactClient(
		import.meta.env.VITE_CONVEX_URL as string,
		{
			expectAuth: true,
		}
	);

	const router = createTanStackRouter({
		routeTree,

		scrollRestoration: true,
		defaultPreload: "intent",
		defaultPreloadStaleTime: 0,

		Wrap: ({ children }) => (
			<ConvexBetterAuthProvider client={convex} authClient={authClient}>
				{children}
			</ConvexBetterAuthProvider>
		),
		InnerWrap: ({ children }) => <ThemeProvider>{children}</ThemeProvider>,
	});

	return router;
}

declare module "@tanstack/react-router" {
	interface Register {
		router: ReturnType<typeof getRouter>;
	}
}
