import { api, FindRPCResponse, getCommand } from "./rpc";
// utils
import { API_VERSION_BACKUP } from "../utils/utils";
import { IpaServer } from "src/utils/datatypes/globalDataTypes";
import { apiToIpaServer } from "src/utils/ipaServerUtils";

/**
 * Server-related endpoints: useFindServerQuery, useServerShowQuery,
 *   useServerModMutation, useServerDelMutation, useLocationFindQuery
 *
 * API commands:
 * - server_find: https://freeipa.readthedocs.io/en/latest/api/server_find.html
 * - server_show: https://freeipa.readthedocs.io/en/latest/api/server_show.html
 * - server_mod: https://freeipa.readthedocs.io/en/latest/api/server_mod.html
 * - server_del: https://freeipa.readthedocs.io/en/latest/api/server_del.html
 * - location_find: https://freeipa.readthedocs.io/en/latest/api/location_find.html
 */

interface ServerFindPayload {
  cn: string;
  ipamindomainlevel?: number;
  ipamaxdomainlevel?: number;
  no_members?: boolean;
  topologysuffix?: string[];
  no_topologysuffix?: string[];
  in_location?: string[];
  not_in_location?: string[];
  servrole?: string[];
  timelimit?: number;
  sizelimit?: number;
  pkey_only?: boolean;
  version?: string;
}

export interface ServerModPayload {
  cn: string;
  ipalocation_location?: string | [];
  ipaserviceweight?: string | [];
}

const extendedApi = api.injectEndpoints({
  endpoints: (build) => ({
    /**
     * Find server
     * @param {ServerFindPayload} payload - The payload containing the search parameters
     * @returns {IpaServer} - The server
     */
    findServer: build.query<IpaServer[], ServerFindPayload>({
      query: (payload) => {
        const params: Record<string, unknown> = {
          version: payload.version || API_VERSION_BACKUP,
        };

        // Fields handled separately (cn is first arg, version already set)
        const excludedFields = new Set(["cn", "version"]);

        Object.entries(payload).forEach(([key, value]) => {
          if (
            !excludedFields.has(key) &&
            value !== undefined &&
            value !== null
          ) {
            params[key] = value;
          }
        });

        return getCommand({
          method: "server_find",
          params: [[payload.cn], params],
        });
      },
      transformResponse: (response: FindRPCResponse) => {
        const servers = response.result.result as unknown as Record<
          string,
          unknown
        >[];
        const serversList = servers.map((server) => apiToIpaServer(server));
        return serversList;
      },
    }),
    /**
     * Show server details
     * @param {string} cn - The server name
     * @returns {IpaServer} - The server
     */
    serverShow: build.query<IpaServer, string>({
      query: (cn) =>
        getCommand({
          method: "server_show",
          params: [
            [cn],
            { all: true, rights: true, version: API_VERSION_BACKUP },
          ],
        }),
      transformResponse: (response: FindRPCResponse) =>
        apiToIpaServer(response.result.result),
    }),
    /**
     * Update server (location and service weight are the only editable fields)
     * @param {ServerModPayload} payload - Server name and modified values
     * @returns {FindRPCResponse} - The response data
     */
    serverMod: build.mutation<FindRPCResponse, ServerModPayload>({
      query: ({ cn, ...modified }) =>
        getCommand({
          method: "server_mod",
          params: [
            [cn],
            {
              all: true,
              rights: true,
              version: API_VERSION_BACKUP,
              ...modified,
            },
          ],
        }),
    }),
    /**
     * Delete server (removes it from the topology)
     * @param {string} cn - The server name
     * @returns {FindRPCResponse} - The response data
     */
    serverDel: build.mutation<FindRPCResponse, string>({
      query: (cn) =>
        getCommand({
          method: "server_del",
          params: [[cn], { version: API_VERSION_BACKUP }],
        }),
    }),
    /**
     * Get the names of all IPA locations
     * @returns {string[]} - Location names
     */
    locationFind: build.query<string[], void>({
      query: () =>
        getCommand({
          method: "location_find",
          params: [
            [],
            { pkey_only: true, sizelimit: 0, version: API_VERSION_BACKUP },
          ],
        }),
      transformResponse: (response: FindRPCResponse) => {
        const locations = response.result.result as unknown as {
          idnsname: ({ __dns_name__: string } | string)[];
        }[];
        // DNSName values are serialized as { __dns_name__: "..." }
        return locations.map(({ idnsname }) =>
          typeof idnsname[0] === "string"
            ? idnsname[0]
            : idnsname[0].__dns_name__
        );
      },
    }),
  }),
  overrideExisting: false,
});

export const {
  useFindServerQuery,
  useServerShowQuery,
  useServerModMutation,
  useServerDelMutation,
  useLocationFindQuery,
} = extendedApi;
