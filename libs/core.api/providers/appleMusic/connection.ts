import { v } from "convex/values";
import { importPKCS8, SignJWT } from "jose";

import type { MutationCtx } from "#_generated/server.js";
import { action, mutation } from "#_generated/server.js";
import { authComponent } from "#auth.ts";
import { musicKitKey } from "#providers/appleMusic/provider.ts";

// An ES256 JWT signed with our MusicKit key, which MusicKit JS needs
// before it can ask the user for access. Short-lived: the client gets a
// fresh one each time it connects.
export const developerToken = action({
	args: {},
	handler: async (ctx) => {
		// Apple rate-limits tokens per team, so only signed-in users get one.
		await authComponent.getAuthUser(ctx);
		const key = musicKitKey();
		if (!key) {
			throw new Error(
				"Apple Music is not configured. Set APPLE_TEAM_ID, APPLE_MUSICKIT_KEY_ID, and APPLE_MUSICKIT_PRIVATE_KEY on the Convex deployment.",
			);
		}
		// Env vars often hold the .p8 contents with escaped newlines.
		const privateKey = await importPKCS8(
			key.privateKey.replace(/\\n/g, "\n"),
			"ES256",
		);
		return await new SignJWT({})
			.setProtectedHeader({ alg: "ES256", kid: key.keyId })
			.setIssuer(key.teamId)
			.setIssuedAt()
			.setExpirationTime("1h")
			.sign(privateKey);
	},
});

export const connect = mutation({
	args: {
		musicUserToken: v.string(),
		storefront: v.optional(v.string()),
	},
	handler: async (ctx, credentials) => {
		const user = await authComponent.getAuthUser(ctx);
		const row = {
			provider: "appleMusic" as const,
			userId: user._id,
			connectedAt: Date.now(),
			...credentials,
		};
		const existing = await find(ctx, user._id);
		if (existing) await ctx.db.replace(existing._id, row);
		else await ctx.db.insert("MusicConnections", row);
	},
});

export const disconnect = mutation({
	args: {},
	handler: async (ctx) => {
		const user = await authComponent.getAuthUser(ctx);
		const existing = await find(ctx, user._id);
		if (existing) await ctx.db.delete(existing._id);
	},
});

const find = (ctx: MutationCtx, userId: string) =>
	ctx.db
		.query("MusicConnections")
		.withIndex("by_user_provider", (q) =>
			q.eq("userId", userId).eq("provider", "appleMusic"),
		)
		.unique();
