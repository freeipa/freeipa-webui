import React from "react";
// Layouts
import DataSpinner from "src/components/layouts/DataSpinner";
// RPC
import { useOidcConfigQuery } from "src/services/rpcAuth";
// Redux
import { useAppSelector } from "src/store/hooks";
// OIDC
import { initiateOidcLogin } from "src/utils/oidcUtils";
import LoginMainPage from "./LoginMainPage";

/**
 * Decides between the OIDC single sign-on redirect and the login form, so the
 * form only renders once the login method is known.
 */
const OidcAutoLogin = () => {
  const ahdapaProbed = useAppSelector((state) => state.ahdapa.probed);
  const ahdapaAvailable = useAppSelector((state) => state.ahdapa.available);

  // Error left by the OIDC callback.
  // useState (not useMemo): React StrictMode calls useMemo twice and keeps the
  // second result, which would be null after the first call already removed the
  // item from sessionStorage.
  const [oidcError] = React.useState(() => {
    const err = sessionStorage.getItem("oidc_login_error");
    if (err) sessionStorage.removeItem("oidc_login_error");
    return err;
  });

  // After an explicit logout or a failed callback, show the form instead:
  // an existing ahdapa session would log the user straight back in.
  const autoRedirect =
    ahdapaAvailable &&
    sessionStorage.getItem("isKerberosDisabled") !== "true" &&
    !oidcError;

  const { data: oidcConfig, isError: oidcConfigError } = useOidcConfigQuery(
    undefined,
    { skip: !autoRedirect }
  );

  React.useEffect(() => {
    if (autoRedirect && oidcConfig) {
      initiateOidcLogin(oidcConfig);
    }
  }, [autoRedirect, oidcConfig]);

  if (!ahdapaProbed || (autoRedirect && !oidcConfigError)) {
    return <DataSpinner />;
  }

  return <LoginMainPage oidcError={oidcError} />;
};

export default OidcAutoLogin;
