/**
 * Ahdapa SPIFFE Workload endpoints.
 *
 * API:
 * - CRUD /api/admin/spiffe/entries
 * - GET  /api/admin/spiffe/status
 * - CRUD /api/admin/spiffe/federation
 * - Lookups: /api/admin/spiffe/lookup/*
 */
import { ahdapaApi } from "./rpcAhdapa";
import {
  AhdapaSpiffeEntry,
  AhdapaSpiffeEntryRequest,
  AhdapaSpiffeStatus,
  AhdapaSpiffeFederationRelationship,
  AhdapaSpiffeFederationRequest,
  AhdapaLookupEntry,
} from "src/utils/datatypes/ahdapaDataTypes";

interface SpiffeLookupUser {
  value: string;
  label: string;
  uid_number: number | null;
}

interface SpiffeLookupGroup {
  value: string;
  label: string;
  gid_number: number | null;
}

const extendedApi = ahdapaApi.injectEndpoints({
  endpoints: (build) => ({
    // ── Entries ──
    listAhdapaSpiffeEntries: build.query<AhdapaSpiffeEntry[], void>({
      query: () => ({ url: "/idp/api/admin/spiffe/entries" }),
    }),

    getAhdapaSpiffeEntry: build.query<AhdapaSpiffeEntry, string>({
      query: (id) => ({
        url: `/idp/api/admin/spiffe/entries/${encodeURIComponent(id)}`,
      }),
    }),

    createAhdapaSpiffeEntry: build.mutation<
      AhdapaSpiffeEntry,
      AhdapaSpiffeEntryRequest
    >({
      query: (body) => ({
        url: "/idp/api/admin/spiffe/entries",
        method: "POST",
        body,
      }),
    }),

    updateAhdapaSpiffeEntry: build.mutation<
      AhdapaSpiffeEntry,
      { id: string; body: AhdapaSpiffeEntryRequest }
    >({
      query: ({ id, body }) => ({
        url: `/idp/api/admin/spiffe/entries/${encodeURIComponent(id)}`,
        method: "PUT",
        body,
      }),
    }),

    deleteAhdapaSpiffeEntry: build.mutation<void, string>({
      query: (id) => ({
        url: `/idp/api/admin/spiffe/entries/${encodeURIComponent(id)}`,
        method: "DELETE",
      }),
    }),

    // ── Status ──
    getAhdapaSpiffeStatus: build.query<AhdapaSpiffeStatus, void>({
      query: () => ({ url: "/idp/api/admin/spiffe/status" }),
    }),

    // ── Federation Relationships ──
    listAhdapaSpiffeFederation: build.query<
      AhdapaSpiffeFederationRelationship[],
      void
    >({
      query: () => ({ url: "/idp/api/admin/spiffe/federation" }),
    }),

    createAhdapaSpiffeFederation: build.mutation<
      AhdapaSpiffeFederationRelationship,
      AhdapaSpiffeFederationRequest
    >({
      query: (body) => ({
        url: "/idp/api/admin/spiffe/federation",
        method: "POST",
        body,
      }),
    }),

    deleteAhdapaSpiffeFederation: build.mutation<void, string>({
      query: (trustDomain) => ({
        url: `/idp/api/admin/spiffe/federation/${encodeURIComponent(trustDomain)}`,
        method: "DELETE",
      }),
    }),

    // ── Lookups ──
    lookupAhdapaSpiffeUsers: build.query<SpiffeLookupUser[], string>({
      query: (q) => ({
        url: `/idp/api/admin/spiffe/lookup/users?q=${encodeURIComponent(q)}`,
      }),
    }),

    lookupAhdapaSpiffeGroups: build.query<SpiffeLookupGroup[], string>({
      query: (q) => ({
        url: `/idp/api/admin/spiffe/lookup/groups?q=${encodeURIComponent(q)}`,
      }),
    }),

    lookupAhdapaSpiffeHostgroups: build.query<AhdapaLookupEntry[], string>({
      query: (q) => ({
        url: `/idp/api/admin/spiffe/lookup/hostgroups?q=${encodeURIComponent(q)}`,
      }),
    }),

    lookupAhdapaSpiffeHostnames: build.query<AhdapaLookupEntry[], string>({
      query: (q) => ({
        url: `/idp/api/admin/spiffe/lookup/hostnames?q=${encodeURIComponent(q)}`,
      }),
    }),
  }),
  overrideExisting: false,
});

export const {
  useListAhdapaSpiffeEntriesQuery,
  useGetAhdapaSpiffeEntryQuery,
  useCreateAhdapaSpiffeEntryMutation,
  useUpdateAhdapaSpiffeEntryMutation,
  useDeleteAhdapaSpiffeEntryMutation,
  useGetAhdapaSpiffeStatusQuery,
} = extendedApi;
