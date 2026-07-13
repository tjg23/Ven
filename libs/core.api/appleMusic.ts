"use node";

import { importPKCS8, SignJWT } from "jose";

import { action } from "#_generated/server.js";
import { authComponent } from "#auth.js";

// MusicKit requires a developer token (ES256 JWT signed with an Apple
// Developer MusicKit key) before it can request a Music User Token in
// the browser. Short expiry: the client fetches a fresh one per link.
export const issueDeveloperToken = action({
	args: {},
	handler: async (ctx) => {
		// Only signed-in users get tokens; they're rate-limited by Apple
		// against our team, not per user.
		await authComponent.getAuthUser(ctx);

		const teamId = process.env.APPLE_TEAM_ID;
		const keyId = process.env.APPLE_MUSICKIT_KEY_ID;
		const privateKey = process.env.APPLE_MUSICKIT_PRIVATE_KEY;
		if (!teamId || !keyId || !privateKey) {
			throw new Error(
				"Apple Music is not configured. Set APPLE_TEAM_ID, APPLE_MUSICKIT_KEY_ID, and APPLE_MUSICKIT_PRIVATE_KEY on the Convex deployment.",
			);
		}

		// Env vars often store the .p8 contents with escaped newlines.
		const key = await importPKCS8(privateKey.replace(/\\n/g, "\n"), "ES256");
		return await new SignJWT({})
			.setProtectedHeader({ alg: "ES256", kid: keyId })
			.setIssuer(teamId)
			.setIssuedAt()
			.setExpirationTime("1h")
			.sign(key);
	},
});
