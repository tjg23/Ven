import type { SocialProviders } from "better-auth/social-providers";
import { type PropertyValidators, type Validator, v } from "convex/values";

// What a music provider is, as far as the platform is concerned. Each one
// is declared in providers/ and listed in the registry (providers/_registry.ts);
// schema, auth and connections all derive from that list.
//
// Anything read from env vars is a function: Convex loads these
// declarations while evaluating the schema, when env vars are off limits.
export interface Provider {
	id: string;
	// Whether this deployment has the credentials to connect it; the
	// settings UI shows "setup required" instead of a broken flow.
	configured: () => boolean;
	// Its MusicConnections row shape; build it with connection().
	vConnection: Validator<ConnectionBase, "required", string>;
}

// A provider connected through better-auth's OAuth account linking. The
// tokens stay in better-auth's account table; the connection row only
// points at it, and triggers (connections.ts) keep the two in step.
export interface OAuthProvider extends Provider {
	id: keyof SocialProviders;
	// better-auth's config for it; null until credentials are set
	socialProvider: () => object | null;
}

export const isOAuth = <P extends Provider>(
	provider: P,
): provider is P & OAuthProvider => "socialProvider" in provider;

interface ConnectionBase {
	provider: string;
	userId: string;
	connectedAt: number;
}

// A provider's MusicConnections row: the fields every connection shares,
// its id as the discriminant, and whatever credentials it carries itself.
export const vConnection = <
	Id extends string,
	Fields extends PropertyValidators,
>(
	id: Id,
	fields: Fields,
) =>
	v.object({
		provider: v.literal(id),
		userId: v.string(),
		connectedAt: v.number(),
		...fields,
	});

// Declare a provider connected through better-auth OAuth.
export const oauth = <Id extends keyof SocialProviders>(
	id: Id,
	socialProvider: () => NonNullable<SocialProviders[Id]> | null,
) =>
	// No `satisfies` here: in a generic body it would widen id to every
	// better-auth provider. The catalog checks the shape instead.
	({
		id,
		configured: () => socialProvider() !== null,
		socialProvider,
		vConnection: vConnection(id, {
			// better-auth account row id, for auth.api token calls
			accountId: v.string(),
			// the provider's own user id: stable external identity
			providerAccountId: v.string(),
		}),
	});
