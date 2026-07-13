import { v } from "convex/values";

import { mutation, query } from "#_generated/server.js";
import { authComponent, spotifyConfigured } from "#auth.js";

const appleMusicConfigured = Boolean(
	process.env.APPLE_TEAM_ID &&
		process.env.APPLE_MUSICKIT_KEY_ID &&
		process.env.APPLE_MUSICKIT_PRIVATE_KEY,
);

// Link state for every supported music provider, for the settings UI.
// Reads only MusicConnections — the app-level source of truth.
export const listLinked = query({
	args: {},
	handler: async (ctx) => {
		const user = await authComponent.safeGetAuthUser(ctx);
		if (!user) return null;

		const connections = await ctx.db
			.query("MusicConnections")
			.withIndex("by_user_provider", (q) => q.eq("userId", user._id))
			.collect();
		const byProvider = new Map(connections.map((c) => [c.provider, c]));

		return {
			spotify: {
				configured: spotifyConfigured,
				linked: byProvider.has("spotify"),
				linkedAt: byProvider.get("spotify")?.linkedAt ?? null,
			},
			appleMusic: {
				configured: appleMusicConfigured,
				linked: byProvider.has("appleMusic"),
				linkedAt: byProvider.get("appleMusic")?.linkedAt ?? null,
			},
		};
	},
});

// Spotify rows are written by the account triggers in auth.ts, alongside
// better-auth's own account writes; Apple Music has no better-auth
// account, so it's linked and unlinked directly here.
export const linkAppleMusic = mutation({
	args: {
		musicUserToken: v.string(),
		storefront: v.optional(v.string()),
	},
	handler: async (ctx, args) => {
		const user = await authComponent.getAuthUser(ctx);
		const existing = await ctx.db
			.query("MusicConnections")
			.withIndex("by_user_provider", (q) =>
				q.eq("userId", user._id).eq("provider", "appleMusic"),
			)
			.unique();

		if (existing) {
			await ctx.db.patch(existing._id, {
				musicUserToken: args.musicUserToken,
				storefront: args.storefront,
				linkedAt: Date.now(),
			});
		} else {
			await ctx.db.insert("MusicConnections", {
				userId: user._id,
				provider: "appleMusic",
				musicUserToken: args.musicUserToken,
				storefront: args.storefront,
				linkedAt: Date.now(),
			});
		}
	},
});

export const unlinkAppleMusic = mutation({
	args: {},
	handler: async (ctx) => {
		const user = await authComponent.getAuthUser(ctx);
		const existing = await ctx.db
			.query("MusicConnections")
			.withIndex("by_user_provider", (q) =>
				q.eq("userId", user._id).eq("provider", "appleMusic"),
			)
			.unique();
		if (existing) await ctx.db.delete(existing._id);
	},
});
