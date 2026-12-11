import { query } from "#_generated/server.js";
import { authComponent } from "#auth.ts";
import { connectionsOf } from "#connections.schema.ts"
import { providers } from "#providers/_registry.ts";

// Every provider's connection status for the signed-in user, in catalog
// order.
export const list = query({
	args: {},
	handler: async (ctx) => {
		const viewer = await authComponent.safeGetAuthUser(ctx);
		if (!viewer) return null;
		const rows = await connectionsOf(ctx, viewer._id).collect();
		return providers.map(({ id, configured }) => ({
			provider: id,
			configured: configured(),
			connectedAt: rows.find((row) => row.provider === id)?.connectedAt ?? null,
		}));
	},
});
