import { v } from "convex/values";

import { type Provider, vConnection } from "#providers/_model.ts";

// Apple Music has no OAuth flow. The browser runs MusicKit JS with a
// developer token we sign, MusicKit's popup returns a Music User Token,
// and that token is the credential this row carries.

// The MusicKit key developer tokens are signed with; null until set
export const musicKitKey = () => {
	const teamId = process.env.APPLE_TEAM_ID;
	const keyId = process.env.APPLE_MUSICKIT_KEY_ID;
	const privateKey = process.env.APPLE_MUSICKIT_PRIVATE_KEY;
	return teamId && keyId && privateKey ? { teamId, keyId, privateKey } : null;
};

export default {
	id: "appleMusic" as const,
	configured: () => musicKitKey() !== null,
	vConnection: vConnection("appleMusic", {
		musicUserToken: v.string(),
		storefront: v.optional(v.string()),
	}),
} satisfies Provider;
