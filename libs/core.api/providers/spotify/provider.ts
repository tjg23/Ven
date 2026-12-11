import { oauth } from "#providers/_model.ts";

export default oauth("spotify", () => {
	const clientId = process.env.SPOTIFY_CLIENT_ID;
	const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
	return clientId && clientSecret
		? {
				clientId,
				clientSecret,
				// What syncing a library needs (better-auth adds
				// user-read-email by default)
				scope: [
					"user-library-read",
					"user-top-read",
					"user-read-recently-played",
					"playlist-read-private",
					"playlist-read-collaborative",
				],
			}
		: null;
});
