import type { SocialProviders } from "better-auth/social-providers";

import { isOAuth, type Provider } from "#providers/_model.ts";
import appleMusic from "#providers/appleMusic/provider.ts";
import spotify from "#providers/spotify/provider.ts";

// Every music provider Ven can connect to. Adding one means declaring it
// in providers/<id>/provider.ts and listing it here; the schema, auth config, triggers
// and connections.list all derive from this list.
export const providers = [spotify, appleMusic] satisfies Provider[];

export type ProviderId = (typeof providers)[number]["id"];

export const oauthProviders = providers.filter(isOAuth);

export type OAuthProviderId = (typeof oauthProviders)[number]["id"];

const oauthProviderIds = new Set<string>(oauthProviders.map(({ id }) => id));

export const isOAuthProviderId = (id: string): id is OAuthProviderId =>
	oauthProviderIds.has(id);

// better-auth's socialProviders option: every configured OAuth provider
export const socialProviders = () =>
	Object.fromEntries(
		oauthProviders.flatMap(({ id, socialProvider }) => {
			const config = socialProvider();
			return config ? [[id, config]] : [];
		}),
	) as SocialProviders;
