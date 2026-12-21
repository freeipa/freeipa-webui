/**
 * Base RTK Query endpoints for ahdapa REST API.
 *
 * Ahdapa exposes a standard REST/JSON API at /idp/api/ (Apache proxies /idp/*
 * to the ahdapa process). Endpoints are injected into the shared `api`; its
 * base query handles ahdapa's SPNEGO negotiation on 401. Other ahdapa modules
 * inject into `ahdapaApi` in turn.
 *
 * Unlike the IPA JSON-RPC API (src/services/rpc.ts), ahdapa uses
 * GET/POST/PUT/PATCH/DELETE with JSON request/response bodies.
 */
import { api } from "./rpc";

export const ahdapaApi = api.injectEndpoints({
  endpoints: (build) => ({
    /**
     * Probe ahdapa availability.
     * Calls GET /api/auth/info which does not require authentication.
     */
    getAhdapaAuthInfo: build.query<
      { display_name: string; realm: string; gssapi?: boolean },
      void
    >({
      query: () => ({ url: "/idp/api/auth/info" }),
    }),

    /**
     * Get the current user's ahdapa profile (roles, permissions).
     */
    getAhdapaProfile: build.query<
      {
        sub: string;
        username: string;
        roles: string[];
        permissions: string[];
      },
      void
    >({
      query: () => ({ url: "/idp/api/auth/profile" }),
    }),
  }),
});

export const { useGetAhdapaAuthInfoQuery } = ahdapaApi;
