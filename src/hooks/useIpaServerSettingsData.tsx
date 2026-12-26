import React from "react";
import { useAppDispatch, useAppSelector } from "src/store/hooks";
import { addAlert } from "src/store/Global/alerts-slice";
// RPC
import {
  useLocationFindQuery,
  useServerShowQuery,
} from "src/services/rpcServer";
// Data types
import { IpaServer } from "src/utils/datatypes/globalDataTypes";
import { Metadata } from "src/services/types/metadata";

type IpaServerSettingsData = {
  isLoading: boolean;
  isFetching: boolean;
  modified: boolean;
  setModified: (value: boolean) => void;
  resetValues: () => void;
  metadata: Metadata;
  originalServer: Partial<IpaServer>;
  server: Partial<IpaServer>;
  setServer: (server: Partial<IpaServer>) => void;
  refetch: () => void;
  modifiedValues: () => Partial<IpaServer>;
  locationOptions: string[];
};

const isDifferent = (a: unknown, b: unknown) =>
  Array.isArray(b) ? JSON.stringify(a) !== JSON.stringify(b) : a !== b;

const useIpaServerSettings = (cn: string): IpaServerSettingsData => {
  const dispatch = useAppDispatch();

  // [API call] Metadata
  const metadata = useAppSelector((state) => state.global.metadata);

  // [API call] Server and locations
  const serverQuery = useServerShowQuery(cn);
  const locationsQuery = useLocationFindQuery();

  const [modified, setModified] = React.useState(false);
  const [server, setServer] = React.useState<Partial<IpaServer>>({});
  const [originalServer, setOriginalServer] = React.useState<
    Partial<IpaServer>
  >({});

  React.useEffect(() => {
    // 'data' keeps the last successful result, so clear it to avoid acting on a stale server
    if (serverQuery.isError) {
      setServer({});
      setOriginalServer({});
      dispatch(
        addAlert({
          name: "ipa-server-error",
          title: "Failed to load server '" + cn + "'",
          variant: "danger",
        })
      );
      return;
    }
    if (serverQuery.data && !serverQuery.isFetching) {
      setServer({ ...serverQuery.data });
      setOriginalServer({ ...serverQuery.data });
    }
  }, [
    serverQuery.data,
    serverQuery.isFetching,
    serverQuery.isError,
    serverQuery.fulfilledTimeStamp,
  ]);

  // Server data is still usable, so only report that location choices are unavailable
  React.useEffect(() => {
    if (locationsQuery.isError) {
      dispatch(
        addAlert({
          name: "ipa-locations-error",
          title: "Failed to load IPA locations",
          variant: "danger",
        })
      );
    }
  }, [locationsQuery.isError]);

  const getModifiedValues = (): Partial<IpaServer> => {
    const result = {};
    for (const [key, value] of Object.entries(server)) {
      if (isDifferent(originalServer[key], value)) {
        result[key] = value;
      }
    }
    return result;
  };

  // Detect any change between 'originalServer' and 'server'
  React.useEffect(() => {
    setModified(
      Object.entries(server).some(([key, value]) =>
        isDifferent(originalServer[key], value)
      )
    );
  }, [server, originalServer]);

  // Original must match current, otherwise 'modified' flips back to true
  const onResetValues = () => {
    setOriginalServer({ ...server });
    setModified(false);
  };

  return {
    isLoading: serverQuery.isLoading || locationsQuery.isLoading,
    isFetching: serverQuery.isFetching,
    modified,
    setModified,
    metadata,
    resetValues: onResetValues,
    originalServer,
    server,
    setServer,
    refetch: serverQuery.refetch,
    modifiedValues: getModifiedValues,
    locationOptions: locationsQuery.data || [],
  };
};

export { useIpaServerSettings };
