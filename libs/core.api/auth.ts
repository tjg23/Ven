import { createClient, type GenericCtx } from "@convex-dev/better-auth";
import { convex, crossDomain } from "@convex-dev/better-auth/plugins";
import { betterAuth } from "better-auth/minimal";

import { components } from "#_generated/api.js";
import type { DataModel } from "#_generated/dataModel.d.ts";
import { query } from "#_generated/server.js";
import authConfig from "#auth.config.js";

const siteUrl = process.env.SITE_URL;
if (!siteUrl) throw new Error("SITE_URL is not set");

// The component client has methods needed for integrating Convex with Better Auth,
// as well as helper methods for general use.
export const authComponent = createClient<DataModel>(components.betterAuth);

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
