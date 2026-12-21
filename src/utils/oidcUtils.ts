import type { OidcConfig } from "src/services/rpcAuth";

function base64urlEncode(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function generateCodeVerifier(): string {
  const bytes = new Uint8Array(48);
  crypto.getRandomValues(bytes);
  return base64urlEncode(bytes.buffer);
}

async function computeCodeChallenge(verifier: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(verifier);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return base64urlEncode(hash);
}

let oidcLoginInFlight = false;

export async function initiateOidcLogin(config: OidcConfig): Promise<void> {
  if (oidcLoginInFlight) return;
  oidcLoginInFlight = true;

  const codeVerifier = generateCodeVerifier();
  const state = generateCodeVerifier();
  const codeChallenge = await computeCodeChallenge(codeVerifier);

  sessionStorage.setItem("oidc_code_verifier", codeVerifier);
  sessionStorage.setItem("oidc_state", state);

  const params = new URLSearchParams({
    response_type: "code",
    client_id: config.client_id,
    redirect_uri: getOidcRedirectUri(),
    scope: config.scopes,
    state: state,
    code_challenge: codeChallenge,
    code_challenge_method: "S256",
  });

  window.location.href = `${config.authorization_endpoint}?${params}`;
}

export function takeOidcCodeVerifier(
  state: string
): { verifier: string } | { error: string } {
  const savedState = sessionStorage.getItem("oidc_state");
  const codeVerifier = sessionStorage.getItem("oidc_code_verifier");

  sessionStorage.removeItem("oidc_state");
  sessionStorage.removeItem("oidc_code_verifier");

  if (!savedState || savedState !== state) {
    return { error: "invalid-state" };
  }
  if (!codeVerifier) {
    return { error: "missing-verifier" };
  }
  return { verifier: codeVerifier };
}

// IPA's login_oidc config returns the legacy UI (/ipa/ui/) as redirect_uri;
// the modern UI root is also registered and accepted. Redirect URIs are
// compared exactly, so the trailing slash is required (BASE_URL lacks it).
export function getOidcRedirectUri(): string {
  return window.location.origin + import.meta.env.BASE_URL.replace(/\/?$/, "/");
}

export function getOidcCallbackParams(): {
  code: string;
  state: string;
} | null {
  const params = new URLSearchParams(window.location.search);
  const code = params.get("code");
  const state = params.get("state");
  if (code && state) {
    return { code, state };
  }
  return null;
}
