import { useState, useEffect } from "react";
import { useAppSelector } from "src/store/hooks";

// RPC
import { useGetSelinuxUserMapFullDataQuery } from "src/services/rpcSelinuxUserMaps";
// Data types
import { SELinuxUserMap } from "src/utils/datatypes/globalDataTypes";
import { Metadata } from "src/services/types/metadata";

type SettingsData = {
  isLoading: boolean;
  isFetching: boolean;
  modified: boolean;
  setModified: (value: boolean) => void;
  metadata: Metadata;
  originalSelinuxUserMap: Partial<SELinuxUserMap>;
  selinuxUserMap: Partial<SELinuxUserMap>;
  setSelinuxUserMap: (selinuxUserMap: Partial<SELinuxUserMap>) => void;
  refetch: () => void;
  modifiedValues: () => Partial<SELinuxUserMap>;
};

const useSelinuxUserMapSettings = (selinuxUserMapId: string): SettingsData => {
  // [API call] Metadata
  const metadata = useAppSelector((state) => state.global.metadata);

  // [API call] SELinux user map
  const fullDataQuery = useGetSelinuxUserMapFullDataQuery(selinuxUserMapId);
  const fullData = fullDataQuery.data;
  const isFullDataLoading = fullDataQuery.isLoading;
  const [modified, setModified] = useState(false);
  const [selinuxUserMap, setSelinuxUserMap] = useState<Partial<SELinuxUserMap>>(
    {}
  );

  useEffect(() => {
    if (fullData && !fullDataQuery.isFetching) {
      setSelinuxUserMap({ ...fullData.selinuxUserMap });
    }
  }, [fullData, fullDataQuery.isFetching]);

  const settings = {
    isLoading: isFullDataLoading,
    isFetching: fullDataQuery.isFetching,
    modified,
    setModified,
    metadata,
    originalSelinuxUserMap: selinuxUserMap,
    selinuxUserMap,
    setSelinuxUserMap,
    refetch: fullDataQuery.refetch,
    modifiedValues: () => selinuxUserMap,
  } as SettingsData;

  if (fullData) {
    settings.originalSelinuxUserMap = fullData.selinuxUserMap || {};
  } else {
    settings.originalSelinuxUserMap = {};
  }

  const getModifiedValues = (): Partial<SELinuxUserMap> => {
    if (!fullData || !fullData.selinuxUserMap) {
      return {};
    }

    const modifiedValues = {};
    for (const [key, value] of Object.entries(selinuxUserMap)) {
      if (Array.isArray(value)) {
        if (
          JSON.stringify(fullData.selinuxUserMap[key]) !== JSON.stringify(value)
        ) {
          modifiedValues[key] = value;
        }
      } else if (fullData.selinuxUserMap[key] !== value) {
        modifiedValues[key] = value;
      }
    }
    return modifiedValues;
  };
  settings.modifiedValues = getModifiedValues;

  useEffect(() => {
    if (!fullData || !fullData.selinuxUserMap) {
      return;
    }
    let modified = false;
    for (const [key, value] of Object.entries(selinuxUserMap)) {
      if (Array.isArray(value)) {
        if (
          JSON.stringify(fullData.selinuxUserMap[key]) !== JSON.stringify(value)
        ) {
          modified = true;
          break;
        }
      } else {
        if (fullData.selinuxUserMap[key] !== value) {
          modified = true;
          break;
        }
      }
    }
    setModified(modified);
  }, [selinuxUserMap, fullData]);

  return settings;
};

export { useSelinuxUserMapSettings };
