// Minimal MusicKit JS v3 wrapper. Apple Music has no OAuth flow: the
// browser loads Apple's script, configures it with a server-signed
// developer token, and authorize() opens Apple's popup and resolves to a
// long-lived Music User Token.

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

// The app as Apple's consent popup names it
export interface App {
	name: string;
	build?: string;
}

export async function authorize(developerToken: string, app: App) {
	const musicKit = await loadMusicKit();
	const music = await musicKit.configure({ developerToken, app });
	const musicUserToken = await music.authorize();
	return { musicUserToken, storefront: music.storefrontId };
}

export async function unauthorize() {
	try {
		await window.MusicKit?.getInstance()?.unauthorize();
	} catch {
		// Best effort: forgetting the stored token is what matters.
	}
}
