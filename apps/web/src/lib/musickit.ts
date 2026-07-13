// Minimal MusicKit JS v3 wrapper. Apple Music has no OAuth flow: the
// browser loads Apple's script, configures it with a server-signed
// developer token, and authorize() opens Apple's popup and resolves to a
// long-lived Music User Token that we persist in MusicConnections.

interface MusicKitInstance {
	authorize(): Promise<string>;
	unauthorize(): Promise<void>;
	storefrontId?: string;
}

interface MusicKitGlobal {
	configure(config: {
		developerToken: string;
		app: { name: string; build?: string };
	}): Promise<MusicKitInstance>;
	getInstance(): MusicKitInstance | undefined;
}

declare global {
	interface Window {
		MusicKit?: MusicKitGlobal;
	}
}

const MUSICKIT_SRC = "https://js-cdn.music.apple.com/musickit/v3/musickit.js";

let loader: Promise<MusicKitGlobal> | null = null;

function loadMusicKit(): Promise<MusicKitGlobal> {
	if (window.MusicKit) return Promise.resolve(window.MusicKit);
	loader ??= new Promise((resolve, reject) => {
		const script = document.createElement("script");
		script.src = MUSICKIT_SRC;
		script.async = true;
		// MusicKit signals readiness via this event, not script onload
		document.addEventListener(
			"musickitloaded",
			() => {
				if (window.MusicKit) resolve(window.MusicKit);
				else reject(new Error("MusicKit loaded but is unavailable"));
			},
			{ once: true },
		);
		script.onerror = () => {
			loader = null;
			reject(new Error("Failed to load MusicKit JS"));
		};
		document.head.appendChild(script);
	});
	return loader;
}

export async function authorizeAppleMusic(developerToken: string) {
	const musicKit = await loadMusicKit();
	const music = await musicKit.configure({
		developerToken,
		app: { name: "Ven", build: "0.1.0" },
	});
	const musicUserToken = await music.authorize();
	return { musicUserToken, storefront: music.storefrontId };
}

export async function unauthorizeAppleMusic() {
	try {
		await window.MusicKit?.getInstance()?.unauthorize();
	} catch {
		// Best effort — the server-side unlink is what matters.
	}
}
