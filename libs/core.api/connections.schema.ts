import { defineTable } from "convex/server";
import { v } from "convex/values";

import { providers } from "#providers.ts";

// One row per user per connected provider: the app's source of truth for
// connections, and the future home of per-connection sync state. Each
// provider's declaration supplies its own row shape (see provider.ts).
export const MusicConnections = defineTable(
	v.union(...providers.map((provider) => provider.vConnection)),
).index("by_user_provider", ["userId", "provider"]);
