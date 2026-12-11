import type { Provider, ProviderId } from "#/providers/-model.ts";
import appleMusic from "#/providers/appleMusic.tsx";
import spotify from "#/providers/spotify.tsx";

// Every music provider the app presents, keyed by the backend's ids. A
// provider added to the backend's catalog fails typecheck here until it
// has an entry.
export const providers = {
	spotify,
	appleMusic,
} satisfies Record<ProviderId, Provider>;
