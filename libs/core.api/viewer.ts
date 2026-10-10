import { createClient } from "@convex-dev/better-auth";

import { components } from "#_generated/api.js";
import type { DataModel } from "#_generated/dataModel.d.ts";

// Who is calling, for modules that can't import auth.ts: auth.ts imports
// the provider catalog, so providers importing it back would be a cycle.
// Reads only; writes go through auth.ts's client so its triggers run.
const users = createClient<DataModel>(components.betterAuth);

// The signed-in user, or undefined. Checks the session is still live,
// not just that the JWT is valid.
export const findViewer = users.safeGetAuthUser;

// The signed-in user; throws ConvexError("Unauthenticated") otherwise.
export const getViewer = users.getAuthUser;
