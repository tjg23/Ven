/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as auth from "../auth.js";
import type * as connections from "../connections.js";
import type * as http from "../http.js";
import type * as providers__model from "../providers/_model.js";
import type * as providers__registry from "../providers/_registry.js";
import type * as providers_appleMusic_connection from "../providers/appleMusic/connection.js";
import type * as providers_appleMusic_provider from "../providers/appleMusic/provider.js";
import type * as providers_spotify_provider from "../providers/spotify/provider.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  auth: typeof auth;
  connections: typeof connections;
  http: typeof http;
  "providers/_model": typeof providers__model;
  "providers/_registry": typeof providers__registry;
  "providers/appleMusic/connection": typeof providers_appleMusic_connection;
  "providers/appleMusic/provider": typeof providers_appleMusic_provider;
  "providers/spotify/provider": typeof providers_spotify_provider;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  betterAuth: import("@convex-dev/better-auth/_generated/component.js").ComponentApi<"betterAuth">;
};
