import React from "react";
import { useAppDispatch, useAppSelector } from "src/store/hooks";
import { addAlert } from "src/store/Global/alerts-slice";
// RPC
import { useTopologySuffixShowQuery } from "src/services/rpcTopology";
// Data types
import { TopologySuffix } from "src/utils/datatypes/globalDataTypes";
import { Metadata } from "src/services/types/metadata";
// Utils
import { apiToTopologySuffix } from "src/utils/topologyUtils";

type TopologySuffixSettingsData = {
  isLoading: boolean;
  refetch: () => void;
  metadata: Metadata;
  topologySuffix: Partial<TopologySuffix>;
};

const useTopologySuffixSettingsData = (
  topologySuffixId: string
): TopologySuffixSettingsData => {
  const dispatch = useAppDispatch();
  // Metadata from global Redux state
  const metadata = useAppSelector((state) => state.global.metadata);

  // [API call] Topology suffix
  const topologySuffixDetails = useTopologySuffixShowQuery(topologySuffixId);
  const topologySuffixData = topologySuffixDetails.data;

  // Data displayed in the settings form
  const [topologySuffix, setTopologySuffix] = React.useState<
    Partial<TopologySuffix>
  >({});

  React.useEffect(() => {
    if (topologySuffixDetails.isError) {
      setTopologySuffix({});
      dispatch(
        addAlert({
          name: "topology-suffix-error",
          title: "Failed to load topology suffix",
          variant: "danger",
        })
      );
      return;
    }
    if (topologySuffixData && !topologySuffixDetails.isFetching) {
      if (topologySuffixData.result?.result) {
        setTopologySuffix(
          apiToTopologySuffix(topologySuffixData.result.result)
        );
      } else {
        setTopologySuffix({});
      }
    }
  }, [
    topologySuffixData,
    topologySuffixDetails.isFetching,
    topologySuffixDetails.isError,
  ]);

  return {
    isLoading: topologySuffixDetails.isLoading,
    refetch: topologySuffixDetails.refetch,
    metadata,
    topologySuffix,
  };
};

export { useTopologySuffixSettingsData };
