/**
 * Ahdapa Federation endpoints.
 *
 * API:
 * - Federated Accounts: CRUD /api/admin/federated-accounts
 * - Federation Policies: CRUD /api/admin/federation-policies
 * - IPA Upstream IdPs:   GET/PUT /api/admin/federation/ipa-idps
 */
import { ahdapaApi } from "./rpcAhdapa";
import {
  AhdapaFederatedAccount,
  AhdapaCreateFederatedAccountRequest,
  AhdapaFederationPolicy,
  AhdapaCreateFederationPolicyRequest,
  AhdapaIpaIdp,
  AhdapaIpaIdpOverrideRequest,
} from "src/utils/datatypes/ahdapaDataTypes";

const extendedApi = ahdapaApi.injectEndpoints({
  endpoints: (build) => ({
    // ── Federated Accounts ──
    listAhdapaFederatedAccounts: build.query<AhdapaFederatedAccount[], void>({
      query: () => ({ url: "/idp/api/admin/federated-accounts" }),
    }),

    createAhdapaFederatedAccount: build.mutation<
      AhdapaFederatedAccount,
      AhdapaCreateFederatedAccountRequest
    >({
      query: (body) => ({
        url: "/idp/api/admin/federated-accounts",
        method: "POST",
        body,
      }),
    }),

    deleteAhdapaFederatedAccount: build.mutation<void, number>({
      query: (id) => ({
        url: `/idp/api/admin/federated-accounts/${id}`,
        method: "DELETE",
      }),
    }),

    // ── Federation Policies ──
    listAhdapaFederationPolicies: build.query<AhdapaFederationPolicy[], void>({
      query: () => ({ url: "/idp/api/admin/federation-policies" }),
    }),

    getAhdapaFederationPolicy: build.query<AhdapaFederationPolicy, string>({
      query: (key) => ({
        url: `/idp/api/admin/federation-policies/${encodeURIComponent(key)}`,
      }),
    }),

    createAhdapaFederationPolicy: build.mutation<
      AhdapaFederationPolicy,
      AhdapaCreateFederationPolicyRequest
    >({
      query: (body) => ({
        url: "/idp/api/admin/federation-policies",
        method: "POST",
        body,
      }),
    }),

    updateAhdapaFederationPolicy: build.mutation<
      AhdapaFederationPolicy,
      { key: string; body: AhdapaCreateFederationPolicyRequest }
    >({
      query: ({ key, body }) => ({
        url: `/idp/api/admin/federation-policies/${encodeURIComponent(key)}`,
        method: "PUT",
        body,
      }),
    }),

    deleteAhdapaFederationPolicy: build.mutation<void, string>({
      query: (key) => ({
        url: `/idp/api/admin/federation-policies/${encodeURIComponent(key)}`,
        method: "DELETE",
      }),
    }),

    // ── IPA Upstream IdPs ──
    listAhdapaIpaIdps: build.query<AhdapaIpaIdp[], void>({
      query: () => ({ url: "/idp/api/admin/federation/ipa-idps" }),
    }),

    getAhdapaIpaIdp: build.query<AhdapaIpaIdp, string>({
      query: (id) => ({
        url: `/idp/api/admin/federation/ipa-idps/${encodeURIComponent(id)}`,
      }),
    }),

    updateAhdapaIpaIdpOverrides: build.mutation<
      AhdapaIpaIdp,
      { id: string; body: AhdapaIpaIdpOverrideRequest }
    >({
      query: ({ id, body }) => ({
        url: `/idp/api/admin/federation/ipa-idps/${encodeURIComponent(id)}`,
        method: "PUT",
        body,
      }),
    }),
  }),
  overrideExisting: false,
});

export const {
  useListAhdapaFederatedAccountsQuery,
  useCreateAhdapaFederatedAccountMutation,
  useDeleteAhdapaFederatedAccountMutation,
  useListAhdapaFederationPoliciesQuery,
  useGetAhdapaFederationPolicyQuery,
  useCreateAhdapaFederationPolicyMutation,
  useUpdateAhdapaFederationPolicyMutation,
  useDeleteAhdapaFederationPolicyMutation,
  useListAhdapaIpaIdpsQuery,
  useGetAhdapaIpaIdpQuery,
  useUpdateAhdapaIpaIdpOverridesMutation,
} = extendedApi;
