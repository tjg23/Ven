import { useAction, useMutation } from "convex/react";
import type * as React from "react";

import { api } from "@ven-app/core.api";

import * as musicKit from "#/lib/musickit.ts";
import type { Connection, Provider } from "#/providers/-model.ts";

export default {
	name: "Apple Music",
	description: "Sync your Apple Music library and playlists.",
	icon: AppleMusicIcon,
	useConnection,
} satisfies Provider;

// No OAuth: MusicKit JS, given a developer token we sign, asks the user
// for access in a popup and returns a Music User Token to store.
function useConnection(): Connection {
	const { connection } = api.providers.appleMusic;
	const developerToken = useAction(connection.developerToken);
	const connect = useMutation(connection.connect);
	const disconnect = useMutation(connection.disconnect);

	return {
		connect: async () => {
			const token = await developerToken();
			await connect(await musicKit.authorize(token, { name: "Ven" }));
		},
		disconnect: async () => {
			await disconnect();
			await musicKit.unauthorize();
		},
	};
}

function AppleMusicIcon(props: React.SVGProps<SVGSVGElement>) {
	return (
		<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
			<path d="M23.994 6.124a9.23 9.23 0 0 0-.24-2.19c-.317-1.31-1.062-2.31-2.18-3.043A5.022 5.022 0 0 0 19.56.15c-.61-.108-1.23-.15-1.85-.15H6.29c-.62 0-1.24.042-1.85.15a5.022 5.022 0 0 0-2.014.74C1.308 1.626.563 2.626.246 3.936a9.23 9.23 0 0 0-.24 2.19C0 6.4 0 6.677 0 6.953v10.093c0 .277 0 .553.006.83.01.735.08 1.466.24 2.19.317 1.31 1.062 2.31 2.18 3.043.62.406 1.3.65 2.014.74.61.108 1.23.15 1.85.15h11.42c.62 0 1.24-.042 1.85-.15a5.022 5.022 0 0 0 2.014-.74c1.118-.734 1.863-1.734 2.18-3.043.16-.724.23-1.455.24-2.19.006-.277.006-.553.006-.83V6.953c0-.276 0-.553-.006-.83zm-6.423 3.99v5.712c0 .417-.058.827-.244 1.206-.29.59-.76.962-1.388 1.14-.35.1-.706.157-1.07.173-.95.045-1.773-.6-1.943-1.536a1.88 1.88 0 0 1 1.038-2.022c.323-.16.67-.25 1.018-.324.378-.082.758-.153 1.134-.24.274-.063.456-.23.51-.516a.904.904 0 0 0 .012-.168V7.61a.75.75 0 0 0-.024-.186c-.04-.157-.155-.252-.32-.242-.17.01-.338.039-.505.072-.813.164-1.625.332-2.437.5l-2.63.545c-.012.002-.025.008-.037.01-.213.06-.288.157-.298.377-.002.048 0 .096 0 .144v8.288c0 .418-.048.833-.222 1.22-.283.63-.767 1.028-1.427 1.222-.353.104-.714.164-1.082.176-.96.036-1.756-.6-1.936-1.54-.155-.812.276-1.685 1.024-2.043.324-.155.663-.25 1.012-.323.265-.056.532-.106.796-.164.35-.078.53-.3.55-.658v-.056V6.226c0-.115.012-.23.038-.34.064-.263.244-.417.5-.478.238-.058.48-.1.72-.148l2.147-.436 2.4-.485 2.104-.427c.235-.047.472-.093.71-.11.336-.026.573.187.61.525.008.078.012.157.012.235.002 1.85 0 3.7 0 5.552z" />
		</svg>
	);
}
