import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

const connectionBase = {
	userId: v.string(),
	linkedAt: v.number(),
};

export default defineSchema({
	// One row per user per linked music service — the app-level source of
	// truth for connections, and the future home of per-connection sync
	// state (cursor, lastSyncedAt, status).
	//
	// Better-auth owns sign-in identity and OAuth plumbing only: Spotify
	// credentials stay in its account table (refreshed via
	// auth.api.getAccessToken) and the spotify branch here just references
	// them; Apple Music has no OAuth flow, so its MusicKit user token is
	// carried directly on the row.
	MusicConnections: defineTable(
		v.union(
			v.object({
				...connectionBase,
				provider: v.literal("spotify"),
				// better-auth account row id, for auth.api credential calls
				accountId: v.string(),
				// Spotify's own user id — stable external identity
				providerAccountId: v.string(),
			}),
			v.object({
				...connectionBase,
				provider: v.literal("appleMusic"),
				musicUserToken: v.string(),
				storefront: v.optional(v.string()),
			}),
		),
	).index("by_user_provider", ["userId", "provider"]),
});
