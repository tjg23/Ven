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
import authConfig from "#auth.config.ts";
import { triggers } from "#connections.schema.ts";
import { oauthProviders, socialProviders } from "#providers/_registry.ts";

const siteUrl = process.env.SITE_URL;
if (!siteUrl) throw new Error("SITE_URL is not set");

// Annotated to break the type cycle between this module and _generated/api
const authFunctions: AuthFunctions = internal.auth;

// The component client has methods needed for integrating Convex with Better Auth,
// as well as helper methods for general use. Its triggers keep
// MusicConnections in step with better-auth's accounts (connections.ts).
export const authComponent = createClient<DataModel>(components.betterAuth, {
	authFunctions,
	triggers,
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
		socialProviders: socialProviders(),
		account: {
			accountLinking: {
				enabled: true,
				// A user's music provider email won't necessarily match their
				// sign-in email; linking happens from an authenticated
				// session so this is safe.
				allowDifferentEmails: true,
				trustedProviders: oauthProviders.map(({ id }) => id),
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
