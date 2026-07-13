import {
	type AuthFunctions,
	createClient,
	type GenericCtx,
} from "@convex-dev/better-auth";
import { convex, crossDomain } from "@convex-dev/better-auth/plugins";
import { betterAuth } from "better-auth/minimal";

import { components, internal } from "#_generated/api.js";
import type { DataModel } from "#_generated/dataModel.d.ts";
import { query } from "#_generated/server.js";
import authConfig from "#auth.config.js";

const siteUrl = process.env.SITE_URL;
if (!siteUrl) throw new Error("SITE_URL is not set");

// Spotify linking is optional until credentials are provisioned; the
// settings UI reads this flag (via services.listLinked) to show a
// "setup required" state instead of a broken connect flow.
export const spotifyConfigured = Boolean(
	process.env.SPOTIFY_CLIENT_ID && process.env.SPOTIFY_CLIENT_SECRET,
);

// Scopes needed to read a linked user's library for syncing
// (better-auth adds user-read-email by default).
export const spotifyScopes = [
	"user-library-read",
	"user-top-read",
	"user-read-recently-played",
	"playlist-read-private",
	"playlist-read-collaborative",
];

// Annotated to break the type cycle between this module and _generated/api
const authFunctions: AuthFunctions = internal.auth;

// The component client has methods needed for integrating Convex with Better Auth,
// as well as helper methods for general use.
//
// Triggers keep MusicConnections in step with better-auth's tables. They
// run inside the component's write mutation, so the connection row
// commits or rolls back atomically with the auth row that caused it.
export const authComponent = createClient<DataModel>(components.betterAuth, {
	authFunctions,
	triggers: {
		account: {
			onCreate: async (ctx, account) => {
				if (account.providerId !== "spotify") return;
				const existing = await ctx.db
					.query("MusicConnections")
					.withIndex("by_user_provider", (q) =>
						q.eq("userId", account.userId).eq("provider", "spotify"),
					)
					.unique();
				const connection = {
					userId: account.userId,
					provider: "spotify" as const,
					accountId: account._id,
					providerAccountId: account.accountId,
					linkedAt: account.createdAt,
				};
				if (existing) await ctx.db.replace(existing._id, connection);
				else await ctx.db.insert("MusicConnections", connection);
			},
			onDelete: async (ctx, account) => {
				if (account.providerId !== "spotify") return;
				const existing = await ctx.db
					.query("MusicConnections")
					.withIndex("by_user_provider", (q) =>
						q.eq("userId", account.userId).eq("provider", "spotify"),
					)
					.unique();
				if (
					existing?.provider === "spotify" &&
					existing.accountId === account._id
				) {
					await ctx.db.delete(existing._id);
				}
			},
		},
		user: {
			// Cascade: a deleted user takes every music connection with them,
			// including Apple Music rows that have no better-auth account.
			onDelete: async (ctx, user) => {
				const connections = await ctx.db
					.query("MusicConnections")
					.withIndex("by_user_provider", (q) => q.eq("userId", user._id))
					.collect();
				for (const connection of connections) {
					await ctx.db.delete(connection._id);
				}
			},
		},
	},
});

export const { onCreate, onDelete } = authComponent.triggersApi();

export const createAuth = (ctx: GenericCtx<DataModel>) => {
	return betterAuth({
		baseURL: process.env.CONVEX_SITE_URL,
		trustedOrigins: [siteUrl],
		database: authComponent.adapter(ctx),
		// Configure simple, non-verified email/password to get started
		emailAndPassword: {
			enabled: true,
			requireEmailVerification: false,
		},
		socialProviders: spotifyConfigured
			? {
					spotify: {
						clientId: process.env.SPOTIFY_CLIENT_ID as string,
						clientSecret: process.env.SPOTIFY_CLIENT_SECRET as string,
						scope: spotifyScopes,
					},
				}
			: undefined,
		account: {
			accountLinking: {
				enabled: true,
				// The user's Spotify email won't necessarily match their
				// sign-in email; linking happens from an authenticated
				// session so this is safe.
				allowDifferentEmails: true,
				trustedProviders: ["spotify"],
			},
		},
		plugins: [
			// The cross domain plugin is required for client side frameworks
			crossDomain({ siteUrl }),
			// The Convex plugin is required for Convex compatibility
			convex({ authConfig }),
		],
	});
};

// Example function for getting the current user
// Feel free to edit, omit, etc.
export const getCurrentUser = query({
	args: {},
	handler: async (ctx) => {
		return authComponent.getAuthUser(ctx);
	},
});
