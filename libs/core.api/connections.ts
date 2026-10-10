import type { MutationCtx, QueryCtx } from "#_generated/server.js";
import { query } from "#_generated/server.js";
import { isOAuthProviderId, type ProviderId, providers } from "#providers.js";
import { findViewer } from "#viewer.js";

// Every provider's connection status for the signed-in user, in catalog
// order.
export const list = query({
	args: {},
	handler: async (ctx) => {
		const viewer = await findViewer(ctx);
		if (!viewer) return null;
		const rows = await connectionsOf(ctx, viewer._id).collect();
		return providers.map(({ id, configured }) => ({
			provider: id,
			configured: configured(),
			connectedAt: rows.find((row) => row.provider === id)?.connectedAt ?? null,
		}));
	},
});

// better-auth component triggers, wired up in auth.ts. They run inside
// the component's own write, so a connection row commits or rolls back
// with the account or user change that caused it. Non-OAuth providers
// manage their own rows (e.g. providers/appleMusic/connection.ts).
export const triggers = {
	account: {
		onCreate: async (ctx: MutationCtx, account: Account) => {
			if (!isOAuthProviderId(account.providerId)) return;
			const row = {
				provider: account.providerId,
				userId: account.userId,
				connectedAt: account.createdAt,
				accountId: account._id,
				providerAccountId: account.accountId,
			};
			const existing = await connectionOf(ctx, account.userId, row.provider);
			if (existing) await ctx.db.replace(existing._id, row);
			else await ctx.db.insert("MusicConnections", row);
		},
		onDelete: async (ctx: MutationCtx, account: Account) => {
			if (!isOAuthProviderId(account.providerId)) return;
			const existing = await connectionOf(
				ctx,
				account.userId,
				account.providerId,
			);
			// Only if it's still this account's row: a relink may have
			// replaced it with a newer one.
			if (
				existing &&
				"accountId" in existing &&
				existing.accountId === account._id
			) {
				await ctx.db.delete(existing._id);
			}
		},
	},
	user: {
		// A deleted user takes every connection with them, including ones
		// with no better-auth account behind them.
		onDelete: async (ctx: MutationCtx, user: { _id: string }) => {
			for (const row of await connectionsOf(ctx, user._id).collect()) {
				await ctx.db.delete(row._id);
			}
		},
	},
};

interface Account {
	_id: string;
	providerId: string;
	accountId: string;
	userId: string;
	createdAt: number;
}

const connectionsOf = (ctx: Pick<QueryCtx, "db">, userId: string) =>
	ctx.db
		.query("MusicConnections")
		.withIndex("by_user_provider", (q) => q.eq("userId", userId));

const connectionOf = (
	ctx: Pick<QueryCtx, "db">,
	userId: string,
	provider: ProviderId,
) =>
	ctx.db
		.query("MusicConnections")
		.withIndex("by_user_provider", (q) =>
			q.eq("userId", userId).eq("provider", provider),
		)
		.unique();
